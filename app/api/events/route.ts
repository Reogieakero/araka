import type { NextRequest } from "next/server"
import { eventEmitter } from "@/lib/event-emitter"
import { getRedisClient, isRedisAvailable } from "@/lib/redis-client"

// Store for SSE connections
const connections = new Set<ReadableStreamDefaultController>()

export const runtime = "edge"

export async function GET(request: NextRequest) {
  const stream = new ReadableStream({
    start(controller) {
      connections.add(controller)

      // Send initial connection message
      const data = `data: ${JSON.stringify({ type: "connected", message: "Connected to real-time updates" })}\n\n`
      controller.enqueue(new TextEncoder().encode(data))

      const handleUpdate = (eventData: any) => {
        try {
          const data = `data: ${JSON.stringify(eventData)}\n\n`
          controller.enqueue(new TextEncoder().encode(data))
        } catch (error) {
          console.error("[v0] Error sending SSE:", error)
        }
      }

      // Listen to in-memory events (for local development)
      eventEmitter.on("announcement:updated", handleUpdate)
      eventEmitter.on("hotline:updated", handleUpdate)
      eventEmitter.on("official:updated", handleUpdate)
      eventEmitter.on("application:updated", handleUpdate)
      eventEmitter.on("report:updated", handleUpdate)

      let redisSubscription: any = null
      if (isRedisAvailable()) {
        const redis = getRedisClient()
        if (redis) {
          // Poll Redis for messages (Upstash REST API doesn't support native pub/sub)
          const pollRedis = async () => {
            try {
              const channels = [
                "barangay:announcements",
                "barangay:hotlines",
                "barangay:officials",
                "barangay:applications",
                "barangay:reports",
              ]
              for (const channel of channels) {
                const messages = await redis.lrange(`${channel}:messages`, 0, -1)
                if (messages && messages.length > 0) {
                  for (const message of messages) {
                    try {
                      const parsed = JSON.parse(message as string)
                      handleUpdate(parsed)
                    } catch (e) {
                      console.error("[v0] Error parsing Redis message:", e)
                    }
                  }
                  // Clear processed messages
                  await redis.del(`${channel}:messages`)
                }
              }
            } catch (error) {
              console.error("[v0] Redis polling error:", error)
            }
          }

          // Poll every 2 seconds
          redisSubscription = setInterval(pollRedis, 2000)
        }
      }

      // Keep-alive ping every 30 seconds
      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(new TextEncoder().encode(": keep-alive\n\n"))
        } catch (error) {
          clearInterval(keepAlive)
        }
      }, 30000)

      request.signal.addEventListener("abort", () => {
        connections.delete(controller)
        clearInterval(keepAlive)
        if (redisSubscription) {
          clearInterval(redisSubscription)
        }
        eventEmitter.off("announcement:updated", handleUpdate)
        eventEmitter.off("hotline:updated", handleUpdate)
        eventEmitter.off("official:updated", handleUpdate)
        eventEmitter.off("application:updated", handleUpdate)
        eventEmitter.off("report:updated", handleUpdate)
        try {
          controller.close()
        } catch (error) {
          // Controller already closed
        }
      })
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}
