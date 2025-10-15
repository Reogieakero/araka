import { NextResponse } from "next/server"
import { dataStore } from "@/lib/data-store"
import { broadcastEvent } from "@/lib/event-broadcaster"

export async function GET() {
  return NextResponse.json(dataStore.hotlines)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const newHotline = {
      id: Date.now().toString(),
      ...body,
    }
    dataStore.hotlines.push(newHotline)
    await broadcastEvent("hotlines", {
      action: "created",
      data: newHotline,
    })
    return NextResponse.json(newHotline, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create hotline" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const index = dataStore.hotlines.findIndex((h) => h.id === body.id)
    if (index === -1) {
      return NextResponse.json({ error: "Hotline not found" }, { status: 404 })
    }
    dataStore.hotlines[index] = { ...dataStore.hotlines[index], ...body }
    await broadcastEvent("hotlines", {
      action: "updated",
      data: dataStore.hotlines[index],
    })
    return NextResponse.json(dataStore.hotlines[index])
  } catch (error) {
    return NextResponse.json({ error: "Failed to update hotline" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 })
    }
    const index = dataStore.hotlines.findIndex((h) => h.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "Hotline not found" }, { status: 404 })
    }
    dataStore.hotlines.splice(index, 1)
    await broadcastEvent("hotlines", {
      action: "deleted",
      id,
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete hotline" }, { status: 500 })
  }
}
