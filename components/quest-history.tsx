"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CheckCircle, Calendar, Trophy } from "lucide-react"

export interface CompletedQuest {
  id: string
  habit_id: string
  name: string
  difficulty: "E" | "D" | "C" | "B" | "A" | "S"
  xpEarned: number
  completedAt: Date
  category: "strength" | "intelligence" | "agility" | "vitality"
}

interface QuestHistoryProps {
  completedQuests: CompletedQuest[]
}

const difficultyColors = {
  E: "bg-gray-500",
  D: "bg-green-500",
  C: "bg-blue-500",
  B: "bg-yellow-500",
  A: "bg-orange-500",
  S: "bg-red-500",
}

const categoryColors = {
  strength: "text-red-400",
  intelligence: "text-blue-400",
  agility: "text-yellow-400",
  vitality: "text-green-400",
}

export function QuestHistory({ completedQuests }: QuestHistoryProps) {
  const totalXP = completedQuests.reduce((sum, quest) => sum + quest.xpEarned, 0)
  const totalQuests = completedQuests.length

  return (
    <Card className="p-6 border-glow">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold">Quest History</h3>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center p-3 bg-secondary rounded-lg">
          <div className="text-2xl font-bold text-primary">{totalQuests}</div>
          <div className="text-sm text-muted-foreground">Completed Quests</div>
        </div>
        <div className="text-center p-3 bg-secondary rounded-lg">
          <div className="text-2xl font-bold text-primary">{totalXP}</div>
          <div className="text-sm text-muted-foreground">Total XP Earned</div>
        </div>
      </div>

      <ScrollArea className="h-64">
        <div className="space-y-3">
          {completedQuests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No completed quests yet</p>
              <p className="text-sm">Start completing daily quests to build your history!</p>
            </div>
          ) : (
            completedQuests
              .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime())
              .map((quest) => (
                <div
                  key={`${quest.id}-${quest.completedAt.getTime()}`}
                  className="flex items-center justify-between p-3 bg-secondary rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <div>
                      <div className="font-medium">{quest.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {quest.completedAt.toLocaleDateString()} at{" "}
                        {quest.completedAt.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`${difficultyColors[quest.difficulty]} text-white`}>{quest.difficulty}</Badge>
                    <div className={`text-sm font-medium ${categoryColors[quest.category]}`}>+{quest.xpEarned} XP</div>
                  </div>
                </div>
              ))
          )}
        </div>
      </ScrollArea>
    </Card>
  )
}
