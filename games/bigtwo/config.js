// 大老二前端設定
// 本機版：由 Node 伺服器同源提供（index.html / style.css / app.js / ws）。
// 雲端版：放在 GitHub Pages（collapseht.org/games/bigtwo/），
//         帳號與 WebSocket 走 Cloudflare Worker「bigtwo.collapseht.org」。
(function () {
  const params = new URLSearchParams(location.search);
  const override = (params.get('api') || '').replace(/\/+$/, '');
  const host = location.hostname;
  const hosted = /(^|\.)collapseht\.org$/i.test(host) || /\.github\.io$/i.test(host);
  const cloud = Boolean(override) || hosted;
  const apiBase = override || (hosted ? 'https://bigtwo.collapseht.org' : '');
  const wsBase = apiBase
    ? apiBase.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:')
    : `${location.protocol === 'https:' ? 'wss://' : 'ws://'}${location.host}`;
  window.BT_CONFIG = { cloud, apiBase, wsBase };
})();
