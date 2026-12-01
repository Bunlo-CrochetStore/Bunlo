import 'server-only';

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

// In-memory cache for sliding window rate limiting across serverless invocations within an instance
const memoryRateLimitStore = new Map<string, RateLimitRecord>();

// Clean up expired records every 5 minutes to prevent memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of memoryRateLimitStore.entries()) {
      if (record.resetAt <= now) {
        memoryRateLimitStore.delete(key);
      }
    }
  }, 300000);
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Serverless-compatible sliding window rate limiter
 * @param identifier Client IP or identifier
 * @param limit Maximum allowed requests in window
 * @param windowMs Window duration in milliseconds (default: 60,000ms / 1 min)
 */
export async function checkRateLimit(
  identifier: string,
  limit: number = 60,
  windowMs: number = 60000
): Promise<RateLimitResult> {
  const now = Date.now();
  const key = `rl:${identifier}`;

  let record = memoryRateLimitStore.get(key);

  if (!record || record.resetAt <= now) {
    record = {
      count: 1,
      resetAt: now + windowMs,
    };
    memoryRateLimitStore.set(key, record);
    return {
      success: true,
      limit,
      remaining: limit - 1,
      reset: Math.ceil(record.resetAt / 1000),
    };
  }

  record.count += 1;
  const remaining = Math.max(0, limit - record.count);
  const success = record.count <= limit;

  return {
    success,
    limit,
    remaining,
    reset: Math.ceil(record.resetAt / 1000),
  };
}
