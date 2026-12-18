"use client"

import { logger } from "@/lib/logger";

import { useEffect, useRef } from "react"
import { useToast } from "@/components/ui/use-toast"
import { fetchWithAuth } from "@/lib/fetchWithAuth"
import { useAuth } from "@clerk/nextjs"
import { useNotifications } from "@/hooks/use-notifications"

export function KingdomNotificationManager() {
    const { toast } = useToast()
    const { isSignedIn, isLoaded } = useAuth()
    const lastReadyCountRef = useRef(0)
    const toastedNotificationIds = useRef<Set<string>>(new Set())
    const { sendNotification, permission } = useNotifications()

    // Keep latest callbacks in refs so polling effect never tears down and restarts in a loop
    const toastRef = useRef(toast)
    const permissionRef = useRef(permission)
    const sendNotificationRef = useRef(sendNotification)
    toastRef.current = toast
    permissionRef.current = permission
    sendNotificationRef.current = sendNotification

    // Poll for timer updates and social notifications with 5xx backoff protection
    useEffect(() => {
        if (!isLoaded || !isSignedIn) return

        let timerTimeout: NodeJS.Timeout | null = null;
        let notifTimeout: NodeJS.Timeout | null = null;
        let disposed = false;
        let timerFailures = 0;
        let notifFailures = 0;

        const scheduleTimers = (delayMs: number) => {
            if (disposed || document.hidden) return;
            if (timerTimeout) clearTimeout(timerTimeout);
            timerTimeout = setTimeout(checkTimers, delayMs);
        };

        const scheduleNotifs = (delayMs: number) => {
            if (disposed || document.hidden) return;
            if (notifTimeout) clearTimeout(notifTimeout);
            notifTimeout = setTimeout(checkSocialNotifications, delayMs);
        };

        const checkTimers = async () => {
            if (disposed || document.hidden) return;

            try {
                const res = await fetchWithAuth('/api/property-timers', { method: 'GET' })
                if (res && res.ok) {
                    timerFailures = 0;
                    const json = await res.json()
                    const timers = json?.data || []

                    const now = Date.now()
                    const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000)
                    let currentReadyCount = 0

                    timers.forEach((t: any) => {
                        const endTime = typeof t.end_time === 'string' ? new Date(t.end_time).getTime() : t.end_time
                        const isReady = now >= endTime
                        const isStale = endTime < thirtyDaysAgo

                        if (isReady && !isStale) {
                            currentReadyCount++
                        }
                    })

                    window.dispatchEvent(new CustomEvent('kingdom-buildings-ready', {
                        detail: { count: currentReadyCount }
                    }))

                    if (lastReadyCountRef.current === 0 && currentReadyCount > 0) {
                        toastRef.current({
                            title: "Kingdom Resources Ready!",
                            description: `${currentReadyCount} building${currentReadyCount > 1 ? 's are' : ' is'} ready to collect in your Kingdom.`,
                            duration: 5000,
                        })

                        if (document.hidden && permissionRef.current === 'granted') {
                            sendNotificationRef.current("Kingdom Resources Ready!", {
                                body: `${currentReadyCount} building${currentReadyCount > 1 ? 's are' : ' is'} ready to collect.`,
                                tag: 'kingdom-resources'
                            })
                        }
                    }

                    lastReadyCountRef.current = currentReadyCount
                    scheduleTimers(60000);
                } else {
                    timerFailures = Math.min(4, timerFailures + 1);
                    scheduleTimers(60000 * Math.pow(2, timerFailures));
                }
            } catch (error) {
                timerFailures = Math.min(4, timerFailures + 1);
                logger.debug("[KingdomNotifications] Background timer check skipped:", error)
                scheduleTimers(60000 * Math.pow(2, timerFailures));
            }
        }

        const checkSocialNotifications = async () => {
            if (disposed || document.hidden) return;

            try {
                const res = await fetchWithAuth('/api/notifications', { method: 'GET' })
                if (res && res.ok) {
                    notifFailures = 0;
                    const json = await res.json()
                    const notifications = json?.notifications || []
                    const unread = notifications.filter((n: any) => !n.is_read)

                    unread.forEach((n: any) => {
                        if (!toastedNotificationIds.current.has(n.id)) {
                            toastedNotificationIds.current.add(n.id)

                            let title = "New Notification"
                            let body = "You have a new activity in the realm."

                            if (n.type === 'quest_received') {
                                title = "New Quest Received! 📜"
                                body = `${n.data?.senderName || 'A friend'} sent you a quest: ${n.data?.questName}`
                            } else if (n.type === 'quest_completed_ally') {
                                title = "Quest Completed! ✨"
                                body = `${n.data?.senderName || 'A friend'} completed the quest you sent!`
                            }

                            toastRef.current({
                                title,
                                description: body,
                                duration: 8000,
                            })

                            if (document.hidden && permissionRef.current === 'granted') {
                                sendNotificationRef.current(title, {
                                    body,
                                    tag: `notif-${n.id}`,
                                    icon: '/icons/icon-192x192.png'
                                })
                            }
                        }
                    })
                    scheduleNotifs(120000);
                } else {
                    notifFailures = Math.min(4, notifFailures + 1);
                    scheduleNotifs(120000 * Math.pow(2, notifFailures));
                }
            } catch (error) {
                notifFailures = Math.min(4, notifFailures + 1);
                logger.debug("[KingdomNotifications] Background social check skipped:", error)
                scheduleNotifs(120000 * Math.pow(2, notifFailures));
            }
        }

        const stopPolling = () => {
            if (timerTimeout) clearTimeout(timerTimeout);
            if (notifTimeout) clearTimeout(notifTimeout);
            timerTimeout = null;
            notifTimeout = null;
        };

        const startPolling = () => {
            stopPolling();
            checkTimers();
            checkSocialNotifications();
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                stopPolling();
            } else {
                timerFailures = 0;
                notifFailures = 0;
                startPolling();
            }
        };

        startPolling();

        document.addEventListener('visibilitychange', handleVisibilityChange);

        const handleCollection = () => {
            if (!disposed) setTimeout(checkTimers, 500)
        }

        window.addEventListener('kingdom-building-collected', handleCollection)

        return () => {
            disposed = true;
            stopPolling();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('kingdom-building-collected', handleCollection)
        }
    }, [isLoaded, isSignedIn])

    return null
}
