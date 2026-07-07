'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { AudioManager, SoundEffectType } from '@/lib/audio-manager'

interface AudioContextType {
  isMuted: boolean
  toggleMute: () => void
  playSound: (type: SoundEffectType) => void
  setVolume: (v: number) => void
  volume: number
}

const AudioCtx = createContext<AudioContextType>({
  isMuted: false,
  toggleMute: () => {},
  playSound: () => {},
  setVolume: () => {},
  volume: 0.5,
})

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolumeState] = useState(0.5)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('audio_muted')
    const vol = localStorage.getItem('audio_volume')
    if (stored === 'true') setIsMuted(true)
    if (vol) setVolumeState(parseFloat(vol))
  }, [])

  const toggleMute = useCallback(() => {
    const audio = AudioManager.getInstance()
    const muted = audio.toggleMute()
    setIsMuted(muted)
    localStorage.setItem('audio_muted', String(muted))
  }, [])

  const playSound = useCallback((type: SoundEffectType) => {
    if (!mounted) return
    AudioManager.getInstance().playSound(type)
  }, [mounted])

  const setVolume = useCallback((v: number) => {
    const audio = AudioManager.getInstance()
    audio.setMusicVolume(v)
    audio.setSfxVolume(v)
    setVolumeState(v)
    localStorage.setItem('audio_volume', String(v))
  }, [])

  const ctx: AudioContextType = { isMuted, toggleMute, playSound, setVolume, volume }

  return <AudioCtx.Provider value={ctx}>{children}</AudioCtx.Provider>
}

export function useAudioContext() {
  return useContext(AudioCtx)
}
