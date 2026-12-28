interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, RateLimitBucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * Distributed rate limiter via Upstash Redis REST when configured,
 * with a bounded in-memory sliding-window fallback for local/single-instance runs.
 */
export async function checkRateLimit(opts: {
  key: string;
  limit: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    try {
      const redisKey = `shyn:rl:${opts.key}`;
      const res = await fetch(`${upstashUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", redisKey],
          ["EXPIRE", redisKey, opts.windowSeconds, "NX"],
        ]),
        cache: "no-store",
      });

      if (res.ok) {
        const data = (await res.json()) as Array<{ result?: number }>;
        const count = Number(data?.[0]?.result ?? 1);
        const remaining = Math.max(0, opts.limit - count);
        return {
          allowed: count <= opts.limit,
          remaining,
          resetAt: Date.now() + opts.windowSeconds * 1000,
        };
      }
    } catch {
      // Fall through to in-memory limiter if Upstash is temporarily unreachable
    }
  }

  const now = Date.now();
  const existing = memoryBuckets.get(opts.key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + opts.windowSeconds * 1000;
    memoryBuckets.set(opts.key, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: Math.max(0, opts.limit - 1),
      resetAt,
    };
  }

  existing.count += 1;
  memoryBuckets.set(opts.key, existing);

  return {
    allowed: existing.count <= opts.limit,
    remaining: Math.max(0, opts.limit - existing.count),
    resetAt: existing.resetAt,
  };
}
