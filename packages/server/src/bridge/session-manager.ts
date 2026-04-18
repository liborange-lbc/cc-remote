import { createLogger } from "./utils.js";

const log = createLogger("SessionManager");

export interface Session {
  readonly sessionId: string;
  readonly openId: string;
  readonly chatId: string;
  readonly lastActiveAt: number;
  readonly isProcessing: boolean;
}

export class SessionManager {
  private readonly sessions = new Map<string, Session>();
  private readonly timeoutMs: number;
  private cleanupTimer: ReturnType<typeof setInterval> | null = null;

  constructor(timeoutMs: number) {
    this.timeoutMs = timeoutMs;
  }

  /**
   * Start periodic cleanup of expired sessions.
   */
  start(): void {
    this.cleanupTimer = setInterval(() => this.cleanup(), 60_000);
  }

  /**
   * Stop the cleanup timer.
   */
  stop(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  /**
   * Get existing session for a user, or return null.
   */
  get(openId: string): Session | null {
    const session = this.sessions.get(openId);
    if (!session) {
      return null;
    }

    // Check expiration
    if (Date.now() - session.lastActiveAt > this.timeoutMs) {
      this.sessions.delete(openId);
      log.info(`Session expired for user ${openId}`);
      return null;
    }

    return session;
  }

  /**
   * Create or update a session for a user.
   */
  set(openId: string, sessionId: string, chatId: string): Session {
    const session: Session = {
      sessionId,
      openId,
      chatId,
      lastActiveAt: Date.now(),
      isProcessing: false,
    };
    this.sessions.set(openId, session);
    log.info(`Session set for user ${openId}: ${sessionId}`);
    return session;
  }

  /**
   * Update the last active time and optionally processing state.
   */
  touch(openId: string, isProcessing?: boolean): void {
    const session = this.sessions.get(openId);
    if (session) {
      const updated: Session = {
        ...session,
        lastActiveAt: Date.now(),
        isProcessing: isProcessing ?? session.isProcessing,
      };
      this.sessions.set(openId, updated);
    }
  }

  /**
   * Reset (delete) a user's session.
   */
  reset(openId: string): void {
    this.sessions.delete(openId);
    log.info(`Session reset for user ${openId}`);
  }

  /**
   * Check if a user is currently processing a message.
   */
  isProcessing(openId: string): boolean {
    const session = this.sessions.get(openId);
    return session?.isProcessing ?? false;
  }

  /**
   * Get session count for monitoring.
   */
  size(): number {
    return this.sessions.size;
  }

  /**
   * Remove expired sessions.
   */
  private cleanup(): void {
    const now = Date.now();
    let removed = 0;

    for (const [openId, session] of this.sessions) {
      if (now - session.lastActiveAt > this.timeoutMs) {
        this.sessions.delete(openId);
        removed++;
      }
    }

    if (removed > 0) {
      log.info(`Cleaned up ${removed} expired sessions`);
    }
  }
}
