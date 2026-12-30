/* Laedt je Spiel wand-<id>.js und welt-<id>.js, in der Probeansicht auch proben-<id>.js */
document.write(GS_SPIELE.flatMap(i=>[...(new URLSearchParams(location.search).has('probe')?['proben']:[]),'wand','welt'].map(a=>`<script src="tafel/${a}-${i}.js"><\/script>`)).join(''));
