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
  // optional: store last completion id returned from backend so undo can delete it
  lastCompletionId?: number | string | null
}

export default function HabitPlannerPage() {
  // Do not access localStorage during initial render to avoid
  // SSR/CSR hydration mismatches. The auto-login effect will run on
  // the client and set `isLoggedIn` appropriately after mount.
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [showCongratulations, setShowCongratulations] = useState(false)
  const [playerName, setPlayerName] = useState("")
  const [playerId, setPlayerId] = useState<number | null>(null)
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

  // Auto-login: if a player name is stored locally, try to load their data.
  useEffect(() => {
    const storedName = typeof window !== 'undefined' ? localStorage.getItem('player:name') : null
    // If no stored player name, finish auth loading and show login
    if (!storedName) {
      setAuthLoading(false)
      return
    }

    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/players/by-name/${encodeURIComponent(storedName)}`)
        if (!res.ok) {
          // Not found or backend error -> clear local storage
          localStorage.removeItem('player:name')
          localStorage.removeItem('player:id')
          setAuthLoading(false)
          return
        }
        const playerJson = await res.json()
        setPlayerName(storedName)
        setPlayerId(toNumberOrNull(playerJson.id))
        if (playerJson.id) localStorage.setItem('player:id', String(playerJson.id))
        setPlayerLevel(toNumber(playerJson.level, 1))
        setPlayerXP(toNumber(playerJson.xp, 0))
        setPlayerStats({
          strength: toNumber(playerJson.strength, 1),
          intelligence: toNumber(playerJson.intelligence, 1),
          agility: toNumber(playerJson.agility, 1),
          vitality: toNumber(playerJson.vitality, 1),
        })
        setIsLoggedIn(true)

        // Load habits and completed quests for this player and wire lastCompletionId
        try {
          const [habRes, compRes] = await Promise.all([
            fetch(`${API_BASE}/api/habits/`),
            fetch(`${API_BASE}/api/completed-quests/`),
          ])
          let habs: any[] = []
          let comps: any[] = []
          if (habRes.ok) {
            habs = await habRes.json()
            setHabits(habs)
          }
          if (compRes.ok) {
            comps = await compRes.json()
            // Map completed quests into the shape expected by QuestHistory
            const mapped = comps.map((c: any) => ({
              id: String(c.id),
              habit_id: c.habit_id,
              name: c.name,
              difficulty: c.difficulty,
              xpEarned: c.xp_earned,
              completedAt: new Date(c.completed_at),
              category: c.category,
            }))
            setCompletedQuests(mapped)

            // For habits loaded above, set the lastCompletionId to the most recent completion for that habit
            if (habs.length > 0) {
              setHabits((prevHabs) =>
                prevHabs.map((h) => {
                  const latest = comps.find((c: any) => c.habit_id === h.id)
                  return latest ? { ...h, lastCompletionId: latest.id } : h
                }),
              )
            }
          }
        } catch (e) {
          console.warn('Failed to load habits/completions on auto-login', e)
        }
      } catch (e) {
        console.warn('Auto-login failed', e)
      } finally {
        setAuthLoading(false)
      }
    })()
  }, [])

  // Base URL for backend API. In development, run the backend on port 8000
  // and keep the frontend on 3000. You can set NEXT_PUBLIC_API_BASE to change it.
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000"

  // Robust numeric coercion helpers
  const toNumber = (v: any, def: number): number => {
    if (v === undefined || v === null) return def
    const n = typeof v === "number" ? v : Number(v)
    return Number.isFinite(n) ? n : def
  }

  const toNumberOrNull = (v: any): number | null => {
    if (v === undefined || v === null) return null
    const n = typeof v === "number" ? v : Number(v)
    return Number.isFinite(n) ? n : null
  }

  const handleLogin = async (name: string, isNewUser: boolean) => {
  // Basic client-side validation
  if (!name || !name.trim()) return false

    // Try to reach the backend to verify/create the player account. If the
    // backend is not reachable, fall back to a simple localStorage-based
    // persistence (development convenience only).
    const sanitized = name.trim()

    // Helper: local fallback storage key
    const storageKey = `player:${sanitized}`

  try {
      if (isNewUser) {
        // Attempt to create player on backend
        const res = await fetch(`${API_BASE}/api/players/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: sanitized }),
        })

  if (res.ok) {
          // Persist locally too (so dev without backend still works)
          localStorage.setItem(storageKey, JSON.stringify({ name: sanitized, createdAt: Date.now() }))
          // Persist authoritative player info for auto-login
          localStorage.setItem('player:name', sanitized)
          const playerJson = await res.json()
          // store player state so subsequent actions can persist updates
          setPlayerName(sanitized)
          setPlayerId(toNumberOrNull(playerJson.id))
          if (playerJson.id) localStorage.setItem('player:id', String(playerJson.id))
          setPlayerLevel(toNumber(playerJson.level, 1))
          setPlayerXP(toNumber(playerJson.xp, 0))
          setPlayerStats({
            strength: toNumber(playerJson.strength, 1),
            intelligence: toNumber(playerJson.intelligence, 1),
            agility: toNumber(playerJson.agility, 1),
            vitality: toNumber(playerJson.vitality, 1),
          })
          setShowCongratulations(true)
          setAuthLoading(false)
          return true
        }

        // If backend responded with 400 (already exists), notify user
        if (res.status === 400) {
          alert("Player already exists. Please sign in instead.")
          return false
        }

        // Other non-OK statuses
        const text = await res.text()
  alert(`Failed to create account: ${res.status} ${text}`)
  return false
      } else {
        // Sign in flow: check backend for player existence
        const res = await fetch(`${API_BASE}/api/players/by-name/${encodeURIComponent(sanitized)}`)
        if (res.ok) {
          const playerJson = await res.json()
          setPlayerName(sanitized)
          setPlayerId(toNumberOrNull(playerJson.id))
          // Persist player name for auto-login and player id for reference
          localStorage.setItem('player:name', sanitized)
          if (playerJson.id) localStorage.setItem('player:id', String(playerJson.id))
          setPlayerLevel(toNumber(playerJson.level, 1))
          setPlayerXP(toNumber(playerJson.xp, 0))
          setPlayerStats({
            strength: toNumber(playerJson.strength, 1),
            intelligence: toNumber(playerJson.intelligence, 1),
            agility: toNumber(playerJson.agility, 1),
            vitality: toNumber(playerJson.vitality, 1),
          })
          setIsLoggedIn(true)
          setAuthLoading(false)
          // Load habits and completed quests for this player
          try {
            const [habRes, compRes] = await Promise.all([
              fetch(`${API_BASE}/api/habits/`),
              fetch(`${API_BASE}/api/completed-quests/`),
            ])
            if (habRes.ok) {
              const habs = await habRes.json()
              setHabits(habs)
            }
            if (compRes.ok) {
              const comps = await compRes.json()
              // Map completed quests into the shape expected by QuestHistory
              setCompletedQuests(
                comps.map((c: any) => ({
                  id: String(c.id),
                  habit_id: c.habit_id,
                  name: c.name,
                  difficulty: c.difficulty,
                  xpEarned: c.xp_earned,
                  completedAt: new Date(c.completed_at),
                  category: c.category,
                })),
              )
            }
          } catch (e) {
            console.warn('Failed to load habits/completions', e)
          }
          return true
        }

        if (res.status === 404) {
          alert("No account found with that name. Please sign up first.")
          return false
        }

        const text = await res.text()
        alert(`Sign-in failed: ${res.status} ${text}`)
        return false
      }
    } catch (err) {
      // Network error or backend not running: do NOT allow silent local auth.
      // Require the backend to be reachable to create or sign in users. This
      // prevents unauthenticated access when the backend is down.
      console.error("Backend unreachable:", err)
      alert("Unable to reach authentication server. Please ensure the backend is running and try again.")
      setAuthLoading(false)
      return false
    }
    // Fallback: should never reach here but satisfy type checker
    return false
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
    localStorage.removeItem('player:name')
    localStorage.removeItem('player:id')
  }

  const handleShowAbout = () => {
    setShowAbout(true)
  }

  const completeHabit = (habitId: string) => {
    // Optimistic UI update + persist to backend
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id === habitId && !habit.completedToday) {
          // Immediately update UI
          const updated = {
            ...habit,
            completedToday: true,
            streak: habit.streak + 1,
          }


          // Compute new player XP/level/stats synchronously so async
          // persistence uses consistent values (avoid relying on setState timing)
          const curXP = toNumber(playerXP, 0)
          const curLevel = toNumber(playerLevel, 1)
          const curStats = {
            strength: toNumber(playerStats.strength, 1),
            intelligence: toNumber(playerStats.intelligence, 1),
            agility: toNumber(playerStats.agility, 1),
            vitality: toNumber(playerStats.vitality, 1),
          }
          const newXP = curXP + toNumber(habit.xpReward, 0)
          const newLevel = Math.max(curLevel, Math.floor(newXP / 100) + 1)
          const newStats = {
            ...curStats,
            [habit.category]: curStats[habit.category] + 1,
          }

          // Update player XP and stats locally immediately
          setPlayerXP(newXP)
          setPlayerLevel(newLevel)
          setPlayerStats(newStats)

          // Persist completion to backend (async, fire-and-forget but with internal error handling)
          ;(async () => {
            try {
              const compRes = await fetch(`${API_BASE}/api/completed-quests/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  habit_id: habit.id,
                  name: habit.name,
                  difficulty: habit.difficulty,
                  xp_earned: habit.xpReward,
                  category: habit.category,
                }),
              })
              if (compRes.ok) {
                const comp = await compRes.json()
                // add to completedQuests in state (use the server completion id and habit_id)
                setCompletedQuests((prev) => [
                  ...prev,
                  {
                    id: String(comp.id),
                    habit_id: comp.habit_id,
                    name: comp.name,
                    difficulty: comp.difficulty,
                    xpEarned: comp.xp_earned,
                    completedAt: new Date(comp.completed_at),
                    category: comp.category,
                  },
                ])
                // Update habit with lastCompletionId so undo can find it
                setHabits((prevHabits) => prevHabits.map((h) => (h.id === habit.id ? { ...h, lastCompletionId: comp.id } : h)))
              }

              // update habit.completedToday on server
              await fetch(`${API_BASE}/api/habits/${encodeURIComponent(habit.id)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed_today: true, streak: updated.streak }),
              })

              // persist player state (xp, level, stats) using the computed values
              if (playerId) {
                await fetch(`${API_BASE}/api/players/${playerId}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    xp: newXP,
                    level: newLevel,
                    strength: newStats.strength,
                    intelligence: newStats.intelligence,
                    agility: newStats.agility,
                    vitality: newStats.vitality,
                  }),
                })
              }
            } catch (e) {
              console.warn('Failed to persist completion', e)
            }
          })()

          return updated
        }
        return habit
      }),
    )
  }

  const deleteHabit = (habitId: string) => {
    // Delete from server then update local state
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/habits/${encodeURIComponent(habitId)}`, { method: 'DELETE' })
        if (!res.ok) console.warn('Failed to delete habit on server', await res.text())
      } catch (e) {
        console.warn('Failed to delete habit', e)
      }
    })()
    setHabits((prev) => prev.filter((habit) => habit.id !== habitId))
    setCompletedQuests((prev) => prev.filter((quest) => quest.id !== habitId))
  }

  const undoHabit = (habitId: string) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id === habitId && habit.completedToday) {
          // Find the most recent matching completed quest in state (we store completion id in 'id' and habit_id)
          const questToRemove = completedQuests.slice().reverse().find((quest) => quest.habit_id === habitId)
          const completionIdToDelete = questToRemove ? questToRemove.id : habit.lastCompletionId
          if (completionIdToDelete) {
            ;(async () => {
              try {
                const res = await fetch(`${API_BASE}/api/completed-quests/${completionIdToDelete}`, { method: 'DELETE' })
                if (!res.ok) console.warn('Failed to delete completion on server', await res.text())
              } catch (e) {
                console.warn('Failed to delete completion', e)
              }
            })()
          }
          
          // Find the most recent matching completed quest in state (by habit_id)
          // questToRemove will be used for xp/stat adjustments
          // const questToRemove = completedQuests.findLast((quest) => quest.id === habitId)
          
          // (questToRemove already defined above)
          if (questToRemove) {
            // Compute new player values synchronously
            const curXP = toNumber(playerXP, 0)
            const curLevel = toNumber(playerLevel, 1)
            const curStats = {
              strength: toNumber(playerStats.strength, 1),
              intelligence: toNumber(playerStats.intelligence, 1),
              agility: toNumber(playerStats.agility, 1),
              vitality: toNumber(playerStats.vitality, 1),
            }
            const newXP = Math.max(0, curXP - toNumber(questToRemove.xpEarned, 0))
            const newLevel = Math.max(1, Math.floor(newXP / 100) + 1)
            const newStats = {
              ...curStats,
              [questToRemove.category]: Math.max(1, curStats[questToRemove.category] - 1),
            }

            // Update local player state
            setPlayerXP(newXP)
            setPlayerLevel(newLevel)
            setPlayerStats(newStats)

            // Persist player state after undo
            if (playerId) {
              ;(async () => {
                try {
                  await fetch(`${API_BASE}/api/players/${playerId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      xp: newXP,
                      level: newLevel,
                      strength: newStats.strength,
                      intelligence: newStats.intelligence,
                      agility: newStats.agility,
                      vitality: newStats.vitality,
                    }),
                  })
                } catch (e) {
                  console.warn('Failed to persist player after undo', e)
                }
              })()
            }

            // Remove the completion from local history by completion id
            setCompletedQuests((prevQuests) => prevQuests.filter((q) => q.id !== questToRemove.id))
          }

          // Update habit on server to mark as not completed today
          ;(async () => {
            try {
              await fetch(`${API_BASE}/api/habits/${encodeURIComponent(habitId)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed_today: false, streak: Math.max(0, habit.streak - 1) }),
              })
            } catch (e) {
              console.warn('Failed to update habit on undo', e)
            }
          })()

          return {
            ...habit,
            completedToday: false,
            streak: Math.max(0, habit.streak - 1),
            lastCompletionId: null,
          }
        }
        return habit
      }),
    )
  }

  const addHabit = (newHabit: Omit<Habit, "id" | "streak" | "completedToday">) => {
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/habits/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newHabit),
        })
        if (res.ok) {
          const created = await res.json()
          setHabits((prev) => [...prev, { ...created }])
          return
        }
        console.warn('Failed to create habit on server', await res.text())
      } catch (e) {
        console.warn('Failed to create habit', e)
      }
      // Fallback: local only
      const habit: Habit = {
        ...newHabit,
        id: Date.now().toString(),
        streak: 0,
        completedToday: false,
      }
      setHabits((prev) => [...prev, habit])
    })()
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

  // Note: we intentionally do not block rendering while authLoading is true.
  // The auto-login effect will set `isLoggedIn` when it completes. This
  // avoids showing a full-page "Loading your session..." placeholder.

  if (!isLoggedIn) {
    return <AuthScreen onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 suppressHydrationWarning className="text-4xl md:text-6xl font-bold text-glow">SOLO LEVELING</h1>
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
