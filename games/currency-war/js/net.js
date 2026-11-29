// WebSocket 連線小工具
export class RoomSocket {
  constructor(url, { onOpen, onMessage, onClose } = {}) {
    this.url = url;
    this.onOpen = onOpen || (() => {});
    this.onMessage = onMessage || (() => {});
    this.onClose = onClose || (() => {});
    this.ws = null;
    this.closedByUs = false;
    this.pingTimer = null;
  }

  connect() {
    this.closedByUs = false;
    const ws = new WebSocket(this.url);
    this.ws = ws;
    ws.onopen = () => {
      this.onOpen();
      this.pingTimer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ t: 'ping' }));
      }, 20000);
    };
    ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'pong') return;
      this.onMessage(msg);
    };
    ws.onclose = () => {
      clearInterval(this.pingTimer);
      this.onClose(this.closedByUs);
    };
    ws.onerror = () => { /* onclose 會接手 */ };
  }

  send(obj) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(obj));
      return true;
    }
    return false;
  }

  close() {
    this.closedByUs = true;
    clearInterval(this.pingTimer);
    try { this.ws?.close(); } catch { /* ignore */ }
  }
}

export function defaultServerBase() {
  const params = new URLSearchParams(location.search);
  const override = params.get('server') || localStorage.getItem('cw_server') || '';
  if (/^wss?:\/\//i.test(override)) return override.replace(/\/+$/, '');
  const isLocal = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(location.hostname);
  if (isLocal) {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${location.host}/ws`;
  }
  return 'wss://cw.collapseht.org/ws';
}

export function wsUrlFor(code, base) {
  const b = base || defaultServerBase();
  const sep = b.includes('?') ? '&' : '?';
  return `${b}${sep}room=${encodeURIComponent(code)}`;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function randomRoomCode(len = 5) {
  let out = '';
  const arr = new Uint32Array(len);
  if (window.crypto?.getRandomValues) window.crypto.getRandomValues(arr);
  else for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 0xffffffff);
  for (let i = 0; i < len; i++) out += CODE_ALPHABET[arr[i] % CODE_ALPHABET.length];
  return out;
}

export function normalizeRoomCode(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}
