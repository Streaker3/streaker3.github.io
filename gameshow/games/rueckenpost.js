(function(){
/* Motive in 200 x 200. h = helle Fläche, d = dunkle, p = Papier, t = Tinte, ohne = nur Strich */
const F={h:'fill="var(--hell)"',d:'fill="var(--dunkel)"',p:'fill="var(--papier)"',t:'fill="var(--tinte)"'};
const p=(d,f)=>`<path d="${d}" ${F[f]||''}/>`,c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" ${F[f]||''}/>`,e=(x,y,a,b,f,w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${F[f]||''}${w?` transform="rotate(${w} ${x} ${y})"`:''}/>`;
const auge=(x,y,r=3)=>c(x,y,r,'t'),dreh=(n,x,y,s)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n} ${x} ${y})">${s}</g>`).join('');
const M=[
/* leicht */
[0,'Haus',p('M138 62V36h18v44','d')+p('M42 92h116v90H42z','h')+p('M24 98L100 30l76 68z','d')+p('M84 182v-46h32v46','p')+p('M54 112h20v20H54zM126 112h20v20h-20z','p')],
[0,'Fisch',p('M136 100l46-36v72z','d')+p('M18 100q30-48 74-48 38 0 62 48-24 48-62 48-44 0-74-48z','h')+auge(54,90,5)+p('M78 72q20 28 0 56')+p('M104 88q10 12 0 24M124 88q10 12 0 24')],
[0,'Sonne',dreh(8,100,100,p('M100 40V14'))+c(100,100,42,'h')+auge(86,92,4)+auge(114,92,4)+p('M80 110q20 20 40 0')],
[0,'Baum',p('M86 186l4-66h20l4 66z','d')+p('M62 134a32 32 0 0 1-14-60 34 34 0 0 1 28-42 36 36 0 0 1 56 4 34 34 0 0 1 22 40 31 31 0 0 1-16 58z','h'),'Laubbaum, Eiche'],
[0,'Schneemann',p('M58 130L22 104M142 130l36-26')+c(100,142,45,'p')+c(100,76,30,'p')+p('M80 48V16h40v32z','d')+p('M66 48h68')+auge(90,70)+auge(110,70)+p('M100 78l28 6-28 6z','h')+auge(100,126,4)+auge(100,146,4)+auge(100,166,4)],
[0,'Blume',p('M100 98v88')+p('M100 160q-10-34-44-30 6 34 44 30zM100 172q10-34 44-30-6 34-44 30z','d')+dreh(6,100,66,e(100,38,14,20,'h'))+c(100,66,16,'d')],
[0,'Eis',`<g transform="translate(-20 -26) scale(1.2)" stroke-width="5.4">`+p('M64 96l36 92 36-92z','h')+p('M78 132l34-34M89 160l37-38M122 132L88 98M111 160L75 124')+p('M54 96a46 46 0 1 1 92 0q-8 12-16 0-7 14-15 0-7 12-15 0-8 14-15 0-8 12-15 0-8 12-16 0z','p')+`</g>`,'Eiswaffel, Eistüte'],
[0,'Regenschirm',p('M100 92v72a15 15 0 0 1-30 0M100 26V12')+p('M20 104a80 78 0 0 1 160 0q-13-16-27 0-13-16-27 0-13-16-26 0-13-16-26 0-14-16-27 0-14-16-27 0z','h')+p('M74 104q2-56 26-78 24 22 26 78'),'Schirm'],
[0,'Segelboot',p('M100 142V18')+p('M110 28l58 98h-58z','h')+p('M90 48l-50 78h50z','p')+p('M20 142h160l-28 38H50z','d'),'Boot, Schiff'],
[0,'Auto',p('M14 138v-24q0-8 10-10l28-6 24-30q4-6 12-6h38q8 0 12 6l20 30 20 4q10 2 10 12v24z','h')+p('M68 98l18-22h16v22zM114 98V76h12l14 22z','p')+c(56,140,20,'d')+c(144,140,20,'d')+c(56,140,5,'p')+c(144,140,5,'p')],
[0,'Luftballon',p('M100 140q-22 14 0 26t0 26')+e(100,70,48,56,'h')+p('M100 126l-11 15h22z','d')+p('M72 58q4-18 18-22'),'Ballon'],
[0,'Pizza',p('M32 58l68 128 68-128q-68-30-136 0z','h')+p('M24 60q-6-14 8-20 68-30 136 0 14 6 8 20-6 8-18 2-58-24-116 0-12 6-18-2z','d')+c(82,84,11,'d')+c(120,92,11,'d')+c(98,128,11,'d'),'Pizzastück'],
[0,'Brille',p('M24 92L10 62M176 92l14-30')+c(56,108,36,'h')+c(144,108,36,'h')+p('M91 100q9-12 18 0')+p('M40 104q4-14 16-16M128 104q4-14 16-16')],
[0,'Geschenk',p('M30 92h140v92H30z','h')+p('M20 62h160v32H20z','h')+p('M88 62h24v122H88z','d')+p('M100 60q-50 2-46-24t46 24zM100 60q50 2 46-24t-46 24z','p'),'Paket, Päckchen'],
/* mittel */
[1,'Kaktus',p('M82 150v-34H62q-22 0-22-22V74a10 10 0 0 1 20 0v18q0 4 4 4h18V38a18 18 0 0 1 36 0v42h18q4 0 4-4V60a10 10 0 0 1 20 0v18q0 22-22 22h-20v50z','h')+p('M100 44v10M100 72v10M100 100v10M100 126v8')+p('M62 148h76l-10 40H72z','d')],
[1,'Schnecke',p('M156 82l-8-32M172 82l12-30')+auge(148,48,5)+auge(184,50,5)+p('M12 172q22-18 60-20h50q24 0 24-30V98a18 18 0 0 1 37 0v36q0 38-36 38z','p')+c(84,108,50,'h')+p('M84 108a8 8 0 0 1 16 0 18 18 0 0 1-36 0 28 28 0 0 1 56 0 36 36 0 0 1-36 36')+auge(166,98)],
[1,'Katze',p('M46 104V32l36 26q18-5 36 0l36-26v72a54 56 0 0 1-108 0z','h')+auge(78,98,5)+auge(122,98,5)+p('M92 114h16l-8 9z','t')+p('M100 123q-6 14-20 7M100 123q6 14 20 7')+p('M62 118l-44-8M62 130l-42 8M138 118l44-8M138 130l42 8'),'Kater, Katzenkopf'],
[1,'Krone',p('M34 164L22 66l42 38 36-66 36 66 42-38-12 98z','h')+p('M32 142h136l-3 26H35z','d')+c(22,58,9,'p')+c(100,32,10,'p')+c(178,58,9,'p')],
[1,'Schlüssel',p('M84 88h98v44h-16v-20h-14v14h-16v-14H84z','h')+c(52,100,38,'h')+c(44,100,13,'p')],
[1,'Rakete',p('M80 142l-8 24 14-6 14 32 14-32 14 6-8-24z','d')+p('M70 88l-32 44v26l36-20zM130 88l32 44v26l-36-20z','h')+p('M100 10q44 44 28 132H72Q56 54 100 10z','p')+c(100,76,15,'h')+p('M76 46q24 10 48 0')],
[1,'Fliegenpilz',p('M80 102q8 46-10 82h60q-18-36-10-82z','p')+p('M18 106a82 82 0 0 1 164 0q-82 24-164 0z','d')+c(64,74,12,'p')+c(108,52,13,'p')+c(142,84,10,'p')+c(100,90,8,'p'),'Pilz'],
[1,'Kaffeetasse',p('M142 98h12a21 21 0 0 1 0 46h-14')+p('M38 82h106v52q0 38-38 38H76q-38 0-38-38z','h')+p('M68 62q-12-12 0-24t0-24M92 62q-12-12 0-24t0-24M116 62q-12-12 0-24t0-24')+p('M24 186h136'),'Tasse, Kaffee, Tee'],
[1,'Gespenst',p('M42 184V88a58 62 0 0 1 116 0v96l-20-20-19 20-19-20-19 20-19-20z','p')+e(80,86,8,12,'t')+e(120,86,8,12,'t')+e(100,118,10,13,'d'),'Geist'],
[1,'Kerze',p('M72 86h56v90H72z','p')+p('M72 86h56v24q-8 12-14 0-6 22-14 0-6 10-14 0-6 14-14 0z','h')+p('M100 86V66')+p('M100 68q-30-20 0-58 30 38 0 58z','h')+p('M36 176h128q-6 14-20 14H56q-14 0-20-14z','d')],
[1,'Anker',c(100,30,16)+p('M100 46v138M66 72h68')+p('M28 116q6 60 72 68 66-8 72-68')+p('M14 132l14-24 18 20zM186 132l-14-24-18 20z','d')],
[1,'Schere',p('M74 132L128 14l8 42-44 86z','p')+p('M126 132L72 14l-8 42 44 86z','p')+c(100,104,4,'t')+c(64,158,24,'h')+c(136,158,24,'h')+c(64,158,10,'p')+c(136,158,10,'p')],
[1,'Hase',e(74,50,15,42,'p',-8)+e(126,50,15,42,'p',8)+p('M72 34l4 34M128 34l-4 34')+e(100,130,52,48,'p')+auge(80,118,5)+auge(120,118,5)+p('M91 132h18l-9 9z','d')+p('M89 152h22v20H89z','p')+p('M100 141v31')+p('M66 138l-40-6M66 148l-38 8M134 138l40-6M134 148l38 8'),'Kaninchen, Osterhase'],
[1,'Burger',p('M24 88q0-62 76-62t76 62z','h')+p('M66 58l8 4M96 46l9 2M126 60l8-4M100 70l8 2')+p('M20 94h160q0 12-14 12-10 14-22 0-12 14-24 0-12 14-24 0-12 14-24 0-12 14-24 0-14 0-28-12z','p')+p('M26 114h148v24H26z','d')+p('M24 146h152v10q0 20-20 20H44q-20 0-20-20z','h'),'Hamburger, Cheeseburger'],
[1,'Wal',p('M66 66V44M66 44q-2-22-26-20M66 44q2-22 26-20')+p('M14 122q0-52 58-52 40 0 62 40 8 14 24 6 10-6 8-24-22-2-24-26 22-2 32 12 6-16 22-18-1 24-16 32 4 86-84 86-82 0-82-56z','h')+auge(46,112,4)+p('M14 128q28 20 52 6')+p('M88 142q-6 22 14 30')],
[1,'Zahnbürste',p('M18 116h164a10 10 0 0 1 0 22H18a10 10 0 0 1 0-22z','h')+p('M14 84h74v32H14z','p')+p('M29 84v32M44 84v32M59 84v32M74 84v32')+p('M12 82q-4-22 16-22 6-16 24-8 20-10 26 8 16 2 10 22z','h')],
/* knifflig */
[2,'Fahrrad',c(44,132,34)+c(156,132,34)+p('M44 132L74 82h62l-40 50zM96 132L70 70M156 132L132 62')+p('M132 62h22q8 0 8 10')+p('M56 66h30')+c(96,132,8,'d'),'Rad'],
[2,'Leuchtturm',p('M66 68L10 46M66 74L10 92M134 68l56-22M134 74l56 18')+p('M66 184L80 86h40l14 98z','p')+p('M77 108h46l3 26H73zM70 158h60l4 26H66z','d')+p('M82 52h36v28H82z','h')+p('M74 52l26-28 26 28z','d')+p('M70 84h60')+p('M34 186h132')],
[2,'Dino',p('M8 124q30 10 48-14 26-32 66-26 14-6 14-44 0-26 28-26 26 0 26 16 0 14-26 14-2 64-24 92v46h-24v-32q-14 4-32 0v32H60v-42q-38-2-52-16z','h')+auge(166,28,4)+p('M60 104l-4-18 18 6 2-18 18 8 6-18 12 16')+p('M104 104l6 6M84 112l6 6M116 126l6 6'),'Dinosaurier, Langhals'],
[2,'Elefant',p('M84 66q70-22 92 20 6 14 6 40v56h-30v-38h-34v38H88v-50z','h')+p('M178 84q20 10 12 44')+p('M96 56q-18-26-48-14-26 12-24 46 2 24-8 44-6 14 4 20 16 6 22-14 6-18 4-30 14 10 36 4z','h')+p('M84 52q36-8 40 26 0 34-26 36-22-10-22-32z','p')+auge(50,72,4)+p('M46 110q-2 16 14 20')],
[2,'Gitarre',`<g transform="translate(4 14) rotate(28 100 100) scale(.92)">`+p('M92 96V16h16v80','d')+p('M86-10h28v28H86z','d')+p('M100 88q42-4 34 32-2 8 4 16 20 14 8 40-10 22-46 22t-46-22q-12-26 8-40 6-8 4-16-8-36 34-32z','h')+c(100,130,14,'p')+p('M82 170h36M100 18v152')+`</g>`,'Ukulele'],
[2,'Krake',p('M94 118q4 40-6 66-8 10-16 4M106 118q-4 40 6 66 8 10 16 4M64 112q-8 30-34 26-20-4-12-18M76 118q0 40-32 44-22 0-16-16M84 122q2 40-22 50-16 6-18-8M116 122q-2 40 22 50 16 6 18-8M124 118q0 40 32 44 22 0 16-16M136 112q8 30 34 26 20-4 12-18')+p('M52 100q-14-84 48-86 62 2 48 86-8 26-48 26t-48-26z','h')+auge(82,84,6)+auge(118,84,6)+p('M86 104q14 12 28 0'),'Oktopus, Tintenfisch'],
[2,'Pinguin',p('M56 88q-34 30-32 62 22-4 34-24M144 88q34 30 32 62-22-4-34-24','d')+p('M100 12q48 0 48 74 8 98-48 98T52 86q0-74 48-74z','d')+p('M100 50q32-22 34 18-4 16 0 38 0 66-34 66t-34-66q4-22 0-38 2-40 34-18z','p')+auge(84,64,4)+auge(116,64,4)+p('M88 78h24l-12 16z','h')+p('M58 188q18-20 36 0zM106 188q18-20 36 0z','h')],
[2,'Palme',p('M14 184q86-54 172 0z','h')+p('M88 162q14-50 4-96l16-4q14 50-2 100z','d')+p('M98 62q-34-36-76 4 40-14 76-4zM98 62q-8-44-58-44 40 12 58 44zM98 62q34-36 80 4-42-14-80-4zM98 62q8-44 60-42-40 10-60 42z','h')+c(88,74,8,'p')+c(110,76,8,'p'),'Insel, Kokospalme'],
[2,'Windmühle',p('M66 188l12-100q22-28 44 0l12 100z','p')+p('M88 188v-28q12-14 24 0v28','d')+`<g transform="rotate(38 100 80)">`+dreh(4,100,80,p('M100 80V10M100 60h20V8h-20','h')+p('M100 34h20'))+`</g>`+c(100,80,7,'d'),'Mühle'],
[2,'Flamingo',p('M96 132v56h-16M112 130l24 24-34 10')+p('M58 104q20-30 62-22 42 8 58 34-32 24-74 20-44-6-46-32z','h')+p('M104 100q24 22 52 14')+p('M42 30q-24 6-22 36 18-4 28-18z','d')+`<path d="M68 108q-14-10 4-32 22-22 4-38-12-10-22 0" stroke-width="25"/><path d="M68 108q-14-10 4-32 22-22 4-38-12-10-22 0" stroke="var(--hell)" stroke-width="12"/>`+auge(56,36,2)],
[2,'Schildkröte',p('M52 144l-10 34h26l10-28M124 144l10 34h26l-14-36','p')+p('M150 128q0-50 24-48 24 4 18 30-6 16-22 16l-8 20h-16z','p')+p('M22 136L6 150l24 2z','p')+p('M18 146q2-92 70-92t70 92z','h')+p('M66 60l-10 30 32 22 32-22-10-30M56 90l-32 14M120 90l32 14M88 112v34')+auge(178,96,4)+p('M176 112q8 2 14-4')],
[2,'Hubschrauber',p('M16 42h144M88 42v22')+p('M120 90l54-6-6-32h16l8 48-64 26z','h')+p('M22 112q4-48 66-48 50 0 50 46 0 34-44 34H54q-32 0-32-32z','h')+p('M22 112q4-44 48-48v48z','p')+p('M60 144v24M108 144v24M34 168h108q10 0 12-10'),'Helikopter'],
[2,'Kamel',p('M14 58q4-22 26-20 20 2 20 26 0 38 14 38 4-44 24-44 18 0 22 30 6-30 24-28 20 2 26 48 6 18 4 78h-16l-6-50q-26 12-54 4l-4 46H78l-4-56q-38-6-38-58-22 2-22-14z','h')+auge(36,52,3.5)+p('M42 38l4-14 10 18')+p('M170 112q14 10 12 34'),'Dromedar, Trampeltier'],
[2,'Eiffelturm',p('M100 8v18')+p('M94 26h12q2 62 14 96H80q12-34 14-96z','h')+p('M78 122h44l24 64h-26q-4-32-20-32t-20 32H54z','h')+p('M70 122h60M86 74h28')+p('M86 118l24-40M114 118L90 78')+p('M62 154h76')],
[2,'Badeente',p('M8 168q15-14 30 0t30 0 32 0 30 0 30 0 32 0')+p('M58 96Q42 34 90 24q44-2 44 40 0 16-10 28 22 12 52-10 10 78-54 78H76q-46 0-46-32 0-18 28-32z','h')+p('M54 60L20 66q2 20 38 14z','d')+auge(80,54,5)+p('M88 116q12 34 52 6'),'Ente, Quietscheente'],
[2,'Toilette',p('M116 20h52v78h-52z','p')+p('M108 12h68v14h-68z','h')+p('M130 40h12')+p('M126 98h36v84H74l8-32q-46-10-50-52z','p')+p('M22 88h104v14H22z','h'),'Klo, WC']
].map(([st,n,svg,auch])=>({st,n,svg,auch}));
/* Nur fuer die Proberunde: steht hinter der echten Liste (NM) */
const NM=M.length;M.push({st:0,n:'Herz',svg:p('M100 176S24 128 24 74a40 40 0 0 1 76-18 40 40 0 0 1 76 18c0 54-76 102-76 102z','d')},{st:0,n:'Stern',svg:p('M100 18l25 54 59 7-44 40 12 59-52-30-52 30 12-59-44-40 59-7z','h')});
const STUFE=['leicht','mittel','knifflig'],VERS=3;
const bild=(m,k='')=>`<svg viewBox="-4 -4 208 208" ${k} fill="none" stroke="var(--tinte)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">${m.svg}</svg>`;
/* Ein Paar von der Seite: Bildschirm, hinten (schaut über die Schulter), vorne (zeichnet) */
const paar=()=>`<svg viewBox="0 0 330 150" style="display:block;width:55rem;margin:0 auto" fill="none" stroke="var(--tinte)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
<path d="M14 18l30 10v64l-30 10z" fill="var(--dunkel)"/><path d="M26 97v46M10 143h34"/>
<path d="M74 52l-18-5M74 64H54" stroke-width="5" stroke-dasharray="1 10"/>
<path d="M92 104h52v39M92 104v39M212 104h52v39M212 104v39" stroke-width="7"/>
<path d="M98 102V74q0-18 18-18t18 18v28z" fill="var(--team)"/><path d="M118 102h34v38h16" stroke-width="16"/><path d="M118 102h34v38h16" stroke="var(--team)" stroke-width="7"/>
<circle cx="114" cy="32" r="21" fill="var(--papier)"/><circle cx="102" cy="29" r="2.6" fill="var(--tinte)"/><path d="M99 40q5 4 10 1M94 25q10-18 32-12 8 6 8 20"/>
<path d="M218 102V74q0-18 18-18t18 18v28z" fill="var(--team)"/><path d="M238 102h34v38h16" stroke-width="16"/><path d="M238 102h34v38h16" stroke="var(--team)" stroke-width="7"/>
<circle cx="238" cy="32" r="21" fill="var(--papier)"/><circle cx="250" cy="34" r="2.6" fill="var(--tinte)"/><path d="M246 44q5 2 8-1M218 38q-2-22 18-26 14 0 20 10"/>
<path d="M120 74q30 14 88 4" stroke-width="16"/><path d="M120 74q30 14 88 4" stroke="var(--papier)" stroke-width="7"/><path d="M200 60l-8-8M196 98l-8 7"/>
<path d="M268 92l42-16 6 14-42 16z" fill="var(--papier)"/><path d="M242 72q14 20 38 14" stroke-width="16"/><path d="M242 72q14 20 38 14" stroke="var(--papier)" stroke-width="7"/><path d="M284 88l12-20"/></svg>`;
/* mal = Striche, waehrend gezeichnet wird. bilder = fertige Zeichnungen, je Strich [x,y,x,y,…] von 0 bis 1 */
const N=()=>({ph:'platz',weg:[0,0],wer:null,ende:false,bereit:[[false,false],[false,false]],mal:[[],[]],bilder:[[],[]]});
const fertigBild=s=>{s.bilder=s.mal.map(t=>t.filter(q=>q.length>1).map(q=>[...q]));s.mal=[[],[]]},urteil=(s,c)=>{fertigBild(s);s.ph='urteil';c.uhrWeg()};
const E=GS.esc,fest=(s,c)=>{if(s.ph!=='auf'||s.fest||s.wer===null)return;s.fest=true;c.punkt(s.wer);c.ton('richtig')};
const strichBild=(l,k='')=>`<svg viewBox="-4 -4 208 208" ${k} fill="none" stroke="var(--tinte)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${l.map(q=>`<path d="M${Array.from({length:q.length/2},(_,i)=>(q[i*2]*200).toFixed(1)+' '+(q[i*2+1]*200).toFixed(1)).join('L')}"/>`).join('')}</svg>`;
GS.game({
 id:'rueckenpost',title:'Rückenpost',art:'aktiv',duo:'limette',bestOf:7,
 kurz:'Hier zählen Teamarbeit und eine künstlerische Ader.',
 icon:`<svg viewBox="0 0 200 200"><g stroke="var(--tinte)" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M14 192q-4-96 48-104h64q52 8 48 104z" fill="var(--papier)"/><path d="M76 90V70h36v20q-18 14-36 0z" fill="var(--papier)"/><path d="M58 46q0-38 36-38t36 38q0 36-36 36T58 46z" fill="var(--dunkel)"/><path d="M58 146l36-32 36 32M66 142v38h56v-38" fill="none" stroke="var(--dunkel)" stroke-width="11"/><path d="M128 146l28-26q9-7 15 1t-2 15l-8 8 32-3v50h-36q-14-2-16-22z" fill="var(--hell)"/></g></svg>`,
 regeln:['Hinten sitzt der <b>Absender</b>, vorne der <b>Empfänger</b>. Jede Runde tauscht ihr.','Der Absender sieht das Motiv und malt es mit dem Finger auf den <b>Rücken</b>. Kein Wort!','Der Empfänger zeichnet auf dem Handy mit und <b>buzzert</b>. Drei Versuche.','Wer zuerst richtig liegt, punktet. Nach 60 Sekunden zählt die <b>bessere Zeichnung</b>.'],
 material:['4 Stühle oder Kissen auf dem Boden'],
 ablauf:['Jedes Handy zeigt vor der Runde groß, wer Absender und wer Empfänger ist.','Mit der Leertaste kommt das Motiv auf die Handys der Absender. Der Bildschirm zeigt es nicht.','Gemalt wird nur auf dem Rücken. Buchstaben und Zahlen sind verboten.','Nach jeder Runde tauschen beide Paare die Plätze.','Fehlt ein Handy, steht das Motiv auf dem Bildschirm: Dann sitzen alle mit dem Rücken zum Bildschirm, hinten schaut man über die Schulter, und vorne zeichnet ihr auf Papier.','Klärt vorher kurz, ob Rückenmalen für alle okay ist. Mit Pulli wird es schwerer.'],
 fest,live:['mal','bereit'],
 ueben:{runden:2,alleHandys:true,kann:{post:'Absender',mal:'gezeichnet',buzz:'gebuzzert'},stand:(s,c,i,j)=>s.ph==='platz'?[]:j!==s.nr%2?['post']:s.mal[i].length||s.bilder[i].length?['mal']:[],
  sagenOhne:['Setzt euch hintereinander, mit dem Rücken zum Bildschirm. Der Hintere darf über die Schulter auf den Bildschirm schauen, der Vordere nicht.','Der Hintere malt das Bild groß auf den Rücken. Keine Buchstaben, kein Wort.','Der Vordere zeichnet auf Papier mit und ruft oder buzzert, sobald er es weiß. Nach 60 Sekunden entscheidet die Zeichnung.'],
  sagen:['Setzt euch hintereinander, beide mit dem Gesicht in dieselbe Richtung. Hinten sitzt der Absender.','Der Absender malt das Bild groß auf den Rücken. Keine Buchstaben, kein Wort, auch kein „Nein, anders“.','Der Empfänger zeichnet auf dem Handy mit, auch wenn er es schon weiß: Nach 60 Sekunden entscheidet die Zeichnung. Dann buzzert er.'],
  init:()=>({liste:[NM,NM+1]}),naechste:'Zweite Übung: Plätze tauschen'},
 inhalt:s=>[['rueckenpost',M[s.liste[s.nr]].n]],
 init(){const F=GS.frisch('rueckenpost',NM,i=>M[i].n),st=k=>F.filter(i=>M[i].st===k),[a,b,d]=[0,1,2].map(st);
  return{liste:[...a.splice(0,2),...b.splice(0,3),...d.splice(0,2),...F.filter(i=>[...a,...b,...d].includes(i))],nr:0,handy:false,...N()}},
 vorher(s,c){if(s.ph==='platz')s.handy=[0,1].every(i=>c.handy(i,0)&&c.handy(i,1))},
 actions:{
  zeig(s,c){s.ph='malen';/* eigene Kennung je Blatt: auch bei gleicher Rundennummer ist das Handy leer */s.blatt=Date.now();s.mal=[[],[]];c.start(60);c.ton('wusch')},
  punkt(s,c,i){const direkt=s.ph==='malen';if(s.ph==='auf')return;if(direkt)fertigBild(s);s.wer=+i;s.ph='auf';s.fest=false;c.uhrWeg();if(direkt){c.ton('trommel');GS.nachher(s,c,2500,fest)}else fest(s,c)},
  falsch(s,c,i){if(s.weg[+i]>=VERS)return;s.weg[+i]++;c.ton('falsch');if(s.weg[0]>=VERS&&s.weg[1]>=VERS)urteil(s,c)},
  stopp(s,c){urteil(s,c);c.ton('gong')},
  keiner(s,c){s.ph='auf';s.fest=true;s.wer=null;c.ton('wusch')},
  weiter(s,c){fest(s,c);s.lauf=0;s.nr=(s.nr+1)%s.liste.length;Object.assign(s,N());c.uhrWeg();c.ton('wusch')}},
 zeitUm(s,c){if(s.ph==='malen')urteil(s,c)},
 kommt:i=>[M[i].n,'Motiv: '+STUFE[M[i].st]],kommtArt:i=>M[i].st,
 show(s,c){const m=M[s.liste[s.nr]],v=s.nr%2,h=1-v,
  gr=(t,max,b)=>Math.min(max,b/Math.max(1,t.length)).toFixed(1),
  nam=(rolle,n,re)=>`<div style="flex:1;min-width:0;text-align:center"><div style="font-size:3.4rem;line-height:1.1;font-weight:700">${rolle}</div><div class="titel" style="font-size:${gr(n,6,34)}rem;line-height:1.1;white-space:nowrap">${n}</div></div>`;
  if(s.ph==='platz')return`<div class="mitte" style="padding:2rem 5rem;gap:2.6rem"><div class="umriss titel klatsch" data-key="w${s.nr}" style="font-size:14rem;line-height:1;white-space:nowrap">${s.handy?'Setzt euch hintereinander!':'Vordere: umdrehen!'}</div>
   <div class="reihe" style="gap:4rem">${[0,1].map(i=>`<div class="karte rein ${i?'tb':'ta'}" data-key="p${s.nr}-${i}" style="--d:${.15+i*.12}s;width:72rem;height:47rem;padding:2rem 2.4rem 1.6rem"><div style="margin-bottom:.4rem">${c.schild(i)}</div>${paar()}<div style="display:flex;width:57rem;margin:.6rem auto 0;padding-left:6rem">${nam(s.handy?'Absender':'Hinten malt',c.spieler(i,h))}${nam(s.handy?'Empfänger':'Vorne rät',c.spieler(i,v))}</div></div>`).join('')}</div>
   <div class="mittel" style="font-size:4.4rem">Runde ${s.nr+1}, Motiv: ${STUFE[m.st]}</div></div>`;
  const seite=i=>{const raus=s.weg[i]>=VERS;return`<div class="karte ${i?'tb':'ta'}" style="width:66rem;height:19.5rem;padding:1.4rem 2.4rem;display:flex;flex-direction:column;justify-content:center;gap:1.4rem"><div style="display:flex;align-items:center;justify-content:space-between;gap:2rem"><span class="titel" style="font-size:${gr(c.teams[i].name,6,62)}rem;line-height:1.1;white-space:nowrap;color:var(--team)">${c.name(i)}</span></div><div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:3.6rem;font-weight:700;white-space:nowrap">${raus?'Keine Versuche mehr':'Versuche'}</span><span style="display:flex;gap:1rem">${[0,1,2].map(k=>k<s.weg[i]?`<svg class="klatsch" data-key="x${k}" viewBox="0 0 60 60" style="width:6.4rem;height:6.4rem"><path d="M12 12l36 36M48 12L12 48" stroke="var(--tinte)" stroke-width="19" stroke-linecap="round"/><path d="M12 12l36 36M48 12L12 48" stroke="var(--falsch)" stroke-width="9" stroke-linecap="round"/></svg>`:`<svg data-key="o${k}" viewBox="0 0 60 60" style="width:6.4rem;height:6.4rem"><circle cx="30" cy="30" r="22" fill="var(--hell)" stroke="var(--tinte)" stroke-width="6"/></svg>`).join('')}</span></div></div>`};
  const auf=s.ph!=='malen',blatt=i=>`<div class="karte rein ${i?'tb':'ta'}" data-key="bl${s.nr}${i}" style="--d:${.2+i*.2}s;width:46rem;padding:1.4rem;display:grid;justify-items:center;gap:1rem;${s.ph==='auf'&&s.wer===i?'outline:1.2rem solid #ffc02e':''}">${strichBild(s.bilder[i],'style="width:42rem;height:42rem"')}<span class="titel" style="font-size:4rem;color:var(--team);white-space:nowrap">${c.name(i)}</span></div>`;
  if(s.handy&&auf)return`<div class="mitte" style="gap:2.4rem"><div class="gross umriss rein" data-key="hu${s.nr}${s.ph}" style="font-size:9rem">${s.ph==='urteil'?'Welche ist besser?':s.wer===null?'Gleich gut!':'Punkt für '+c.name(s.wer)}</div><div class="reihe" style="gap:3rem;flex-wrap:nowrap">${blatt(0)}<div class="karte" style="width:46rem;padding:1.4rem;display:grid;justify-items:center;gap:1rem">${bild(m,'style="width:42rem;height:42rem"')}<span class="titel" style="font-size:4rem">${E(m.n)}</span></div>${blatt(1)}</div></div>`;
  if(s.handy)return`<div class="mitte" style="gap:4rem"><div class="gross umriss rein" data-key="hm${s.nr}" style="font-size:12rem">Malen, nicht reden!</div>${c.uhr()}<div class="reihe" style="gap:4rem">${seite(0)}${seite(1)}</div></div>`;
  const rechts=!auf?`<div style="display:flex;align-items:center;gap:4rem;height:24rem">${c.uhr()}<div class="titel" style="font-size:7rem;text-align:left">Malen,<br>nicht reden</div></div>${seite(0)}${seite(1)}`
   :`<div class="klatsch" data-key="n${s.nr}" style="background:var(--dunkel);color:var(--papier);border:.8rem solid var(--tinte);box-shadow:1.2rem 1.2rem 0 var(--tinte);width:68rem;height:22rem;display:grid;place-items:center"><span class="titel" style="font-size:${gr(m.n,13,108)}rem;line-height:1;white-space:nowrap">${E(m.n)}</span></div>
   ${s.ph==='urteil'?`<div class="titel hoch" data-key="u${s.nr}" style="--d:.3s;font-size:11rem;text-align:center">Stifte weg!</div><div class="karte hoch" data-key="v${s.nr}" style="--d:.45s;width:68rem;text-align:center;font-size:4.6rem;line-height:1.2;font-weight:700;padding:2.4rem 2rem">Zeichnungen hochhalten.<br>Die bessere holt den Punkt.</div>`
   :s.wer!==null?`<div class="titel hoch" data-key="g${s.nr}" style="--d:.3s;font-size:8rem">Punkt für</div><div class="hoch" data-key="h${s.nr}" style="--d:.4s">${c.schild(s.wer).replace('class="schild','style="font-size:'+gr(c.teams[s.wer].name,9,72)+'rem;padding:1.6rem 3rem" class="schild')}</div>`
   :`<div class="titel hoch" data-key="k${s.nr}" style="--d:.3s;font-size:9rem;text-align:center">Gleich gut.<br>Kein Punkt</div>`}`;
  return`<div style="position:absolute;left:5rem;top:4rem;width:74rem;height:68rem;padding:3rem" class="karte rein" data-key="m${s.nr}"><div style="width:100%;height:100%">${bild(m,'style="display:block;width:100%;height:100%"')}</div></div>
   <div style="position:absolute;left:84rem;top:4rem;width:70rem;height:68rem;display:flex;flex-direction:column;align-items:center;justify-content:${auf?'center':'space-between'};gap:${auf?4:0}rem">${rechts}</div>`},
 host(s,c){const m=M[s.liste[s.nr]],v=s.nr%2,b=(akt,t,tasten,dis)=>[0,1].map(i=>`<button class="${i?'tb':'ta'}" data-act="${akt}" data-arg="${i}" data-taste="${tasten[i]}" ${dis&&dis(i)?'disabled':''}>${t}: ${c.name(i)}${akt==='falsch'?` (${s.weg[i]}/${VERS})`:''}</button>`).join('');
  return`<p>Runde ${s.nr+1}, ${STUFE[m.st]}. Vorne: ${c.spieler(0,v)} (${c.name(0)}) und ${c.spieler(1,v)} (${c.name(1)})</p>
  <div class="loesung" style="display:flex;gap:18px;align-items:center"><div class="blatt" style="border-radius:8px;width:110px;height:110px;flex:none;padding:6px">${bild(m,'width="98" height="98"')}</div><div>${E(m.n)}${m.auch?`<small>Zählt auch: ${E(m.auch)}</small>`:''}</div></div>
  ${s.ph==='platz'?`<p>${s.handy?`Das Motiv kommt nur auf die Handys der Absender. Bereit: ${[0,1].flatMap(i=>[0,1].map(j=>`${c.spieler(i,j)} ${s.bereit[i][j]?'✓':'…'}`)).join(' · ')}`:'Nicht alle vier haben ein Handy, darum steht das Motiv auf dem Bildschirm. Schauen beide Vorderen weg und liegt Papier bereit?'}</p><div class="reihe"><button class="haupt" data-act="zeig" data-taste="Leertaste">${s.handy?'Motiv aufs Handy':'Motiv zeigen'}, Uhr startet</button></div>`
  :s.ph==='malen'?`<div class="reihe">${b('punkt','Richtig',['1','2'],i=>s.weg[i]>=VERS)}</div><div class="reihe">${b('falsch','Falsch geraten',['3','4'],i=>s.weg[i]>=VERS)}</div>${s.handy&&[0,1].some(i=>!c.handy(i,1-v))?`<p><b>Einem Absender fehlt das Handy.</b> Zeig ihm das Bild oben auf deinem Handy.</p>`:''}<div class="reihe"><button data-act="stopp">Zeit abbrechen, Zeichnungen vergleichen</button></div>`
  :s.ph==='urteil'?`<p>Welche Zeichnung erkennt man besser?</p>${s.handy?`<div class="reihe">${[0,1].map(i=>`<div style="background:#f6f1e6;--tinte:#15151b;color:#15151b;border-radius:8px;padding:6px">${strichBild(s.bilder[i],'width="150" height="150"')}<b>${c.name(i)}</b></div>`).join('')}</div>`:''}<div class="reihe">${b('punkt','Bessere Zeichnung',['1','2'])}<button data-act="keiner">Gleich gut, kein Punkt</button></div>`
  :`<div class="reihe"><button class="haupt" data-act="weiter" data-taste="Leertaste">Plätze tauschen, nächste Runde</button></div>`}`}
});
GS.games.rueckenpost._motiv=s=>{const m=M[s.liste[s.nr]];return{svg:m.svg,wort:m.n}};GS.games.rueckenpost._V=VERS;
})();
