<script>
  import couplePhoto from '../../Assets/couple-trophy.jpg'
  import moviePhoto from '../../Assets/movie-date.jpg'
  import bentoArt from '../../Assets/bento-original.svg'
  import envelopeArt from '../../Assets/letter-envelope.svg'
</script>

<!-- Prize view: modal structure used for each unlocked reward. -->
<div class="prize-popup" hidden>
  <div class="prize-card" role="dialog" aria-modal="true" aria-labelledby="prize-title">
    <p class="prize-eyebrow prize-tier-label">TIER 1 UNLOCKED</p>
    <h2 id="prize-title" class="prize-title">Trophy Gift</h2>
    <div class="prize-gift" aria-hidden="true"></div>
    <button class="prize-open-btn" type="button">Unbox your prize</button>
    <button class="letter-envelope" type="button" aria-label="Open the love letter" hidden>
      <span class="envelope-paper" aria-hidden="true"></span>
      <img class="envelope-illustration" src={envelopeArt} alt="" />
      <span class="envelope-sparkle sparkle-left" aria-hidden="true"></span>
      <span class="envelope-sparkle sparkle-right" aria-hidden="true"></span>
      <span class="envelope-prompt">Click to open</span>
    </button>
    <div class="prize-reveal" hidden>
      <div class="prize-reveal-art is-trophy" aria-hidden="true"></div>
      <figure class="trophy-photo">
        <img src={couplePhoto} alt="Us making a heart with our hands" />
        <figcaption>You &amp; I <span class="trophy-heart" aria-label="heart">♥</span></figcaption>
      </figure>
      <figure class="movie-ticket">
        <div class="ticket-main">
          <div class="ticket-heading">★ Cinema Time ★</div>
          <div class="ticket-photo-wrap">
            <img src={moviePhoto} alt="Us together at the movies" />
          </div>
          <svg class="ticket-popcorn" viewBox="0 0 24 26" aria-hidden="true" shape-rendering="crispEdges">
            <path fill="#39224f" d="M3 7h2V4h4V2h5v2h4v2h3v4h2v3h-2l-3 12H6L3 13H1v-4h2z" />
            <path fill="#fff0a8" d="M4 8h3V6h3V4h3v2h4v2h3v3H4z" />
            <path fill="#ffda62" d="M7 8h3v2H7zm6-2h2v3h-2zm4 3h3v2h-3z" />
            <path fill="#fffaff" d="M5 13h14l-3 10H8z" />
            <path fill="#bd4d80" d="M7 13h3l1 10H9zm6 0h3l-2 10h-2z" />
          </svg>
          <div class="ticket-caption">Movie date ♥</div>
        </div>
        <div class="ticket-stub" aria-hidden="true"><strong>Ticket</strong><span>Admit two</span><small>NO. 002</small></div>
      </figure>
      <div class="bento-prize">
        <img src={bentoArt} alt="Pixel bento boxes with bear shaped rice and fruit" />
        <form class="bento-form" hidden>
          <label for="bento-meal">What would you like to eat?</label>
          <input id="bento-meal" class="bento-meal" type="text" maxlength="100" placeholder="e.g. Chicken katsu bento" required />
          <button class="bento-submit" type="submit">Save my choice</button>
        </form>
        <p class="bento-result" role="status" hidden></p>
      </div>
      <div class="love-letter">
        <div class="letter-stamp" aria-hidden="true">♥</div>
        <p class="letter-text" aria-live="polite"></p>
        <nav class="letter-nav" aria-label="Letter pages" hidden>
          <button class="letter-previous" type="button" aria-label="Previous page">←</button>
          <span class="letter-counter" aria-live="polite">1 / 2</span>
          <button class="letter-next" type="button" aria-label="Next page">→</button>
        </nav>
      </div>
      <button class="vip-flip" type="button" aria-pressed="false" aria-label="Flip VIP pass to view benefits">
        <span class="vip-inner">
          <span class="vip-pass vip-front">
            <span class="vip-crown" aria-hidden="true">♛</span>
            <small>FINAL REWARD · NO. 005</small>
            <strong>Ultimate Date Day</strong>
            <span>♥ &nbsp; VIP Date Pass &nbsp; ♥</span>
          </span>
          <span class="vip-pass vip-back" aria-hidden="true">
            <strong>Plan our day</strong>
            <span>♥ Choose where we go</span>
            <span>♥ Pick our meals and activities</span>
            <span>♥ A full day together, your way</span>
          </span>
        </span>
      </button>
      <p class="vip-hint">Click the pass to flip</p>
      <p class="prize-message">Best boyfriend in the world</p>
      <button class="prize-close-btn" type="button">Awesome!</button>
    </div>
  </div>
</div>

