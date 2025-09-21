"use client"

import { useState, useEffect } from "react"
import { AuthScreen } from "@/components/auth-screen"
import { CongratulationsScreen } from "@/components/congratulations-screen"
import { PlayerStats } from "@/components/player-stats"
import { QuestBoard } from "@/components/quest-board"
import { QuestHistory, type CompletedQuest } from "@/components/quest-history"
import { AddHabitModal } from "@/components/add-habit-modal"
import { SettingsDropdown } from "@/components/settings-dropdown"
import { AboutModal } from "@/components/about-modal"
import { Button } from "@/components/ui/button"
import { Plus, Sword, History } from "lucide-react"
import { playClickSound, isAudioEnabled, setAudioEnabled } from "@/lib/sound"

export interface Habit {
  id: string
  name: string
  description: string
  difficulty: "E" | "D" | "C" | "B" | "A" | "S"
  streak: number
  completedToday: boolean
  xpReward: number
  category: "strength" | "intelligence" | "agility" | "vitality"
}

export default function HabitPlannerPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showCongratulations, setShowCongratulations] = useState(false)
  const [playerName, setPlayerName] = useState("")
  const [showHistory, setShowHistory] = useState(false)
  const [showAbout, setShowAbout] = useState(false)
  const [playerLevel, setPlayerLevel] = useState(1)
  const [playerXP, setPlayerXP] = useState(0)
  const [playerStats, setPlayerStats] = useState({
    strength: 1,
    intelligence: 1,
    agility: 1,
    vitality: 1,
  })

  const [habits, setHabits] = useState<Habit[]>([])

  const [completedQuests, setCompletedQuests] = useState<CompletedQuest[]>([])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const [audioEnabled, setAudioEnabledState] = useState(true)

  useEffect(() => {
    setAudioEnabledState(isAudioEnabled())
  }, [])

  const handleLogin = (name: string, isNewUser: boolean) => {
    setPlayerName(name)
    if (isNewUser) {
      setShowCongratulations(true)
    } else {
      setIsLoggedIn(true)
    }
  }

  const handleCongratulationsComplete = () => {
    setShowCongratulations(false)
    setIsLoggedIn(true)
  }

  const handleShowHistory = () => {
    playClickSound()
    setShowHistory(!showHistory)
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setPlayerName("")
    setShowCongratulations(false)
  }

  const handleShowAbout = () => {
    setShowAbout(true)
  }

  const completeHabit = (habitId: string) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id === habitId && !habit.completedToday) {
          const completedQuest: CompletedQuest = {
            id: habit.id,
            name: habit.name,
            difficulty: habit.difficulty,
            xpEarned: habit.xpReward,
            completedAt: new Date(),
            category: habit.category,
          }
          setCompletedQuests((prev) => [...prev, completedQuest])

          setPlayerXP((prevXP) => {
            const newXP = prevXP + habit.xpReward
            if (Math.floor(newXP / 100) > playerLevel - 1) {
              setPlayerLevel((prev) => prev + 1)
            }
            return newXP
          })

          setPlayerStats((prev) => ({
            ...prev,
            [habit.category]: prev[habit.category] + 1,
          }))

          return {
            ...habit,
            completedToday: true,
            streak: habit.streak + 1,
          }
        }
        return habit
      }),
    )
  }

  const deleteHabit = (habitId: string) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== habitId))
    setCompletedQuests((prev) => prev.filter((quest) => quest.id !== habitId))
  }

  const undoHabit = (habitId: string) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id === habitId && habit.completedToday) {
          setCompletedQuests((prevQuests) => {
            const questToRemove = prevQuests.find((quest) => quest.id === habitId)
            if (questToRemove) {
              setPlayerXP((prevXP) => {
                const newXP = Math.max(0, prevXP - questToRemove.xpEarned)
                if (Math.floor(newXP / 100) < playerLevel - 1) {
                  setPlayerLevel((prev) => Math.max(1, prev - 1))
                }
                return newXP
              })

              setPlayerStats((prevStats) => ({
                ...prevStats,
                [questToRemove.category]: Math.max(1, prevStats[questToRemove.category] - 1),
              }))
            }

            const questIndex = prevQuests.findLastIndex((quest) => quest.id === habitId)
            if (questIndex !== -1) {
              return prevQuests.filter((_, index) => index !== questIndex)
            }
            return prevQuests
          })

          return {
            ...habit,
            completedToday: false,
            streak: Math.max(0, habit.streak - 1),
          }
        }
        return habit
      }),
    )
  }

  const addHabit = (newHabit: Omit<Habit, "id" | "streak" | "completedToday">) => {
    const habit: Habit = {
      ...newHabit,
      id: Date.now().toString(),
      streak: 0,
      completedToday: false,
    }
    setHabits((prev) => [...prev, habit])
  }

  const handleOpenAddModal = () => {
    playClickSound()
    setIsAddModalOpen(true)
  }

  const handleToggleAudio = () => {
    playClickSound()
    const newState = !audioEnabled
    setAudioEnabledState(newState)
    setAudioEnabled(newState)
  }

  if (showCongratulations) {
    return <CongratulationsScreen playerName={playerName} onComplete={handleCongratulationsComplete} />
  }

  if (!isLoggedIn) {
    return <AuthScreen onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-6xl font-bold text-glow">SOLO LEVELING SYSTEM</h1>
          <p className="text-muted-foreground text-lg">
            Welcome back, <span className="text-primary font-semibold">{playerName}</span>! Level up your life through
            daily quests
          </p>
          <div className="flex justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleShowHistory}
              className="border-primary/20 hover:border-primary bg-transparent"
            >
              <History className="w-4 h-4 mr-2" />
              {showHistory ? "Hide History" : "Show History"}
            </Button>
            <SettingsDropdown
              audioEnabled={audioEnabled}
              onToggleAudio={handleToggleAudio}
              onLogout={handleLogout}
              onShowAbout={handleShowAbout}
            />
          </div>
        </div>

        <PlayerStats level={playerLevel} xp={playerXP} stats={playerStats} />

        {showHistory && <QuestHistory completedQuests={completedQuests} />}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Sword className="w-6 h-6 text-primary" />
              Daily Quests
            </h2>
            <Button
              onClick={handleOpenAddModal}
              className="glow-primary hover:glow-primary-strong transition-all duration-300"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Quest
            </Button>
          </div>

          <QuestBoard
            habits={habits}
            onCompleteHabit={completeHabit}
            onDeleteHabit={deleteHabit}
            onUndoHabit={undoHabit}
          />
        </div>

        <AddHabitModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAddHabit={addHabit} />
        <AboutModal isOpen={showAbout} onClose={() => setShowAbout(false)} />
      </div>
    </div>
  )
}
