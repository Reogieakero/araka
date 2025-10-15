"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Edit, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { Official, OfficialStatus } from "@/lib/types"
import { addActivityLog } from "@/lib/activity-log"

const statuses: OfficialStatus[] = ["On Duty", "On Leave", "On Site"]

const statusColors: Record<OfficialStatus, string> = {
  "On Duty": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  "On Leave": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  "On Site": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
}

export function ManageOfficials() {
  const [officials, setOfficials] = useState<Official[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    position: "",
    contact: "",
    status: "" as OfficialStatus,
  })

  useEffect(() => {
    fetchOfficials()
  }, [])

  const fetchOfficials = async () => {
    try {
      const response = await fetch("/api/officials")
      const data = await response.json()
      setOfficials(data)
    } catch (error) {
      console.error("[v0] Failed to fetch officials:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (official: Official) => {
    setFormData({
      name: official.name,
      position: official.position,
      contact: official.contact,
      status: official.status,
    })
    setEditingId(official.id)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const response = await fetch("/api/officials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, id: editingId }),
      })

      if (response.ok) {
        toast({
          title: "Official Updated",
          description: "Changes saved successfully",
        })
        addActivityLog("UPDATE_OFFICIAL", `Updated official: ${formData.name}`)
        setEditingId(null)
        fetchOfficials()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update official",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Manage Officials</h2>
        <p className="text-muted-foreground">Update official information and status</p>
      </div>

      {editingId && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Official</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Input
                    id="position"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contact">Contact</Label>
                  <Input
                    id="contact"
                    type="tel"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value as OfficialStatus })}
                    required
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit">Update</Button>
                <Button type="button" variant="outline" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {officials.map((official) => (
          <Card key={official.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg mb-1">{official.name}</CardTitle>
                  <p className="text-sm text-muted-foreground mb-2">{official.position}</p>
                  <p className="text-sm font-medium mb-2">{official.contact}</p>
                  <Badge className={statusColors[official.status]}>{official.status}</Badge>
                </div>
                <Button size="sm" variant="outline" onClick={() => handleEdit(official)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  )
}
