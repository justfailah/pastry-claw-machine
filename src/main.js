/** Svelte application entry point and global stylesheet registration. */
import { mount } from 'svelte'
import App from './App.svelte'
import './game/machine.css'
import './game/leaderboard.css'
import './game/reward-progress.css'
import './game/start-screen.css'
import './game/prize-unbox.css'
import './game/camera-finale.css'

// Suppress Safari's double-tap zoom before it recenters the viewport.
// Ignore scrolling and editable fields so text entry remains usable.
let tapStart = null
let previousTap = null
document.addEventListener('touchstart', event => {
  if (event.touches.length !== 1 ||
      event.target instanceof Element && event.target.closest('input, textarea, [contenteditable="true"]')) {
    tapStart = previousTap = null
    return
  }
  const touch = event.touches[0]
  const now = performance.now()
  // Cancel the second tap at touchstart before Safari begins magnification.
  if (previousTap && now - previousTap.time < 350 &&
      Math.hypot(touch.clientX - previousTap.x, touch.clientY - previousTap.y) < 30) {
    if (event.cancelable) event.preventDefault()
    previousTap = null
  }
  tapStart = { x: touch.clientX, y: touch.clientY }
}, { capture: true, passive: false })
document.addEventListener('touchmove', event => {
  if (!tapStart) return
  const touch = event.touches[0]
  if (!touch || Math.hypot(touch.clientX - tapStart.x, touch.clientY - tapStart.y) > 10) {
    tapStart = previousTap = null
  }
}, { capture: true, passive: true })
document.addEventListener('touchend', event => {
  if (!tapStart || event.touches.length) return
  const now = performance.now()
  if (previousTap && now - previousTap.time < 350 &&
      Math.hypot(tapStart.x - previousTap.x, tapStart.y - previousTap.y) < 30) {
    if (event.cancelable) event.preventDefault()
    previousTap = null
  } else {
    previousTap = { ...tapStart, time: now }
  }
  tapStart = null
}, { capture: true, passive: false })
document.addEventListener('touchcancel', () => { tapStart = previousTap = null }, { passive: true })

// Catch Safari's native touch handling before it reaches the animated drop button.
for (const type of ['touchstart', 'touchend']) {
  document.addEventListener(type, event => {
    if (event.target instanceof Element && event.target.closest('.drop-btn') && event.cancelable) {
      event.preventDefault()
    }
  }, { capture: true, passive: false })
}

// Safari exposes native pinch gestures separately from pointer events.
// Cancel only multi-touch gestures so ordinary vertical scrolling remains native.
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(type, event => {
    if (event.cancelable) event.preventDefault()
  }, { passive: false })
}
for (const type of ['touchstart', 'touchmove']) {
  document.addEventListener(type, event => {
    if (event.touches.length > 1 && event.cancelable) event.preventDefault()
  }, { passive: false })
}

mount(App, {
  target: document.getElementById('app'),
})
