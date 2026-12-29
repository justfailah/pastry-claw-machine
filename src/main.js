/** Svelte application entry point and global stylesheet registration. */
import { mount } from 'svelte'
import App from './App.svelte'
import './game/machine.css'
import './game/leaderboard.css'
import './game/reward-progress.css'
import './game/start-screen.css'
import './game/prize-unbox.css'

// Older Safari versions may still zoom on a second tap despite touch-action.
// Preserve scrolling, ordinary taps, and text editing.
let lastTap = null
document.addEventListener('touchend', event => {
  if (event.touches.length || event.changedTouches.length !== 1 ||
      event.target instanceof Element && event.target.closest('input, textarea, [contenteditable="true"]')) {
    lastTap = null
    return
  }
  const touch = event.changedTouches[0]
  const now = performance.now()
  if (lastTap && now - lastTap.time < 300 &&
      Math.hypot(touch.clientX - lastTap.x, touch.clientY - lastTap.y) < 25) {
    if (event.cancelable) event.preventDefault()
    lastTap = null
    return
  }
  lastTap = { time: now, x: touch.clientX, y: touch.clientY }
}, { passive: false })
document.addEventListener('touchcancel', () => { lastTap = null }, { passive: true })

mount(App, {
  target: document.getElementById('app'),
})
