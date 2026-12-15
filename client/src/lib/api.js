// Small JSON client for the backend. Errors carry the server's error code
// (e.g. "username_taken") in `err.code` so the UI can show a translated message.

export async function api(path, { method = 'GET', body } = {}) {
  const resp = await fetch(path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let data = null;
  try {
    data = await resp.json();
  } catch {
    /* empty body */
  }
  if (!resp.ok) {
    const err = new Error(data?.error || `http_${resp.status}`);
    err.code = data?.error || `http_${resp.status}`;
    err.status = resp.status;
    throw err;
  }
  return data;
}

/**
 * Subscribe to a Server-Sent Events stream. `handlers` maps event names to
 * callbacks receiving the parsed JSON. Returns a function that closes the stream.
 * EventSource reconnects by itself after network hiccups.
 */
export function subscribe(path, handlers) {
  const es = new EventSource(path, { withCredentials: true });
  for (const [event, fn] of Object.entries(handlers)) {
    es.addEventListener(event, (e) => {
      try {
        fn(JSON.parse(e.data));
      } catch (err) {
        console.error('[sse] bad event', event, err);
      }
    });
  }
  return () => es.close();
}
