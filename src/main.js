/** Svelte application entry point and global stylesheet registration. */
import { mount } from 'svelte'
import App from './App.svelte'
import './game/machine.css'
import './game/leaderboard.css'
import './game/reward-progress.css'
import './game/start-screen.css'
import './game/prize-unbox.css'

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
