"use client"

import { useEffect, useRef, useCallback } from "react"

interface RealtimeOptions {
  onUpdate?: (data: any) => void
  eventTypes?: string[]
}

export function useRealtime({ onUpdate, eventTypes }: RealtimeOptions = {}) {
  const eventSourceRef = useRef<EventSource | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>()
  const reconnectAttempts = useRef(0)
  const maxReconnectAttempts = 5

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      return
    }

    try {
      const eventSource = new EventSource("/api/events")
      eventSourceRef.current = eventSource

      eventSource.onopen = () => {
        console.log("[v0] Real-time connection established")
        reconnectAttempts.current = 0
      }

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)

          // Filter by event types if specified
          if (eventTypes && eventTypes.length > 0) {
            if (eventTypes.includes(data.type)) {
              onUpdate?.(data)
            }
          } else {
            onUpdate?.(data)
          }
        } catch (error) {
          console.error("[v0] Error parsing SSE data:", error)
        }
      }

      eventSource.onerror = () => {
        console.error("[v0] Real-time connection error")
        eventSource.close()
        eventSourceRef.current = null

        // Attempt to reconnect with exponential backoff
        if (reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000)
          reconnectAttempts.current++

          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`[v0] Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})...`)
            connect()
          }, delay)
        }
      }
    } catch (error) {
      console.error("[v0] Error creating EventSource:", error)
    }
  }, [onUpdate, eventTypes])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
    }
  }, [])

  useEffect(() => {
    connect()
    return () => disconnect()
  }, [connect, disconnect])

  return { disconnect, reconnect: connect }
}
