<script>
  import { Html5Qrcode } from 'html5-qrcode';
  import { scanCheckin } from '../lib/api.js';
  import { getSession, clearSession } from '../lib/session.svelte.js';

  const session = getSession();

  let scanning = $state(false);
  let processing = $state(false);
  let result = $state(null);
  let error = $state('');
  let scanner = null;
  let resultTimeout = null;

  function formatDate(dateStr) {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  }

  async function startScan() {
    error = '';
    result = null;
    scanning = true;

    await tick();

    try {
      scanner = new Html5Qrcode('scan-reader');
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        onGuestScanned,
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

  async function onGuestScanned(decodedText) {
    if (processing) return;
    processing = true;

    const code = decodedText.trim();
    if (!code) {
      processing = false;
      return;
    }

    await stopScan();

    try {
      const res = await scanCheckin(session.secret, session.eventSlug, code);
      result = res.rsvp;
      error = '';
    } catch (err) {
      error = err.message || 'Check-in failed';
      result = null;
    } finally {
      processing = false;
    }
  }

  function dismissResult() {
    if (resultTimeout) clearTimeout(resultTimeout);
    resultTimeout = null;
    result = null;
    error = '';
  }

  function disconnect() {
    stopScan();
    if (resultTimeout) clearTimeout(resultTimeout);
    clearSession();
  }

  function tick() {
    return new Promise((r) => setTimeout(r, 0));
  }
</script>

<div class="flex flex-col min-h-dvh">
  <!-- Header -->
  <div class="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
    <div class="min-w-0">
      <h1 class="text-lg font-semibold text-gray-900 truncate">{session.eventName}</h1>
      {#if session.eventDate}
        <p class="text-xs text-gray-500">{formatDate(session.eventDate)}</p>
      {/if}
    </div>
    <button
      onclick={disconnect}
      class="shrink-0 ml-3 px-3 py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50 active:bg-red-100 cursor-pointer"
    >
      Disconnect
    </button>
  </div>

  <!-- Main content -->
  <div class="flex-1 flex flex-col items-center justify-center p-6">
    {#if result}
      <!-- Result overlay -->
      <div class="w-full max-w-sm">
        <div class="rounded-xl border-2 p-6 text-center {result.already_checked_in ? 'border-amber-300 bg-amber-50' : 'border-green-300 bg-green-50'}">
          <div class="text-4xl mb-3">
            {result.already_checked_in ? '!' : ''}
          </div>
          <h2 class="text-xl font-bold text-gray-900">{result.name}</h2>
          {#if result.guest_count > 0}
            <p class="text-sm text-gray-600 mt-1">
              {result.guest_count} guest{result.guest_count !== 1 ? 's' : ''}
            </p>
          {/if}
          {#if result.already_checked_in}
            <p class="text-sm font-medium text-amber-700 mt-2">Already checked in</p>
          {:else}
            <p class="text-sm font-medium text-green-700 mt-2">Checked in successfully</p>
          {/if}
        </div>

        <button
          onclick={dismissResult}
          class="mt-4 w-full py-3 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 active:bg-gray-700 cursor-pointer"
        >
          Scan Next Guest
        </button>
      </div>
    {:else if scanning}
      <div class="w-full max-w-sm">
        <div id="scan-reader" class="w-full rounded-lg overflow-hidden"></div>
        {#if processing}
          <p class="text-center text-sm text-gray-500 mt-3">Checking in…</p>
        {/if}
        <button
          onclick={stopScan}
          class="mt-4 w-full py-3 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 active:bg-gray-100 cursor-pointer"
        >
          Cancel
        </button>
      </div>
    {:else}
      <div class="w-full max-w-sm flex flex-col items-center gap-4">
        <button
          onclick={startScan}
          disabled={processing}
          class="w-full py-4 bg-gray-900 text-white text-base font-medium rounded-lg hover:bg-gray-800 active:bg-gray-700 disabled:opacity-50 cursor-pointer"
        >
          Scan Guest QR
        </button>
      </div>
    {/if}

    {#if error}
      <div class="w-full max-w-sm mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
        <p class="text-sm text-red-700 text-center">{error}</p>
        <button
          onclick={dismissResult}
          class="mt-2 w-full text-sm text-red-600 font-medium hover:text-red-800 cursor-pointer"
        >
          Try Again
        </button>
      </div>
    {/if}
  </div>
</div>
