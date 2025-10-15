import { getRedisClient, isRedisAvailable } from "./redis-client"
import { eventEmitter } from "./event-emitter"

export type EventType = "announcements" | "hotlines" | "officials" | "applications" | "reports"

export async function broadcastEvent(eventType: EventType, data?: any) {
  console.log("[v0] Broadcasting event:", eventType, data)

  const eventData = { type: eventType, data, timestamp: Date.now() }

  // Always emit to in-memory for local development
  eventEmitter.emit(`${eventType.slice(0, -1)}:updated`, eventData)

  // If Redis is available, publish to Redis for production
  if (isRedisAvailable()) {
    try {
      const redis = getRedisClient()
      if (redis) {
        const channel = `barangay:${eventType}`
        const message = JSON.stringify(eventData)

        // Use Redis list to store messages (Upstash REST API compatible)
        await redis.rpush(`${channel}:messages`, message)

        // Set expiry on the messages list (5 minutes)
        await redis.expire(`${channel}:messages`, 300)

        console.log("[v0] Published to Redis channel:", channel)
      }
    } catch (error) {
      console.error("[v0] Redis publish error:", error)
      // Fallback to in-memory emitter already handled above
    }
  }
}
