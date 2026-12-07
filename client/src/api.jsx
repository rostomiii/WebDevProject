import React, { useEffect, useState } from 'react';

export async function api(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  const token = sessionStorage.getItem('radio.token');
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body) headers['Content-Type'] = 'application/json';
  const API_BASE = import.meta.env.VITE_API_URL || '';
  const response = await fetch(API_BASE + '/api' + path, {
    method, headers, body: JSON.stringify(body), signal
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (token && response.status === 401 && path !== '/auth/signin' && token === sessionStorage.getItem('radio.token')) {
      window.dispatchEvent(new Event('radio-expired'));
    }
    throw new Error(data.message || 'Request failed (' + response.status + ').');
  }
  return data;
}

export function Load({ path, children }) {
  const [state, setState] = useState({});
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState({});
    api(path, { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) setState({ data });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ error: error.message });
    });
    return () => controller.abort();
  }, [path, revision]);
  if (state.error) return <p role="alert">{state.error} <button onClick={() => setRevision(revision + 1)}>Retry</button></p>;
  if (!state.data) return <p role="status">Loading…</p>;
  return children(state.data, () => setRevision(n => n + 1));
}

export function ActionForm({ submit, label, children, confirmText, reset = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function handle(event) {
    event.preventDefault();
    if (busy || (confirmText && !window.confirm(confirmText))) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError('');
    try {
      await submit(fields);
      if (reset) form.reset();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <form onSubmit={handle}>{children}{error && <p role="alert">{error}</p>}
    <button className={confirmText ? 'danger' : ''} disabled={busy}>{busy ? 'Working…' : label}</button></form>;
}
