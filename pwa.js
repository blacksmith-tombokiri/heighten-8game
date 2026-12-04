/* HEIGHTEN PWA interface. Independent of game and saved-state logic. */
(() => {
  'use strict';
  const scope = new URL('./', document.currentScript.src);
  const installKey = 'heighten.pwa.installed.v1';
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const installed = () => { try { return localStorage.getItem(installKey) === '1'; } catch { return false; } };
  const markInstalled = v => { try { v ? localStorage.setItem(installKey, '1') : localStorage.removeItem(installKey); } catch {} };
  let deferred = window.__heightenPendingInstall || null, didInstall = false, registration = null;
  let workerState = 'loading';
  delete window.__heightenPendingInstall;
  if (deferred) markInstalled(false);
  const isHome = () => !location.hash || /^#\/?(?:home)?(?:\?.*)?$/.test(location.hash);
  const hideInstall = () => standalone() || didInstall || (installed() && !deferred);
  function showGuide() {
    let d = document.getElementById('heighten-install-dialog');
    if (d) { if (!d.open) d.showModal(); return; }
    d = document.createElement('dialog'); d.id = 'heighten-install-dialog'; d.className = 'heighten-pwa-dialog';
    d.setAttribute('aria-labelledby','heighten-install-title');
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const guide = ios ? 'SafariでHEIGHTENを開き、共有メニューから「ホーム画面に追加」を選択してください。表示される場合は「Webアプリとして開く」を有効にします。' : 'Chrome・Edgeなど対応ブラウザで、アドレスバーのインストールアイコン、またはブラウザのメニューから「アプリをインストール」「ホーム画面に追加」などを選択してください。項目がない場合は、お使いのブラウザが対応していない可能性があります。';
    d.innerHTML = '<h2 id="heighten-install-title">INSTALL APP</h2><p>' + guide + '</p><form method="dialog"><button class="button button-ghost" autofocus>閉じる</button></form>';
    document.body.append(d); d.showModal();
  }
  async function requestInstall() {
    if (hideInstall()) return;
    if (!deferred) { showGuide(); return; }
    const prompt = deferred; deferred = null;
    try { await prompt.prompt(); const choice = await prompt.userChoice; if (choice?.outcome === 'accepted') { didInstall = true; markInstalled(true); } } catch { showGuide(); }
    sync();
  }
  function sync() {
    const footer = document.querySelector('.site-footer');
    const previous = document.getElementById('heighten-pwa-controls');
    if (!footer || !isHome()) { previous?.remove(); return; }
    let panel = previous;
    if (!panel) {
      panel = document.createElement('div'); panel.id = 'heighten-pwa-controls'; panel.className = 'heighten-pwa-controls';
      const button = document.createElement('button'); button.type = 'button'; button.className = 'button button-ghost heighten-install-button'; button.textContent = 'INSTALL APP'; button.addEventListener('click', requestInstall);
      const status = document.createElement('span'); status.className = 'heighten-pwa-status'; status.setAttribute('role','status');
      panel.append(button,status); footer.prepend(panel);
    }
    panel.querySelector('button').hidden = hideInstall();
    panel.querySelector('.heighten-pwa-status').textContent = workerState === 'ready' ? (registration?.waiting ? '更新版はすべてのHEIGHTEN画面を閉じてから有効になります' : 'オフライン利用可能') : workerState === 'error' ? 'オフライン準備未完了' : 'オフライン準備中';
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; markInstalled(false); sync(); });
  window.addEventListener('appinstalled', () => { deferred = null; didInstall = true; markInstalled(true); sync(); });
  matchMedia('(display-mode: standalone)').addEventListener?.('change', sync);
  window.addEventListener('hashchange', sync);
  function startUI() {
    const app = document.getElementById('app');
    if (app) new MutationObserver(sync).observe(app, {childList:true});
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',startUI,{once:true}); else startUI();
  if (!('serviceWorker' in navigator) || !isSecureContext) { workerState = 'error'; sync(); return; }
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (navigator.serviceWorker.controller) workerState='ready'; sync(); });
  navigator.serviceWorker.register(new URL('sw.js', scope), {scope:scope.pathname,updateViaCache:'none'}).then(async reg => {
    registration=reg;
    if (navigator.serviceWorker.controller) workerState='ready';
    reg.addEventListener('updatefound', () => { const w=reg.installing; w?.addEventListener('statechange', () => { if(w.state==='redundant' && !navigator.serviceWorker.controller) workerState='error'; sync(); }); });
    const installing=reg.installing;
    if(installing) installing.addEventListener('statechange', () => { if(installing.state==='redundant' && !navigator.serviceWorker.controller) workerState='error'; sync(); });
    sync(); await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) workerState='ready'; sync();
  }).catch(e => { console.warn('HEIGHTEN PWA registration failed',e); workerState=navigator.serviceWorker.controller ? 'ready' : 'error'; sync(); });
})();
