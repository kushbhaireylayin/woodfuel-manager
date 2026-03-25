import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

export async function POST(request: Request) {
  try {
    console.log("[DEBUG] Drone API called")
    
    const formData = await request.formData()
    const file = formData.get('image') as File
    
    if (!file) {
      console.log("[DEBUG] No file received")
      return NextResponse.json({ error: 'No image uploaded' }, { status: 400 })
    }

    console.log(`[DEBUG] File received: ${file.name}, size: ${file.size} bytes`)

    // Create uploads folder if it doesn't exist
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    try {
      await mkdir(uploadDir, { recursive: true })
      console.log(`[DEBUG] Uploads folder ready: ${uploadDir}`)
    } catch (err) {
      console.log(`[DEBUG] Uploads folder already exists`)
    }

    // Save the file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const filePath = path.join(uploadDir, file.name)
    await writeFile(filePath, buffer)
    console.log(`[DEBUG] File saved to: ${filePath}`)

    // --- IMPROVED SIMULATION ---
    let woodType = "LOG"
    let estimatedVolume = 50
    let condition = "GREEN"
    let confidence = 0.85
    let notes = "Detected wood pile with good texture"
    
    // Adjust based on file size (larger files might mean more detail)
    const fileSizeMB = file.size / (1024 * 1024)
    console.log(`[DEBUG] File size: ${fileSizeMB.toFixed(2)} MB`)
    
    if (file.size > 2 * 1024 * 1024) { // > 2MB
      estimatedVolume = 75
      confidence = 0.92
      notes = "High resolution image shows detailed wood texture"
    } else if (file.size < 500 * 1024) { // < 500KB
      estimatedVolume = 30
      confidence = 0.65
      notes = "Low resolution image, volume estimate less reliable"
    }
    
    // Check file name for clues
    const fileName = file.name.toLowerCase()
    if (fileName.includes("kindling") || fileName.includes("small")) {
      woodType = "KINDLING"
      estimatedVolume = 20
      notes = "Detected smaller pieces, suitable for kindling"
    } else if (fileName.includes("mixed")) {
      woodType = "MIXED"
      estimatedVolume = 75
      notes = "Detected mix of logs and smaller pieces"
    } else if (fileName.includes("log")) {
      woodType = "LOG"
      estimatedVolume = 50
      notes = "Detected large logs"
    }
    
    // Check for condition hints
    if (fileName.includes("dry")) {
      condition = "READY"
      notes = notes + " Wood appears dry and ready for use"
    } else if (fileName.includes("wet") || fileName.includes("green")) {
      condition = "GREEN"
      notes = notes + " Wood appears fresh/green"
    }
    
    const result = {
      woodType: woodType,
      estimatedVolume: estimatedVolume,
      condition: condition,
      confidence: confidence,
      notes: notes,
      imageFile: file.name,
      fileSize: file.size
    }
    
    console.log("[DEBUG] Analysis result:", result)
    
    return NextResponse.json(result)
    
  } catch (error) {
    console.error("[DEBUG] API Error:", error)
    return NextResponse.json({ error: 'Analysis failed: ' + error.message }, { status: 500 })
  }
}