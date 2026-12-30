/** Tracks reward tiers and prize-unboxing interaction. */
const REWARDS = [
  {
    id: 'trophy',
    order: 1,
    score: 10,
    title: 'Trophy Gift',
    message: 'Best boyfriend in the world',
    art: 'is-trophy',
  },
  {
    id: 'mystery',
    order: 2,
    score: 20,
    title: 'Movie Date',
    message: 'A movie date for two!',
    art: 'is-mystery',
  },
  {
    id: 'bento',
    order: 3,
    score: 30,
    title: 'Bento of Your Choice',
    message: 'Choose what I cook for your shift!',
    art: 'is-bento',
  },
  {
    id: 'letter',
    order: 4,
    score: 40,
    title: 'Love Letter',
    message: 'With all my love ♥',
    art: 'is-letter',
    // Edit these entries to write one page per array item.
    letter: [
      'My cowok,\n\nThank you for being my biggest blessing this year.\n\nEvery little moment with you means more than you know & I appreciate them with all my heart.',
      'You’ve grown so much as a partner & an individual that I couldn’t be any more prouder.\n\nIt’s a privilege to not only watch you but to be by your side.',
      'There’s still so much to learn about you & I can’t wait for all the memories we have yet to make.\n\nYours truly, manja ♥',
    ],
  },
  {
    id: 'vip',
    order: 5,
    score: 50,
    title: 'Ultimate Date Day',
    message: 'Your dream date day awaits ♥',
    art: 'is-vip',
  },
]

export class PrizeUnbox {
  constructor(root, { onPause, onResume, onUnlock, onFinal } = {}) {
    this.onUnlock = onUnlock
    this.onFinal = onFinal
    this.root = root
    this.modal = root.querySelector('.prize-popup')
    this.card = root.querySelector('.prize-card')
    this.tierLabel = root.querySelector('.prize-tier-label')
    this.title = root.querySelector('.prize-title')
    this.openButton = root.querySelector('.prize-open-btn')
    this.reveal = root.querySelector('.prize-reveal')
    this.revealArt = root.querySelector('.prize-reveal-art')
    this.message = root.querySelector('.prize-message')
    this.closeButton = root.querySelector('.prize-close-btn')
    this.progress = root.querySelector('.reward-progress')
    this.progressScore = root.querySelector('.reward-progress-score')
    this.nextReward = root.querySelector('.reward-next')
    this.mealForm = root.querySelector('.bento-form')
    this.mealInput = root.querySelector('.bento-meal')
    this.mealResult = root.querySelector('.bento-result')
    this.letterText = root.querySelector('.letter-text')
    this.letterNav = root.querySelector('.letter-nav')
    this.letterPrevious = root.querySelector('.letter-previous')
    this.letterNext = root.querySelector('.letter-next')
    this.letterCounter = root.querySelector('.letter-counter')
    this.envelope = root.querySelector('.letter-envelope')
    this.vipFlip = root.querySelector('.vip-flip')
    this.handleVipFlip = () => {
      const flipped = this.vipFlip.classList.toggle('is-flipped')
      this.vipFlip.setAttribute('aria-pressed', String(flipped))
      this.vipFlip.setAttribute('aria-label', flipped ? 'Flip VIP pass to front' : 'Flip VIP pass to view benefits')
      this.vipFlip.querySelector('.vip-front').setAttribute('aria-hidden', String(flipped))
      this.vipFlip.querySelector('.vip-back').setAttribute('aria-hidden', String(!flipped))
    }
    this.vipFlip.addEventListener('click', this.handleVipFlip)
    this.envelopeTimer = null
    this.handleEnvelope = () => {
      if (this.activeReward?.id !== 'letter' || this.opened || this.envelopeTimer) return
      this.envelope.classList.add('is-opening')
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      this.envelopeTimer = window.setTimeout(() => {
        this.envelopeTimer = null
        this.envelope.hidden = true
        this.open()
        if (!this.letterNav.hidden && !this.letterNext.disabled) this.letterNext.focus()
      }, reducedMotion ? 0 : 900)
    }
    this.envelope.addEventListener('click', this.handleEnvelope)
    this.letterPage = 0
    this.handlePreviousPage = () => this.changeLetterPage(-1)
    this.handleNextPage = () => this.changeLetterPage(1)
    this.letterPrevious.addEventListener('click', this.handlePreviousPage)
    this.letterNext.addEventListener('click', this.handleNextPage)
    this.handleMealSubmit = event => {
      event.preventDefault()
      const meal = this.mealInput.value.trim()
      if (!meal) {
        this.mealInput.setCustomValidity('Please enter a meal choice.')
        this.mealInput.reportValidity()
        return
      }
      this.mealInput.setCustomValidity('')
      this.mealResult.textContent = `Lunch request: ${meal}`
      this.mealResult.hidden = false
      this.mealForm.hidden = true
      this.closeButton.disabled = false
      this.closeButton.focus()
    }
    this.handleMealInput = () => this.mealInput.setCustomValidity('')
    this.mealInput.addEventListener('input', this.handleMealInput)
    this.mealForm.addEventListener('submit', this.handleMealSubmit)
    this.markers = new Map(
      REWARDS.map(reward => [
        reward.id,
        root.querySelector(`.reward-marker[data-reward="${reward.id}"]`),
      ]),
    )

    this.onPause = onPause
    this.onResume = onResume
    this.highestScore = 0
    this.currentScore = 0
    this.unlockedRewards = new Set()
    this.pendingRewards = []
    this.activeReward = null
    this.opened = false
    this.returnFocusTo = null

    this.handleOpen = () => this.open()
    this.handleClose = () => this.close()
    this.openButton.addEventListener('click', this.handleOpen)
    this.closeButton.addEventListener('click', this.handleClose)
    this.renderProgress()
  }

  changeLetterPage(offset) {
    const pages = this.activeReward?.letter ?? []
    this.letterPage = Math.max(0, Math.min(pages.length - 1, this.letterPage + offset))
    this.letterText.textContent = pages[this.letterPage] ?? ''
    this.letterCounter.textContent = `${this.letterPage + 1} / ${pages.length}`
    this.letterPrevious.disabled = this.letterPage === 0
    this.letterNext.disabled = this.letterPage >= pages.length - 1
    this.letterNav.hidden = pages.length < 2
  }

  /** Unlocks each threshold once while keeping the bar tied to current score. */
  updateScore(score) {
    this.currentScore = score
    this.highestScore = Math.max(this.highestScore, score)
    REWARDS.forEach(reward => {
      if (this.highestScore < reward.score || this.unlockedRewards.has(reward.id)) return
      this.unlockedRewards.add(reward.id)
      this.pendingRewards.push(reward)
    })

    this.renderProgress()
    this.showNextReward()
  }

  renderProgress() {
    const maximum = REWARDS[REWARDS.length - 1].score
    const progressScore = Math.max(0, Math.min(maximum, this.currentScore))
    // Space milestones evenly and interpolate progress between their scores.
    const scores = [0, ...REWARDS.map(reward => reward.score)]
    const nextIndex = scores.findIndex(score => score >= progressScore)
    const upper = Math.max(1, nextIndex < 0 ? scores.length - 1 : nextIndex)
    const fraction = (progressScore - scores[upper - 1]) / (scores[upper] - scores[upper - 1])
    const percent = ((upper - 1 + fraction) / REWARDS.length) * 100
    this.progress.style.setProperty('--reward-progress', `${percent}%`)
    this.progress.setAttribute('aria-valuenow', String(Math.min(maximum, progressScore)))
    this.progressScore.textContent = progressScore

    REWARDS.forEach((reward, index) => {
      const marker = this.markers.get(reward.id)
      if (marker) marker.style.top = `calc(12px + (100% - 24px) * ${1 - (index + 1) / REWARDS.length})`
      this.markers.get(reward.id)?.classList.toggle(
        'is-unlocked',
        this.unlockedRewards.has(reward.id),
      )
    })

    const next = REWARDS.find(reward => !this.unlockedRewards.has(reward.id))
    this.nextReward.textContent = next
      ? `NEXT PRIZE AT ${next.score} PTS`
      : 'ALL PRIZES UNLOCKED!'
  }

  /** Queues reward dialogs one at a time and pauses play while being shown. */
  showNextReward() {
    if (this.activeReward || !this.pendingRewards.length) return

    this.activeReward = this.pendingRewards.shift()
    this.onUnlock?.()
    this.opened = false
    this.returnFocusTo = document.activeElement
    this.tierLabel.textContent = `TIER ${this.activeReward.order} UNLOCKED`
    this.title.textContent = this.activeReward.title
    this.message.textContent = this.activeReward.message
    this.letterPage = 0
    if (this.activeReward.letter) this.changeLetterPage(0)
    this.revealArt.className = `prize-reveal-art ${this.activeReward.art}`
    this.openButton.hidden = false
    this.reveal.hidden = true
    this.card.classList.remove('is-unboxed')
    this.card.dataset.reward = this.activeReward.id
    this.vipFlip.classList.remove('is-flipped')
    this.vipFlip.setAttribute('aria-pressed', 'false')
    this.vipFlip.setAttribute('aria-label', 'Flip VIP pass to view benefits')
    this.vipFlip.querySelector('.vip-front').setAttribute('aria-hidden', 'false')
    this.vipFlip.querySelector('.vip-back').setAttribute('aria-hidden', 'true')
    const isLetter = this.activeReward.id === 'letter'
    this.envelope.hidden = !isLetter
    this.envelope.classList.remove('is-opening')
    this.openButton.hidden = isLetter || this.activeReward.id === 'vip'
    this.closeButton.disabled = this.activeReward.id === 'bento'
    this.mealForm.hidden = this.activeReward.id !== 'bento'
    this.mealResult.hidden = true
    this.mealForm.reset()
    this.mealInput.setCustomValidity('')
    this.onPause?.()
    this.modal.hidden = false
    if (this.activeReward.id === 'vip') {
      this.open()
      this.vipFlip.focus()
      return
    }
    ;(isLetter ? this.envelope : this.activeReward.id === 'vip' ? this.vipFlip : this.openButton).focus()
  }

  open() {
    if (!this.activeReward || this.opened) return

    this.opened = true
    this.card.classList.add('is-unboxed')
    this.openButton.hidden = true
    this.reveal.hidden = false
    if (this.activeReward.id === 'bento') this.mealInput.focus()
    else this.closeButton.focus()
  }

  close() {
    if (!this.activeReward) return
    if (this.activeReward.id === 'bento' && !this.mealInput.value.trim()) return
    if (this.activeReward.id === 'bento' && !this.mealForm.hidden) return

    const isFinal = this.activeReward.id === 'vip'
    this.modal.hidden = true
    this.activeReward = null
    this.returnFocusTo?.focus?.()

    if (this.pendingRewards.length) {
      this.showNextReward()
      return
    }

    if (isFinal) this.onFinal?.()
    else this.onResume?.()
  }

  destroy() {
    this.vipFlip.removeEventListener('click', this.handleVipFlip)
    window.clearTimeout(this.envelopeTimer)
    this.envelope.removeEventListener('click', this.handleEnvelope)
    this.openButton.removeEventListener('click', this.handleOpen)
    this.closeButton.removeEventListener('click', this.handleClose)
    this.mealForm.removeEventListener('submit', this.handleMealSubmit)
    this.mealInput.removeEventListener('input', this.handleMealInput)
    this.letterPrevious.removeEventListener('click', this.handlePreviousPage)
    this.letterNext.removeEventListener('click', this.handleNextPage)
  }
}
