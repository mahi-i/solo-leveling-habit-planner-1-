"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import type { Habit } from "@/app/page"
import { playClickSound } from "@/lib/sound"

interface AddHabitModalProps {
  isOpen: boolean
  onClose: () => void
  onAddHabit: (habit: Omit<Habit, "id" | "streak" | "completedToday">) => void
}

const difficultyXP = {
  E: 10,
  D: 25,
  C: 50,
  B: 75,
  A: 100,
  S: 150,
}

export function AddHabitModal({ isOpen, onClose, onAddHabit }: AddHabitModalProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [difficulty, setDifficulty] = useState<"E" | "D" | "C" | "B" | "A" | "S">("D")
  const [category, setCategory] = useState<"strength" | "intelligence" | "agility" | "vitality">("strength")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    playClickSound()

    if (!name.trim()) return

    onAddHabit({
      name: name.trim(),
      description: description.trim(),
      difficulty,
      category,
      xpReward: difficultyXP[difficulty],
    })

    // Reset form
    setName("")
    setDescription("")
    setDifficulty("D")
    setCategory("strength")
    onClose()
  }

  const handleCancel = () => {
    playClickSound()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-glow">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-glow">Create New Quest</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Quest Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter quest name..."
              className="border-glow"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your quest..."
              className="border-glow"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Difficulty Rank</Label>
              <Select value={difficulty} onValueChange={(value: any) => setDifficulty(value)}>
                <SelectTrigger className="border-glow">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="E">E-Rank ({difficultyXP.E} XP)</SelectItem>
                  <SelectItem value="D">D-Rank ({difficultyXP.D} XP)</SelectItem>
                  <SelectItem value="C">C-Rank ({difficultyXP.C} XP)</SelectItem>
                  <SelectItem value="B">B-Rank ({difficultyXP.B} XP)</SelectItem>
                  <SelectItem value="A">A-Rank ({difficultyXP.A} XP)</SelectItem>
                  <SelectItem value="S">S-Rank ({difficultyXP.S} XP)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Stat Category</Label>
              <Select value={category} onValueChange={(value: any) => setCategory(value)}>
                <SelectTrigger className="border-glow">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="strength">Strength</SelectItem>
                  <SelectItem value="intelligence">Intelligence</SelectItem>
                  <SelectItem value="agility">Agility</SelectItem>
                  <SelectItem value="vitality">Vitality</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={handleCancel} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 glow-primary hover:glow-primary-strong transition-all duration-300">
              Create Quest
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
