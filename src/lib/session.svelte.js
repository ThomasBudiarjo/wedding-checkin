const STORAGE_KEY = 'checkin_session';

let secret = $state('');
let eventSlug = $state('');
let eventName = $state('');
let eventDate = $state('');
let authenticated = $state(false);

export function getSession() {
  return {
    get secret() { return secret; },
    get eventSlug() { return eventSlug; },
    get eventName() { return eventName; },
    get eventDate() { return eventDate; },
    get authenticated() { return authenticated; },
  };
}

export function initSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.secret && data.eventSlug) {
      secret = data.secret;
      eventSlug = data.eventSlug;
      eventName = data.eventName || '';
      eventDate = data.eventDate || '';
      authenticated = true;
    }
  } catch {
    // ignore corrupt data
  }
}

export function setSession(data) {
  secret = data.secret;
  eventSlug = data.eventSlug;
  eventName = data.eventName || '';
  eventDate = data.eventDate || '';
  authenticated = true;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    secret,
    eventSlug,
    eventName,
    eventDate,
  }));
}

export function clearSession() {
  secret = '';
  eventSlug = '';
  eventName = '';
  eventDate = '';
  authenticated = false;
  localStorage.removeItem(STORAGE_KEY);
}
