/** Game session with its world objects and controls */
import { Button } from './Button.js'
import { BackgroundMusic } from './BackgroundMusic.js'
import { SoundEffects } from './SoundEffects.js'
import { CameraFinale } from './CameraFinale.js'
import { KeyboardControls } from './KeyboardControls.js'
import { Chilli } from './Chilli.js'
import { Leaderboard } from './Leaderboard.js'
import { GameEffects } from './GameEffects.js'
import { GoldenPastry } from './GoldenPastry.js'
import { ScoreManager } from './ScoreManager.js'
import { Pastry } from './Pastry.js'
import { PowerUp, POWER_UPS, sprite } from './PowerUp.js'
import { PrizeUnbox } from './PrizeUnbox.js'
import { randomInt, rectanglesOverlap } from './geometry.js'
import { WorldObject } from './WorldObject.js'

const MACHINE_BUFFER = { x: 36, y: 16 }
const CORNER_BUFFER = 16
const GAME_SECONDS = 90

export class ClawMachineGame {
  constructor(root) {
    this.root = root
    this.music = new BackgroundMusic()
    this.music.play()
    this.sounds = new SoundEffects()
    this.cameraFinale = new CameraFinale(root, () => { this.elements.gameOver.hidden = false }, () => this.sounds.cameraFlash())
    this.activePowerUps = new Map()
    this.powerClock = null
    this.powerPausedAt = null
    this.powerTypeBag = []
    this.lastPowerType = null
    this.targets = []
    this.elements = this.getElements()
    this.settings = {
      targetPrize: null,
      collectedNumber: 0,
      score: 0,
      timeRemaining: GAME_SECONDS,
      timer: null,
      started: false,
      ended: false,
      timerPaused: false,
    }
    this.elements.timer.textContent = GAME_SECONDS
    this.elements.startButton.disabled = true
    this.measureBoard()
    this.worldContext = {
      root,
      box: this.elements.box,
      maxArmLength: this.maxArmLength,
    }
    this.elements.box.style.setProperty('--shadow-pos', `${this.maxArmLength}px`)
    this.leaderboard = new Leaderboard(root, () => this.settings.score)
    this.prizeUnbox = new PrizeUnbox(root, {
      onPause: () => this.pauseTimer(),
      onResume: () => this.resumeTimer(),
      onUnlock: () => this.sounds.tierUnlock(),
      onFinal: () => {
        this.finishGame(true)
        this.cameraFinale.show()
      },
    })
    this.scoreManager = new ScoreManager({
      scoreElement: this.elements.score,
      comboElement: this.elements.combo,
      onScoreChange: score => {
        this.settings.score = score
        this.prizeUnbox.updateScore(score)
      },
    })
    this.effects = new GameEffects(this.elements.box)
    this.createWorldObjects()
    this.createControls()
    this.createPrizes()    this.bindRestart()
    this.bindStart()
    this.playIntro()
  }

  getElements() {
    return {
      clawMachine: this.root.querySelector('.claw-machine'),
      box: this.root.querySelector('.box'),
      collectionBox: this.root.querySelector('.collection-box'),
      collectionArrow: this.root.querySelector('.collection-arrow'),
      timer: this.root.querySelector('.timer-value'),
      timerCard: this.root.querySelector('.timer-card'),
      score: this.root.querySelector('.score-value'),
      combo: this.root.querySelector('.combo-value'),
      powerStatus: this.root.querySelector('.active-power-ups'),
      gameOver: this.root.querySelector('.game-over'),
      finalScore: this.root.querySelector('.final-score'),
      startScreen: this.root.querySelector('.start-screen'),
      startButton: this.root.querySelector('.start-game-btn'),
      prizes: [],
    }
  }

  /** Reads the claw machine dimensions */
  measureBoard() {
    this.m =
      parseFloat(getComputedStyle(document.body).getPropertyValue('--m')) || 2
    this.prizeSize = 28 * this.m
    this.pastrySize = { w: this.prizeSize, h: this.prizeSize }

    // Prize coordinates are local to .box, independent of page scroll or layout.
    const machineHeight = this.elements.clawMachine.offsetHeight
    const machineTop = 0
    const machineWidth = this.elements.box.clientWidth
    const { height: machineTopHeight } = this.root
      .querySelector('.machine-top')
      .getBoundingClientRect()
    const bottom = this.root.querySelector('.machine-bottom')
    const machineBottomHeight = bottom.offsetHeight
    const machineBottomTop = bottom.offsetTop

    this.machineHeight = machineHeight
    this.machineWidth = machineWidth
    this.machineTopHeight = machineTopHeight
    this.maxArmLength = machineBottomTop - machineTop - MACHINE_BUFFER.y
    this.boardGeometry = {
      machineWidth,
      machineTop,
      machineBottomTop,
      machineBottomHeight,
      cornerBuffer: CORNER_BUFFER,
    }
  }

  /** Reconcile local coordinates if the cabinet changes size after mounting. */
  refreshBoardGeometry() {
    const old = { ...this.boardGeometry }
    this.measureBoard()
    if (old.machineWidth === this.machineWidth &&
        old.machineBottomTop === this.boardGeometry.machineBottomTop &&
        old.machineBottomHeight === this.boardGeometry.machineBottomHeight) return

    this.worldContext.maxArmLength = this.maxArmLength
    this.worldObjects.forEach(object => { object.maxArmLength = this.maxArmLength })
    const bottom = this.boardGeometry
    for (const prize of this.elements.prizes) {
      // Leave prizes in flight to their existing collection animation.
      if (prize.el.classList.contains('grabbed') || prize.el.classList.contains('selected')) continue
      const xRatio = prize.x / Math.max(1, old.machineWidth - prize.w)
      const yRatio = (prize.y - old.machineBottomTop) / Math.max(1, old.machineBottomHeight - prize.h)
      prize.x = Math.max(0, Math.min(bottom.machineWidth - prize.w - CORNER_BUFFER,
        xRatio * (bottom.machineWidth - prize.w)))
      prize.y = bottom.machineBottomTop + Math.max(0, Math.min(bottom.machineBottomHeight - prize.h,
        yRatio * (bottom.machineBottomHeight - prize.h)))
      prize.setStyles()
    }
    this.elements.box.style.setProperty('--shadow-pos', `${this.maxArmLength}px`)
  }

  createWorldObjects() {
    this.armJoint = new WorldObject(
      { className: 'arm-joint' },
      this.worldContext,
    )
    this.vertRail = new WorldObject(
      { className: 'vert', moveWith: [null, this.armJoint] },
      this.worldContext,
    )
    this.arm = new WorldObject({ className: 'arm' }, this.worldContext)
    this.worldObjects = [this.vertRail, this.armJoint, this.arm]
    this.arm.resizeShadow()
  }

  createControls() {
    const directions = {
      left: {
        object: this.vertRail,
        moveKey: 'x',
        target: () => MACHINE_BUFFER.x,
      },
      right: {
        object: this.vertRail,
        moveKey: 'x',
        target: () => this.machineWidth - this.armJoint.w - MACHINE_BUFFER.x,
      },
      up: {
        object: this.armJoint,
        moveKey: 'y',
        target: () => MACHINE_BUFFER.y,
      },
      down: {
        object: this.armJoint,
        moveKey: 'y',
        target: () => this.machineTopHeight - MACHINE_BUFFER.y,
      },
    }

    this.directionButtons = Object.entries(directions).map(
      ([name, { object, moveKey, target }]) =>
        new Button({
          root: this.root,
          className: `${name}-btn`,
          onPress: () => {
            this.stopMove(object)
            this.arm.el.classList.remove('missed')
            object.heldDir = name
            object.move({ moveKey, target: target() })
          },
          onRelease: () => {
            if (object.heldDir === name) this.stopMove(object)
          },
        }),
    )

    this.dropButton = new Button({
      root: this.root,
      className: 'drop-btn',
      onPress: () => this.startGrab(),
    })
    this.controlButtons = [...this.directionButtons, this.dropButton]
    this.keyboard = new KeyboardControls({
      directions: Object.fromEntries(
        Object.keys(directions).map((name, index) => [name, this.directionButtons[index]]),
      ),
      drop: this.dropButton,
      isPlaying: () => this.settings.started && !this.settings.ended &&
        !this.settings.timerPaused && !this.prizeUnbox.activeReward,
    })
  }

  /** Seeds the board with randomized standard, golden, and negative prizes. */
  createPrizes() {
    this.pastryTypes = ['beignet', 'egg_tart', 'lemon_tart', 'pretzel', 'tiramisu']
    this.sortedPastries = [...this.pastryTypes, ...this.pastryTypes, ...this.pastryTypes]
      .sort(() => 0.5 - Math.random())
      .slice(0, 12)

    const chilliIndex = randomInt(0, 11)
    const pastryIndexes = Array.from({ length: 12 }, (_, index) => index).filter(index => index !== chilliIndex)
    const goldenIndex = Math.random() < 0.15
      ? pastryIndexes[randomInt(0, pastryIndexes.length - 1)]
      : -1
    const availableSlots = pastryIndexes.filter(index => index !== goldenIndex)
    const powerIndex = availableSlots[randomInt(0, availableSlots.length - 1)]
    for (let index = 0; index < 12; index++) {
      if (index === chilliIndex) new Chilli({ index }, this)
      else if (index === goldenIndex) new GoldenPastry({ index }, this)
      else if (index === powerIndex) new PowerUp({ index, type: this.randomPowerType() }, this)
      else new Pastry({ index }, this)
    }
  }

  randomPastryType() {
    return this.pastryTypes[randomInt(0, this.pastryTypes.length - 1)]
  }

  randomPowerType() {
    if (!this.powerTypeBag.length) {
      this.powerTypeBag = Object.keys(POWER_UPS)
      for (let i = this.powerTypeBag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[this.powerTypeBag[i], this.powerTypeBag[j]] = [this.powerTypeBag[j], this.powerTypeBag[i]]
      }
      // Avoid repeating the last type across two consecutive bags.
      const last = this.powerTypeBag.length - 1
      if (last > 0 && this.powerTypeBag[last] === this.lastPowerType) {
        const other = Math.floor(Math.random() * last)
        ;[this.powerTypeBag[last], this.powerTypeBag[other]] = [this.powerTypeBag[other], this.powerTypeBag[last]]
      }
    }
    this.lastPowerType = this.powerTypeBag.pop()
    return this.lastPowerType
  }

  activatePowerUp(type) {
    this.sounds.powerUp(type)
    this.activePowerUps.set(type, (this.powerPausedAt ?? performance.now()) + POWER_UPS[type].seconds * 1000)
    this.updatePowerClock()
    if (!this.powerClock && this.activePowerUps.size) {
      this.powerClock = setInterval(() => this.updatePowerClock(), 100)
    }
  }

  /** Expire each power-up relative to its own activation time. */
  updatePowerClock() {
    const now = this.powerPausedAt ?? performance.now()
    for (const [type, expiresAt] of this.activePowerUps) {
      if (expiresAt <= now) this.activePowerUps.delete(type)
    }
    this.renderPowerUps()
    if (!this.activePowerUps.size) {
      clearInterval(this.powerClock)
      this.powerClock = null
    }
  }

  /** Mirrors the remaining duration used by the power-up mechanics. */
  renderPowerUps() {
    const panel = this.elements.powerStatus
    panel.hidden = this.activePowerUps.size === 0
    panel.replaceChildren()
    const now = this.powerPausedAt ?? performance.now()
    for (const [type, expiresAt] of this.activePowerUps) {
      const remaining = Math.max(0, expiresAt - now)
      const seconds = Math.ceil(remaining / 1000)
      const row = document.createElement('div')
      row.className = 'active-power-row'
      row.innerHTML = `<span class="active-power-icon" aria-hidden="true">${sprite(type)}</span><span>${POWER_UPS[type].label}</span><strong>${seconds}s</strong><span class="active-power-track" aria-hidden="true"><i style="width:${remaining / (POWER_UPS[type].seconds * 1000) * 100}%"></i></span>`
      panel.append(row)
    }
  }

  spawnReplacement(prize) {
    if (this.settings.ended) return

    const { index } = prize
    this.elements.prizes = this.elements.prizes.filter(candidate => candidate !== prize)
    if (randomInt(0, 11) === 0) {
      new Chilli({ index }, this)
    } else if (!this.elements.prizes.some(candidate => candidate instanceof PowerUp) && Math.random() < 0.2) {
      new PowerUp({ index, type: this.randomPowerType() }, this)
    } else if (Math.random() < 0.15) {
      new GoldenPastry({ index, pastryType: this.randomPastryType() }, this)
    } else {
      new Pastry({ index, pastryType: this.randomPastryType() }, this)
    }
  }
  bindRestart() {
    this.handleRestart = () => window.location.reload()
    this.root.querySelector('.restart-btn').addEventListener('click', this.handleRestart)
  }

  bindStart() {
    this.handleStart = () => {
      if (this.settings.started || this.elements.startButton.disabled) return

      this.settings.started = true
      this.elements.startScreen.hidden = true
      this.activateControls()
      this.startTimer()
      this.dropButton.el.focus()
    }
    this.elements.startButton.addEventListener('click', this.handleStart)
  }

  /** Selects the nearest prize that overlap the claw-shadow hit area. */
  getClosestPrize() {
    this.settings.targetPrize = null
    // Match pickup area to the visible shadow under the claw
    const shadowScale =
      Number.parseFloat(getComputedStyle(this.elements.box).getPropertyValue('--scale')) || 1
    const shadowWidth = 40 * shadowScale
    const shadowHeight = 32 * shadowScale
    const hitPadding = 3
    const claw = {
      x: this.armJoint.x - 15 + (40 - shadowWidth) / 2 - hitPadding,
      y: this.armJoint.y + this.maxArmLength + (32 - shadowHeight) / 2 - hitPadding,
      w: shadowWidth + hitPadding * 2,
      h: shadowHeight + hitPadding * 2,
    }
    const magnetic = this.activePowerUps.has('magnet')
    const pickupArea = magnetic
      ? { x: claw.x - 26, y: claw.y - 26, w: claw.w + 52, h: claw.h + 52 }
      : claw
    const overlappedPrizes = this.elements.prizes.filter(prize =>
      !prize.el.classList.contains('selected') && rectanglesOverlap(prize, pickupArea),
    )

    this.targets = []
    if (!overlappedPrizes.length) return

    const distanceFromClawCenter = prize =>
      Math.hypot(
        prize.x + prize.w / 2 - (claw.x + claw.w / 2),
        prize.y + prize.h / 2 - (claw.y + claw.h / 2),
      )
    const sorted = overlappedPrizes.sort(
      (a, b) => distanceFromClawCenter(a) - distanceFromClawCenter(b),
    )
    const prize = sorted[0]
    // The magnet can pull any nearby prize, including a chilli and its penalty.
    this.targets = magnetic ? sorted.slice(0, 3) : [prize]

    this.targets.forEach(item => {
      item.setClawPos({ x: claw.x, y: claw.y })
      item.setTransformOrigin({ x: claw.x - item.x, y: claw.y - item.y })
    })
    this.settings.targetPrize = this.targets[0]
  }

  stopMove(object) {
    clearInterval(object.interval)
    object.interval = null
    object.heldDir = null
  }

  /** Runs the entire sequence for one drop. */
  startGrab() {
    this.sounds.clawDrop()
    this.deactivateControls()
    this.doublePointsForGrab = this.activePowerUps.has('double')
    this.arm.el.classList.remove('missed')
    this.getClosestPrize()

    setTimeout(() => {
      this.arm.el.classList.add('open')
      this.arm.move({
        moveKey: 'h',
        target: this.maxArmLength,
        moveTime: 80,
        next: () =>
          setTimeout(() => {
            this.arm.el.classList.remove('open')
            this.grabPrize()
            this.arm.resumeMove({
              moveKey: 'h',
              moveTime: 80,
              next: () =>
                this.vertRail.resumeMove({
                  moveKey: 'x',
                  next: () =>
                    this.armJoint.resumeMove({
                      moveKey: 'y',
                      next: () => this.dropPrize(),
                    }),
                }),
            })
          }, 500),
      })
    }, 500)
  }

  grabPrize() {
    const prize = this.settings.targetPrize
    if (!prize) {
      this.arm.el.classList.add('missed')
      return
    }

    this.vertRail.moveWith = [...this.targets, this.armJoint]
    this.armJoint.moveWith = [...this.targets]
    this.arm.moveWith = [...this.targets]
    this.targets.forEach(item => {
      item.z = 6
      item.setRotateAngle()
      item.setAfter?.()
      item.el.classList.add('grabbed')
    })
  }

  dropPrize() {
    this.arm.el.classList.add('open')
    const prizes = [...this.targets]
    prizes.forEach(prize => {
      prize.z = 3
      prize.move({
        moveKey: 'y',
        target: this.machineHeight - prize.h - 30,
        moveTime: 80,
      })
    })
    this.vertRail.moveWith = [null, this.armJoint]
    this.armJoint.moveWith = []
    this.arm.moveWith = []

    setTimeout(() => {
      this.arm.el.classList.remove('open')
      this.activateControls()
      if (prizes.some(prize => prize instanceof Pastry) && !this.settings.ended) this.sounds.successfulGrab()
      prizes.forEach(prize => {
        prize.el.classList.add('selected')
        this.spawnReplacement(prize)
        this.elements.collectionArrow.classList.add('active')
        if (this.settings.ended) return
        if (prize instanceof Chilli) this.sounds.chilli()
        if (prize instanceof PowerUp) {
          const result = this.scoreManager.award(prize, 1, { fixed: true })
          this.activatePowerUp(prize.type)
          this.effects.showPowerUp(prize)
          this.effects.showPrizeDrop(prize, result.delta)
          return
        }
        const result = this.scoreManager.award(prize, this.doublePointsForGrab ? 2 : 1)
        this.effects.showPrizeDrop(prize, result.delta)
      })
      this.targets = []
      this.settings.targetPrize = null
    }, 700)
  }

  /** Starts the clock once. */
  startTimer() {
    if (this.settings.ended || this.settings.timer) return
    this.settings.timer = setInterval(() => {
      const frozen = this.activePowerUps.has('freeze')
      if (!frozen) this.settings.timeRemaining = Math.max(0, this.settings.timeRemaining - 1)
      this.elements.timer.textContent = this.settings.timeRemaining
      if (this.settings.timeRemaining <= 10)
        this.elements.timerCard.classList.add('is-low')
      if (this.settings.timeRemaining === 0) this.finishGame()
    }, 1000)
  }

  pauseTimer() {
    if (this.settings.ended || !this.settings.timer) return
    clearInterval(this.settings.timer)
    this.settings.timer = null
    this.settings.timerPaused = true
    this.powerPausedAt = performance.now()
  }

  resumeTimer() {
    if (this.settings.ended || !this.settings.timerPaused) return
    this.settings.timerPaused = false
    if (this.powerPausedAt !== null) {
      const pausedFor = performance.now() - this.powerPausedAt
      for (const [type, expiresAt] of this.activePowerUps) this.activePowerUps.set(type, expiresAt + pausedFor)
      this.powerPausedAt = null
    }
    this.startTimer()
  }
  activateControls() {
    if (this.settings.ended) return

    if (!this.settings.started) {
      this.elements.startButton.disabled = false
      this.elements.startButton.focus()
      return
    }

    this.worldObjects.forEach(object => (object.interval = null))
    this.controlButtons.forEach(button => button.activate())
  }

  deactivateControls() {
    this.keyboard.releaseAll()
    ;[this.vertRail, this.armJoint].forEach(object => this.stopMove(object))
    this.controlButtons.forEach(button => button.deactivate())
  }

  finishGame(finalReward = false) {
    clearInterval(this.powerClock)
    this.activePowerUps.clear()
    this.renderPowerUps()
    this.settings.ended = true
    clearInterval(this.settings.timer)
    this.deactivateControls()
    this.worldObjects.forEach(object => this.stopMove(object))
    this.elements.finalScore.textContent = this.settings.score
    if (!finalReward) this.elements.gameOver.hidden = false
  }

  playIntro() {
    const centerX = Math.round((this.machineWidth - this.armJoint.w) / 2)
    const centerY = Math.round((MACHINE_BUFFER.y + this.machineTopHeight - MACHINE_BUFFER.y) / 2)
    this.armJoint.move({
      moveKey: 'y',
      target: centerY,
      moveTime: 80,
      next: () =>
        this.vertRail.resumeMove({
          moveKey: 'x',
          target: centerX,
          moveTime: 80,
          next: () => {
            Object.assign(this.armJoint.default, {
              y: this.machineTopHeight - MACHINE_BUFFER.y,
              x: MACHINE_BUFFER.x,
            })
            // The intro position is centered, while drops return to the collection hole.
            this.vertRail.default.x = MACHINE_BUFFER.x
            this.activateControls()
          },
        }),
    })
  }

  /** Releases timers and event listeners. */
  destroy() {
    this.cameraFinale.destroy()
    clearInterval(this.powerClock)
    this.sounds.destroy()
    this.music.destroy()
    clearInterval(this.settings.timer)
    this.keyboard.destroy()
    this.worldObjects.forEach(object => clearInterval(object.interval))
    this.controlButtons.forEach(button => button.destroy())
    this.leaderboard.destroy()
    this.scoreManager.destroy()
    this.prizeUnbox.destroy()
    this.elements.startButton.removeEventListener('click', this.handleStart)
    this.root
      .querySelector('.restart-btn')
      .removeEventListener('click', this.handleRestart)
  }
}
