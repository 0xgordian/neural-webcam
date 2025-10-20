"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Moon, Sun } from "lucide-react"

interface HandGestureClassifierProps {
  webcamRef: React.RefObject<HTMLVideoElement | null>
  gesture: string
  confidence: number
  onStartClick: () => void
  isDetecting?: boolean
  targetGesture?: string
  isSuccess?: boolean
  isIncorrect?: boolean
  completedGestures?: string[]
}

export function HandGestureClassifier({
  webcamRef,
  gesture,
  confidence,
  onStartClick,
  isDetecting = false,
  targetGesture = "",
  isSuccess = false,
  isIncorrect = false,
  completedGestures = [],
}: HandGestureClassifierProps) {
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    // Set initial dark mode
    if (isDark) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [isDark])

  const toggleTheme = () => {
    setIsDark(!isDark)
  }

  // Map gesture to emoji
  const gestureEmojis: Record<string, string> = {
    "Thumbs Up 👍": "👍",
    "Peace ✌️": "✌️",
    "Okay 👌": "👌",
    "Rock 🤘": "🤘",
    "Stop ✋": "✋",
    "Point ☝️": "☝️",
    "Fist ✊": "✊",
    "Wave 👋": "👋",
    "Call Me 🤙": "🤙",
    "Clap 👏": "👏",
    "Crossed Fingers 🤞": "🤞",
    "Love You 🤟": "🤟",
    "No Hand": "🤷"
  }

  const targetEmoji = gestureEmojis[targetGesture] || "👋"
  const emoji = gestureEmojis[gesture] || "👋"
  const statusText = isDetecting ? (isSuccess ? "Success! 🎉" : "Detecting...") : "Show hand!"

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "dark bg-slate-950" : "bg-white"}`}>
      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 z-10">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          className={`rounded-full ${isDark ? "bg-slate-900 border-slate-700 hover:bg-slate-800" : "bg-white border-gray-200 hover:bg-gray-50"}`}
        >
          {isDark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-slate-700" />}
        </Button>
      </div>

      {/* Main Content */}
      <main className="flex items-center justify-center min-h-screen px-4">
        <div className="flex flex-col items-center gap-8 w-full max-w-md">
          {/* Title */}
          <div className="text-center">
            <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${isDark ? "text-white" : "text-slate-900"}`}>
              Gesture Challenge
            </h1>
            <p className={`text-sm ${isDark ? "text-slate-400" : "text-slate-600"}`}>Make the gesture shown below!</p>
          </div>

          {/* Target Gesture */}
          <div
            className={`w-full p-4 rounded-2xl text-center transition-all border-2 ${
              isSuccess
                ? "bg-green-500/20 border-green-500 animate-pulse"
                : isIncorrect
                  ? "bg-red-500/20 border-red-500 animate-pulse"
                  : isDark
                    ? "bg-slate-900 border-slate-700"
                    : "bg-gray-50 border-gray-200"
            }`}
          >
            <div className="text-4xl mb-2">{targetEmoji}</div>
            <h3 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
              {targetGesture}
            </h3>
            {isSuccess && (
              <p className="text-green-400 font-semibold animate-bounce">✅ Gesture recognized!</p>
            )}
            {isIncorrect && (
              <p className="text-red-400 font-semibold animate-bounce">❌ Wrong gesture! Try again</p>
            )}
          </div>

          {/* Webcam Preview */}
          <div className="relative w-full aspect-video max-w-xs">
            <video
              ref={webcamRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full rounded-2xl object-cover shadow-2xl ${isDark ? "ring-2 ring-slate-700" : "ring-2 ring-gray-200"}`}
            />
            {/* Overlay gradient for visual enhancement */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-transparent via-transparent to-black/10 pointer-events-none" />
          </div>

          {/* Current Detection */}
          <div
            className={`w-full p-4 rounded-2xl text-center transition-all ${isDark ? "bg-slate-900 border border-slate-700" : "bg-gray-50 border border-gray-200"}`}
          >
            <div className="text-4xl mb-2">{emoji}</div>
            <h2 className={`text-lg font-bold mb-1 ${isDark ? "text-white" : "text-slate-900"}`}>
              Detected: {gesture || "Waiting..."}
            </h2>
            <p className={`text-sm font-semibold ${isDark ? "text-blue-400" : "text-blue-600"}`}>
              {confidence > 0 ? `${(confidence * 100).toFixed(1)}%` : "—"}
            </p>
          </div>

          {/* Progress */}
          {completedGestures.length > 0 && (
            <div className="w-full mb-4">
              <div className={`text-sm mb-2 ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                Completed: {completedGestures.length} gestures
              </div>
              <div className="flex gap-1">
                {completedGestures.map((completed, index) => (
                  <div
                    key={index}
                    className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs"
                    title={completed}
                  >
                    ✓
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Status Indicator */}
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full animate-pulse ${
              isSuccess ? "bg-green-500" :
              isIncorrect ? "bg-red-500" :
              isDetecting ? "bg-blue-500" : "bg-slate-500"
            }`} />
            <span className={`text-sm font-medium ${isDark ? "text-slate-300" : "text-slate-700"}`}>{statusText}</span>
          </div>

          {/* Start Detection Button */}
          <Button
            onClick={onStartClick}
            className={`w-full font-semibold py-6 text-lg rounded-xl transition-all duration-300 relative overflow-hidden group ${
              isSuccess
                ? "bg-green-600 hover:bg-green-700 text-white"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {/* Pulse animation background */}
            <span className={`absolute inset-0 rounded-xl animate-pulse opacity-0 group-hover:opacity-20 ${
              isSuccess ? "bg-green-500" : "bg-blue-500"
            }`} />
            <span className="relative">
              {isSuccess ? "🎉 Success! Next gesture..." :
               isDetecting ? "Stop Challenge" : "Start Challenge"}
            </span>
          </Button>

          {/* Info Text */}
          <p className={`text-xs text-center ${isDark ? "text-slate-500" : "text-slate-500"}`}>
            Position your hand in front of the camera for best results
          </p>

          {/* Footer */}
          <footer className={`text-xs text-center mt-4 ${isDark ? "text-slate-600" : "text-slate-400"}`}>
            Built by 0xgordian
          </footer>
        </div>
      </main>

      {/* Pulse animation styles */}
      <style jsx>{`
        @keyframes pulse-ring {
          0% {
            box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
          }
          70% {
            box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
          }
        }
      `}</style>
    </div>
  )
}
