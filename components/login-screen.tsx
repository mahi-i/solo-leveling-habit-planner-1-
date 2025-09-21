"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Lock, Sword } from "lucide-react"

interface LoginScreenProps {
  onLogin: (playerName: string) => void
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [playerName, setPlayerName] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (playerName.trim()) {
      onLogin(playerName.trim())
    }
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
          <h1 className="text-4xl font-bold text-glow">SOLO LEVELING</h1>
          <p className="text-muted-foreground text-lg">Enter the System</p>
        </div>

        {/* Login Form */}
        <Card className="p-8 border-glow glow-primary animate-pulse-glow">
          <form onSubmit={handleLogin} className="space-y-6">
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
                Access Code
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter system access code"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-secondary border-primary/20 focus:border-primary"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full glow-primary hover:glow-primary-strong transition-all duration-300"
              size="lg"
            >
              Enter the System
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              "The weak have no rights or choices. Their only fate is to be relentlessly crushed by the strong."
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
