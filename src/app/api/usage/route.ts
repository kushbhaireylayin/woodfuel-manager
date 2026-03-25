import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { sendEmail, formatLowStockEmail, formatCriticalStockEmail } from "@/lib/email"

// GET /api/usage - Get all usage logs
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const logs = await prisma.usageLog.findMany({
      include: {
        woodBatch: {
          select: { batchCode: true, woodType: true }
        },
        user: {
          select: { name: true }
        }
      },
      orderBy: { usedAt: "desc" },
      take: 50
    })

    return NextResponse.json(logs)
  } catch (error) {
    console.error("GET /api/usage error:", error)
    return NextResponse.json({ error: "Failed to fetch usage logs" }, { status: 500 })
  }
}

// POST /api/usage - Create new usage log
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { batchId, volumeUsed, mealType, notes } = body

    // Validate required fields
    if (!batchId || !volumeUsed || !mealType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if enough wood is available
    const batch = await prisma.woodBatch.findUnique({
      where: { id: parseInt(batchId) }
    })

    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 })
    }

    if (batch.volume < parseFloat(volumeUsed)) {
      return NextResponse.json({ error: "Insufficient wood volume" }, { status: 400 })
    }

    // Create usage log
    const usageLog = await prisma.usageLog.create({
      data: {
        batchId: parseInt(batchId),
        usedById: parseInt(session.user.id),
        volumeUsed: parseFloat(volumeUsed),
        mealType,
        notes: notes || null
      }
    })

    // Update wood batch volume
    const newVolume = batch.volume - parseFloat(volumeUsed)
    await prisma.woodBatch.update({
      where: { id: parseInt(batchId) },
      data: {
        volume: newVolume,
        currentStatus: newVolume <= 0 ? "DEPLETED" : batch.currentStatus === "GREEN" ? "IN_USE" : batch.currentStatus
      }
    })

    // ========== STOCK ALERT CHECKER ==========
    await checkStockLevels()
    // =========================================

    return NextResponse.json(usageLog)
  } catch (error) {
    console.error("POST /api/usage error:", error)
    return NextResponse.json({ error: "Failed to create usage log" }, { status: 500 })
  }
}

// Function to check stock levels and create alerts
async function checkStockLevels() {
  try {
    console.log("[DEBUG] Running stock level check...")
    
    // Get all wood batches with volume > 0
    const allBatches = await prisma.woodBatch.findMany({
      where: { volume: { gt: 0 } }
    })
    
    const totalStock = allBatches.reduce((sum, batch) => sum + batch.volume, 0)
    console.log(`[DEBUG] Total stock: ${totalStock} kg`)
    
    // Get admin user (user with role SUPER_ADMIN or id 1)
    const adminUser = await prisma.user.findFirst({
      where: { role: "SUPER_ADMIN" }
    })
    
    if (!adminUser) {
      console.log("[DEBUG] No admin user found")
      return
    }
    
    // Get last 7 days usage for average calculation
    const last7Days = await prisma.usageLog.findMany({
      where: {
        usedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      }
    })
    
    // LOW STOCK ALERT (below 100 kg)
    if (totalStock < 100 && totalStock > 0) {
      console.log(`[DEBUG] Stock is low: ${totalStock} kg.`)
      
      // Check if we already have an unread alert
      const existingAlert = await prisma.alert.findFirst({
        where: {
          type: "LOW_STOCK",
          isRead: false
        }
      })
      
      // Check if we've already sent email for this stock level
      const existingEmailSent = await prisma.alert.findFirst({
        where: {
          type: "LOW_STOCK",
          message: { contains: `Only ${Math.round(totalStock)} kg` }
        }
      })
      
      if (!existingAlert) {
        console.log(`[DEBUG] Creating new low stock alert...`)
        
        // Create database alert
        await prisma.alert.create({
          data: {
            type: "LOW_STOCK",
            message: `⚠️ Low stock alert! Only ${Math.round(totalStock)} kg of wood remaining. Consider cutting new wood soon.`,
            userId: adminUser.id
          }
        })
      }
      
      // Send email if we haven't sent one for this stock level
      if (!existingEmailSent) {
        console.log(`[DEBUG] Sending low stock email...`)
        
        const avgDailyUsage = last7Days.length > 0 
          ? last7Days.reduce((sum, log) => sum + log.volumeUsed, 0) / 7 
          : 10
        
        const emailResult = await sendEmail({
          to: process.env.NOTIFY_EMAIL || adminUser.email,
          subject: `⚠️ Low Stock Alert - WoodFueel Manager`,
          html: formatLowStockEmail(totalStock, avgDailyUsage)
        })
        
        console.log(`[DEBUG] Email send result: ${emailResult ? "SUCCESS" : "FAILED"}`)
      } else {
        console.log(`[DEBUG] Email already sent for this stock level, skipping...`)
      }
    }
    
    // CRITICAL STOCK ALERT (below 50 kg)
    if (totalStock < 50 && totalStock > 0) {
      console.log(`[DEBUG] Stock is critical: ${totalStock} kg.`)
      
      // Check if we already have an unread alert
      const existingAlert = await prisma.alert.findFirst({
        where: {
          type: "CRITICAL",
          isRead: false
        }
      })
      
      // Check if we've already sent email for this stock level
      const existingEmailSent = await prisma.alert.findFirst({
        where: {
          type: "CRITICAL",
          message: { contains: `Only ${Math.round(totalStock)} kg` }
        }
      })
      
      if (!existingAlert) {
        console.log(`[DEBUG] Creating new critical alert...`)
        
        // Create database alert
        await prisma.alert.create({
          data: {
            type: "CRITICAL",
            message: `🔴 CRITICAL: Only ${Math.round(totalStock)} kg of wood left! Immediate action required!`,
            userId: adminUser.id
          }
        })
      }
      
      // Send email if we haven't sent one for this stock level
      if (!existingEmailSent) {
        console.log(`[DEBUG] Sending critical email...`)
        
        const emailResult = await sendEmail({
          to: process.env.NOTIFY_EMAIL || adminUser.email,
          subject: `🔴 CRITICAL - Immediate Action Required!`,
          html: formatCriticalStockEmail(totalStock)
        })
        
        console.log(`[DEBUG] Critical email send result: ${emailResult ? "SUCCESS" : "FAILED"}`)
      } else {
        console.log(`[DEBUG] Critical email already sent, skipping...`)
      }
    }
    
    // AUTO-SUGGEST based on daily usage (last 7 days)
    if (last7Days.length > 0) {
      const avgDailyUsage = last7Days.reduce((sum, log) => sum + log.volumeUsed, 0) / 7
      console.log(`[DEBUG] Average daily usage: ${avgDailyUsage.toFixed(2)} kg/day`)
      
      if (avgDailyUsage > 0 && totalStock / avgDailyUsage < 5) {
        const daysRemaining = Math.round(totalStock / avgDailyUsage)
        console.log(`[DEBUG] Days remaining: ${daysRemaining}. Creating info alert...`)
        
        const existingAlert = await prisma.alert.findFirst({
          where: {
            type: "INFO",
            isRead: false,
            message: { contains: "days of wood left" }
          }
        })
        
        if (!existingAlert) {
          await prisma.alert.create({
            data: {
              type: "INFO",
              message: `📊 Based on usage (${Math.round(avgDailyUsage)} kg/day), you have ${daysRemaining} days of wood left. Consider cutting new wood soon.`,
              userId: adminUser.id
            }
          })
          console.log(`[DEBUG] Info alert created`)
        }
      }
    }
    
    console.log("[DEBUG] Stock level check completed")
  } catch (error) {
    console.error("[DEBUG] Error checking stock levels:", error)
  }
}