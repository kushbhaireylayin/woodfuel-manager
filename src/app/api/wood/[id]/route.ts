import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// DELETE /api/wood/[id] - Delete a wood batch and its related usage logs
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const batchId = parseInt(id)
    
    console.log(`[DEBUG] Attempting to delete batch ID: ${batchId}`)
    
    // Check if batch exists
    const batch = await prisma.woodBatch.findUnique({
      where: { id: batchId }
    })
    
    if (!batch) {
      console.log(`[DEBUG] Batch not found: ${batchId}`)
      return NextResponse.json({ error: "Batch not found" }, { status: 404 })
    }
    
    console.log(`[DEBUG] Found batch: ${batch.batchCode}, deleting...`)
    
    // FIRST: Delete all usage logs related to this batch
    const deletedLogs = await prisma.usageLog.deleteMany({
      where: { batchId: batchId }
    })
    console.log(`[DEBUG] Deleted ${deletedLogs.count} usage logs related to this batch`)
    
    // THEN: Delete the batch
    await prisma.woodBatch.delete({
      where: { id: batchId }
    })
    
    console.log(`[DEBUG] Batch deleted successfully: ${batch.batchCode}`)
    
    return NextResponse.json({ 
      success: true, 
      message: "Batch deleted successfully",
      deletedLogs: deletedLogs.count
    })
  } catch (error) {
    console.error("[DEBUG] DELETE /api/wood/[id] error:", error)
    return NextResponse.json({ 
      error: "Failed to delete wood batch: " + error.message 
    }, { status: 500 })
  }
}