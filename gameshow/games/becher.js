/* Becher setzen spielt ihr ohne die Show: Der Bildschirm zeigt nur das Bild und die Regeln, am Ende traegt der Host den Gewinner ein. Keine Uhr, keine Probe, keine Handys. */
GS.game({
 id:'becher',title:'Becher setzen',art:'aktiv',duo:'mango',bestOf:1,musik:s=>s.sieger===null,
 kurz:'Ein Geschicklichkeitsspiel für euch beide.',
 icon:`<svg viewBox="0 0 200 200"><g stroke="#1d1238" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M14 176h172" fill="none"/><path d="M116 92h66l-10 80h-46z" fill="var(--hell)"/><path d="M110 78h78v18h-78z" fill="var(--papier)"/><path d="M14 40q34-10 58 12l40 24q14 9 6 20-8 9-22 2L64 82Q40 92 14 86z" fill="var(--papier)"/><path d="M30 176v-46" fill="none" stroke-dasharray="14 16"/></g></svg>`,
 regeln:['Stellt einen Becher <b>so weit wie möglich</b> hinter die Linie. Die Füße bleiben davor.','Einer lehnt sich vor, <b>der Partner hält ihn fest</b>. Nur der Becher berührt den Boden.','Umgekippt oder mit der Hand abgestützt <b>zählt nicht</b>.','<b>Dann tauscht ihr die Rollen.</b> Steht es danach 1 zu 1, entscheidet Runde 3.'],
 material:['2 Becher, am besten aus Plastik','Klebeband für die Startlinie','Maßband oder Zollstock'],
 ablauf:['Klebt eine Linie auf den Boden, davor braucht ihr etwa zwei Meter freien Platz. Teppich oder Kissen sind gut für die Knie.','Ihr spielt in Ruhe ohne die Show. Der Bildschirm zeigt solange nur das Bild.','Steht der Gewinner fest, trägst du ihn hier ein.'],
 /* leere Liste = kein eigenes Ueben, siehe GS.probeVon */inhalt:()=>[],
 init:()=>({sieger:null}),
 actions:{gewinner(s,c,i){if(s.sieger!==null)return;s.sieger=+i;c.punkt(+i);c.ton('richtig')}},
 show:()=>'',
 host:(s,c)=>s.sieger===null?`<div class="loesung">Spielt in Ruhe ohne die Show<small>Steht der Gewinner fest, trägst du ihn hier ein.</small></div><div class="reihe">${[0,1].map(i=>`<button class="${i?'tb':'ta'}" data-act="gewinner" data-arg="${i}" data-taste="${i+1}">${c.name(i)} hat gewonnen</button>`).join('')}</div>`:`<div class="loesung">${c.name(s.sieger)} hat gewonnen</div>`
});
