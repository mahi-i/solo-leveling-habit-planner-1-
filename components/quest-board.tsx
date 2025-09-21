"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Circle, Flame, Sword, Brain, Zap, Heart, Trash2, RotateCcw } from "lucide-react"
import type { Habit } from "@/app/page"
import { playClickSound } from "@/lib/sound"

interface QuestBoardProps {
  habits: Habit[]
  onCompleteHabit: (habitId: string) => void
  onDeleteHabit: (habitId: string) => void
  onUndoHabit: (habitId: string) => void
}

const difficultyColors = {
  E: "bg-gray-500",
  D: "bg-green-500",
  C: "bg-blue-500",
  B: "bg-purple-500",
  A: "bg-orange-500",
  S: "bg-red-500",
}

const categoryIcons = {
  strength: Sword,
  intelligence: Brain,
  agility: Zap,
  vitality: Heart,
}

const categoryColors = {
  strength: "text-red-400",
  intelligence: "text-blue-400",
  agility: "text-yellow-400",
  vitality: "text-green-400",
}

export function QuestBoard({ habits, onCompleteHabit, onDeleteHabit, onUndoHabit }: QuestBoardProps) {
  const handleCompleteHabit = (habitId: string) => {
    playClickSound()
    onCompleteHabit(habitId)
  }

  const handleDeleteHabit = (habitId: string) => {
    playClickSound()
    onDeleteHabit(habitId)
  }

  const handleUndoHabit = (habitId: string) => {
    playClickSound()
    onUndoHabit(habitId)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {habits.map((habit) => {
        const CategoryIcon = categoryIcons[habit.category]

        return (
          <Card
            key={habit.id}
            className={`p-4 border-glow transition-all duration-300 ${
              habit.completedToday ? "glow-primary-strong bg-secondary/50" : "hover:glow-primary"
            }`}
          >
            <div className="space-y-3">
              {/* Quest Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <CategoryIcon className={`w-5 h-5 ${categoryColors[habit.category]}`} />
                  <Badge className={`${difficultyColors[habit.difficulty]} text-white`}>Rank {habit.difficulty}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-primary">
                    <Flame className="w-4 h-4" />
                    <span className="text-sm font-bold">{habit.streak}</span>
                  </div>
                  <Button
                    onClick={() => handleDeleteHabit(habit.id)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Quest Details */}
              <div>
                <h3 className="font-semibold text-lg mb-1">{habit.name}</h3>
                <p className="text-sm text-muted-foreground mb-2">{habit.description}</p>
                <div className="text-sm text-primary font-semibold">Reward: {habit.xpReward} XP</div>
              </div>

              <Button
                onClick={() => (habit.completedToday ? handleUndoHabit(habit.id) : handleCompleteHabit(habit.id))}
                className={`w-full transition-all duration-300 ${
                  habit.completedToday
                    ? "bg-primary text-primary-foreground hover:bg-primary/80"
                    : "hover:glow-primary-strong"
                }`}
                variant={habit.completedToday ? "default" : "outline"}
              >
                {habit.completedToday ? (
                  <>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Undo Quest
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4 mr-2" />
                    Complete Quest
                  </>
                )}
              </Button>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
