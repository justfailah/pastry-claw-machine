<!-- Start view: introductory overlay shown before the round begins. -->
<script>
  import { sprite, POWER_UPS } from '../game/PowerUp.js'
  const powerUps = ['double', 'magnet', 'freeze']
  const directionKeys = [
    { x: 11, y: 1, angle: 0 },
    { x: 1, y: 11, angle: 270 },
    { x: 21, y: 11, angle: 90 },
    { x: 11, y: 21, angle: 180 },
  ]
</script>

<div class="start-screen" role="dialog" aria-modal="true" aria-labelledby="start-title">
  <div class="start-card">
    <p class="hud-label">PASTRY CLAW MACHINE</p>
    <h1 id="start-title">READY TO PLAY?</h1>
    <ol class="play-guide" aria-label="How to play">
      <li>
        <svg viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">
          {#each directionKeys as key}
            <g transform="translate({key.x} {key.y})">
              <path fill="#7043a3" d="M2 0h6v2h2v6H8v2H2V8H0V2h2z"/>
              <path fill="#a879d7" d="M2 1h6v1H2z"/>
              <path fill="#fffaff" transform="rotate({key.angle} 5 5)" d="M4 8V5H2l3-3 3 3H6v3z"/>
            </g>
          {/each}
        </svg>
        <span><strong>Move</strong><small>Arrow keys or D-pad</small></span>
      </li>
      <li>
        <svg viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">
          <path fill="#51336e" d="M14 0h4v9h5v3h4v4h3v5h-3v4h-4v-4h3v-4h-3v-3H9v3H6v4h3v4H5v-4H2v-5h3v-4h4V9h5z"/>
          <path fill="#e995ba" d="M11 25h10v3h-3v3h-4v-3h-3z"/>
          <path fill="#fff0b3" d="M12 23h8v4h-8z"/>
        </svg>
        <span><strong>Grab</strong><small>Tap claw or press Space</small></span>
      </li>
      <li>
        <svg viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">
          <path fill="#51336e" d="M2 15h28v15H2z"/>
          <path fill="#b987eb" d="M5 18h22v9H5z"/>
          <path fill="#7043a3" d="M9 19h14v5H9z"/>
          <path fill="#e995ba" d="M13 1h6v7h4l-7 7-7-7h4z"/>
        </svg>
        <span><strong>Score</strong><small>Claw delivers to the left hole</small></span>
      </li>
    </ol>
    <div class="guide-power-ups" aria-label="Power-ups">
      {#each powerUps as type}
        <span class="guide-power-up" title={POWER_UPS[type].label}>
          {@html sprite(type)}
          <small>{POWER_UPS[type].label}</small>
        </span>
      {/each}
    </div>
    <p class="start-warning">Avoid chilli <span>−1 point</span></p>
    <p class="start-time">Pastries +2 · Gold +6</p>
    <p class="start-time">90 SECOND ROUND</p>
    <button class="start-game-btn" type="button" disabled>Start game</button>
    <p class="music-credit">Music by <a href="https://pixabay.com/users/velariomusic-54515099/" target="_blank" rel="noreferrer">Marco Conti</a> on <a href="https://pixabay.com/service/license-summary/" target="_blank" rel="noreferrer">Pixabay</a></p>
  </div>
</div>
