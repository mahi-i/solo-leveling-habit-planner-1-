"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Settings, Volume2, VolumeX, LogOut, Info } from "lucide-react"
import { playClickSound } from "@/lib/sound"

interface SettingsDropdownProps {
  audioEnabled: boolean
  onToggleAudio: () => void
  onLogout: () => void
  onShowAbout: () => void
}

export function SettingsDropdown({ audioEnabled, onToggleAudio, onLogout, onShowAbout }: SettingsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleOpenChange = (open: boolean) => {
    if (open) {
      playClickSound()
    }
    setIsOpen(open)
  }

  const handleToggleAudio = () => {
    playClickSound()
    onToggleAudio()
  }

  const handleLogout = () => {
    playClickSound()
    onLogout()
  }

  const handleShowAbout = () => {
    playClickSound()
    onShowAbout()
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="border-primary/20 hover:border-primary bg-transparent">
          <Settings className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 border-primary/20 bg-card">
        <DropdownMenuItem onClick={handleToggleAudio} className="cursor-pointer">
          {audioEnabled ? <Volume2 className="w-4 h-4 mr-2" /> : <VolumeX className="w-4 h-4 mr-2" />}
          SFX {audioEnabled ? "On" : "Off"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleShowAbout} className="cursor-pointer">
          <Info className="w-4 h-4 mr-2" />
          About Us
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer text-red-400 hover:text-red-300 focus:text-red-300"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
