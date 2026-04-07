<script>
  import { Html5Qrcode } from 'html5-qrcode';
  import { verifyCheckin } from '../lib/api.js';
  import { setSession } from '../lib/session.svelte.js';

  let scanning = $state(false);
  let error = $state('');
  let verifying = $state(false);
  let scanner = null;

  async function startScan() {
    error = '';
    scanning = true;

    await tick();

    try {
      scanner = new Html5Qrcode('auth-reader');
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        onScanSuccess,
        () => {},
      );
    } catch (err) {
      error = 'Could not access camera. Please allow camera permissions.';
      scanning = false;
    }
  }

  async function stopScan() {
    if (scanner) {
      try {
        await scanner.stop();
      } catch {
        // ignore
      }
      scanner = null;
    }
    scanning = false;
  }

  async function onScanSuccess(decodedText) {
    if (verifying) return;
    verifying = true;

    await stopScan();

    try {
      const data = JSON.parse(decodedText);
      if (!data.secret || !data.eventSlug) {
        throw new Error('Invalid QR code format');
      }

      const result = await verifyCheckin(data.secret, data.eventSlug);

      setSession({
        secret: data.secret,
        eventSlug: data.eventSlug,
        eventName: result.event.name,
        eventDate: result.event.date,
      });
    } catch (err) {
      error = err.message || 'Authentication failed';
      verifying = false;
    }
  }

  function tick() {
    return new Promise((r) => setTimeout(r, 0));
  }
</script>

<div class="flex flex-col items-center justify-center min-h-dvh p-6">
  <div class="w-full max-w-sm flex flex-col items-center gap-6">
    <div class="text-center">
      <h1 class="text-2xl font-bold text-gray-900">Check-in</h1>
      <p class="text-sm text-gray-500 mt-1">Scan the greeter QR code to get started</p>
    </div>

    {#if scanning}
      <div class="w-full">
        <div id="auth-reader" class="w-full rounded-lg overflow-hidden"></div>
        <button
          onclick={stopScan}
          class="mt-4 w-full py-3 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer"
        >
          Cancel
        </button>
      </div>
    {:else}
      <button
        onclick={startScan}
        disabled={verifying}
        class="w-full py-4 bg-gray-900 text-white text-base font-medium rounded-lg hover:bg-gray-800 active:bg-gray-700 disabled:opacity-50 cursor-pointer"
      >
        {verifying ? 'Verifying…' : 'Scan QR to Authenticate'}
      </button>
    {/if}

    {#if error}
      <div class="w-full bg-red-50 border border-red-200 rounded-lg p-3">
        <p class="text-sm text-red-700 text-center">{error}</p>
        {#if !scanning}
          <button
            onclick={() => { error = ''; }}
            class="mt-2 w-full text-sm text-red-600 font-medium hover:text-red-800 cursor-pointer"
          >
            Dismiss
          </button>
        {/if}
      </div>
    {/if}
  </div>
</div>
