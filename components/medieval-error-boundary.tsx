"use client"

import { logger } from "@/lib/logger";
;

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function formatSectionLabel(componentName?: string): string {
  if (!componentName) return 'this section';
  const map: Record<string, string> = {
    QuestsSubView: 'your quests',
    ChallengesSubView: 'your challenges',
    MilestonesSubView: 'your milestones',
    KingdomClient: 'your kingdom',
    DailyHubClient: 'your daily hub',
  };
  if (map[componentName]) return map[componentName];
  // Convert technical PascalCase names into readable lowercase words
  const readable = componentName
    .replace(/SubView|View|Page|Client|Component|Modal/g, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim()
    .toLowerCase();
  return readable ? `the ${readable} section` : 'this section';
}

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  fallbackTitle?: string;
  fallbackDescription?: string;
  componentName?: string;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  showDetails?: boolean;
  medieval?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  retryCount: number;
}

function isChunkLoadError(error: Error | null): boolean {
  if (!error) return false;
  return (
    error.name === "ChunkLoadError" ||
    error.message?.includes("Loading chunk") ||
    error.message?.includes("Failed to fetch dynamically imported module") ||
    error.message?.includes("Importing a module script failed")
  );
}

export class MedievalErrorBoundary extends Component<Props, State> {
  private maxRetries = 3;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Check for chunk mismatch errors from new deployments
    if (isChunkLoadError(error)) {
      const reloadKey = "chunk_error_reload";
      const lastReload = typeof window !== 'undefined' ? sessionStorage.getItem(reloadKey) : null;
      const now = Date.now();
      if (!lastReload || now - Number(lastReload) > 10_000) {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem(reloadKey, String(now));
          window.location.reload();
          return;
        }
      }
    }

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      logger.error('Medieval Error Boundary caught an error:', error, errorInfo);
    }

    // Call custom error handler
    this.props.onError?.(error, errorInfo);

    // Log to external service in production
    if (process.env.NODE_ENV === 'production') {
      this.logErrorToService(error, errorInfo);
    }
  }

  private logErrorToService = (error: Error, errorInfo: ErrorInfo) => {
    // In a real app, you'd send this to your error tracking service
    logger.error('Production error:', {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
    });
  };

  private handleRetry = () => {
    if (this.state.retryCount < this.maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: null,
        errorInfo: null,
        retryCount: prevState.retryCount + 1,
      }));
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  override render() {
    if (this.state.hasError) {
      if (isChunkLoadError(this.state.error)) {
        return (
          <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-[#18110b] border-2 border-amber-600/40 rounded-2xl p-8 text-center space-y-3 shadow-2xl">
              <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 animate-spin">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-serif font-bold text-amber-200">Updating Thrivehaven...</h2>
              <p className="text-xs text-amber-300/80 font-sans leading-relaxed">
                A newer version is ready. Reloading the page to load the latest files.
              </p>
              <Button
                onClick={() => window.location.reload()}
                className="btn-primary-cta text-xs px-5 py-2 mt-2"
              >
                Reload now
              </Button>
            </div>
          </div>
        );
      }

      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const isMedieval = this.props.medieval !== false;
      const sectionLabel = formatSectionLabel(this.props.componentName);
      const retriesRemaining = this.maxRetries - this.state.retryCount;
      const errorId = Date.now().toString(36).toUpperCase();

      if (isMedieval) {
        return (
          <div className="min-h-[60vh] flex items-center justify-center p-4">
            <Card className="w-full max-w-md border-amber-700/35 bg-[#1b140e]/95 shadow-2xl">
              <CardHeader className="text-center pb-3">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 border border-amber-500/35">
                  <AlertTriangle className="h-6 w-6 text-amber-400" />
                </div>
                <CardTitle className="text-xl text-amber-100 font-serif">
                  {this.props.fallbackTitle || `Could not load ${sectionLabel}`}
                </CardTitle>
                <CardDescription className="text-amber-200/80 text-sm leading-relaxed">
                  {this.props.fallbackDescription || "Something went wrong while displaying this view. Your progress and habits are saved safely."}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="bg-amber-950/40 border border-amber-800/35 rounded-lg p-3.5 text-left">
                  <p className="text-xs font-semibold text-amber-200 mb-1.5">
                    What you can try
                  </p>
                  <ul className="text-xs text-amber-100/80 space-y-1 list-disc pl-4 leading-relaxed">
                    <li>Tap <span className="text-amber-100 font-medium">Try again</span> to retry loading {sectionLabel}.</li>
                    <li>If it happens again, reload the page to refresh your connection.</li>
                    <li>You can also return to the daily hub while the issue clears.</li>
                  </ul>
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    onClick={this.handleRetry}
                    disabled={retriesRemaining <= 0}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-amber-50 border border-amber-500/30 gap-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    {retriesRemaining <= 0
                      ? 'Retries used up. Please reload'
                      : this.state.retryCount > 0
                        ? `Try again (${retriesRemaining} left)`
                        : 'Try again'
                    }
                  </Button>

                  <Button
                    onClick={this.handleReload}
                    variant="outline"
                    className="w-full border-amber-600/40 text-amber-200 hover:bg-amber-900/30 gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Reload page
                  </Button>

                  <Button
                    onClick={this.handleGoHome}
                    variant="outline"
                    className="w-full border-amber-600/40 text-amber-200 hover:bg-amber-900/30 gap-2"
                  >
                    <Home className="h-4 w-4" />
                    Go to daily hub
                  </Button>
                </div>

                {this.props.showDetails && this.state.error && (
                  <details className="mt-4">
                    <summary className="cursor-pointer text-xs text-amber-300/90 hover:text-amber-200 font-medium">
                      Technical details
                    </summary>
                    <div className="mt-2 p-3 bg-zinc-900/80 border border-zinc-700/50 rounded text-xs text-zinc-300 font-mono overflow-auto max-h-32">
                      <div className="mb-2">
                        <strong className="text-red-400">Error:</strong> {this.state.error.message}
                      </div>
                      {this.state.error.stack && (
                        <div>
                          <strong className="text-red-400">Stack:</strong>
                          <pre className="whitespace-pre-wrap mt-1">
                            {this.state.error.stack}
                          </pre>
                        </div>
                      )}
                      {this.state.errorInfo?.componentStack && (
                        <div className="mt-2">
                          <strong className="text-red-400">Component stack:</strong>
                          <pre className="whitespace-pre-wrap mt-1">
                            {this.state.errorInfo.componentStack}
                          </pre>
                        </div>
                      )}
                    </div>
                  </details>
                )}

                <div className="text-[11px] text-amber-400/70 text-center">
                  Reference: {errorId}
                </div>
              </CardContent>
            </Card>
          </div>
        );
      }

      // Fallback to standard error boundary
      return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-900 p-4">
          <Card className="w-full max-w-md border-red-800/30 bg-red-900/10">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20">
                <AlertTriangle className="h-6 w-6 text-red-400" />
              </div>
              <CardTitle className="text-xl text-white">
                Something went wrong
              </CardTitle>
              <CardDescription className="text-zinc-400">
                We encountered an unexpected error. Don&apos;t worry, your progress is safe.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex flex-col gap-2">
                <Button
                  onClick={this.handleRetry}
                  disabled={this.state.retryCount >= this.maxRetries}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-black"
                >
                  <RefreshCw className="h-4 w-4" />
                  {this.state.retryCount >= this.maxRetries
                    ? 'Retries used up. Please reload'
                    : `Try again (${this.maxRetries - this.state.retryCount} left)`
                  }
                </Button>

                <Button
                  onClick={this.handleReload}
                  variant="outline"
                  className="w-full border-zinc-600 text-zinc-300 hover:bg-zinc-800"
                >
                  <RefreshCw className="h-4 w-4" />
                  Reload page
                </Button>

                <Button
                  onClick={this.handleGoHome}
                  variant="outline"
                  className="w-full border-zinc-600 text-zinc-300 hover:bg-zinc-800"
                >
                  <Home className="h-4 w-4" />
                  Go to daily hub
                </Button>
              </div>

              {this.props.showDetails && this.state.error && (
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-zinc-400 hover:text-zinc-300">
                    Technical Details
                  </summary>
                  <div className="mt-2 p-3 bg-zinc-800 rounded text-xs text-zinc-300 font-mono overflow-auto max-h-32">
                    <div className="mb-2">
                      <strong>Error:</strong> {this.state.error.message}
                    </div>
                    {this.state.error.stack && (
                      <div>
                        <strong>Stack:</strong>
                        <pre className="whitespace-pre-wrap mt-1">
                          {this.state.error.stack}
                        </pre>
                      </div>
                    )}
                    {this.state.errorInfo?.componentStack && (
                      <div className="mt-2">
                        <strong>Component Stack:</strong>
                        <pre className="whitespace-pre-wrap mt-1">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}

              <div className="text-xs text-zinc-500 text-center">
                Error ID: {Date.now().toString(36)}
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
