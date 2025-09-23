"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Lock, Sword, UserPlus } from "lucide-react"
import { playClickSound } from "@/lib/sound"

interface AuthScreenProps {
  // onLogin should return a Promise<boolean> indicating success (true)
  // or failure (false). The form will wait for the result and only proceed
  // when authentication/signup succeeds.
  onLogin: (playerName: string, isNewUser: boolean) => Promise<boolean>
}

export function AuthScreen({ onLogin }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [playerName, setPlayerName] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    playClickSound()

    if (!playerName.trim()) return

    // Basic client-side password checks when signing up
    if (isSignUp) {
      if (password !== confirmPassword) {
        alert("Passwords don't match!")
        return
      }
      if (password.length < 6) {
        alert("Password must be at least 6 characters!")
        return
      }
    }

    // Await the login/signup attempt. The handler will return true on
    // success and false on failure. Only when true do we let the UI move on.
    const success = await onLogin(playerName.trim(), isSignUp)
    if (!success) {
      // onLogin already shows errors for common cases; we keep UI on the
      // auth screen when it fails.
      return
    }
  }

  const handleToggleSignUp = () => {
    playClickSound()
    setIsSignUp(!isSignUp)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-primary/10 border border-primary/20 glow-primary">
              <Sword className="w-12 h-12 text-primary" />
            </div>
          </div>
          <h1 suppressHydrationWarning className="text-4xl font-bold text-glow">SOLO LEVELING</h1>
          <p className="text-muted-foreground text-lg">{isSignUp ? "Join the System" : "Enter the System"}</p>
        </div>

        {/* Auth Form */}
        <Card className="p-8 border-glow glow-primary animate-pulse-glow">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="playerName" className="text-sm font-medium">
                Player Name
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  id="playerName"
                  type="text"
                  placeholder="Enter your hunter name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="pl-10 bg-secondary border-primary/20 focus:border-primary"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-secondary border-primary/20 focus:border-primary"
                  required
                />
              </div>
            </div>

            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-medium">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 bg-secondary border-primary/20 focus:border-primary"
                    required
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              className="w-full glow-primary hover:glow-primary-strong transition-all duration-300"
              size="lg"
            >
              {isSignUp ? (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create Hunter Account
                </>
              ) : (
                <>
                  <Sword className="w-4 h-4 mr-2" />
                  Enter the System
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center space-y-4">
            <Button
              type="button"
              variant="ghost"
              onClick={handleToggleSignUp}
              className="text-primary hover:text-primary/80"
            >
              {isSignUp ? "Already have an account? Sign In" : "Need an account? Sign Up"}
            </Button>

            <p className="text-xs text-muted-foreground">
              "The weak have no rights or choices. Their only fate is to be relentlessly crushed by the strong."
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
