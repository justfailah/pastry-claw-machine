/** Local-only camera capture and Polaroid export for the final reward. */
export class CameraFinale {
  constructor(root, onClose, onCapture) {
    this.onClose = onClose
    this.onCapture = onCapture
    this.modal = root.querySelector('.camera-finale')
    this.find = selector => this.modal.querySelector(selector)
    this.video = this.find('.camera-live')
    this.canvas = this.find('canvas')
    this.print = this.find('.printed-photo')
    this.status = this.find('.camera-status')
    this.openButton = this.find('.camera-open')
    this.shootButton = this.find('.camera-shoot')
    this.switchButton = this.find('.camera-switch')
    this.saveButton = this.find('.camera-save')
    this.retakeButton = this.find('.camera-retake')
    this.doneButton = this.find('.camera-done')
    this.file = this.find('.camera-file')
    this.stream = null
    this.facingMode = 'user'
    this.cameraRequest = 0
    this.disposed = false
    this.handlers = [
      [this.openButton, 'click', () => this.openCamera()],
      [this.shootButton, 'click', () => this.capture(this.video, this.video.videoWidth, this.video.videoHeight)],
      [this.switchButton, 'click', () => this.switchCamera()],
      [this.saveButton, 'click', () => this.save()],
      [this.retakeButton, 'click', () => this.reset()],
      [this.doneButton, 'click', () => { this.close(); this.onClose?.() }],
      [this.file, 'change', () => this.loadFile()],
    ]
    this.handlers.forEach(([el, type, handler]) => el.addEventListener(type, handler))
  }

  show() {
    this.modal.hidden = false
    this.reset()
    this.openButton.focus()
  }

  stopCamera() {
    this.cameraRequest++
    this.stream?.getTracks().forEach(track => track.stop())
    this.stream = null
    this.video.srcObject = null
    this.video.hidden = true
  }

  reset() {
    this.photoFile = null
    this.stopCamera()
    this.print.hidden = true
    this.print.classList.remove('is-printing')
    this.openButton.hidden = false
    this.shootButton.hidden = true
    this.switchButton.hidden = true
    this.facingMode = 'user'
    this.saveButton.hidden = true
    this.retakeButton.hidden = true
    this.file.value = ''
    this.status.textContent = 'Open the camera to take your final photo.'
  }

  async openCamera(requireFacingMode = false) {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.status.textContent = 'Camera unavailable. Choose a photo instead.'
      return
    }
    this.openButton.disabled = true
    this.switchButton.disabled = true
    const request = ++this.cameraRequest
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: requireFacingMode ? { exact: this.facingMode } : { ideal: this.facingMode } }, audio: false,
      })
      if (this.disposed || this.modal.hidden || request !== this.cameraRequest) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      this.stream = stream
      this.facingMode = stream.getVideoTracks()[0]?.getSettings().facingMode || this.facingMode
      this.video.classList.toggle('is-mirrored', this.facingMode === 'user')
      this.video.srcObject = stream
      this.video.hidden = false
      await this.video.play()
      this.openButton.hidden = true
      this.shootButton.hidden = false
      this.switchButton.hidden = false
      this.status.textContent = 'Ready when you are!'
      this.shootButton.focus()
    } catch {
      this.stopCamera()
      this.status.textContent = 'Camera access unavailable. Choose a photo instead.'
    } finally {
      this.openButton.disabled = false
      this.switchButton.disabled = false
    }
  }

  async switchCamera() {
    const previous = this.facingMode
    this.facingMode = previous === 'user' ? 'environment' : 'user'
    this.stopCamera()
    this.shootButton.hidden = true
    this.switchButton.hidden = true
    await this.openCamera(true)
    if (!this.stream && !this.modal.hidden) {
      this.facingMode = previous
      await this.openCamera()
    }
  }

  async loadFile() {
    const file = this.file.files[0]
    if (!file) return
    // Play during the selection gesture for mobile browsers.
    this.onCapture?.()
    try {
      const image = await createImageBitmap(file)
      this.capture(image, image.width, image.height, false)
      image.close()
    } catch {
      this.status.textContent = 'That image could not be opened. Please try another.'
    }
  }

  capture(source, width, height, playSound = true) {
    if (!width || !height) return
    const ctx = this.canvas.getContext('2d')
    const w = this.canvas.width, h = this.canvas.height
    ctx.fillStyle = '#fffaff'
    ctx.fillRect(0, 0, w, h)
    const frame = { x: 42, y: 42, w: w - 84, h: 700 }
    const scale = Math.max(frame.w / width, frame.h / height)
    const sw = frame.w / scale, sh = frame.h / scale
    // Bake cool film tones and a soft highlight bloom into the exported photo.
    ctx.save()
    ctx.beginPath()
    ctx.rect(frame.x, frame.y, frame.w, frame.h)
    ctx.clip()
    ctx.filter = 'saturate(82%) contrast(88%) brightness(108%)'
    ctx.save()
    if (source === this.video && this.facingMode === 'user') {
      ctx.translate(frame.x * 2 + frame.w, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(source, (width - sw) / 2, (height - sh) / 2, sw, sh, frame.x, frame.y, frame.w, frame.h)
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha = 0.16
    ctx.filter = 'blur(9px) brightness(115%) saturate(65%)'
    ctx.drawImage(source, (width - sw) / 2, (height - sh) / 2, sw, sh, frame.x, frame.y, frame.w, frame.h)
    ctx.restore()
    ctx.filter = 'none'
    ctx.fillStyle = 'rgba(125, 164, 230, 0.12)'
    ctx.fillRect(frame.x, frame.y, frame.w, frame.h)
    const vignette = ctx.createRadialGradient(w / 2, frame.y + frame.h / 2, 180, w / 2, frame.y + frame.h / 2, 510)
    vignette.addColorStop(0, 'rgba(35, 40, 75, 0)')
    vignette.addColorStop(1, 'rgba(35, 40, 75, 0.30)')
    ctx.fillStyle = vignette
    ctx.fillRect(frame.x, frame.y, frame.w, frame.h)
    ctx.restore()
    if (playSound) this.onCapture?.()
    ctx.fillStyle = '#51336e'
    ctx.textAlign = 'center'
    ctx.font = 'bold 34px monospace'
    ctx.fillText('Last picture of 2026 ♥', w / 2, 815)
    ctx.font = '22px monospace'
    ctx.fillText('You & I', w / 2, 860)
    this.stopCamera()
    this.openButton.hidden = this.shootButton.hidden = true
    this.switchButton.hidden = true
    this.retakeButton.hidden = false
    this.canvas.toBlob(blob => {
      if (!blob) {
        this.status.textContent = 'Photo could not be prepared. Please retake it.'
        return
      }
      this.photoFile = new File([blob], 'last-picture-of-2026.png', { type: 'image/png' })
      this.saveButton.hidden = false
    }, 'image/png')
    this.modal.classList.remove('is-flashing')
    void this.modal.offsetWidth
    this.modal.classList.add('is-flashing')
    this.print.hidden = false
    this.print.classList.add('is-printing')
    this.status.textContent = 'Your photo is ready to save.'
    this.retakeButton.focus()
  }

  async save() {
      const file = this.photoFile
      if (!file) return
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Last picture of 2026' })
          return
        } catch (error) {
          if (error.name === 'AbortError') return
        }
      }
      const url = URL.createObjectURL(file)
      const link = document.createElement('a')
      link.href = url
      link.download = file.name
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  close() {
    this.stopCamera()
    this.modal.hidden = true
  }

  destroy() {
    this.disposed = true
    this.close()
    this.handlers.forEach(([el, type, handler]) => el.removeEventListener(type, handler))
  }
}
