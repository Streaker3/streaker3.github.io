/* Wo die Handys den grossen Bildschirm finden: der kleine Server reicht nur Nachrichten weiter, die Show laeuft auf dem Bildschirm.
   Beim Ausprobieren im eigenen WLAN spielt der Testserver diese Rolle, mit ?echt auch dort der richtige. */
const LOKAL=/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)&&!/[?&]echt/.test(location.search);
const RELAIS=(LOKAL?`ws://${location.host}`:'wss://spiele.spiele-server.workers.dev')+'/raum/hipster/';
/* Laeuft auf aelteren Handys und ohne https */
const kennung=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
