// ============ Offline spielen: Dateien aufs Gerät laden, Updates unauffällig übernehmen ============
{
  const sw = navigator.serviceWorker, p = $('o-off'), stand = VERSION.replace(/^\?v=(?:\d{6})?/, ''), text = t => { p.textContent = `${t} (Fassung ${stand})`; };      // Fassung: Tag und Buchstabe, etwa 28d
  if (!sw || !isSecureContext) p.hidden = true;
  else {
    let hatte = !!sw.controller, reg = null, laeuft = false;
    text(hatte ? 'Offline spielbar: Alles ist auf diesem Gerät gespeichert.' : 'Offline spielen: wird gleich vorbereitet …');
    sw.addEventListener('message', e => { if (hatte) return; if (e.data.laden) text(`Offline spielen: ${Math.round(e.data.laden * 100)} % geladen …`); });
    sw.addEventListener('controllerchange', () => { if (hatte) { const neu = () => ruhig() ? location.reload() : setTimeout(neu, 2000); neu(); return; } hatte = true; text('Offline spielbar: Alles ist auf diesem Gerät gespeichert.'); });
    const ruhig = () => UI.cur === 'title' && G.st !== 'play', tausch = () => { if (reg?.waiting && hatte && ruhig()) reg.waiting.postMessage('jetzt'); };      // neue Fassung nur auf dem Titelbild einwechseln
    const los = async () => {
      if (laeuft) return; laeuft = true;
      try { reg = await sw.register('sw.js', { updateViaCache: 'none' }); if (hatte) await reg.update(); const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'redundant' && !hatte) text('Offline spielen: noch nicht fertig geladen, geht bei Internet weiter.'); tausch(); }); tausch(); } catch { if (!hatte) text('Offline spielen: noch nicht fertig geladen, geht bei Internet weiter.'); }
      laeuft = false;
    };
    setTimeout(los, 2500);                                    // erst das Spiel, dann der Vorrat
    addEventListener('online', los); document.addEventListener('visibilitychange', () => { if (!document.hidden) los(); });
    setInterval(tausch, 4000); setInterval(() => { if (G.st === 'load') reg?.installing?.postMessage('warte'); }, 250);      // das Level hat Vorfahrt
    navigator.storage?.persist?.().catch(() => { });
  }
}
