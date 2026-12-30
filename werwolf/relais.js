/* Der kleine Spiele-Server (derselbe wie bei Hitster und der Gameshow) reicht nur Nachrichten zwischen Handys und Bildschirm weiter.
   Beim Ausprobieren im eigenen WLAN übernimmt das der Testserver, mit ?echt auch dort der richtige. */
const LOKAL=/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)&&!/[?&]echt/.test(location.search);
const RELAIS=(LOKAL?`ws://${location.host}`:'wss://spiele.spiele-server.workers.dev')+'/raum/hipster/';
const kennung=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
