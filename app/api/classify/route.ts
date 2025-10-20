import { NextRequest, NextResponse } from 'next/server'

// Mock gesture classification since MediaPipe is not available
const ALL_GESTURES = [
  "Thumbs Up 👍",
  "Peace ✌️",
  "Okay 👌",
  "Rock 🤘",
  "Stop ✋",
  "Point ☝️",
  "Fist ✊",
  "Wave 👋",
  "Call Me 🤙",
  "Clap 👏",
  "Crossed Fingers 🤞",
  "Love You 🤟",
  "No Hand"
]

function decodeBase64Image(base64String: string) {
  try {
    // Remove data URL prefix if present
    if (base64String.includes(',')) {
      base64String = base64String.split(',')[1]
    }

    // For Vercel deployment, we'll just validate the base64 string
    // Real image processing would require additional setup
    const imageData = Buffer.from(base64String, 'base64')

    // Basic validation - check if it's a valid base64 image
    if (imageData.length === 0) {
      return null
    }

    return imageData
  } catch (error) {
    console.error('Error decoding image:', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const { image, target_gesture } = await request.json()

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    // Decode image (though we won't use it for mock classification)
    const decodedImage = decodeBase64Image(image)
    if (!decodedImage) {
      return NextResponse.json({ error: 'Invalid image data' }, { status: 400 })
    }

    // Mock classification logic
    const gestures = ALL_GESTURES
    let gesture: string
    let confidence: number

    if (target_gesture && Math.random() < 0.8) { // 80% chance to be "correct"
      gesture = target_gesture
      confidence = Math.random() * 0.2 + 0.88 // 0.88 to 1.08, but we'll cap it
      confidence = Math.min(confidence, 0.99)
    } else {
      // 20% chance to detect a random (potentially incorrect) gesture
      const possibleGestures = gestures.filter(g => g !== target_gesture)
      gesture = possibleGestures[Math.floor(Math.random() * possibleGestures.length)]
      confidence = Math.random() * 0.24 + 0.60 // 0.60 to 0.84
    }

    console.log(`Detected gesture: ${gesture}, confidence: ${confidence}`)

    return NextResponse.json({
      gesture,
      confidence: Math.round(confidence * 100) / 100
    })

  } catch (error) {
    console.error('Error in classify endpoint:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}