/** Handles press-and-hold pointer input for machine controls.*/
export class Button {
  constructor({ root, className, onPress, onRelease }) {
    this.el = root.querySelector(`.${className}`)
    this.isLocked = true
    this.isPressed = false
    this.onPress = onPress
    this.onRelease = onRelease

    // Keeps a held direction active until release
    this.handlePointerDown = event => {
      if (event.pointerType === 'touch' || event.pointerType === 'pen') event.preventDefault()
      if (this.isLocked) return
      this.el.setPointerCapture(event.pointerId)
      this.press()
    }

    // Safari can start its native loupe from a touch even when selection is disabled.
    this.preventNativeTouch = event => {
      if (event.cancelable) event.preventDefault()
    }

    this.handleRelease = () => {
      if (!this.isPressed) return
      this.isPressed = false
      this.onRelease?.()
    }

    this.el.addEventListener('pointerdown', this.handlePointerDown)
    this.el.addEventListener('touchstart', this.preventNativeTouch, { passive: false })
    this.el.addEventListener('touchend', this.preventNativeTouch, { passive: false })
    ;['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type =>
      this.el.addEventListener(type, this.handleRelease),
    )
  }

  /** Shares the same actions between pointer and keyboard input. */
  press() {
    if (this.isLocked || this.isPressed) return
    this.isPressed = true
    this.onPress?.()
  }

  release() {
    this.handleRelease()
  }

  activate() {
    this.isLocked = false
    this.el.classList.add('active')
  }

  deactivate() {
    this.isLocked = true
    this.el.classList.remove('active')
    this.handleRelease()
  }

  destroy() {
    this.el.removeEventListener('pointerdown', this.handlePointerDown)
    this.el.removeEventListener('touchstart', this.preventNativeTouch)
    this.el.removeEventListener('touchend', this.preventNativeTouch)
    ;['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type =>
      this.el.removeEventListener(type, this.handleRelease),
    )
  }
}
