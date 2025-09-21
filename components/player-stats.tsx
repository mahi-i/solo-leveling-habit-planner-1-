import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Sword, Brain, Zap, Heart } from "lucide-react"

interface PlayerStatsProps {
  level: number
  xp: number
  stats: {
    strength: number
    intelligence: number
    agility: number
    vitality: number
  }
}

export function PlayerStats({ level, xp, stats }: PlayerStatsProps) {
  const xpToNextLevel = 100
  const currentLevelXP = xp % xpToNextLevel
  const xpProgress = (currentLevelXP / xpToNextLevel) * 100

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Level Card */}
      <Card className="p-6 border-glow glow-primary animate-pulse-glow">
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold text-muted-foreground">PLAYER LEVEL</h3>
          <div className="text-4xl font-bold text-glow">{level}</div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>XP</span>
              <span>
                {currentLevelXP}/{xpToNextLevel}
              </span>
            </div>
            <Progress value={xpProgress} className="h-2" />
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <Card className="p-6 border-glow md:col-span-1 lg:col-span-2">
        <h3 className="text-lg font-semibold mb-4 text-center">PLAYER STATS</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
            <Sword className="w-6 h-6 text-red-400" />
            <div>
              <div className="text-sm text-muted-foreground">STR</div>
              <div className="text-xl font-bold">{stats.strength}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
            <Brain className="w-6 h-6 text-blue-400" />
            <div>
              <div className="text-sm text-muted-foreground">INT</div>
              <div className="text-xl font-bold">{stats.intelligence}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
            <Zap className="w-6 h-6 text-yellow-400" />
            <div>
              <div className="text-sm text-muted-foreground">AGI</div>
              <div className="text-xl font-bold">{stats.agility}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
            <Heart className="w-6 h-6 text-green-400" />
            <div>
              <div className="text-sm text-muted-foreground">VIT</div>
              <div className="text-xl font-bold">{stats.vitality}</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
