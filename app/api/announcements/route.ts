import { NextResponse } from "next/server"
import { dataStore } from "@/lib/data-store"
import { broadcastEvent } from "@/lib/event-broadcaster"

export async function GET() {
  return NextResponse.json(dataStore.announcements)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const newAnnouncement = {
      id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
    }
    dataStore.announcements.unshift(newAnnouncement)
    await broadcastEvent("announcements", {
      action: "created",
      data: newAnnouncement,
    })
    return NextResponse.json(newAnnouncement, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create announcement" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const index = dataStore.announcements.findIndex((a) => a.id === body.id)
    if (index === -1) {
      return NextResponse.json({ error: "Announcement not found" }, { status: 404 })
    }
    dataStore.announcements[index] = { ...dataStore.announcements[index], ...body }
    await broadcastEvent("announcements", {
      action: "updated",
      data: dataStore.announcements[index],
    })
    return NextResponse.json(dataStore.announcements[index])
  } catch (error) {
    return NextResponse.json({ error: "Failed to update announcement" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 })
    }
    const index = dataStore.announcements.findIndex((a) => a.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "Announcement not found" }, { status: 404 })
    }
    dataStore.announcements.splice(index, 1)
    await broadcastEvent("announcements", {
      action: "deleted",
      id,
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete announcement" }, { status: 500 })
  }
}
