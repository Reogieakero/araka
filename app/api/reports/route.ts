import { NextResponse } from "next/server"
import { dataStore } from "@/lib/data-store"
import { broadcastEvent } from "@/lib/event-broadcaster"

export async function GET() {
  return NextResponse.json(dataStore.reports)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const newReport = {
      id: Date.now().toString(),
      ...body,
      status: "Pending" as const,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    dataStore.reports.push(newReport)
    await broadcastEvent("reports", {
      action: "created",
      data: newReport,
    })
    return NextResponse.json(newReport, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create report" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const index = dataStore.reports.findIndex((r) => r.id === body.id)
    if (index === -1) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 })
    }
    dataStore.reports[index] = {
      ...dataStore.reports[index],
      ...body,
      updatedAt: new Date().toISOString(),
    }
    await broadcastEvent("reports", {
      action: "updated",
      data: dataStore.reports[index],
    })
    return NextResponse.json(dataStore.reports[index])
  } catch (error) {
    return NextResponse.json({ error: "Failed to update report" }, { status: 500 })
  }
}
