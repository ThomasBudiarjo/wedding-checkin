<script>
  import { getSession, initSession } from './lib/session.svelte.js';
  import AuthScreen from './pages/AuthScreen.svelte';
  import ScanScreen from './pages/ScanScreen.svelte';

  const session = getSession();

  initSession();
</script>

<div class="min-h-dvh flex flex-col">
  {#if session.authenticated}
    <ScanScreen />
  {:else}
    <AuthScreen />
  {/if}
</div>
