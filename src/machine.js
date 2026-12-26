/** Lifecycle adapter that creates and disposes the OOP game controller. */
import { ClawMachineGame } from './game/Game.js'

/** Mounts the game controller and returns its teardown callback. */
export function startMachine(root) {
  let game
  let frame
  let disposed = false
  let previousSize = ''
  const box = root.querySelector('.box')
  const bottom = root.querySelector('.machine-bottom')

  // Mobile browsers can settle their viewport after the initial mount.
  function initializeWhenReady() {
    if (disposed) return
    const size = `${box.clientWidth}:${box.clientHeight}:${bottom.offsetWidth}:${bottom.offsetHeight}:${bottom.offsetTop}`
    const ready = document.readyState === 'complete' &&
      box.clientWidth > 0 && box.clientHeight > 0 &&
      bottom.offsetHeight > 0 && getComputedStyle(bottom).position === 'absolute'
    if (ready && size === previousSize) {
      game = new ClawMachineGame(root)
      observer.observe(box)
      observer.observe(bottom)
      return
    }
    previousSize = ready ? size : ''
    frame = requestAnimationFrame(initializeWhenReady)
  }

  const observer = new ResizeObserver(() => {
    if (!game || disposed) return
    const size = `${box.clientWidth}:${box.clientHeight}:${bottom.offsetWidth}:${bottom.offsetHeight}:${bottom.offsetTop}`
    if (size === previousSize || !box.clientWidth || !bottom.offsetHeight) return
    previousSize = size
    game.refreshBoardGeometry()
  })

  frame = requestAnimationFrame(initializeWhenReady)
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    observer.disconnect()
    game?.destroy()
  }
}
