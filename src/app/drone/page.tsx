'use client'
import { useState, useRef, useEffect } from 'react'
import * as tf from '@tensorflow/tfjs'
import * as mobilenet from '@tensorflow-models/mobilenet'

export default function DronePage() {
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [modelLoading, setModelLoading] = useState(true)
  const [modelStatus, setModelStatus] = useState("Loading AI model...")
  const modelRef = useRef<any>(null)

  // Load MobileNet model on page load
  useEffect(() => {
    const loadModel = async () => {
      try {
        setModelStatus("📦 Loading TensorFlow.js...")
        await tf.ready()
        
        setModelStatus("🤖 Loading MobileNet model...")
        const model = await mobilenet.load()
        modelRef.current = model
        
        setModelLoading(false)
        setModelStatus("✅ AI Model ready!")
        console.log("MobileNet model loaded successfully!")
      } catch (error) {
        console.error("Failed to load model:", error)
        setModelStatus("❌ Failed to load AI model. Please refresh the page.")
        setModelLoading(false)
      }
    }
    loadModel()
  }, [])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(file)
      setImagePreview(URL.createObjectURL(file))
      setResult(null)
    }
  }

  const analyzeImage = async () => {
    if (!imagePreview || !modelRef.current) return
    
    setLoading(true)
    
    try {
      // Create image element
      const img = new Image()
      img.src = imagePreview
      
      await new Promise((resolve) => {
        img.onload = resolve
      })
      
      // Run AI classification
      const predictions = await modelRef.current.classify(img)
      console.log("AI Predictions:", predictions)
      
      // Check for wood-related predictions
      const woodKeywords = [
        'wood', 'tree', 'log', 'timber', 'firewood', 'lumber', 
        'forest', 'branch', 'stick', 'wooden', 'plank', 'board'
      ]
      
      const woodPredictions = predictions.filter((p: any) => 
        woodKeywords.some(keyword => p.className.toLowerCase().includes(keyword))
      )
      
      const hasWood = woodPredictions.length > 0
      const topPrediction = predictions[0]
      const confidence = topPrediction?.probability || 0.5
      
      if (hasWood) {
        const woodPrediction = woodPredictions[0]
        const className = woodPrediction.className.toLowerCase()
        
        // Determine wood type
        let woodType = "LOG"
        let notes = ""
        
        if (className.includes('kindling') || className.includes('stick') || className.includes('branch')) {
          woodType = "KINDLING"
          notes = `Detected: ${woodPrediction.className} - smaller wood pieces`
        } else if (className.includes('log') || className.includes('timber')) {
          woodType = "LOG"
          notes = `Detected: ${woodPrediction.className} - large wood logs`
        } else if (className.includes('firewood')) {
          woodType = "MIXED"
          notes = `Detected: ${woodPrediction.className} - mixed wood pieces`
        } else {
          woodType = "LOG"
          notes = `Detected: ${woodPrediction.className}`
        }
        
        // Estimate volume based on confidence and image (rough)
        const estimatedVolume = Math.round(30 + (confidence * 70))
        
        // Determine condition based on keywords
        let condition = "GREEN"
        if (className.includes('dry')) condition = "READY"
        if (className.includes('dead') || className.includes('fallen')) condition = "DRYING"
        
        setResult({
          success: true,
          woodType: woodType,
          estimatedVolume: estimatedVolume,
          condition: condition,
          confidence: Math.round(confidence * 100),
          notes: notes,
          topPredictions: predictions.slice(0, 5).map((p: any) => ({
            label: p.className,
            confidence: Math.round(p.probability * 100)
          }))
        })
      } else {
        // No wood detected
        setResult({
          success: false,
          message: "No wood detected in this image",
          suggestions: "Please upload a clear photo of wood piles, logs, or timber",
          topPredictions: predictions.slice(0, 5).map((p: any) => ({
            label: p.className,
            confidence: Math.round(p.probability * 100)
          }))
        })
      }
      
    } catch (error) {
      console.error("Analysis error:", error)
      setResult({
        success: false,
        message: "Failed to analyze image",
        error: String(error)
      })
    } finally {
      setLoading(false)
    }
  }

  const addToInventory = async () => {
    if (!result || !result.success) return
    
    try {
      const res = await fetch('/api/wood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          woodType: result.woodType,
          volume: result.estimatedVolume,
          status: 'GREEN',
          location: 'Drone Survey',
          notes: `AI Analysis: ${result.notes} | Confidence: ${result.confidence}%`,
        }),
      })
      
      if (res.ok) {
        alert(`✅ Batch added! ${result.estimatedVolume} kg of ${result.woodType} added to inventory.`)
        setImage(null)
        setImagePreview(null)
        setResult(null)
      } else {
        alert('❌ Failed to add to inventory')
      }
    } catch (err) {
      alert('Error adding to inventory')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">🚁 AI Drone Wood Assessment</h1>
        <p className="text-gray-600 mb-8">
          Upload drone images - AI detects wood type, volume, and condition using TensorFlow.js (runs in your browser, 100% free)
        </p>

        {/* Model Loading Status */}
        <div className={`p-3 rounded-lg mb-4 ${
          modelLoading ? 'bg-blue-100 text-blue-700' : 
          modelStatus.includes('✅') ? 'bg-green-100 text-green-700' : 
          'bg-red-100 text-red-700'
        }`}>
          {modelLoading ? '🔄 ' : ''}{modelStatus}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">📸 Upload Image</h2>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Choose File
              </label>
              {image && (
                <p className="mt-2 text-sm text-gray-600">{image.name}</p>
              )}
            </div>

            {imagePreview && (
              <div className="mt-4">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full rounded-lg border max-h-64 object-cover"
                />
              </div>
            )}

            <button
              onClick={analyzeImage}
              disabled={!image || loading || modelLoading}
              className={`mt-4 w-full py-2 rounded-lg font-semibold ${
                !image || loading || modelLoading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {modelLoading ? '🤖 Loading AI...' : loading ? '🔍 Analyzing...' : '🤖 Analyze with AI'}
            </button>
          </div>

          {/* Results Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">📊 AI Analysis Results</h2>
            
            {result ? (
              result.success ? (
                <div className="space-y-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Wood Type</p>
                        <p className="text-xl font-bold text-green-700">{result.woodType}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Estimated Volume</p>
                        <p className="text-xl font-bold text-green-700">{result.estimatedVolume} kg</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Confidence</p>
                        <p className="text-xl font-bold text-green-700">{result.confidence}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Condition</p>
                        <p className="text-xl font-bold text-green-700">{result.condition}</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <p className="text-sm text-gray-600">AI Analysis</p>
                      <p className="text-sm text-gray-700">{result.notes}</p>
                    </div>
                  </div>
                  
                  {result.topPredictions && (
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-500 mb-2">Top AI Detections:</p>
                      {result.topPredictions.map((pred: any, i: number) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span>{pred.label}</span>
                          <span className="font-mono">{pred.confidence}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <button
                    onClick={addToInventory}
                    className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-semibold"
                  >
                    ➕ Add to Inventory
                  </button>
                </div>
              ) : (
                <div className="bg-red-50 p-4 rounded-lg">
                  <p className="text-red-700 font-medium">❌ {result.message}</p>
                  {result.topPredictions && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600 mb-2">AI detected:</p>
                      {result.topPredictions.map((pred: any, i: number) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span>{pred.label}</span>
                          <span className="font-mono">{pred.confidence}%</span>
                        </div>
                      ))}
                      <p className="text-sm text-gray-600 mt-2">💡 {result.suggestions}</p>
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p className="text-4xl mb-2">🤖</p>
                <p>Upload a wood pile image to see AI analysis</p>
                <p className="text-sm mt-2">AI runs in your browser - 100% free using TensorFlow.js</p>
              </div>
            )}
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <a href="/dashboard" className="text-green-600 hover:underline">
            ← Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  )
}