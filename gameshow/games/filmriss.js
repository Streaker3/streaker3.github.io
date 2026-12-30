(function(){
/* [Titel, F = Film / S = Serie, fremder Titel wortwoertlich auf Deutsch, Sprache, Emojis, miese Zusammenfassung] */
const T=[
["Kevin allein zu Haus", "F", "Mama, ich habe das Flugzeug verpasst", "Französisch", "🏠👦🎄🪤🤕", "Die Eltern verzählen sich bei den Kindern. Zwei Einbrecher bezahlen dafür."],
["Könige der Wellen", "F", "Die Brandung ist da", "Englisch", "🐧🏄🌊🏆🏝️", "Ein kleiner Frackträger will unbedingt auf ein Brett. Sein Idol lebt noch und hat keine Lust."],
["Die Eiskönigin", "F", "Gefroren", "Englisch", "👸❄️⛄🦌🎤", "Eine Frau ruiniert am ersten Arbeitstag das Wetter und zieht singend in die Berge."],
["Rapunzel – Neu verföhnt", "F", "Verheddert", "Englisch", "👸💇🗼🍳🦎", "Eine junge Frau darf 18 Jahre nicht raus und verlässt das Haus dann mit einem Einbrecher."],
["Der Weiße Hai", "F", "Die Zähne des Meeres", "Französisch", "🏖️🏊🦈🩸🚤", "Der Bürgermeister lässt den Strand offen. Ein Gast im Wasser freut sich."],
["Stirb langsam", "F", "Die Kristallfalle", "Französisch", "🏢🎄👮🦶💥", "Ein Mann will auf der Weihnachtsfeier seine Ehe retten. Er hat keine Schuhe an."],
["Meine Braut, ihr Vater und ich", "F", "Triff die Eltern", "Englisch", "💍👴🕵️🐈🚽", "Ein Krankenpfleger will nur einen guten Eindruck machen. Danach fehlt eine Katze."],
["Ich – Einfach unverbesserlich", "F", "Ich, hässlich und gemein", "Französisch", "🦹🌙👧👧👧", "Ein Dieb adoptiert drei Kinder für die Arbeit und muss plötzlich zum Ballettabend."],
["Alles steht Kopf", "F", "Von innen nach außen", "Englisch", "🧠😄😢😡🤢", "Ein Mädchen zieht um. Fünf Kollegen streiten sich deswegen am Schaltpult."],
["Das große Krabbeln", "F", "Das Leben eines Käfers", "Englisch", "🐜🌾🦗🎪🐞", "Ein Außenseiter holt Söldner gegen Schutzgeld-Erpresser und bringt aus Versehen einen Zirkus mit."],
["Drachenzähmen leicht gemacht", "F", "Wie du deinen Drachen trainierst", "Englisch", "🐉🖤👦⚔️🐟", "Der Sohn vom Chef soll etwas erlegen und bringt es stattdessen als Haustier mit."],
["Ice Age", "F", "Das Zeitalter des Eises", "Französisch", "🦣🦥🐯👶🐿️", "Drei, die sich nicht mögen, bringen ein fremdes Baby nach Hause. Es ist kalt."],
["Spiel mir das Lied vom Tod", "F", "Es war einmal im Westen", "Englisch", "🤠🚂🎶🔫🏜️", "Ein Mann antwortet lieber mit einem Instrument. Am Ende erfährt einer, warum."],
["Zwei glorreiche Halunken", "F", "Der Gute, der Hässliche, der Böse", "Italienisch", "🤠🤠🤠💰🪦", "Drei Männer suchen dasselbe Grab. Teilen möchte niemand."],
["Ziemlich beste Freunde", "F", "Unberührbare", "Französisch", "👨‍🦽🤝🏎️🪂🎶", "Ein Mann will nur eine Unterschrift fürs Amt und bekommt aus Versehen den Job."],
["Dirty Dancing", "F", "Schmutziges Tanzen", "Englisch", "💃🕺🍉🏕️🙌", "Eine Tochter lernt im Familienurlaub tanzen. Papa mag den Lehrer nicht."],
["Grease", "F", "Schmierfett", "Englisch", "🕺🚗🏫🎡🧥", "Eine Schülerin wechselt am letzten Schultag die Hose und bekommt den Jungen."],
["Pretty Woman", "F", "Hübsche Frau", "Englisch", "👠💼🛍️🛁🌹", "Ein Geschäftsmann fragt nach dem Weg und bucht am Ende die ganze Woche."],
["The Fast and the Furious", "F", "Die Schnellen und die Wütenden", "Englisch", "🏎️💨👮🔧👨‍👩‍👧", "Ein Polizist soll Autodiebe überführen und wird stattdessen Teil der Familie."],
["Men in Black", "F", "Männer in Schwarz", "Englisch", "🕶️🕶️👽🔦🐶", "Zwei Beamte kontrollieren Einwanderer. Danach erinnert sich niemand daran."],
["Pulp Fiction", "F", "Schundliteratur", "Englisch", "🔫💼🍔💃🕺", "Zwei Auftragsmörder reden über Burger. Einer geht mit der Frau vom Chef tanzen."],
["Fight Club", "F", "Schlägerei-Verein", "Englisch", "🥊🧼👥🤫🏢", "Ein Mann mit Schlafproblemen gründet einen Verein, über den keiner reden darf."],
["Inception", "F", "Der Ursprung", "Spanisch", "😴💭🏙️🌀🎩", "Ein Team schläft im Flugzeug und nennt es Arbeit. Im Traum schlafen sie wieder ein."],
["Shining", "F", "Das Leuchten", "Englisch", "🏨❄️🪓🚪👯‍♀️", "Ein Autor sucht im leeren Hotel Ruhe und schreibt monatelang denselben Satz."],
["Saw", "F", "Säge", "Englisch", "🪚🦶⛓️🎬🩸", "Zwei Männer wachen angekettet im Badezimmer auf. Werkzeug liegt bereit."],
["Scream", "F", "Schrei", "Englisch", "📞👻🔪😱🍿", "Jemand ruft Teenager an und fragt Filmwissen ab. Falsche Antworten haben Folgen."],
["The Sixth Sense", "F", "Der sechste Sinn", "Englisch", "👦👻🛏️🥶🧑‍⚕️", "Ein Psychologe hilft einem Jungen und merkt als Letzter, was mit ihm selbst los ist."],
["Cast Away", "F", "Schiffbrüchiger", "Spanisch", "✈️🏝️🏐🔥📦", "Ein Mann redet vier Jahre mit einem Ball. Ein Paket liefert er trotzdem noch aus."],
["Brautalarm", "F", "Brautjungfern", "Englisch", "👰👭🧁✈️🚽", "Eine Trauzeugin verliert ihre beste Freundin fast an eine reichere Trauzeugin. Und alle das Mittagessen."],
["Wie ein einziger Tag", "F", "Das Notizbuch", "Englisch", "📖👵👴🌧️💋", "Ein alter Mann liest einer Frau jeden Tag dieselbe Geschichte vor. Sie kennt sie eigentlich."],
["Das Schicksal ist ein mieser Verräter", "F", "Der Fehler in unseren Sternen", "Englisch", "💙🚬🚫✈️🇳🇱", "Zwei Teenager lernen sich in der Selbsthilfegruppe kennen und reisen zu einem unfreundlichen Autor."],
["Ein ganzes halbes Jahr", "F", "Ich vor dir", "Englisch", "👨‍🦽💛🐝🧦🏰", "Eine Frau mit bunten Strumpfhosen soll einen reichen Mann umstimmen. Der Vertrag läuft sechs Monate."],
["Freundschaft Plus", "F", "Ohne befestigte Schnüre", "Englisch", "🛏️🤝🚫❤️😬", "Eine Assistenzärztin und ein Mann vom Fernsehen vereinbaren, dass es nichts Ernstes wird. Die Zuschauer wissen es besser."],
["Selbst ist die Braut", "F", "Der Antrag", "Englisch", "👩‍💼🇨🇦💍🏔️🐶", "Eine Chefin soll abgeschoben werden und verlobt sich mit dem Mann, der ihr Kaffee holt."],
["Girls Club – Vorsicht bissig!", "F", "Gemeine Mädchen", "Englisch", "👧💅📕🚌💗", "Eine Neue will eine Clique ausspionieren und gehört plötzlich dazu. Mittwochs ist Kleiderordnung."],
["Natürlich blond", "F", "Rechtlich blond", "Englisch", "👱‍♀️💗⚖️🐕🎓", "Eine Frau studiert Jura, um ihren Ex zurückzubekommen. Ihr Wissen über Dauerwellen gewinnt den Prozess."],
["96 Hours", "F", "Genommen", "Englisch", "📞👧🇫🇷👊🕐", "Eine Tochter fährt nach Paris. Papa hat ganz besondere Fähigkeiten."],
["Gravity", "F", "Schwerkraft", "Englisch", "👩‍🚀🛰️💥🌍😨", "Eine Frau hat einen schlechten Arbeitstag, und unter ihr ist nichts."],
["Interstellar", "F", "Zwischen den Sternen", "Englisch", "👨‍🚀🌽🕳️⏳👧", "Ein Vater ist kurz dienstlich weg. Als er wiederkommt, ist seine Tochter älter als er."],
["Liebe braucht keine Ferien", "F", "Der Urlaub", "Englisch", "🏡🔄🏡🎄❤️", "Zwei Frauen tauschen über Weihnachten die Häuser und lernen vor Ort die Männer kennen."],
["Schöne Bescherung", "F", "Weihnachtsurlaub", "Englisch", "🎄💡🏠🐿️🦃", "Ein Vater will das perfekte Fest. Die Beleuchtung sieht man vermutlich aus dem All."],
["Und täglich grüßt das Murmeltier", "F", "Murmeltiertag", "Englisch", "⏰🔁🐿️❄️🎹", "Ein Wettermann fährt aufs Dorf und kommt sehr lange nicht über den 2. Februar hinaus."],
["Ein Zwilling kommt selten allein", "F", "Die Elternfalle", "Englisch", "👧👧🏕️🇬🇧🇺🇸", "Zwei Mädchen treffen sich im Ferienlager und merken, dass ihre Eltern einiges verschwiegen haben."],
["Susi und Strolch", "F", "Die Dame und der Landstreicher", "Englisch", "🐕❤️🐶🍝🌙", "Eine aus gutem Haus geht mit einem ohne Adresse essen. Sie teilen sich eine Nudel."],
["Küss den Frosch", "F", "Die Prinzessin und der Frosch", "Englisch", "🐸💋👗🐊🎺", "Eine Kellnerin will ein Restaurant eröffnen und wird stattdessen grün."],
["Ein Königreich für ein Lama", "F", "Der neue Groove des Kaisers", "Englisch", "👑🦙🧪👵💪", "Ein Chef entlässt seine Beraterin. Beim Abendessen vertauscht jemand die Fläschchen."],
["Merida – Legende der Highlands", "F", "Mutig", "Englisch", "🏹👩‍🦰🐻🏴󠁧󠁢󠁳󠁣󠁴󠁿🍰", "Eine Tochter will nicht heiraten und verwandelt im Streit ihre Mutter."],
["Baymax – Riesiges Robowabohu", "F", "Großer Held 6", "Englisch", "🤖🎈👦🦸🌉", "Ein aufblasbarer Krankenpfleger soll plötzlich Karate können."],
["Pets", "F", "Das geheime Leben der Haustiere", "Englisch", "🐶🐱🐰🏙️🚪", "Morgens gehen alle zur Arbeit. Dann beginnt in den Wohnungen der eigentliche Tag."],
["Lethal Weapon", "F", "Tödliche Waffe", "Englisch", "👮👮🔫🎄🚗", "Einer will sterben, der andere in Rente. Man gibt ihnen denselben Dienstwagen."],
["Kindsköpfe", "F", "Erwachsene", "Englisch", "👨👨👨🏞️🏀", "Fünf Schulfreunde treffen sich nach 30 Jahren am See. Gereift ist keiner."],
["Jungfrau (40), männlich, sucht …", "F", "Die 40-jährige Jungfrau", "Englisch", "🚲📺👨🧸😳", "Kollegen finden beim Pokern heraus, was einer noch nie gemacht hat, und helfen leider mit."],
["Die Tribute von Panem", "F", "Die Hungerspiele", "Englisch", "🏹🔥🍞🎽📺", "Eine Schwester meldet sich freiwillig zu einer Sendung, aus der nur einer nach Hause kommt."],
["Twilight", "F", "Zwielicht", "Englisch", "🧛‍♂️👧🍎🐺🌲", "Ein sehr alter Mann geht immer noch zur Schule und glitzert in der Sonne."],
["Kick it like Beckham", "F", "Bieg ihn wie Beckham", "Englisch", "⚽👧🥻🇬🇧🛫", "Eine Tochter soll kochen lernen und verschwindet dauernd zum Training."],
["Miss Undercover", "F", "Miss Liebenswürdigkeit", "Englisch", "👮‍♀️👗👑💣💄", "Eine Polizistin ohne Manieren muss beim Schönheitswettbewerb unter die letzten Fünf."],
["Big", "F", "Groß", "Englisch", "👦🎡👨🎹🧸", "Ein Zwölfjähriger wacht mit Brusthaaren auf und macht sofort Karriere in der Spielzeugfirma."],
["Speed", "F", "Geschwindigkeit", "Englisch", "🚌💣💨👮🛣️", "Eine Pendlerin muss fahren und darf auf keinen Fall langsamer werden."],
["Im Körper des Feindes", "F", "Gesicht ab", "Englisch", "👨🔄👨🔫🕊️", "Ein Polizist lässt sich für die Arbeit das Gesicht von seinem größten Feind einsetzen."],
["Independence Day", "F", "Unabhängigkeitstag", "Englisch", "🛸🏛️💥✈️🎆", "Besuch von weit her sprengt das Weiße Haus. Ein Computervirus regelt das."],
["The Avengers", "F", "Die Rächer", "Englisch", "🦸‍♂️🛡️🔨🏹💚", "Sechs Einzelgänger müssen eine Gruppenarbeit machen. New York zahlt den Schaden."],
["The Dark Knight", "F", "Der dunkle Ritter", "Englisch", "🦇🃏🌃💰🔥", "Ein Milliardär verkleidet sich nachts. Ein Clown nimmt ihn als Einziger ernst."],
["Get Out", "F", "Raus hier", "Englisch", "👨🏿🏡☕🥄😨", "Ein Mann lernt die Eltern seiner Freundin kennen. Sie sind etwas zu nett."],
["Fack ju Göhte", "F", "Lutsch mich, Shakespeer", "Englisch", "🏫👨‍🏫💰🔫📚", "Ein Ex-Häftling hat Geld unter einer Turnhalle liegen. Also wird er Lehrer."],
["Fluch der Karibik", "F", "Piraten der Karibik", "Englisch", "🏴‍☠️💀🪙🌙⚓", "Eine Mannschaft hat geklautes Gold ausgegeben und will es dringend zurückgeben."],
["Hangover", "F", "Der Kater", "Englisch", "🎰🐯👶🦷🤵", "Vier Männer feiern. Am nächsten Morgen fehlen ein Zahn und der Bräutigam."],
["Die Verurteilten", "F", "Die Erlösung von Shawshank", "Englisch", "⛓️🔨🖼️🌧️🏖️", "Ein Banker hängt Poster in seine Zelle. Dahinter wird fast zwanzig Jahre gearbeitet."],
["Haus des Geldes", "S", "Das Haus aus Papier", "Spanisch", "🎭🏦💶👨‍🏫🔴", "Eine Bande bricht in eine Gelddruckerei ein und bleibt erst mal zum Arbeiten da."],
["Breaking Bad", "S", "Auf die schiefe Bahn geraten", "Englisch", "🧪👨‍🏫💙🚐💰", "Ein Chemielehrer braucht Geld und wird viel zu gut in seinem Nebenjob."],
["Stranger Things", "S", "Seltsamere Dinge", "Englisch", "🚲🧇🔦👹👧", "Ein Junge ist weg, und seine Mutter redet mit der Lichterkette."],
["Squid Game", "S", "Das Tintenfisch-Spiel", "Englisch", "🦑🟢🔴💰🎎", "Verschuldete Leute spielen Kinderspiele. Wer verliert, muss nichts mehr zurückzahlen."],
["Suits", "S", "Anzüge", "Englisch", "👔⚖️🧠🏙️📄", "Einer merkt sich alles, hat aber keinen Abschluss. Sein Chef findet das praktisch."],
["Desperate Housewives", "S", "Verzweifelte Hausfrauen", "Englisch", "🏡👩👩👩🤫", "In einer sehr gepflegten Straße hat jede Nachbarin mindestens ein Geheimnis im Keller."],
["Eine schrecklich nette Familie", "S", "Verheiratet … mit Kindern", "Englisch", "👞🛋️📺👨‍👩‍👧‍👦😒", "Ein Schuhverkäufer kommt abends heim und bereut fast alles."],
["Scrubs", "S", "OP-Kittel", "Englisch", "🏥👨‍⚕️👨‍⚕️😂💭", "Ein junger Arzt träumt mitten im Dienst. Der Hausmeister hat etwas gegen ihn."],
["The Walking Dead", "S", "Die wandelnden Toten", "Englisch", "🧟🧟🤠🏹🚶", "Ein Polizist wacht im Krankenhaus auf, und die Nachbarn wollen ihn essen."],
["Lost", "S", "Verloren", "Englisch", "✈️🏝️🐻‍❄️🔢💨", "Flugzeug kaputt, Insel komisch. Am Ende hat jeder mehr Fragen als vorher."],
["Prison Break", "S", "Gefängnisausbruch", "Englisch", "⛓️👨‍👦🗺️💪🏃", "Ein Mann überfällt eine Bank, damit er zu seinem Bruder darf. Den Plan trägt er auf der Haut."],
["Baywatch", "S", "Buchtwache", "Englisch", "🏖️🏃‍♀️🩱🛟🌊", "Leute rennen in Zeitlupe zur Arbeit."],
["Friends", "S", "Freunde", "Englisch", "☕🛋️🗽👭👬", "Sechs Leute mit Jobs sitzen zehn Jahre lang im Café."],
["Game of Thrones", "S", "Spiel der Throne", "Englisch", "🐉⚔️👑🐺❄️", "Mehrere Familien streiten acht Staffeln lang um einen unbequemen Stuhl."]];
/* Merkt sich gezeigte Titel, damit am zweiten Abend erst die neuen kommen */
/* Nur fuer die Proberunde: steht hinter der echten Liste (NT) */
const NT=T.length;T.push(["Der König der Löwen", "F", "Der Löwenkönig", "Englisch", "🦁👑🐗🌅", "Ein Sohn zieht nach langer Pause wieder zu Hause ein. Sein Onkel ist dagegen."]);
const KEY='gameshow-filmriss-2',gesehen=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}},
  merken=t=>{if(GS.merkAus?.())return;try{const g=gesehen();if(!g.includes(t))localStorage.setItem(KEY,JSON.stringify([...g,t].slice(-NT+20)))}catch{}};
const LOCH='repeating-linear-gradient(90deg,var(--dunkel) 0 1.2rem,var(--tinte) 1.2rem 1.7rem,var(--hell) 1.7rem 4.3rem,var(--tinte) 4.3rem 4.8rem,var(--dunkel) 4.8rem 6rem)';
const RISS=[[52,0],[47,13],[54,25],[48,37],[53,50],[46,62],[52,75],[47,88],[51,100]];
const st=document.createElement('style');st.textContent=`
.fr-band{position:absolute;left:-4rem;width:168rem;height:36rem;transition:top .45s cubic-bezier(.2,1.3,.4,1)}
.fr-halb{position:absolute;inset:0;background:${LOCH} 0 1rem/100% 3rem no-repeat,${LOCH} 0 calc(100% - 1rem)/100% 3rem no-repeat,var(--dunkel);border:solid var(--tinte);border-width:.8rem 0}
.fr-bild{position:absolute;top:5rem;bottom:5rem;background:var(--papier);border:.8rem solid var(--tinte);border-radius:1.4rem;display:grid;place-items:center;text-align:center;font-weight:800;line-height:1.12;text-wrap:balance}
.fr-halb>svg{position:absolute;inset:0;width:100%;height:100%}
.fr-l{clip-path:polygon(0 0,${RISS.map(p=>p[0]+'% '+p[1]+'%').join(',')},0 100%);animation:frl .5s cubic-bezier(.2,1.6,.4,1) both}
.fr-r{clip-path:polygon(100% 0,${RISS.map(p=>p[0]+'% '+p[1]+'%').join(',')},100% 100%);animation:frr .5s cubic-bezier(.2,1.6,.4,1) both}
@keyframes frl{from{transform:none}to{transform:translate(-2.6rem,.2rem) rotate(-1.1deg)}}
@keyframes frr{from{transform:none}to{transform:translate(2.6rem,.2rem) rotate(1.1deg)}}
.fr-worte{position:absolute;left:3rem;right:3rem;display:flex;flex-direction:column;align-items:center;justify-content:center}
.fr-worte div{display:flex}
.fr-worte i{font-style:normal;font-family:var(--titel);font-weight:800;line-height:1;display:grid;place-items:center;flex:none}
.fr-worte i.k{background:var(--papier);border:.55rem solid var(--tinte);border-radius:1rem;box-shadow:.5rem .5rem 0 var(--tinte)}
.fr-worte i.k.neu{background:var(--akzent,#ffc02e)}`;document.head.append(st);
/* Buchstabenkacheln: groesste Breite, bei der alles in Zeilen und Hoehe passt */
const buchst=z=>/\p{L}|\d/u.test(z);
function kacheln(titel,platz,auf){
  const worte=titel.split(' ');let w=12,zeilen;
  const breite=x=>[...x].reduce((n,z)=>n+(buchst(z)?w+.8:w*.5),0);
  for(;w>4;w-=.25){zeilen=[[]];let b=0;for(const x of worte){const m=breite(x)+w*.65;if(b+m>148&&zeilen.at(-1).length){zeilen.push([]);b=0}zeilen.at(-1).push(x);b+=m}
    if(zeilen.length*(w*1.25+1.2)<=platz&&worte.every(x=>breite(x)<148))break}
  let n=0;
  return`<div style="display:contents">${zeilen.map(z=>`<div style="gap:${(w*.65).toFixed(2)}rem;margin-bottom:1.2rem">${z.map(x=>`<div style="gap:.8rem">${[...x].map((b,i)=>{n++;const da=auf||i===0;
    return buchst(b)?`<i class="k ${da?'rein':''} ${auf&&i?'neu':''}" data-key="${n}${da&&(i===0?'e':'v')}" style="--d:${(n*.03).toFixed(2)}s;width:${w}rem;height:${(w*1.25).toFixed(2)}rem;font-size:${(w*.96).toFixed(2)}rem">${da?(b==='ß'?b:b.toUpperCase()):''}</i>`
      :`<i style="width:${w*.5-.8}rem;font-size:${(w*1.05).toFixed(2)}rem;align-items:end">${GS.esc(b)}</i>`}).join('')}</div>`).join('')}</div>`).join('')}</div>`}
/* Punkt erst, wenn der Titel auf dem Bildschirm steht */
const fest=(s,c)=>{if(!s.auf||s.fest!==false)return;s.fest=true;if(s.wer!==null)c.punkt(s.wer);c.ton('richtig')};
const was=x=>x[1]==='S'?'Serie':'Film';
GS.game({
 id:'filmriss',title:'Filmriss',art:'tisch',duo:'tomate',bestOf:9,musik:s=>!s.auf,
 kurz:'Bist du ein Filmkenner?',
 icon:`<svg viewBox="0 0 200 200"><g stroke="var(--tinte)" stroke-width="9" stroke-linejoin="round"><g transform="rotate(-8 60 100)"><path d="M8 34h86l-14 26 18 26-20 26 16 26-10 28H8z" fill="var(--dunkel)"/><path d="M8 66h71l-1 0 20 20-20 26 11 21H8z" fill="var(--papier)"/></g><g transform="rotate(9 140 100)"><path d="M192 34h-72l-14 26 18 26-20 26 16 26-10 28h82z" fill="var(--dunkel)"/><path d="M192 66h-82l14 20-20 26 13 21h75z" fill="var(--papier)"/></g></g><g fill="var(--hell)" stroke="var(--tinte)" stroke-width="6"><path d="M16 53l13-2 2 13-13 2zM43 49l13-2 2 13-13 2zM28 152l13-2 2 13-13 2zM55 148l13-2 2 13-13 2zM148 43l13 2-2 13-13-2zM175 47l13 2-2 13-13-2zM131 144l13 2-2 13-13-2zM158 148l13 2-2 13-13-2z"/></g><path d="M101 8l-7 20M125 10l-10 16M77 12l7 15" stroke="var(--tinte)" stroke-width="9" stroke-linecap="round"/></svg>`,
 regeln:['Auf dem Bildschirm steht ein Filmtitel aus einer anderen Sprache, <b>wortwörtlich ins Deutsche übersetzt</b>.','Wie heißt der Film <b>bei uns</b>? Wer es weiß, <b>buzzert</b> und hat <b>5 Sekunden</b> für die Antwort.','Falsch oder zu langsam? Dann hat das andere Team <b>10 Sekunden</b> allein.','Hilfen: <b>Emojis</b>, eine <b>miese Zusammenfassung</b>, dann die <b>Anfangsbuchstaben</b>.'],
 material:[],
 ablauf:['Lies den Titel laut und mit vollem Ernst vor.','Nach dem Buzzern laufen 5 Sekunden, danach zählt es von allein als falsch. „Zeit anhalten“ stoppt das.','Lass 20 bis 30 Sekunden Zeit, bevor du die nächste Hilfe zeigst.','Sinngemäß richtig zählt: „Eiskönigin“ oder der Originaltitel reichen.','Bei Filmreihen zählt jeder Teil, wenn die Reihe stimmt.'],
 fest,
 ueben:{runden:1,buzztest:true,kann:{buzz:'gebuzzert'},
  sagenOhne:['Gesucht ist der Titel, unter dem der Film in Deutschland läuft. Den schiefen Titel vom Bildschirm zu wiederholen bringt nichts.','Ruft laut rein, sobald ihr es wisst. Die erste Antwort zählt.','Liegt ein Team falsch, hat das andere 10 Sekunden allein. Kommt keiner drauf, gibt es Hilfen.'],
  sagen:['Gesucht ist der Titel, unter dem der Film in Deutschland läuft. Den schiefen Titel vom Bildschirm zu wiederholen bringt nichts.','Erst wissen, dann drücken. Nach dem Buzzern habt ihr 5 Sekunden.','Liegt ein Team falsch, hat das andere 10 Sekunden allein. Kommt keiner drauf, gibt es Hilfen.'],
  init:()=>({liste:[NT],nr:0})},
 init(){const g=gesehen(),alle=GS.mischen([...Array(NT).keys()]),neu=alle.filter(i=>!g.includes(T[i][0])),alt=alle.filter(i=>g.includes(T[i][0]));
  return{liste:[...neu,...alt],nr:0,tipp:0,auf:false,wer:null,allein:null,fest:true}},
 actions:{
  tipp(s,c){if(s.tipp<3)s.tipp++;c.ton('plopp')},
  punkt(s,c,i){if(s.auf)return;s.auf=true;s.wer=+i;s.allein=null;s.fest=false;c.uhrWeg();c.ton('wusch');GS.nachher(s,c,600,fest);merken(T[s.liste[s.nr]][0])},
  falsch(s,c,i){c.ton('falsch');if(s.allein===+i){s.allein=null;c.uhrWeg()}else{s.allein=1-i;c.start(10)}},
  keiner(s,c){s.auf=true;s.wer=null;s.allein=null;c.uhrWeg();c.ton('wusch');merken(T[s.liste[s.nr]][0])},
  weiter(s,c){fest(s,c);s.lauf=0;s.nr=(s.nr+1)%s.liste.length;s.tipp=0;s.auf=false;s.wer=null;s.allein=null;c.uhrWeg();c.ton('wusch')}},
 zeitUm(s,c){s.allein=null;c.uhrWeg()},
 kommt:i=>[T[i][0],`${was(T[i])}: „${T[i][2]}“ (${T[i][3]})`],
 show(s,c){const f=T[s.liste[s.nr]],tief=s.tipp>1&&!s.auf,oben=s.auf||s.tipp>0,l=f[2].length,gr=tief?Math.min(9,150/l):Math.min(15,205/l),frage=f[1]==='S'?'Wie heißt die Serie bei uns?':'Wie heißt der Film bei uns?';
  const mitte=`<span><span class="titel" style="display:block;font-size:${gr.toFixed(1)}rem;line-height:1">${GS.esc(f[2])}</span>${tief?`<span style="display:block;margin-top:1.4rem;font-size:${f[5].length>84?4.1:4.6}rem">${GS.esc(f[5])}</span>`:''}</span>`,
   inhalt=`<div class="fr-bild" style="left:-128rem;width:136rem"></div><div class="fr-bild" style="left:12rem;width:144rem;padding:${s.auf?0:2.4}rem 4rem 0">${mitte}</div><div class="fr-bild" style="left:160rem;width:136rem"></div>`,
   linie=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${RISS.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--tinte)" vector-effect="non-scaling-stroke" style="stroke-width:1.8rem"/></svg>`;
  return`<div class="fr-band" data-key="band${s.nr}" style="top:${oben?2.5:12}rem"><div class="hoch" style="position:absolute;inset:0">${s.auf?`<div class="fr-halb fr-l" data-key="l">${inhalt}${linie}</div><div class="fr-halb fr-r" data-key="r">${inhalt}${linie}</div>`:`<div class="fr-halb" data-key="ganz${tief?'t':''}">${inhalt}</div>`}</div>
    <div class="titel rein" style="--d:.25s;position:absolute;left:9rem;top:-1.6rem;background:var(--akzent,#ffc02e);border:.6rem solid var(--tinte);border-radius:1rem;font-size:4.6rem;padding:.9rem 2rem .7rem;rotate:-3deg">${was(f)}, wörtlich aus dem ${f[3]}en</div></div>
   ${s.auf?`<div class="fr-worte" data-key="w${s.nr}" style="top:42rem;height:${s.wer===null?31:21}rem">${kacheln(f[0],s.wer===null?30:21,true)}</div>${s.wer!==null?`<div class="reihe klatsch" data-key="s${s.nr}" style="--d:.7s;position:absolute;left:0;right:0;top:64.5rem"><span class="titel umriss" style="font-size:6.4rem">Punkt für</span>${c.schild(s.wer)}</div>`:''}`
   :`<div class="reihe" style="position:absolute;left:5rem;right:5rem;top:${oben?41:54}rem;height:15rem">
     ${s.tipp?`<div class="karte rein" data-key="t${s.nr}" style="padding:.6rem 4rem;display:flex;align-items:center;justify-content:center;gap:2.4rem;min-height:13rem;font-size:${c.hatUhr?7.4:9.6}rem;line-height:1;white-space:nowrap">${[...new Intl.Segmenter().segment(f[4])].map((e,i)=>`<span class="rein" data-key="e${s.nr}${i}" style="--d:${(.15+i*.12).toFixed(2)}s">${e.segment}</span>`).join('')}</div>`:c.hatUhr?'':`<span class="titel umriss hoch" data-key="q${s.nr}" style="--d:.35s;font-size:9rem">${frage}</span>`}
     ${c.hatUhr&&s.allein!==null?`<div class="reihe rein" data-key="u${s.nr}-${s.allein}" style="flex:none;gap:2rem">${s.tipp?'':'<span class="titel umriss" style="font-size:7rem">Jetzt nur</span>'}<div style="zoom:${s.tipp?.8:1.2}">${c.schild(s.allein)}</div>${c.uhr('klein')}</div>`:''}</div>
    ${s.tipp>2?`<div class="fr-worte" data-key="w${s.nr}g" style="top:58rem;height:18rem">${kacheln(f[0],18,false)}</div>`:s.tipp?`<div class="hoch" data-key="q1${s.nr}" style="position:absolute;left:0;right:0;top:61rem;text-align:center"><span class="titel umriss" style="font-size:8rem">${frage}</span></div>`:''}`}`},
 host(s,c){const f=T[s.liste[s.nr]],a=s.allein,schritt=['Emojis zeigen','Miese Zusammenfassung zeigen','Anfangsbuchstaben zeigen'][s.tipp];
  return`<p>Runde ${s.nr+1}, ${was(f)}: „${GS.esc(f[2])}“ (${f[3]})</p><div class="loesung">${GS.esc(f[0])}<small>${f[4]}<br>${GS.esc(f[5])}</small></div>
  ${s.auf?`<div class="reihe"><button class="haupt" data-act="weiter" data-taste="Leertaste">Nächste Runde</button></div>`
  :`${a!==null?`<p class="hinweis">Gerade darf nur <b>${c.name(a)}</b> raten.</p>`:''}
  <div class="reihe">${[0,1].map(i=>`<button class="${i?'tb':'ta'}" data-act="punkt" data-arg="${i}" data-taste="${i+1}" ${a===1-i?'disabled':''}>Punkt ${c.name(i)}</button>`).join('')}</div>
  <div class="reihe">${[0,1].map(i=>`<button data-act="falsch" data-arg="${i}" data-taste="${i+3}" ${a===1-i?'disabled':''}>${c.name(i)} lag falsch</button>`).join('')}</div>
  <div class="reihe">${schritt?`<button class="haupt" data-act="tipp" data-taste="Leertaste" ${c.gebuzzert?'disabled':''}>${schritt}</button><button data-act="keiner" data-taste="A">Auflösen ohne Punkt</button>`:`<button class="haupt" data-act="keiner" data-taste="Leertaste">Auflösen ohne Punkt</button>`}</div>`}`}
});
/* Daten fuer die Bildschirm-Fassungen */GS.games.filmriss._d={T,film:s=>{const f=T[s.liste[s.nr]];return{titel:f[0],was:was(f),wort:f[2],spr:f[3],emo:[...new Intl.Segmenter('de',{granularity:'grapheme'}).segment(f[4])].map(q=>q.segment).filter(q=>q.trim()),text:f[5]}}};
})();
