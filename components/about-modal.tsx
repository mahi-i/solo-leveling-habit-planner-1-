"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Sword, Heart } from "lucide-react"
import { playClickSound } from "@/lib/sound"

interface AboutModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const handleClose = () => {
    playClickSound()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-primary/20 bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sword className="w-5 h-5 text-primary" />
            About Solo Leveling System
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="p-3 rounded-full bg-primary/10 border border-primary/20 glow-primary">
                <Sword className="w-8 h-8 text-primary" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-glow">Solo Leveling Habit Planner</h3>
            <p className="text-sm text-muted-foreground">Version 1.0.0</p>
          </div>

          <div className="space-y-3 text-sm">
            <p className="text-center text-muted-foreground">
              Transform your daily habits into epic quests and level up your life like Sung Jin-Woo!
            </p>

            <div className="border-t border-primary/20 pt-3">
              <h4 className="font-semibold mb-2">Features:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Gamified habit tracking system</li>
                <li>• RPG-style leveling and stats</li>
                <li>• Quest difficulty rankings (E-S)</li>
                <li>• Achievement history tracking</li>
                <li>• Solo Leveling themed UI</li>
              </ul>
            </div>

            <div className="border-t border-primary/20 pt-3 text-center">
              <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                Made with <Heart className="w-3 h-3 text-red-400" /> for Solo Leveling fans
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleClose} variant="outline" className="border-primary/20 bg-transparent">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
