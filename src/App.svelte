<script>
  import { onMount } from 'svelte'
  import { startMachine } from './machine.js'
  import LeaderboardPanel from './components/LeaderboardPanel.svelte'
  import CollectiblesPanel from './components/CollectiblesPanel.svelte'
  import ClawMachineView from './components/ClawMachineView.svelte'
  import RewardPanel from './components/RewardPanel.svelte'
  import StartScreen from './components/StartScreen.svelte'
  import PrizePopup from './components/PrizePopup.svelte'
  import GameOver from './components/GameOver.svelte'
  import CameraFinale from './components/CameraFinale.svelte'

  let machineRoot

  onMount(() => startMachine(machineRoot))

  function handleContextMenu(event) {
    if (event.target instanceof Element && event.target.closest('input, textarea, [contenteditable="true"]')) return
    event.preventDefault()
  }
</script>

<svelte:head>
  <title>Pastry Claw Machine</title>
</svelte:head>

<div class="wrapper" bind:this={machineRoot} oncontextmenu={handleContextMenu} role="presentation">
  <div class="game-layout">
    <div class="game-sideboard">
      <LeaderboardPanel />
      <CollectiblesPanel />
    </div>
    <ClawMachineView />
    <RewardPanel />
  </div>
  <StartScreen />
  <PrizePopup />
  <CameraFinale />
  <GameOver />
</div>
