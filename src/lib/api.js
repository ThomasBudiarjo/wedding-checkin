const BASE_URL = 'http://127.0.0.1:8090';

export async function verifyCheckin(secret, eventSlug) {
  const res = await fetch(`${BASE_URL}/api/checkin/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret, event_slug: eventSlug }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || 'Authentication failed');
  }

  return res.json();
}

export async function scanCheckin(secret, eventSlug, checkInCode) {
  const res = await fetch(`${BASE_URL}/api/checkin/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret,
      event_slug: eventSlug,
      check_in_code: checkInCode,
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || 'Check-in failed');
  }

  return res.json();
}
