let audioEnabled = true

// Load audio preference from localStorage on initialization
if (typeof window !== "undefined") {
  const savedPreference = localStorage.getItem("audioEnabled")
  audioEnabled = savedPreference !== null ? JSON.parse(savedPreference) : true
}

export const isAudioEnabled = () => audioEnabled

export const setAudioEnabled = (enabled: boolean) => {
  audioEnabled = enabled
  if (typeof window !== "undefined") {
    localStorage.setItem("audioEnabled", JSON.stringify(enabled))
  }
}

export const playClickSound = () => {
  if (!audioEnabled) return

  try {
    const audio = new Audio("https://hebbkx1anhila5yf.public.blob.vercel-storage.com/mixkit-sci-fi-click-900-YM2waDpxAUBhbNOd1yV7poObchwjfW.wav")
    audio.volume = 0.1 // Set volume to 10% for subtle audio feedback
    audio.play().catch(() => {
      // Silently fail if audio can't play (e.g., user hasn't interacted with page yet)
    })
  } catch (error) {
    // Silently fail if audio creation fails
  }
}
