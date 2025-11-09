/**
 * Simple mutex implementation for thread-safe operations
 * In production, use proper synchronization primitives
 */
export class Mutex {
  private locked = false;
  private waitQueue: (() => void)[] = [];

  /**
   * Acquire the lock
   */
  async acquire(): Promise<void> {
    return new Promise<void>((resolve) => {
      if (!this.locked) {
        this.locked = true;
        resolve();
      } else {
        this.waitQueue.push(resolve);
      }
    });
  }

  /**
   * Release the lock
   */
  release(): void {
    if (this.waitQueue.length > 0) {
      const resolve = this.waitQueue.shift()!;
      resolve();
    } else {
      this.locked = false;
    }
  }

  /**
   * Execute a function with the lock held
   */
  async runExclusive<T>(fn: () => Promise<T> | T): Promise<T> {
    await this.acquire();
    try {
      return await fn();
    } finally {
      this.release();
    }
  }
}

/**
 * Lock manager for handling multiple locks
 */
export class LockManager {
  private locks: Map<string, Mutex> = new Map();

  /**
   * Get or create a lock for a specific resource
   */
  getLock(resourceId: string): Mutex {
    if (!this.locks.has(resourceId)) {
      this.locks.set(resourceId, new Mutex());
    }
    return this.locks.get(resourceId)!;
  }

  /**
   * Execute a function with a lock on a specific resource
   */
  async withLock<T>(resourceId: string, fn: () => Promise<T> | T): Promise<T> {
    const lock = this.getLock(resourceId);
    return lock.runExclusive(fn);
  }
}

