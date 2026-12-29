<section class="camera-finale" role="dialog" aria-modal="true" aria-labelledby="camera-title" hidden>
  <div class="camera-card">
    <p class="camera-eyebrow">CONGRATULATIONS YOU WON</p>
    <h2 id="camera-title">Final picture of 2026</h2>
    <div class="camera-scene">
      <div class="camera-device">
        <svg viewBox="0 0 100 76" aria-hidden="true" shape-rendering="crispEdges">
          <path fill="#39224f" d="M8 10h23V5h37v5h24v5h4v42h3v15H1V57h3V15h4z"/>
          <path fill="#f3e4fc" d="M9 14h24v-5h32v5h25v5h3v38H7V19h2z"/>
          <path fill="#d8b5f0" d="M7 43h86v14H7z"/>
          <path fill="#e77caa" d="M44 41h4v16h-4z"/>
          <path fill="#ffcf65" d="M48 41h4v16h-4z"/>
          <path fill="#9acfe8" d="M52 41h4v16h-4z"/>
          <path fill="#51336e" d="M43 17h14v3h5v5h3v12h-3v5h-5v3H43v-3h-5v-5h-3V25h3v-5h5zM12 23h14v7H12zM72 18h13v10H72z"/>
          <path fill="#a879d7" d="M44 22h12v3h4v5h2v6h-4v4H43v-4h-4V27h5z"/>
          <path fill="#7043a3" d="M45 26h10v3h3v6h-4v3h-9v-4h-3v-5h3z"/>
          <path fill="#fffaff" d="M45 26h4v4h-4zM14 24h4v4h-4z"/>
          <path fill="#e77caa" d="M18 36h7v3h3v6h-3v3h-7v-3h-3v-6h3z"/>
          <path fill="#7043a3" d="M7 59h86v9H7z"/>
          <path fill="#39224f" d="M16 63h68v4H16z"/>
        </svg>
      </div>
      <div class="printed-photo" hidden>
        <canvas width="800" height="960" aria-label="Your final photo"></canvas>
      </div>
    </div>
    <video class="camera-live" autoplay playsinline muted hidden></video>
    <p class="camera-status" role="status">Open the camera to take your final photo.</p>
    <div class="camera-actions">
      <button class="camera-open" type="button">Open camera</button>
      <button class="camera-shoot" type="button" hidden>Take picture</button>
      <button class="camera-switch" type="button" hidden>Flip camera</button>
      <button class="camera-save" type="button" hidden>Save photo</button>
      <button class="camera-retake" type="button" hidden>Retake</button>
      <button class="camera-done" type="button">Finish</button>
    </div>
    <label class="camera-upload">Choose a photo instead
      <input type="file" accept="image/*" class="camera-file" />
    </label>
  </div>
  <div class="camera-flash" aria-hidden="true"></div>
</section>
