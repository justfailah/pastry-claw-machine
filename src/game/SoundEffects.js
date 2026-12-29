/** Plays short game cues independently of the background music. */
export class SoundEffects {
  constructor() {
    this.cues = Object.fromEntries(
      Object.entries({ drop: 'claw-drop', grab: 'successful-grab', power: 'power-up', tier: 'stage-clear', chilli: 'chilli', camera: 'camera-flash' })
        .map(([name, file]) => {
          const audio = new Audio(`${import.meta.env.BASE_URL}audio/${file}.mp3`)
          audio.preload = 'auto'
          audio.volume = 0.4
          return [name, audio]
        }),
    )
  }

  play(name) {
    const audio = this.cues[name]
    if (!audio) return
    audio.currentTime = 0
    audio.play().catch(error => console.warn(`${name} sound could not play.`, error))
  }

  clawDrop() { this.play('drop') }
  cameraFlash() { this.play('camera') }
  chilli() { this.play('chilli') }
  successfulGrab() { this.play('grab') }
  powerUp() { this.play('power') }
  tierUnlock() { this.play('tier') }

  destroy() {
    for (const audio of Object.values(this.cues)) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
  }
}
