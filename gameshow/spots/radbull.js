/* radbull: gezeichneter Film aus dev/zeichentrick (radbull.html, ausgeben.mjs). Schrift und Tafel sind mitgezeichnet, hier stehen nur Zeiten und Stimmen. */
SPOT({name:'radbull',flach:true,dauer:38,fassung:'neu',film:'vorschau/film/radbull.mp4',
 worte:[[19.9,21.4,'Juhuu!',{id:1,v:'mann2',y:-300,g:10}],[28.5,29,'Oh.',{id:2,v:'mann2',y:-300,g:10}],[31.3,33.95,'Rad Bull verleiht Flügel.',{id:3,v:'erz',y:-300,g:10}],[34.25,36.7,'Aber: verleiht sie nur.',{id:4,v:'erz',y:-300,g:10}]],
 /* nur falls der Film fehlt */
 szenen:[[38,()=>{X.fillStyle='#ffffff';X.fillRect(0,0,W,H);X.fillStyle='#dc3036';X.textAlign='center';X.font='900 200px "Avenir Next",sans-serif';X.fillText('RAD BULL',960,520);X.fillStyle='#35302f';X.font='600 110px "Avenir Next",sans-serif';X.fillText('verleiht Flügel.',960,690)}]]});
