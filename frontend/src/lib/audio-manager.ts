// Audio Manager for Premium Gaming Experience
// Handles background music, sound effects, and audio controls

export class AudioManager {
  private static instance: AudioManager
  private audioContext: AudioContext | null = null
  private musicGainNode: GainNode | null = null
  private sfxGainNode: GainNode | null = null
  private currentMusic: HTMLAudioElement | null = null
  private musicVolume: number = 0.5
  private sfxVolume: number = 0.7
  private isMuted: boolean = false
  private isPlaying: boolean = false

  private constructor() {
    if (typeof window !== 'undefined') {
      this.initializeAudioContext()
    }
  }

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager()
    }
    return AudioManager.instance
  }

  private initializeAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      this.musicGainNode = this.audioContext.createGain()
      this.sfxGainNode = this.audioContext.createGain()
      
      this.musicGainNode.connect(this.audioContext.destination)
      this.sfxGainNode.connect(this.audioContext.destination)
      
      this.setMusicVolume(this.musicVolume)
      this.setSfxVolume(this.sfxVolume)
    } catch (error) {
    }
  }

  // Music Controls
  playMusic(url: string, loop: boolean = true) {
    if (this.currentMusic) {
      this.currentMusic.pause()
      this.currentMusic = null
    }

    this.currentMusic = new Audio(url)
    this.currentMusic.loop = loop
    this.currentMusic.volume = this.isMuted ? 0 : this.musicVolume
    
    this.currentMusic.play().catch(error => {
    })
    
    this.isPlaying = true
  }

  stopMusic() {
    if (this.currentMusic) {
      this.currentMusic.pause()
      this.currentMusic.currentTime = 0
      this.isPlaying = false
    }
  }

  pauseMusic() {
    if (this.currentMusic) {
      this.currentMusic.pause()
      this.isPlaying = false
    }
  }

  resumeMusic() {
    if (this.currentMusic && !this.isPlaying) {
      this.currentMusic.play()
      this.isPlaying = true
    }
  }

  setMusicVolume(volume: number) {
    this.musicVolume = Math.max(0, Math.min(1, volume))
    if (this.musicGainNode) {
      this.musicGainNode.gain.value = this.isMuted ? 0 : this.musicVolume
    }
    if (this.currentMusic) {
      this.currentMusic.volume = this.isMuted ? 0 : this.musicVolume
    }
  }

  // Sound Effects
  playSound(type: SoundEffectType) {
    if (!this.audioContext || this.isMuted) return

    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.sfxGainNode!)

    const soundConfig = this.getSoundConfig(type)
    
    oscillator.type = soundConfig.type
    oscillator.frequency.setValueAtTime(soundConfig.frequency, this.audioContext.currentTime)
    
    gainNode.gain.setValueAtTime(this.sfxVolume, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + soundConfig.duration)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + soundConfig.duration)
  }

  private getSoundConfig(type: SoundEffectType): SoundConfig {
    const configs: Record<SoundEffectType, SoundConfig> = {
      button: { type: 'sine', frequency: 800, duration: 0.1 },
      hover: { type: 'sine', frequency: 600, duration: 0.05 },
      click: { type: 'square', frequency: 1000, duration: 0.08 },
      success: { type: 'sine', frequency: 1200, duration: 0.3 },
      error: { type: 'sawtooth', frequency: 200, duration: 0.3 },
      countdown: { type: 'sine', frequency: 880, duration: 0.15 },
      roundStart: { type: 'triangle', frequency: 440, duration: 0.5 },
      roundEnd: { type: 'triangle', frequency: 330, duration: 0.6 },
      victory: { type: 'sine', frequency: 880, duration: 1.0 },
      defeat: { type: 'sawtooth', frequency: 220, duration: 0.8 },
      correct: { type: 'sine', frequency: 1047, duration: 0.2 },
      wrong: { type: 'sawtooth', frequency: 150, duration: 0.2 },
      notify: { type: 'sine', frequency: 932, duration: 0.4 },
      achievement: { type: 'triangle', frequency: 1174, duration: 0.6 },
      levelUp: { type: 'sine', frequency: 1318, duration: 0.8 },
    }

    return configs[type]
  }

  // Global Controls
  setSfxVolume(volume: number) {
    this.sfxVolume = Math.max(0, Math.min(1, volume))
    if (this.sfxGainNode) {
      this.sfxGainNode.gain.value = this.isMuted ? 0 : this.sfxVolume
    }
  }

  mute() {
    this.isMuted = true
    if (this.musicGainNode) {
      this.musicGainNode.gain.value = 0
    }
    if (this.sfxGainNode) {
      this.sfxGainNode.gain.value = 0
    }
    if (this.currentMusic) {
      this.currentMusic.volume = 0
    }
  }

  unmute() {
    this.isMuted = false
    if (this.musicGainNode) {
      this.musicGainNode.gain.value = this.musicVolume
    }
    if (this.sfxGainNode) {
      this.sfxGainNode.gain.value = this.sfxVolume
    }
    if (this.currentMusic) {
      this.currentMusic.volume = this.musicVolume
    }
  }

  toggleMute() {
    if (this.isMuted) {
      this.unmute()
    } else {
      this.mute()
    }
    return this.isMuted
  }

  // Getters
  getMusicVolume(): number {
    return this.musicVolume
  }

  getSfxVolume(): number {
    return this.sfxVolume
  }

  getIsMuted(): boolean {
    return this.isMuted
  }

  getIsPlaying(): boolean {
    return this.isPlaying
  }

  // Cleanup
  destroy() {
    this.stopMusic()
    if (this.audioContext) {
      this.audioContext.close()
    }
  }
}

// Types
export type SoundEffectType = 
  | 'button'
  | 'hover'
  | 'click'
  | 'success'
  | 'error'
  | 'countdown'
  | 'roundStart'
  | 'roundEnd'
  | 'victory'
  | 'defeat'
  | 'correct'
  | 'wrong'
  | 'notify'
  | 'achievement'
  | 'levelUp'

interface SoundConfig {
  type: OscillatorType
  frequency: number
  duration: number
}

// React Hook
export function useAudio() {
  const audioManager = AudioManager.getInstance()
  
  return {
    playMusic: (url: string, loop?: boolean) => audioManager.playMusic(url, loop),
    stopMusic: () => audioManager.stopMusic(),
    pauseMusic: () => audioManager.pauseMusic(),
    resumeMusic: () => audioManager.resumeMusic(),
    playSound: (type: SoundEffectType) => audioManager.playSound(type),
    setMusicVolume: (volume: number) => audioManager.setMusicVolume(volume),
    setSfxVolume: (volume: number) => audioManager.setSfxVolume(volume),
    mute: () => audioManager.mute(),
    unmute: () => audioManager.unmute(),
    toggleMute: () => audioManager.toggleMute(),
    musicVolume: audioManager.getMusicVolume(),
    sfxVolume: audioManager.getSfxVolume(),
    isMuted: audioManager.getIsMuted(),
    isPlaying: audioManager.getIsPlaying(),
  }
}