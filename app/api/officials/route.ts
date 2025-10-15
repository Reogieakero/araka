import { NextResponse } from "next/server"
import { dataStore } from "@/lib/data-store"
import { broadcastEvent } from "@/lib/event-broadcaster"

export async function GET() {
  return NextResponse.json(dataStore.officials)
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const index = dataStore.officials.findIndex((o) => o.id === body.id)
    if (index === -1) {
      return NextResponse.json({ error: "Official not found" }, { status: 404 })
    }
    dataStore.officials[index] = { ...dataStore.officials[index], ...body }
    await broadcastEvent("officials", {
      action: "updated",
      data: dataStore.officials[index],
    })
    return NextResponse.json(dataStore.officials[index])
  } catch (error) {
    return NextResponse.json({ error: "Failed to update official" }, { status: 500 })
  }
}
