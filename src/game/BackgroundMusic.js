/** Manages the game's looping background track. */
export class BackgroundMusic {
  constructor() {
    this.audio = new Audio(`${import.meta.env.BASE_URL}audio/relaxing-music.mp3`)
    this.audio.loop = true
    this.audio.volume = 0.25
    this.onInteraction = () => this.play()
    this.interactionEvents = ['pointerdown', 'touchend', 'keydown']
    this.interactionEvents.forEach(type => window.addEventListener(type, this.onInteraction, true))
  }

  play() {
    if (!this.audio.paused) return
    this.audio.play().then(() => this.removeInteractionFallback()).catch(() => {
      // Browsers may require a user gesture before audible playback.
    })
  }

  removeInteractionFallback() {
    this.interactionEvents.forEach(type => window.removeEventListener(type, this.onInteraction, true))
  }

  pause() {
    this.audio.pause()
  }

  destroy() {
    this.removeInteractionFallback()
    this.pause()
    this.audio.removeAttribute('src')
    this.audio.load()
  }
}
