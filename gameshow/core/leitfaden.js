/* Leitfaden fuer die Spielleitung: was jetzt dran ist, in ein bis zwei Saetzen. Dazu je Spiel Dauer, Material und Tipps.
   GS.leite(ev,o) -> Text fuer die Karte "Jetzt" oder ''. o = {N(i) Teamname, film Ladestand} */
(function(){
/* min = Minuten mit Enthuellung, Regeln und Probe. da = Material-Paket, das man dafuer braucht */
const G={
pixelbrei:{min:12,leicht:'Leicht zu erklären, gut für den Anfang',tipps:['Beim Buzzern hält das Bild von selbst an. Nach 5 Sekunden ohne Antwort zählt es als falsch.','Nach 40 Sekunden ist das Bild ganz scharf und bleibt stehen. Gebuzzert werden darf dann immer noch.','Manchmal kommt ein Doppelbild. Dort zählt nur das ganze Wort.'],
 jetzt:s=>s.auf?'Kurz staunen lassen, dann kommt das nächste Bild.':!s.an?'Augen auf den Bildschirm! Dann starte das Bild.':s.scharf?'Das Bild ist ganz scharf. Weiß es keiner, lös ohne Punkt auf.':'Warten, bis jemand buzzert. Wer drückt, sagt die Antwort laut.'},
anspiel:{min:14,tipps:['Du darfst den Ausschnitt so oft wiederholen, wie du willst.','Nach dem Buzzern laufen 5 Sekunden, danach zählt es als falsch.','Es zählt der Titel. Der Interpret allein reicht nicht.'],
 jetzt:s=>s.auf?'Der ganze Song läuft. Singt ruhig mit, dann geht es weiter.':s.stufe<0?'Alle leise? Dann spiel den ersten Schnipsel ab.':'Weiß es keiner? Spiel ein längeres Stück. Wer buzzert, sagt den Titel laut.'},
augenmass:{min:10,tipps:['Pro Team zieht nur ein Handy, jede Runde das andere.','Du siehst beide Versionen schon jetzt. Verrat nichts.'],
 jetzt:s=>s.phase==='auf'?'Vergleicht in Ruhe, dann kommt die nächste Runde.':s.fertig?.every(Boolean)?'Beide sind fertig. Lös auf!':'Warten, bis beide Teams am Handy auf „Fertig“ gedrückt haben.'},
becher:{min:12,da:'becher',bereit:['2 Becher, am besten aus Plastik','Klebeband für eine Linie auf dem Boden','Maßband oder Zollstock'],tipps:['Vor der Linie braucht ihr etwa zwei Meter Platz.','Teppich oder ein Kissen schont die Knie.'],
 jetzt:s=>s.sieger===null?'Spielt in Ruhe ohne die Show. Steht der Gewinner fest, tipp das Team an.':'Das war es. Beende das Spiel mit dem großen Knopf.'},
doppelkopf:{min:14,tipps:['Niemand sagt etwas laut. Jeder sieht nur den Begriff aus dem eigenen Team.','Fast alles läuft von selbst. Der große Knopf macht es nur schneller.'],
 jetzt:s=>({augen:'Lies die Skala vor. Dann schick die geheime Zahl auf die Handys der Tippgeber.',zeigen:'Die Zahl steht auf dem Bildschirm. Haben die Tippgeber sie gesehen, nimm sie weg.',zahl:'Die Tippgeber schreiben einen Begriff. Danach geht es von selbst weiter.',raten:'Jetzt stellen die Partner ihre Zahl ein. Danach geht es von selbst weiter.'})[s.phase]||'Schaut, wer näher dran war. Dann die nächste Runde.'},
farbecht:{min:10,tipps:['Bei jedem „Fertig“ kommt ein Ton. Sind alle fertig, vergleicht die Show von selbst.','Auch du siehst die Farbe erst auf dem Bildschirm.'],
 jetzt:s=>({bereit:'Alle schauen auf den Bildschirm? Dann zeig die Farbe.',zeigen:'Merken! In 5 Sekunden ist die Farbe weg.',bauen:'Jeder mischt für sich am Handy. Danach geht es von selbst weiter.'})[s.phase]||'Schaut euch die Farben an, dann kommt die nächste.'},
filmriss:{min:14,tipps:['Lies den Titel laut und mit vollem Ernst vor.','Lass 20 bis 30 Sekunden Zeit, bevor du die nächste Hilfe zeigst.','Sinngemäß richtig zählt. Bei Filmreihen reicht die Reihe.'],
 jetzt:s=>s.auf?'Aufgelöst. Weiter mit dem nächsten Film.':!s.tipp?'Lies den schiefen Titel laut vor. Wer buzzert, sagt den echten Titel.':'Weiß es immer noch keiner? Zeig die nächste Hilfe.'},
flagge:{min:16,tipps:['Das richtige Land steht nur bei dir.','Sind die 10 Sekunden um, entscheidest trotzdem du.','Nach dem zehnten Loch bleiben 15 Sekunden zum Buzzern.'],
 jetzt:s=>({bereit:'Alle bereit? Dann los.',offen:'Die Teams machen am Handy abwechselnd Löcher auf. Du wartest, bis jemand buzzert.',antwort:'Stimmt das Land? Tipp auf „Richtig“ oder „Falsch“.'})[s.phase]||'Weiter mit der nächsten Flagge.'},
grossmaul:{min:14,tipps:['Du bist Schiedsrichter. Doppelt oder falsch? Einfach nicht zählen, das Team macht weiter.','Die Liste ist eine Hilfe. Andere richtige Antworten zählen auch, wenn es dort so steht.'],
 jetzt:s=>({bieten:'Lies die Kategorie vor. Die Teams bieten am Handy, bis einer „Mach doch!“ drückt.',bereit:'Das Team nennt gleich die Begriffe, beide zusammen. Sind sie bereit, starte die Zeit.',liefern:'Hör gut zu. Tipp bei jedem richtigen Begriff auf „Zählt!“.',um:'Zeit um. Kam die letzte Antwort noch rechtzeitig?',ende:'Weiter mit der nächsten Kategorie.'})[s.phase]||'Hör gut zu. Tipp bei jedem richtigen Begriff auf „Zählt!“.'},
hitster:{min:18,tipps:['Gleiches Jahr wie eine Karte in der Leiste? Dann zählt davor und dahinter.','Nach dem Aufdecken geht es von selbst weiter.'],
 jetzt:s=>({LOBBY:'Ton laut genug? Dann Musik ab!',HOEREN:'Gleich spielt der Song. Hört zu.',PLATZIEREN:'Das Team legt die Karte am Handy in seine Zeitleiste. Du musst nichts tun.',EINSPRUCH:'Wollen die anderen Einspruch einlegen? Auch das machen sie am Handy.',AUFLOESUNG:'Gleich geht es von selbst weiter.'})[s.phase]||'Feiert den Sieger, dann zurück zur Show.'},
hochhinaus:{min:18,da:'spaghetti',bereit:['50 Spaghetti, ungekocht (20 je Team, der Rest ist Ersatz)','Zwei Stücke Klebeband, je 1 Meter','2 Scheren','Maßband oder Zollstock'],tipps:['Beide Teams bauen gleichzeitig an getrennten Tischen oder Tischenden.','Hält sich ein Team nicht an ein Ereignis, gibt es 5 Sekunden Hände hoch.','Miss vom Tisch bis zum höchsten Punkt. Liegt der Turm, zählt er als 0.'],
 jetzt:s=>s.ueben&&s.phase==='start'?'Für die Probe stapeln alle einfach, was auf dem Tisch steht. Bereit? Dann starte die Übung.':s.phase==='start'?'Verteil das Material. Haben alle alles? Dann starte den Countdown.':s.phase==='count'?'Gleich geht es los.':s.phase==='bauen'?s.ev?'Lies das Ereignis laut vor und pass auf, dass sich alle daran halten.':s.end||s.nach?'Letzte Minuten. Danach kommt die Standprobe von selbst.':'Lass sie bauen. Wann du willst, löst du das nächste Ereignis aus.':s.phase==='steh'?'Hände weg! Zähl laut mit.':s.phase==='messen'?'Miss beide Türme und trag die Höhen in Zentimetern ein.':s.auf?'Applaus! Dann geht es weiter.':'Schaut auf den Bildschirm.'},
kopfnuss:{min:16,tipps:['Hängen alle fest? „Hilfe für alle“ zeigt jedem denselben nächsten Schritt.','Der Punkt kommt von selbst.'],
 jetzt:s=>({erkl:'Lest zusammen, was auf dem Bildschirm steht. Dann startet die Übung.',bereit:'Lies die zwei Sätze vor. Dann erscheint das Rätsel auf allen Handys.',los:'Alle rätseln am Handy. Du musst nichts tun.'})[s.phase]||'Weiter mit dem nächsten Rätsel.'},
rueckenpost:{min:15,da:'platz',bereit:['4 Stühle oder Kissen, je zwei hintereinander'],tipps:['Klärt vorher kurz, ob Rückenmalen für alle okay ist.','Buchstaben und Zahlen sind verboten.','Nach jeder Runde tauschen beide Paare die Plätze.'],
 jetzt:s=>({platz:'Setzt euch hintereinander. Sitzen alle, schick das Motiv auf die Handys der Absender.',malen:'Wer buzzert, sagt seine Lösung laut. Du entscheidest, ob sie stimmt.',urteil:'Zeit um. Welche Zeichnung erkennt man besser?'})[s.ph]||'Plätze tauschen, dann die nächste Runde.'},
sudoku:{min:18,tipps:['Falsche Buchstaben zeigt das Handy nicht an.','Hängen beide Teams? „Hilfe für beide“ deckt überall denselben Buchstaben auf.','Die neun Buchstaben ergeben zusammen ein Wort. Wer es errät, darf es sofort eintragen.'],
 jetzt:s=>({bereit:'Handys bereit? Dann erscheint das Gitter bei allen gleichzeitig.',los:'Alle füllen das Gitter am Handy. Du musst nichts tun, das Ende kommt von allein.'})[s.phase]||'Applaus! Dann geht es weiter.'}
};
/* Tipps, Material und Dauer gelten in dieser Fassung statt der alten Angaben im Spiel */
for(const id in G){const g=GS.games[id];if(!g)continue;g.ablauf=G[id].tipps;g.material=G[id].bereit||[];g.min=G[id].min;g.leicht=G[id].leicht;delete g.immerErstes}
const ALLG={
 vorspann:'Zurücklehnen. Das Intro läuft auf dem großen Bildschirm.',
 willkommen:ev=>ev.wk?'Lies das laut vor. Die anderen sehen es auf dem großen Bildschirm.':'Begrüß alle. Danach erklärst du kurz, wie der Abend läuft.',
 matchball:'Es wird spannend: Mit dem nächsten Spiel kann der Abend entschieden sein.',
 werbung:'Kurze Werbepause. Danach geht es weiter.',
 lobby:(ev,o)=>{const W=GS.wahl(ev);if(GS.lage(ev).sieger>=0&&!ev.endlos)return'Der Abend ist entschieden. Siegerehrung, oder noch aus Spaß weiterspielen?';if(!W)return'Weiter geht es mit dem nächsten Spiel.';if(W.zu)return W.fest?'Starte das nächste Spiel.':'Das Spiel steht fest. Starte es mit dem großen Knopf.';return W.team<0?ev.ergebnisse.length?'Such das nächste Spiel aus.':'Such das erste Spiel aus. Danach wählt immer das Team, das gewonnen hat.':`${o.N(W.team)} sucht das nächste Spiel am Handy aus. Warte kurz.`},
 intro:'Alle schauen auf den großen Bildschirm. Nach dem Applaus geht es weiter.',
 regeln:ev=>{const m=GS.games[ev.game.id].material;return m?.length?'Leg das Material bereit und lies die Regeln laut vor.':'Lies die Regeln laut vor. Sie stehen auch auf dem großen Bildschirm.'},
 ergebnis:'Kurz jubeln lassen, dann geht es weiter.',
 finale:'Applaus für die Sieger! Die Siegerehrung bleibt stehen, solange ihr wollt.',
 stechen:'Gleichstand! Eine Schätzfrage entscheidet den Abend.'};
GS.leite=(ev,o)=>{
 if(ev.pause)return'Pause. Uhr und Buzzer sind aus.';
 if(ev.schaetz)return ev.schaetz.auf?'So lautet die Antwort. Wer war näher dran?':'Lies die Frage vor. Jedes Team tippt am Handy eine Zahl ein, dann löst du auf.';
 if(ev.buzz)return`${ev.buzz.name} ist dran. Vergleich die Antwort mit der Lösung unten.`;
 if(GS.imSpiel(ev)){const g=ev.game,t=G[g.id]?.jetzt?.(g.s)||'';if(ev.phase==='ueben')return g.buzztest?'Jeder drückt einmal seinen Buzzer. So seht ihr, dass alles geht.':'Nur zur Probe, nichts zählt. '+t;const z=GS.games[g.id].entschieden?.(g.s,g.punkte)??-1,ziel=GS.ziel(g.id);if(z>=0||ziel&&Math.max(...g.punkte)>=ziel&&g.punkte[0]!==g.punkte[1])return'Das Spiel ist entschieden. Weiter mit dem großen Knopf.';return t}
 const a=ALLG[ev.phase];return typeof a==='function'?a(ev,o):a||''};
GS.leite.DAUER=[{id:'kurz',n:3,t:'Kurz',z:'etwa 45 Minuten'},{id:'mittel',n:5,t:'Normal',z:'etwa anderthalb Stunden'},{id:'lang',n:8,t:'Lang',z:'gut zwei Stunden'},{id:'abend',n:11,t:'Ganzer Abend',z:'rund drei Stunden'}];
GS.leite.PAKETE=[{id:'becher',t:'2 Becher',z:'dazu Klebeband und ein Maßband'},{id:'spaghetti',t:'1 Packung Spaghetti',z:'dazu Klebeband, 2 Scheren und ein Maßband'},{id:'platz',t:'4 Stühle oder Kissen',z:'je zwei hintereinander, mit etwas Platz'}];
/* Welche Spiele gehen mit dem, was da ist */
GS.leite.passt=ev=>GS_SPIELE.filter(id=>GS.games[id]&&(!G[id]?.da||ev.da?.[G[id].da]));
})();
