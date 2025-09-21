"use client"

import { useEffect, useState } from "react"
import { Sword } from "lucide-react"
import { playClickSound } from "@/lib/sound"

interface CongratulationsScreenProps {
  playerName: string
  onComplete: () => void
}

export function CongratulationsScreen({ playerName, onComplete }: CongratulationsScreenProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Play sound effect when screen appears
    playClickSound()

    // Start animation
    const timer1 = setTimeout(() => {
      setIsVisible(true)
    }, 100)

    // Auto-complete after 3 seconds
    const timer2 = setTimeout(() => {
      onComplete()
    }, 3000)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [onComplete])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="text-center space-y-8">
        <div className="flex justify-center">
          <div className="p-6 rounded-full bg-primary/10 border border-primary/20 glow-primary animate-pulse">
            <Sword className="w-16 h-16 text-primary" />
          </div>
        </div>

        <div
          className={`space-y-4 transition-all duration-1000 ease-out ${
            isVisible ? "transform translate-y-0 opacity-100" : "transform translate-y-8 opacity-0"
          }`}
        >
          <h1 className="text-4xl md:text-6xl font-bold text-glow">
            Congratulations on becoming a{" "}
            <span className="text-primary font-black animate-pulse glow-text">Player</span>
          </h1>
          <p className="text-xl text-muted-foreground">Welcome to the Solo Leveling System, {playerName}!</p>
        </div>
      </div>
    </div>
  )
}
