"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Phone, Shield, Flame, Heart, AlertTriangle } from "lucide-react"
import type { Hotline } from "@/lib/types"
import { useRealtime } from "@/hooks/use-realtime"

const departmentIcons: Record<string, React.ReactNode> = {
  "Emergency Services": <AlertTriangle className="h-6 w-6" />,
  Police: <Shield className="h-6 w-6" />,
  Fire: <Flame className="h-6 w-6" />,
  Health: <Heart className="h-6 w-6" />,
  "Disaster Response": <AlertTriangle className="h-6 w-6" />,
}

export function HotlinesContent() {
  const [hotlines, setHotlines] = useState<Hotline[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHotlines()
  }, [])

  const fetchHotlines = async () => {
    try {
      const response = await fetch("/api/hotlines")
      const data = await response.json()
      setHotlines(data)
    } catch (error) {
      console.error("[v0] Failed to fetch hotlines:", error)
    } finally {
      setLoading(false)
    }
  }

  useRealtime({
    eventTypes: ["hotline:updated"],
    onUpdate: (data) => {
      console.log("[v0] Received hotline update:", data)
      fetchHotlines()
    },
  })

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4 mb-2" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="h-10 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-8">
          <p className="text-sm text-center">
            <strong>Emergency Notice:</strong> For life-threatening emergencies, call 911 or your local emergency number
            immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {hotlines.map((hotline) => (
            <Card key={hotline.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10 text-destructive flex-shrink-0">
                    {departmentIcons[hotline.department] || <Phone className="h-6 w-6" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg mb-1">{hotline.name}</CardTitle>
                    <CardDescription className="text-sm">{hotline.department}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {hotline.description && <p className="text-sm text-muted-foreground">{hotline.description}</p>}
                <Button asChild className="w-full" size="lg">
                  <a href={`tel:${hotline.number}`}>
                    <Phone className="h-4 w-4 mr-2" />
                    {hotline.number}
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
