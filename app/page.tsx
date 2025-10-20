"use client"

import { useRef, useState, useEffect, useCallback } from "react"
import { HandGestureClassifier } from "@/components/hand-gesture-classifier"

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
  "Love You 🤟"
]

// Function to get a random gesture different from current
const getRandomGesture = (currentGesture: string): string => {
  const availableGestures = ALL_GESTURES.filter(gesture => gesture !== currentGesture)
  return availableGestures[Math.floor(Math.random() * availableGestures.length)]
}

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gesture, setGesture] = useState("")
  const [confidence, setConfidence] = useState(0)
  const [isDetecting, setIsDetecting] = useState(false)
  const [currentTarget, setCurrentTarget] = useState("")

  useEffect(() => {
    // Set the initial gesture on the client-side to avoid hydration mismatch
    setCurrentTarget(
      ALL_GESTURES[Math.floor(Math.random() * ALL_GESTURES.length)]
    )
  }, [])
  const [isSuccess, setIsSuccess] = useState(false)
  const [isIncorrect, setIsIncorrect] = useState(false)
  const [completedGestures, setCompletedGestures] = useState<string[]>([])
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const successTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const gestureTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Initialize webcam
    const initWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 320, height: 240 },
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      } catch (error) {
        console.error("Error accessing webcam:", error)
      }
    }

    initWebcam()

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
        tracks.forEach((track) => track.stop())
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current)
      }
      if (gestureTimeoutRef.current) {
        clearTimeout(gestureTimeoutRef.current)
      }
    }
  }, [])

  const captureAndSendFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return

    const canvas = canvasRef.current
    const video = videoRef.current
    const ctx = canvas.getContext('2d')

    if (!ctx) return

    // Set canvas size to match video
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // Draw current video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Convert to base64
    const base64Image = canvas.toDataURL('image/jpeg', 0.8)

    try {
      const apiUrl = process.env.NODE_ENV === 'production'
        ? '/api/classify'
        : 'http://localhost:5001/classify'

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: base64Image, target_gesture: currentTarget }),
      })

      if (response.ok) {
        const data = await response.json()
        setGesture(data.gesture)
        setConfidence(data.confidence)

        // Check if detected gesture matches target
        if (data.gesture === currentTarget && data.confidence >= 0.85) {
          if (!isSuccess) {
            setIsSuccess(true)
            setIsIncorrect(false)
            setCompletedGestures(prev => [...prev, currentTarget])

            // Stop the detection interval while showing success
            if (intervalRef.current) clearInterval(intervalRef.current)

            // Move to a new random gesture after 2 seconds
            successTimeoutRef.current = setTimeout(() => {
              const nextGesture = getRandomGesture(currentTarget)
              setCurrentTarget(nextGesture)
              setIsSuccess(false)
              // Restart detection interval
              if (isDetecting) {
                intervalRef.current = setInterval(captureAndSendFrame, 500)
              }
            }, 2000)
          }
        } else {
          // Reset success state immediately when any other gesture is detected
          setIsSuccess(false)
        }
      } else {
        console.error('Server responded with error:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Error sending frame:', error)
      // Don't throw the error, just log it to prevent the interval from stopping
    }
  }, [currentTarget, isSuccess, isDetecting])

  const handleStartClick = () => {
    if (isDetecting) {
      // Stop detection
      setIsDetecting(false)
      setIsSuccess(false)
      setIsIncorrect(false)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current)
        successTimeoutRef.current = null
      }
      if (gestureTimeoutRef.current) {
        clearTimeout(gestureTimeoutRef.current)
        gestureTimeoutRef.current = null
      }
    } else {
      // Start detection
      setIsDetecting(true)
      setIsSuccess(false)
      setIsIncorrect(false)
      setCompletedGestures([])
      setCurrentTarget(
        ALL_GESTURES[Math.floor(Math.random() * ALL_GESTURES.length)]
      )
      // Send frames every 500ms
      intervalRef.current = setInterval(captureAndSendFrame, 500)
    }
  }

  return (
    <>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <HandGestureClassifier
        webcamRef={videoRef}
        gesture={gesture}
        confidence={confidence}
        onStartClick={handleStartClick}
        isDetecting={isDetecting}
        targetGesture={currentTarget}
        isSuccess={isSuccess}
        isIncorrect={isIncorrect}
        completedGestures={completedGestures}
      />
    </>
  )
}
