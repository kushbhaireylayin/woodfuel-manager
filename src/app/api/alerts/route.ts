import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/alerts - Get all alerts for current user
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const alerts = await prisma.alert.findMany({
      where: { userId: parseInt(session.user.id) },
      orderBy: { createdAt: "desc" },
      take: 20
    })

    return NextResponse.json(alerts)
  } catch (error) {
    console.error("GET /api/alerts error:", error)
    return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 })
  }
}

// POST /api/alerts - Create a new alert
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    
    const alert = await prisma.alert.create({
      data: {
        type: body.type,
        message: body.message,
        userId: parseInt(session.user.id)
      }
    })

    return NextResponse.json(alert)
  } catch (error) {
    console.error("POST /api/alerts error:", error)
    return NextResponse.json({ error: "Failed to create alert" }, { status: 500 })
  }
}

// PUT /api/alerts - Mark an alert as read
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    
    await prisma.alert.update({
      where: { id: body.id },
      data: { isRead: true }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("PUT /api/alerts error:", error)
    return NextResponse.json({ error: "Failed to update alert" }, { status: 500 })
  }
}