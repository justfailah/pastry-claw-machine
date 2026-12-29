<script>
  import { sprite, POWER_UPS } from '../game/PowerUp.js'
  import chilli from '../../Assets/chilli_before.png'

  const powerUps = ['double', 'magnet', 'freeze']
  const descriptions = {
    double: 'Double base pastry points',
    magnet: 'Grab up to 3 items',
    freeze: 'Pause the timer',
  }
</script>

<!-- A quick reference for the collectibles in the machine. -->
<aside class="collectibles-panel" aria-labelledby="collectibles-title">
  <header>
    <p>FIELD GUIDE</p>
    <h2 id="collectibles-title">Collectibles</h2>
  </header>
  <ul>
    {#each powerUps as type}
      <li>
        <span class="collectible-art" aria-hidden="true">{@html sprite(type)}</span>
        <span><strong>{POWER_UPS[type].label}</strong><small>{descriptions[type]} · 10s</small></span>
      </li>
    {/each}
    <li class="collectible-chilli">
      <span class="collectible-art" aria-hidden="true"><img src={chilli} alt="" /></span>
      <span><strong>Chilli</strong><small>Lose 1 point</small></span>
    </li>
  </ul>
</aside>
