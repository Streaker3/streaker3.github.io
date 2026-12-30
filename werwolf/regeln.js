/* Spielregeln von Werwolf, ohne Bild und Ton. Läuft nur auf dem großen Bildschirm, die Handys bekommen über sicht() genau das, was sie wissen dürfen.
   Ablauf: rollen → abend → nacht → morgen → tag → wahl → urteil → abend … Dazwischen „schuss“, wenn der Jäger stirbt, am Schluss „ende“. */
(function(W){
const ROLLEN={
 wolf:{name:'Werwolf',team:'wolf',ziel:'Fresst nachts das Dorf leer. Ihr gewinnt, sobald ihr genauso viele seid wie die anderen.',kurz:'Wählt nachts gemeinsam ein Opfer.'},
 dorf:{name:'Dorfbewohner',team:'dorf',ziel:'Du hast keine besondere Gabe. Finde am Tag heraus, wer lügt.',kurz:'Findet am Tag heraus, wer lügt.'},
 seherin:{name:'Seherin',team:'dorf',ziel:'Jede Nacht erfährst du von einer Person, ob sie ein Werwolf ist.',kurz:'Prüft jede Nacht eine Person.'},
 hexe:{name:'Hexe',team:'dorf',ziel:'Du hast einen Heiltrank und einen Gifttrank. Jeder reicht für ein einziges Mal.',kurz:'Kann einmal retten und einmal vergiften.'},
 jaeger:{name:'Jäger',team:'dorf',ziel:'Wenn du stirbst, darfst du noch eine Person mitnehmen.',kurz:'Nimmt beim Sterben jemanden mit.'},
 wache:{name:'Nachtwache',team:'dorf',ziel:'Jede Nacht beschützt du ein Haus vor den Werwölfen, aber nie zweimal hintereinander dasselbe.',kurz:'Beschützt jede Nacht ein Haus.'},
 amor:{name:'Amor',team:'dorf',ziel:'In der ersten Nacht machst du zwei Personen zum Liebespaar. Stirbt eine, stirbt auch die andere.',kurz:'Verkuppelt in der ersten Nacht zwei Personen.'},
 narr:{name:'Narr',team:'narr',ziel:'Du gewinnst ganz allein, wenn das Dorf dich hinauswählt. Mach dich verdächtig.',kurz:'Gewinnt, wenn das Dorf ihn hinauswählt.'}
};
const SONDER=['seherin','hexe','jaeger','wache','amor','narr'],MIN=4,MAX=18;
/* Vorschlag je nach Gruppengröße */
function vorschlag(n){const r={wolf:n<=6?1:n<=10?2:n<=14?3:4};const ab={seherin:4,hexe:6,jaeger:7,wache:9,amor:10,narr:12};for(const k of SONDER)r[k]=n>=ab[k]?1:0;return r}
function pruefe(r,n){const w=r.wolf||0,s=SONDER.reduce((a,k)=>a+(r[k]||0),0);if(n<MIN)return`Noch ${MIN-n===1?'eine Person':(MIN-n)+' Personen'}, dann kann es losgehen.`;if(w<1)return'Ohne Werwolf ist es kein Werwolf.';if(w*2>=n)return'Das sind zu viele Werwölfe für diese Runde.';if(w+s>n)return'Es gibt mehr Rollen als Leute.';return''}
const zufall=n=>{if(W.crypto?.getRandomValues){const g=Math.floor(4294967296/n)*n,a=new Uint32Array(1);do W.crypto.getRandomValues(a);while(a[0]>=g);return a[0]%n}return Math.floor(Math.random()*n)};

function Spiel(alt,rnd=zufall){
 const S=alt||{phase:'lobby',nacht:0,sp:[],akt:{},tote:[],paar:null,heil:true,gift:true,wacheAlt:null,opfer:null,jaeger:[],nach:null,kand:null,runde:1,wahl:null,sieger:null,log:[],wissen:[],raunen:null};
 const p=id=>S.sp.find(x=>x.id===id),lebt=()=>S.sp.filter(x=>x.lebt),name=id=>p(id)?.name||'',woelfe=()=>lebt().filter(x=>x.rolle==='wolf');
 const mische=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const phase=(x)=>{S.phase=x;S.akt={}};
 function start(leute,r){const n=leute.length,k=[];for(const x in r)for(let i=0;i<r[x];i++)k.push(x);while(k.length<n)k.push('dorf');const m=mische(k);
  Object.assign(S,{nacht:0,tote:[],paar:null,heil:true,gift:true,wacheAlt:null,opfer:null,jaeger:[],nach:null,kand:null,runde:1,wahl:null,sieger:null,log:[],wissen:[],raunen:null,sp:leute.map((l,i)=>({id:l.id,name:l.name,haus:l.haus,rolle:m[i],lebt:true}))});phase('rollen')}
 /* Wer etwas tun muss, bevor es weitergeht */
 function dran(){switch(S.phase){case'rollen':case'abend':case'nacht':case'tag':case'wahl':return lebt();case'schuss':return S.sp.filter(x=>x.id===S.jaeger[0]);default:return[]}}
 const amor=x=>x.rolle==='amor'&&S.nacht===1;
 /* Wen darf jemand gerade antippen */
 function ziele(x){const l=lebt();switch(S.phase){
  case'abend':if(x.rolle==='wolf')return l.filter(y=>y.rolle!=='wolf');if(x.rolle==='wache')return l.filter(y=>y.id!==S.wacheAlt);if(amor(x))return l;return l.filter(y=>y.id!==x.id);
  case'nacht':return l.filter(y=>y.id!==x.id);case'schuss':return l;case'wahl':return l.filter(y=>S.kand.includes(y.id)&&y.id!==x.id)}return[]}
 const einig=()=>{const w=woelfe().map(x=>S.akt[x.id]?.ziel);return w.every(z=>z&&z===w[0])};
 const fertig=x=>!!S.akt[x.id]?.fertig&&!(S.phase==='abend'&&x.rolle==='wolf'&&!einig());
 const alleFertig=()=>{const d=dran();return d.length>0&&d.every(fertig)};
 /* Eingabe vom Handy. Alles prüfen, denn das Handy könnte veraltet sein */
 function aktion(id,m){const x=p(id);if(!x||!dran().includes(x))return false;const a=S.akt[id]||(S.akt[id]={}),darf=z=>ziele(x).some(y=>y.id===z);
  if(a.fertig&&!(S.phase==='abend'&&x.rolle==='wolf')&&S.phase!=='tag')return false;
  if(m.t==='ziel'){if(!darf(m.id))return false;if(S.phase==='abend'&&amor(x)){const z=a.zwei||[];a.zwei=z.includes(m.id)?z.filter(y=>y!==m.id):[...z,m.id].slice(-2);return true}a.ziel=a.ziel===m.id?null:m.id;a.fertig=false;return true}
  if(m.t==='heilen'){if(S.phase!=='nacht'||x.rolle!=='hexe'||!S.heil||!S.opfer)return false;a.heilen=!a.heilen;return true}
  if(m.t==='enthalten'){if(S.phase!=='wahl')return false;a.ziel=null;a.fertig=true;return true}
  if(m.t==='fertig'){if(S.phase==='tag'){a.fertig=!a.fertig;return true}if(S.phase==='rollen'){a.fertig=true;return true}
   if(S.phase==='abend'&&amor(x)){if(a.zwei?.length!==2)return false}else if(!a.ziel&&!(S.phase==='nacht'&&x.rolle==='hexe'))return false;
   a.fertig=true;return true}
  return false}
 const meist=(z,offen)=>{const n={};z.filter(Boolean).forEach(i=>n[i]=(n[i]||0)+1);const h=Math.max(0,...Object.values(n)),l=Object.keys(n).filter(i=>n[i]===h);return offen?{l,h}:l.length?l[rnd(l.length)]:null};
 function sterben(ids,grund){const neu=[],tot=(id,g)=>{const x=p(id);if(!x||!x.lebt)return;x.lebt=false;neu.push({id,grund:g});S.log.push({nacht:S.nacht,id,grund:g});if(x.rolle==='jaeger')S.jaeger.push(id);if(S.paar?.includes(id))tot(S.paar.find(y=>y!==id),'liebe')};ids.forEach(i=>tot(i,grund[i]||grund));S.tote=neu}
 function sieg(){const l=lebt(),w=l.filter(x=>x.rolle==='wolf').length,a=S.paar?.map(p),gemischt=a&&a[0].lebt&&(a[0].rolle==='wolf')!==(a[1].rolle==='wolf');
  if(!l.length)return'niemand';if(gemischt)return l.length===2?'liebe':null;if(!w)return'dorf';if(w*2>=l.length)return'wolf';return null}
 function danach(ziel){/* nach jedem Tod: erst der Jäger, dann Sieg prüfen */
  if(S.jaeger.length){S.nach=ziel;return phase('schuss')}const s=sieg();if(s){S.sieger=s;return phase('ende')}
  if(ziel==='tag')return phase('tag');abend()}
 function abend(){S.nacht++;S.opfer=null;phase('abend')}
 function wahl(kand,runde){S.kand=kand;S.runde=runde;phase('wahl')}
 /* Nächste Phase. Wer nichts getippt hat, setzt aus */
 function weiter(){const A=S.akt,von=r=>lebt().find(x=>x.rolle===r);switch(S.phase){
  case'rollen':return abend();
  case'abend':{const a=lebt().find(amor);if(a&&!S.paar){let z=A[a.id]?.zwei||[];if(z.length===2)S.paar=z}
   const g=von('wache'),schutz=g?A[g.id]?.ziel||null:null;S.wacheAlt=schutz;
   const w=woelfe(),fest=w.filter(x=>A[x.id]?.fertig);S.opfer=meist((fest.length?fest:w).map(x=>A[x.id]?.ziel));if(S.opfer&&S.opfer===schutz){S.opfer=null;S.gerettet=true}else S.gerettet=false;
   const s=von('seherin'),z=s&&A[s.id]?.ziel;S.wissen.forEach(y=>y.neu=false);if(z)S.wissen.push({id:z,wolf:p(z).rolle==='wolf',neu:true});
   const v=lebt().filter(x=>!['wolf','seherin','wache'].includes(x.rolle)&&!amor(x)).map(x=>A[x.id]?.ziel);S.raunen={verdacht:v.filter(Boolean).length>1?meist(v,true):null};return phase('nacht')}
  case'nacht':{const h=von('hexe'),a=h&&A[h.id]?.fertig?A[h.id]:{},ids=[],gr={};if(S.opfer){if(a.heilen&&S.heil){S.heil=false}else{ids.push(S.opfer);gr[S.opfer]='wolf'}}if(a.ziel&&S.gift){S.gift=false;if(!ids.includes(a.ziel)){ids.push(a.ziel);gr[a.ziel]='gift'}}
   phase('morgen');return sterben(ids,gr)}
  case'morgen':return danach('tag');
  case'tag':return wahl(lebt().map(x=>x.id),1);
  case'wahl':{const l=lebt(),st=l.filter(x=>A[x.id]?.fertig).map(x=>({von:x.id,fuer:A[x.id].ziel||null})),m=meist(st.map(x=>x.fuer),true);S.wahl={stimmen:st,raus:null,stich:null,runde:S.runde};S.tote=[];phase('urteil');
   if(m.l.length===1){S.wahl.raus=m.l[0];sterben([m.l[0]],'wahl')}else if(m.l.length>1&&S.runde===1&&m.l.length<l.length)S.wahl.stich=m.l;return}
  case'urteil':{const u=S.wahl;if(u.stich)return wahl(u.stich,2);if(u.raus&&p(u.raus).rolle==='narr'){S.sieger='narr';return phase('ende')}return danach('abend')}
  case'schuss':{const j=S.jaeger.shift(),z=A[j]?.fertig&&A[j].ziel;S.schuetze=j;phase('knall');S.tote=[];if(z)sterben([z],'schuss');return}
  case'knall':return danach(S.nach)}}
 /* Jemand muss gehen: gilt als gestorben, ohne letzten Schuss */
 function entferne(id){const x=p(id);if(!x||!x.lebt||['lobby','ende'].includes(S.phase))return false;x.lebt=false;S.log.push({nacht:S.nacht,id,grund:'weg'});S.jaeger=S.jaeger.filter(y=>y!==id);if(S.paar?.includes(id))S.paar=null;if(S.opfer===id)S.opfer=null;if(S.wahl?.stich)S.wahl.stich=S.wahl.stich.filter(y=>y!==id);if(S.kand)S.kand=S.kand.filter(y=>y!==id);for(const a of Object.values(S.akt)){if(a.ziel===id){a.ziel=null;a.fertig=false}if(a.zwei?.includes(id)){a.zwei=a.zwei.filter(y=>y!==id);a.fertig=false}}delete S.akt[id];
  if(['rollen','abend','nacht','tag','wahl'].includes(S.phase)){const s=sieg();if(s){S.sieger=s;phase('ende')}}else if(S.phase==='schuss'&&!S.jaeger.length)danach(S.nach);return true}

 /* Was ein Handy sehen darf */
 function sicht(id){const x=p(id);if(!x)return null;const a=S.akt[id]||{},r=ROLLEN[x.rolle],v={phase:S.phase,nacht:S.nacht,name:x.name,rolle:x.rolle,lebt:x.lebt,viele:lebt().length>7,ende:S.phase==='ende',art:'ruhe',titel:'',text:'',fertig:fertig(x)};
  const wm=S.sp.filter(y=>y.rolle==='wolf'&&y.id!==id).map(y=>y.name);if(x.rolle==='wolf')v.rudel=wm;
  if(S.paar?.includes(id)&&!['abend'].includes(S.phase)||S.paar?.includes(id)&&S.nacht>1)v.liebe=name(S.paar.find(y=>y!==id));
  if(S.phase==='ende'){v.art='ende';v.sieger=S.sieger;v.gewonnen=hatGewonnen(x);v.alle=S.sp.map(y=>({name:y.name,rolle:y.rolle,lebt:y.lebt}));return v}
  if(S.phase==='schuss'&&S.jaeger[0]===id){Object.assign(v,liste(x,a,'Dein letzter Schuss','Wen nimmst du mit?','Schießen'));return v}
  if(!x.lebt){v.art='tot';v.titel='Du bist tot';v.text='Ab jetzt schweigst du. Zuschauen ist erlaubt.';v.alle=S.sp.map(y=>({name:y.name,rolle:y.rolle,lebt:y.lebt}));return v}
  switch(S.phase){
  case'rollen':v.art='rolle';break;
  case'abend':{const w=x.rolle==='wolf'&&wm.length>0,t=amor(x)?['Wer soll sich verlieben?','Tippe zwei Personen an. Du darfst dich selbst nehmen.','Verkuppeln']:x.rolle==='wolf'?[woelfe().length>1?'Wen fresst ihr?':'Wen frisst du?',woelfe().length>1?'Ihr müsst euch auf dieselbe Person einigen.':'Wähle dein Opfer.','Fressen']:x.rolle==='seherin'?['Wen willst du prüfen?','Gleich erfährst du, ob es ein Werwolf ist.','Prüfen']:x.rolle==='wache'?['Wen beschützt du?',S.wacheAlt&&p(S.wacheAlt)?.lebt?`${name(S.wacheAlt)} war letzte Nacht dran und geht heute nicht.`:'Du darfst auch dich selbst beschützen.','Beschützen']:['Wen verdächtigst du?','Niemand erfährt, wen du gewählt hast.','Verdächtigen'];
   Object.assign(v,liste(x,a,...t));if(w&&woelfe().length>1){v.uneinig=!!a.fertig&&!v.fertig;for(const y of v.liste)y.marken=woelfe().filter(k=>k.id!==id&&S.akt[k.id]?.ziel===y.id).map(k=>k.name)}break}
  case'nacht':{if(x.rolle==='hexe'){Object.assign(v,liste(x,a,S.gift?'Willst du jemanden vergiften?':'Deine Tränke',S.gift?'Wenn nicht, tippe niemanden an.':'Das Gift ist verbraucht.','Fertig'));v.hexe={opfer:S.opfer&&S.heil?name(S.opfer):null,selbst:S.opfer===id,heil:S.heil,gift:S.gift,heilen:!!a.heilen};if(!S.gift)v.liste=[];v.frei=true}
   else{Object.assign(v,liste(x,a,'Wem vertraust du?','Niemand erfährt, wen du gewählt hast.','Vertrauen'));const w=x.rolle==='seherin'&&S.wissen.find(y=>y.neu);if(w)v.befund={name:name(w.id),wolf:w.wolf}}break}
  case'tag':v.art='tag';v.titel='Redet miteinander';v.text='Wer benimmt sich heute seltsam?';v.bereit=!!a.fertig;break;
  case'wahl':Object.assign(v,liste(x,a,S.runde===2?'Stichwahl':'Wer muss gehen?',S.runde===2?'Gleichstand. Jetzt zählt nur noch einer von ihnen.':'Alle Stimmen werden gleich gezeigt.','Abstimmen'));v.enthalten=true;break;
  default:v.titel='Schau auf den Bildschirm'}
  if(x.rolle==='seherin')v.wissen=S.wissen.map(w=>({name:name(w.id),wolf:w.wolf}));
  return v}
 function liste(x,a,titel,text,knopf){return{art:'liste',titel,text,knopf,zahl:amor(x)&&S.phase==='abend'?2:1,gewaehlt:a.zwei||(a.ziel?[a.ziel]:[]),liste:ziele(x).map(y=>({id:y.id,name:y.name,ich:y.id===x.id||undefined}))}}
 const hatGewonnen=x=>S.sieger==='liebe'?S.paar.includes(x.id):S.sieger==='narr'?x.rolle==='narr':S.sieger==='wolf'?x.rolle==='wolf':S.sieger==='dorf'?ROLLEN[x.rolle].team==='dorf':false;
 return{S,start,aktion,alleFertig,weiter,sicht,entferne,dran,fertig,lebt,name,p,hatGewonnen,einig}
}
const X={ROLLEN,SONDER,MIN,MAX,vorschlag,pruefe,Spiel};if(typeof module!=='undefined')module.exports=X;else W.Regeln=X;
})(typeof window!=='undefined'?window:globalThis);
