/** Maps held keys to the machine's existing controls. */
export class KeyboardControls {
  constructor({ directions, drop, isPlaying }) {
    this.buttons = {
      ArrowUp: directions.up,
      ArrowDown: directions.down,
      ArrowLeft: directions.left,
      ArrowRight: directions.right,
      Space: drop,
    }
    this.isPlaying = isPlaying
    this.held = new Set()

    this.onKeyDown = event => {
      const button = this.buttons[event.code]
      if (!button || !this.isPlaying() || button.isLocked) return
      if (event.altKey || event.ctrlKey || event.metaKey) return
      event.preventDefault()
      if (event.repeat || this.held.has(event.code)) return
      this.held.add(event.code)
      button.press()
    }
    this.onKeyUp = event => {
      if (!this.held.delete(event.code)) return
      event.preventDefault()
      this.buttons[event.code].release()
    }
    this.onBlur = () => this.releaseAll()
    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('blur', this.onBlur)
  }

  releaseAll() {
    this.held.forEach(code => this.buttons[code].release())
    this.held.clear()
  }

  destroy() {
    this.releaseAll()
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('blur', this.onBlur)
  }
}
