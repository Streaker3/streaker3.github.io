/* Reihenfolge in der Auswahl: vorne, was schnell erklaert ist, Tisch und Aktiv im Wechsel */
GS_SPIELE=['pixelbrei','becher','grossmaul','anspiel','rueckenpost','flagge','farbecht','kopfnuss','hochhinaus','hitster','doppelkopf','filmriss','augenmass','sudoku'];
/* Zwischenstufe: noch unentschieden. Im Planer waehlbar und markiert, wird aber nicht ausgelost */
GS_VIELLEICHT=[];
/* Raetsel fuer Kopfnuss */document.write(['_raetsel-level','_raetsel'].map(i=>`<script src="games/${i}.js"><\/script>`).join(''));
document.write(GS_SPIELE.map(i=>`<script src="games/${i}.js"><\/script>`).join(''));
