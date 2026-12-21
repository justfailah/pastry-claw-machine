import { Prize } from './Prize.js'
import { getGridPosition } from './geometry.js'

export const POWER_UPS = {
  double: { label: 'Double Points', seconds: 10 },
  magnet: { label: 'Magnetic Claw', seconds: 10 },
  freeze: { label: 'Time Freeze', seconds: 10 },
}

// Pixel artwork is drawn on a 24 × 24 grid using the cabinet's pastel palette.
const INK = '#51336e'
const STAR = Array.from({ length: 10 }, (_, index) => {
  const angle = -Math.PI / 2 + index * Math.PI / 5
  const radius = index % 2 ? 3 : 6.5
  return [11.5 + Math.cos(angle) * radius, 11.5 + Math.sin(angle) * radius]
})

function insidePolygon(x, y, points) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i]
    const [bx, by] = points[j]
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside
  }
  return inside
}

function coinPixel(x, y) {
  const radius = Math.hypot(x - 11.5, y - 11.5)
  if (radius > 11) return null
  if (radius > 9.7) return INK
  if (radius > 8.1) return x + y < 20 ? '#fff1ac' : '#d78b36'
  if (radius > 7.2) return '#bc733a'
  if (insidePolygon(x, y, STAR)) return x + y < 20 ? '#fff3ac' : '#ffe065'
  if (insidePolygon(x - 1, y - 1, STAR)) return '#c78034'
  return '#f4b83f'
}

function magnetPixel(x, y) {
  const outer = x >= 3 && x <= 20 && y >= 3 && y <= 15
    || y >= 15 && y <= 20 && Math.hypot(x - 11.5, y - 14) <= 9
  const hole = x >= 9 && x <= 14 && y <= 13
    || y > 13 && Math.hypot(x - 11.5, y - 13) < 3.5
  if (!outer || hole) return null
  const neighbors = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  const edge = neighbors.some(([dx, dy]) => {
    const a = x + dx, b = y + dy
    const out = a >= 3 && a <= 20 && b >= 3 && b <= 15
      || b >= 15 && b <= 20 && Math.hypot(a - 11.5, b - 14) <= 9
    const gap = a >= 9 && a <= 14 && b <= 13 || b > 13 && Math.hypot(a - 11.5, b - 13) < 3.5
    return !out || gap
  })
  if (edge) return INK
  if (y <= 7) return y === 4 ? '#fffaff' : '#c8b5e8'
  if (x === 5 || y === 15 && x < 9) return '#ffb5d1'
  return y >= 18 || x >= 18 ? '#b95189' : '#ed79ac'
}

function snowPixel(x, y) {
  const dx = x - 11.5, dy = y - 11.5
  const radius = Math.hypot(dx, dy)
  if (radius < 2.1) return null
  if (radius < 3.6) return '#a0e3f5'
  for (let arm = 0; arm < 6; arm++) {
    const angle = -Math.PI / 2 + arm * Math.PI / 3
    const along = dx * Math.cos(angle) + dy * Math.sin(angle)
    const across = Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle))
    const stem = along >= 2.5 && along <= 11 && across <= 1
    const branch = along >= 5 && along <= 9 && Math.abs(across - (along - 5) * .8) <= 1
    if (stem || branch) return across < .55 ? '#e5fbff' : '#83cde9'
  }
  return null
}

export function sprite(type) {
  const paint = { double: coinPixel, magnet: magnetPixel, freeze: snowPixel }[type]
  let pixels = ''
  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 24; x++) {
      const color = paint(x, y)
      if (color) pixels += `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`
    }
  }
  return `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">${pixels}</svg>`
}

export class PowerUp extends Prize {
  constructor({ index, type }, game) {
    const el = document.createElement('div')
    el.className = `power-up power-up-${type}`
    el.innerHTML = sprite(type)
    el.setAttribute('aria-label', POWER_UPS[type].label)
    super({ el, ...getGridPosition(index, game.prizeSize, game.prizeSize, game.boardGeometry),
      w: game.prizeSize, h: game.prizeSize, index, type, points: 1, z: 0 }, game)
  }

  getTrayMarkup() {
    return `<div class="power-up power-up-${this.type}">${sprite(this.type)}</div>`
  }
}
