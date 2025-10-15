import { NextResponse } from "next/server"
import { dataStore } from "@/lib/data-store"
import { broadcastEvent } from "@/lib/event-broadcaster"

export async function GET() {
  return NextResponse.json(dataStore.documentApplications)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const newApplication = {
      id: Date.now().toString(),
      ...body,
      status: "Pending" as const,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    dataStore.documentApplications.push(newApplication)
    await broadcastEvent("applications", {
      action: "created",
      data: newApplication,
    })
    return NextResponse.json(newApplication, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create application" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const index = dataStore.documentApplications.findIndex((a) => a.id === body.id)
    if (index === -1) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }
    dataStore.documentApplications[index] = {
      ...dataStore.documentApplications[index],
      ...body,
      updatedAt: new Date().toISOString(),
    }
    await broadcastEvent("applications", {
      action: "updated",
      data: dataStore.documentApplications[index],
    })
    return NextResponse.json(dataStore.documentApplications[index])
  } catch (error) {
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 })
  }
}
