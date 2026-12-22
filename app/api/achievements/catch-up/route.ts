import { logger } from "@/lib/logger";
import { getTitanAchievementByMonth } from '@/lib/titan-achievements';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { ACHIEVEMENTS, AchievementType } from '@/lib/achievement-manager';

/**
 * POST /api/achievements/catch-up
 * 
 * This endpoint checks the current state of the user's progress and
 * retroactively unlocks any achievements they should have already earned.
 */
export async function POST(request: Request) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        logger.debug(`[ACHIEVEMENTS][CATCH-UP] Starting catch-up check for user: ${userId}`);

        const unlockedAchievements: string[] = [];
        const errors: string[] = [];

        // Helper function to directly unlock an achievement
        const unlockAchievement = async (
            achievementId: string,
            achievementType: AchievementType | null,
            name: string,
            description: string,
            xpReward: number = 0,
            goldReward: number = 0
        ) => {
            try {
                // Check if already in main achievements table
                const { data: existingMain } = await supabaseServer
                    .from('achievements')
                    .select('id')
                    .eq('user_id', userId)
                    .eq('achievement_id', achievementId)
                    .maybeSingle();

                if (!existingMain) {
                    // Insert into main achievements table
                    const { error: insertError } = await supabaseServer.from('achievements').insert({
                        user_id: userId,
                        achievement_id: achievementId,
                        achievement_name: name,
                        description: description,
                        unlocked_at: new Date().toISOString(),
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    });

                    if (insertError) {
                        logger.error(`[ACHIEVEMENTS][CATCH-UP] Error inserting ${name}:`, insertError);
                        errors.push(`Failed to insert ${name}: ${insertError.message}`);
                        return false;
                    }

                    logger.debug(`[ACHIEVEMENTS][CATCH-UP] ✅ Unlocked: ${name} (${achievementId})`);
                    unlockedAchievements.push(name);

                    // Also insert into alliance_achievements if it's a social achievement
                    if (achievementType) {
                        const { data: existingAlliance } = await supabaseServer
                            .from('alliance_achievements')
                            .select('id')
                            .eq('user_id', userId)
                            .eq('achievement_type', achievementType)
                            .maybeSingle();

                        if (!existingAlliance) {
                            await supabaseServer.from('alliance_achievements').insert({
                                user_id: userId,
                                achievement_type: achievementType,
                                progress: 999, // Already completed
                                unlocked_at: new Date().toISOString()
                            });
                        }
                    }

                    // Award XP and Gold if rewards are specified
                    if (xpReward > 0 || goldReward > 0) {
                        try {
                            const { data: stats } = await supabaseServer
                                .from('character_stats')
                                .select('gold, experience')
                                .eq('user_id', userId)
                                .single();

                            if (stats) {
                                await supabaseServer
                                    .from('character_stats')
                                    .update({
                                        gold: (stats.gold || 0) + goldReward,
                                        experience: (stats.experience || 0) + xpReward,
                                        updated_at: new Date().toISOString()
                                    })
                                    .eq('user_id', userId);
                                logger.debug(`[ACHIEVEMENTS][CATCH-UP] ✅ Awarded ${goldReward} gold, ${xpReward} XP`);
                            }
                        } catch (rewardErr) {
                            logger.error('[ACHIEVEMENTS][CATCH-UP] Error awarding rewards:', rewardErr);
                        }
                    }

                    return true;
                } else {
                    logger.debug(`[ACHIEVEMENTS][CATCH-UP] Already unlocked: ${name}`);
                    return false;
                }
            } catch (err) {
                logger.error(`[ACHIEVEMENTS][CATCH-UP] Error unlocking ${name}:`, err);
                errors.push(`Exception unlocking ${name}`);
                return false;
            }
        };

        // ============================================
        // 1. Check FRIEND achievements
        // ============================================
        logger.debug('[ACHIEVEMENTS][CATCH-UP] Checking friend count...');

        const { count: friendCount, error: friendError } = await supabaseServer
            .from('friends')
            .select('*', { count: 'exact', head: true })
            .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
            .eq('status', 'accepted');

        if (friendError) {
            logger.error('[ACHIEVEMENTS][CATCH-UP] Error counting friends:', friendError);
            errors.push(`Friend count error: ${friendError.message}`);
        } else {
            logger.debug(`[ACHIEVEMENTS][CATCH-UP] User has ${friendCount || 0} accepted friends`);

            if (friendCount && friendCount >= 1) {
                await unlockAchievement('107', 'first_friend', 'First Fellowship', 'Add your first friend to your fellowship', 50, 10);
            }
            if (friendCount && friendCount >= 5) {
                await unlockAchievement('108', 'five_friends', 'Guild Founder', 'Gather 5 friends to your cause', 100, 50);
            }
            if (friendCount && friendCount >= 10) {
                await unlockAchievement('109', 'ten_friends', 'Fellowship Leader', 'Unite 10 friends under your banner', 200, 100);
            }
        }

        // ============================================
        // 2. Check QUEST SENDING achievements
        // ============================================
        logger.debug('[ACHIEVEMENTS][CATCH-UP] Checking quests sent...');

        const { count: sentQuestCount, error: questError } = await supabaseServer
            .from('quests')
            .select('*', { count: 'exact', head: true })
            .eq('sender_id', userId)
            .eq('is_friend_quest', true);

        if (questError) {
            logger.error('[ACHIEVEMENTS][CATCH-UP] Error counting quests:', questError);
            errors.push(`Quest count error: ${questError.message}`);
        } else {
            logger.debug(`[ACHIEVEMENTS][CATCH-UP] User has sent ${sentQuestCount || 0} friend quests`);

            if (sentQuestCount && sentQuestCount >= 1) {
                await unlockAchievement('110', 'first_quest_sent', 'Quest Giver', 'Send your first quest to a friend', 50, 10);
            }
            if (sentQuestCount && sentQuestCount >= 5) {
                await unlockAchievement('111', 'five_quests_sent', 'Master Strategist', 'Send 5 quests to challenge your friends', 150, 75);
            }
            if (sentQuestCount && sentQuestCount >= 10) {
                await unlockAchievement('112', 'ten_quests_sent', 'Grand Questmaster', 'Send 10 quests to friends and earn the title of Questmaster', 500, 100);
            }
        }

        // ============================================
        // 3. Check TILE achievements based on realm_tiles table
        // ============================================
        logger.debug('[ACHIEVEMENTS][CATCH-UP] Checking tile counts...');

        const { data: tileCounts, error: tileError } = await supabaseServer
            .from('realm_tiles')
            .select('tile_type')
            .eq('user_id', userId);

        if (tileError) {
            logger.error('[ACHIEVEMENTS][CATCH-UP] Error counting tiles:', tileError);
            errors.push(`Tile count error: ${tileError.message}`);
        } else if (tileCounts) {
            // Count tiles by type (supporting both legacy numeric codes and string tile_type names)
            const tileTypeCounts: Record<string, number> = {};
            tileCounts.forEach(tile => {
                const key = String(tile.tile_type ?? '').toLowerCase();
                tileTypeCounts[key] = (tileTypeCounts[key] || 0) + 1;
            });

            logger.debug(`[ACHIEVEMENTS][CATCH-UP] Tile type counts:`, tileTypeCounts);

            // Numeric tile mappings from lib/grid-loader.ts:
            // 2 = grass, 3 = forest, 4 = water, 5 = city, 6 = town, 10 = snow, 14 = ice,
            // 48 = jungle, 52 = farmland, 54 = oasis, 55 = coral_reef, 74 = settlement, 75 = megapolis, 81 = abbey
            const waterCount =
                (tileTypeCounts['4'] || 0) +
                (tileTypeCounts['water'] || 0) +
                (tileTypeCounts['54'] || 0) +
                (tileTypeCounts['oasis'] || 0) +
                (tileTypeCounts['55'] || 0) +
                (tileTypeCounts['coral_reef'] || 0);
            const forestCount =
                (tileTypeCounts['3'] || 0) +
                (tileTypeCounts['forest'] || 0) +
                (tileTypeCounts['48'] || 0) +
                (tileTypeCounts['jungle'] || 0) +
                (tileTypeCounts['52'] || 0) +
                (tileTypeCounts['farmland'] || 0);
            const iceCount =
                (tileTypeCounts['14'] || 0) +
                (tileTypeCounts['ice'] || 0) +
                (tileTypeCounts['10'] || 0) +
                (tileTypeCounts['snow'] || 0);
            const cityCount =
                (tileTypeCounts['5'] || 0) +
                (tileTypeCounts['city'] || 0) +
                (tileTypeCounts['6'] || 0) +
                (tileTypeCounts['town'] || 0) +
                (tileTypeCounts['74'] || 0) +
                (tileTypeCounts['settlement'] || 0) +
                (tileTypeCounts['75'] || 0) +
                (tileTypeCounts['megapolis'] || 0) +
                (tileTypeCounts['81'] || 0) +
                (tileTypeCounts['abbey'] || 0);

            // Water creatures (Dolphio line)
            if (waterCount >= 1) await unlockAchievement('004', null, 'Dolphio', 'A playful water creature that appears when expanding waterways.', 100, 50);
            if (waterCount >= 5) await unlockAchievement('005', null, 'Divero', 'A seasoned tide dweller, guardian of growing lakes.', 200, 100);
            if (waterCount >= 10) await unlockAchievement('006', null, 'Flippur', 'The sovereign of vast waterways across the frontier.', 500, 250);

            // Forest creatures (Leaf line)
            if (forestCount >= 1) await unlockAchievement('007', null, 'Leaf', 'A small woodland spirit that appears when planting new trees.', 100, 50);
            if (forestCount >= 5) await unlockAchievement('008', null, 'Oaky', 'A sturdy forest guardian watching over growing groves.', 200, 100);
            if (forestCount >= 10) await unlockAchievement('009', null, 'Seqoio', 'The towering forest spirit, overseer of deep woodlands.', 500, 250);

            // Ice creatures (Icey line)
            if (iceCount >= 1) await unlockAchievement('013', null, 'Icey', 'A frost spirit drawn to newly frozen tundra.', 100, 50);
            if (iceCount >= 5) await unlockAchievement('014', null, 'Blizzey', 'A playful snow spirit thriving in winter reaches.', 200, 100);
            if (iceCount >= 10) await unlockAchievement('015', null, 'Hailey', 'The frost sovereign ruling over vast frozen expanses.', 500, 250);

            // Electric creatures (Sparky / Boulty / Voulty — built cities & settlements)
            if (cityCount >= 1) await unlockAchievement('016', null, 'Sparky', 'A crackling spark spirit drawn to the hum of new settlements.', 100, 50);
            if (cityCount >= 5) await unlockAchievement('017', null, 'Boulty', 'A swift storm creature drawn to growing city networks.', 200, 100);
            if (cityCount >= 10) await unlockAchievement('018', null, 'Voulty', 'The high-voltage guardian of thriving city networks.', 500, 250);
        }

        // Cross-device tile destruction creatures (Flamio 001-003, Rockie 010-012)
        const { data: destroyPrefs } = await supabaseServer
            .from('user_preferences')
            .select('preference_key, preference_value')
            .eq('user_id', userId)
            .in('preference_key', ['stats_destroy_forest', 'stats_destroy_mountain']);

        if (destroyPrefs && destroyPrefs.length > 0) {
            let forestCleared = 0;
            let mountainCleared = 0;
            for (const p of destroyPrefs) {
                if (p.preference_key === 'stats_destroy_forest') forestCleared = Number(p.preference_value) || 0;
                if (p.preference_key === 'stats_destroy_mountain') mountainCleared = Number(p.preference_value) || 0;
            }
            if (forestCleared >= 1) await unlockAchievement('001', null, 'Flamio', 'A fiery creature awakened by clearing woodland.', 100, 50);
            if (forestCleared >= 5) await unlockAchievement('002', null, 'Embera', 'A bolder fire spirit drawn to cleared groves.', 200, 100);
            if (forestCleared >= 10) await unlockAchievement('003', null, 'Vulcana', 'The elder flame spirit, master of cleared timberlands.', 500, 250);
            if (mountainCleared >= 1) await unlockAchievement('010', null, 'Rockie', 'A small rock creature unearthed when quarrying mountain rock.', 100, 50);
            if (mountainCleared >= 5) await unlockAchievement('011', null, 'Buldour', 'A heavy granite spirit shaped by persistent quarrying.', 200, 100);
            if (mountainCleared >= 10) await unlockAchievement('012', null, 'Montano', 'The ancient mountain titan, master of carved peaks.', 500, 250);
        }

        // ============================================
        // 4. Check MONSTER BATTLE achievements (201-206)
        // Based on defeated monsters in monster_spawns table
        // ============================================
        logger.debug('[ACHIEVEMENTS][CATCH-UP] Checking defeated monsters...');

        const { data: defeatedMonsters, error: monsterError } = await supabaseServer
            .from('monster_spawns')
            .select('monster_type')
            .eq('user_id', userId)
            .eq('defeated', true);

        if (monsterError) {
            logger.error('[ACHIEVEMENTS][CATCH-UP] Error fetching monsters:', monsterError);
            errors.push(`Monster fetch error: ${monsterError.message}`);
        } else if (defeatedMonsters && defeatedMonsters.length > 0) {
            // Get unique monster types defeated
            const defeatedTypes = new Set(defeatedMonsters.map(m => m.monster_type?.toLowerCase()));
            logger.debug(`[ACHIEVEMENTS][CATCH-UP] Defeated monster types:`, Array.from(defeatedTypes));

            // Monster type to achievement mapping
            const monsterAchievements: Record<string, { id: string; name: string; desc: string }> = {
                'dragon': { id: '201', name: 'Ancient Dragon Slayer', desc: 'Face the ancient winged beast. Watch its movements closely and strike true.' },
                'dragoni': { id: '201', name: 'Ancient Dragon Slayer', desc: 'Face the ancient winged beast.' },
                'goblin': { id: '202', name: 'Goblin Hunter', desc: 'The crafty looting menace hides in the shadows. Match its cunning moves.' },
                'orci': { id: '202', name: 'Goblin Hunter', desc: 'The crafty looting menace.' },
                'troll': { id: '203', name: 'Troll Crusher', desc: 'A mountain of muscle blocks your path. Mimic its brute force to bring it down.' },
                'trollie': { id: '203', name: 'Troll Crusher', desc: 'A mountain of muscle blocks your path.' },
                'wizard': { id: '204', name: 'Dark Wizard Vanquisher', desc: 'Magic swirls in complex patterns. Memorize the arcane sequence.' },
                'sorcero': { id: '204', name: 'Dark Wizard Vanquisher', desc: 'Magic swirls in complex patterns.' },
                'pegasus': { id: '205', name: 'Pegasus Tamer', desc: 'A majestic creature of the clouds. Follow its graceful flight to earn its trust.' },
                'peggie': { id: '205', name: 'Pegasus Tamer', desc: 'A majestic creature of the clouds.' },
                'fairy': { id: '206', name: 'Fairy Friend', desc: 'Small and swift, dancing in the light. Keep up with the fae\'s rhythm.' },
                'fairiel': { id: '206', name: 'Fairy Friend', desc: 'Small and swift, dancing in the light.' },
                'sapper': { id: '207', name: 'Sapper defuser', desc: 'Keep your cool while fuses hiss. Match the goblin sapper\'s frantic rhythm.' },
                'golem': { id: '208', name: 'Golem breaker', desc: 'Heavy granite footsteps shake the path. Read the stone golem\'s strikes and counter true.' },
                'wraith': { id: '209', name: 'Wraith banisher', desc: 'It flickers between lantern shadows. Hold steady to banish the shadow wraith.' },
                'frostdrake': { id: '210', name: 'Frost drake slayer', desc: 'Biting winter winds surround its lair. Stay sharp against the frost drake.' }
            };

            for (const monsterType of defeatedTypes) {
                if (monsterType && monsterAchievements[monsterType]) {
                    const ach = monsterAchievements[monsterType];
                    await unlockAchievement(ach.id, null, ach.name, ach.desc, 100, 100);
                }
            }
        }

        // Retroactively unlock defeated Monthly Raid Titans (211-222)
        const { data: titanRaidPrefs } = await supabaseServer
            .from('user_preferences')
            .select('preference_key, preference_value')
            .eq('user_id', userId)
            .like('preference_key', 'titan_raid_%');

        if (titanRaidPrefs && titanRaidPrefs.length > 0) {
            for (const pref of titanRaidPrefs) {
                const val = pref.preference_value as any;
                const defeated = Boolean(val?.claimed) || (Number(val?.damageDealt) || 0) >= 1000;
                if (!defeated) continue;
                const match = String(pref.preference_key || '').match(/titan_raid_\d+-(\d+)/);
                if (!match) continue;
                const monthNumber = parseInt(match[1]!, 10);
                if (monthNumber >= 1 && monthNumber <= 12) {
                    const titanAch = getTitanAchievementByMonth(monthNumber - 1);
                    await unlockAchievement(
                        titanAch.id,
                        null,
                        titanAch.displayTitle,
                        titanAch.description,
                        titanAch.xpReward,
                        titanAch.goldReward
                    );
                }
            }
        }

        // ============================================
        // 5. Check QUEST COMPLETION achievements
        // Based on completed quests count
        // ============================================
        logger.debug('[ACHIEVEMENTS][CATCH-UP] Checking completed quests...');

        const { count: completedQuestCount, error: questCompleteError } = await supabaseServer
            .from('quest_completion')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .or('completed.is.null,completed.eq.true');

        if (questCompleteError) {
            logger.error('[ACHIEVEMENTS][CATCH-UP] Error counting completed quests:', questCompleteError);
            errors.push(`Quest completion count error: ${questCompleteError.message}`);
        } else {
            logger.debug(`[ACHIEVEMENTS][CATCH-UP] User has completed ${completedQuestCount || 0} quests`);

            // Quest Completion Achievements (301-303)
            if (completedQuestCount && completedQuestCount >= 10) {
                await unlockAchievement('301', null, 'Quest Apprentice', 'Every journey begins with a single step. Complete your first 10 quests.', 100, 50);
            }
            if (completedQuestCount && completedQuestCount >= 25) {
                await unlockAchievement('302', null, 'Quest Journeyman', 'Your dedication to duty grows stronger. Complete 25 quests.', 250, 125);
            }
            if (completedQuestCount && completedQuestCount >= 50) {
                await unlockAchievement('303', null, 'Quest Master', 'Legendary heroes are forged through countless trials. Complete 50 quests.', 500, 250);
            }

            // Dragon Quest Milestone Creatures (101-103)
            if (completedQuestCount && completedQuestCount >= 100) {
                await unlockAchievement('101', null, 'Drakon', 'A young dragon awakened by completing 100 daily quests.', 250, 150);
            }
            if (completedQuestCount && completedQuestCount >= 500) {
                await unlockAchievement('102', null, 'Fireon', 'A mighty dragon drawn to 500 completed daily quests.', 500, 300);
            }
            if (completedQuestCount && completedQuestCount >= 1000) {
                await unlockAchievement('103', null, 'Valerion', 'The legendary dragon lord awakened by 1,000 completed quests.', 1000, 500);
            }
        }

        // Milestone Turtle Creatures (104-106) — independent from quest query
        const { count: completedMilestoneCount, error: milestoneError } = await supabaseServer
            .from('milestone_completion')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .or('completed.is.null,completed.eq.true');

        if (milestoneError) {
            logger.error('[ACHIEVEMENTS][CATCH-UP] Error counting milestones:', milestoneError);
            errors.push(`Milestone completion count error: ${milestoneError.message}`);
        } else {
            if (completedMilestoneCount && completedMilestoneCount >= 1) {
                await unlockAchievement('104', null, 'Shello', 'A calm turtle honoring your first completed lifetime milestone.', 250, 150);
            }
            if (completedMilestoneCount && completedMilestoneCount >= 5) {
                await unlockAchievement('105', null, 'Turtoisy', 'A wise companion honoring 5 completed lifetime milestones.', 500, 300);
            }
            if (completedMilestoneCount && completedMilestoneCount >= 10) {
                await unlockAchievement('106', null, 'Turtlo', 'The ancient world turtle honoring 10 completed lifetime milestones.', 1000, 500);
            }
        }

        // ============================================
        // 6. Check CHARACTER LEVEL achievements (304-306)
        // ============================================
        logger.debug('[ACHIEVEMENTS][CATCH-UP] Checking character level...');

        const { data: characterStats, error: statsError } = await supabaseServer
            .from('character_stats')
            .select('level, gold, experience')
            .eq('user_id', userId)
            .single();

        if (statsError) {
            logger.error('[ACHIEVEMENTS][CATCH-UP] Error fetching character stats:', statsError);
            errors.push(`Character stats error: ${statsError.message}`);
        } else if (characterStats) {
            const level = characterStats.level || 1;
            const gold = characterStats.gold || 0;
            logger.debug(`[ACHIEVEMENTS][CATCH-UP] User is level ${level} with ${gold} gold`);

            // Level Achievements (304-306)
            if (level >= 5) {
                await unlockAchievement('304', null, 'Rising Hero', 'Your power grows. Reach level 5.', 150, 75);
            }
            if (level >= 10) {
                await unlockAchievement('305', null, 'Seasoned Adventurer', 'Experience has made you wise. Reach level 10.', 300, 150);
            }
            if (level >= 25) {
                await unlockAchievement('306', null, 'Legendary Champion', 'Few reach such heights. Reach level 25.', 750, 400);
            }

            // Gold Achievements (310-312) — use lifetime gold earned (with wallet balance fallback)
            const { data: goldTxRows } = await supabaseServer
                .from('gold_transactions')
                .select('amount')
                .eq('user_id', userId)
                .gt('amount', 0);
            const txGoldSum = (goldTxRows || []).reduce((sum: number, row: any) => sum + (Number(row.amount) || 0), 0);
            const totalGoldEarned = Math.max(gold, txGoldSum);

            if (totalGoldEarned >= 1000) {
                await unlockAchievement('310', null, 'Coin Collector', 'A growing treasury. Accumulate 1,000 gold total.', 100, 100);
            }
            if (totalGoldEarned >= 5000) {
                await unlockAchievement('311', null, 'Wealthy Merchant', 'Your coffers overflow. Accumulate 5,000 gold total.', 250, 250);
            }
            if (totalGoldEarned >= 10000) {
                await unlockAchievement('312', null, 'Golden Sovereign', 'A fortune fit for royalty. Accumulate 10,000 gold total.', 500, 500);
            }
        }

        // ============================================
        // 7. Check CHALLENGE COMPLETION achievements (307-309)
        // ============================================
        logger.debug('[ACHIEVEMENTS][CATCH-UP] Checking completed challenges...');

        const { count: completedChallengeCount, error: challengeError } = await supabaseServer
            .from('challenge_completion')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .or('completed.is.null,completed.eq.true');

        if (challengeError) {
            logger.error('[ACHIEVEMENTS][CATCH-UP] Error counting challenges:', challengeError);
            errors.push(`Challenge count error: ${challengeError.message}`);
        } else {
            logger.debug(`[ACHIEVEMENTS][CATCH-UP] User has completed ${completedChallengeCount || 0} challenges`);

            // Challenge Achievements (307-309)
            if (completedChallengeCount && completedChallengeCount >= 5) {
                await unlockAchievement('307', null, 'Challenge Seeker', 'Embrace difficulty. Complete 5 challenges.', 100, 50);
            }
            if (completedChallengeCount && completedChallengeCount >= 15) {
                await unlockAchievement('308', null, 'Challenge Conqueror', 'Obstacles fuel your resolve. Complete 15 challenges.', 250, 125);
            }
            if (completedChallengeCount && completedChallengeCount >= 30) {
                await unlockAchievement('309', null, 'Challenge Legend', 'Nothing stands in your way. Complete 30 challenges.', 500, 250);
            }
        }

        logger.debug(`[ACHIEVEMENTS][CATCH-UP] Completed. Newly unlocked: ${unlockedAchievements.length}`);

        return NextResponse.json({
            success: true,
            checked: {
                friends: friendCount || 0,
                questsSent: sentQuestCount || 0,
                tiles: tileCounts?.length || 0,
                questsCompleted: completedQuestCount || 0,
                challengesCompleted: completedChallengeCount || 0,
                level: characterStats?.level || 1,
                gold: characterStats?.gold || 0
            },
            newlyUnlocked: unlockedAchievements,
            errors: errors.length > 0 ? errors : undefined,
            message: unlockedAchievements.length > 0
                ? `🏆 ${unlockedAchievements.length} achievement(s) unlocked: ${unlockedAchievements.join(', ')}`
                : 'All achievements are up to date.'
        });

    } catch (error) {
        logger.error('[ACHIEVEMENTS][CATCH-UP] Error:', error);
        return NextResponse.json({
            error: 'Internal server error',
            message: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined
        }, { status: 500 });
    }
}

// Also support GET for easy testing
export async function GET(request: Request) {
    return POST(request);
}
