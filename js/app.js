{
const IMG={pad:"img/pad.webp",stop:"img/stop.jpg",pen:"img/pen.jpg",straff:"img/straff.jpg",fri:"img/fri.jpg",avv:"img/avv.jpg",goal:"img/goal.jpg",ibis1:"img/ibis1.jpg",ibis2:"img/ibis2.jpg",ibis3:"img/ibis3.jpg"};
const IMGINFO={ibis1:[900,200,'Skärmbild från IBIS: knappen Liverapportera matchen, överst i menyn, är markerad'],ibis2:[900,157,'Skärmbild från IBIS: den gröna knappen Starta period 1 är markerad'],ibis3:[900,159,'Skärmbild från IBIS: den blå knappen Lägg till matchhändelse är markerad']};
const HALL='Slättängshallen';/* Hallen där panelen sitter, visas längst ner på startsidan */
const IBIS_URL="https://mittibis.innebandy.se/Account/Login?ReturnUrl=%2F";
document.getElementById('ibisLink').href=IBIS_URL;

/* Knapparnas mittpunkt i fotot (px av 1892×995) och storlek */
const KEY={0:[322,316,'s'],1:[392,333,'s'],2:[462,336,'s'],3:[534,336,'s'],4:[603,337,'s'],5:[684,338,'s'],6:[755,337,'s'],7:[825,336,'s'],8:[893,328,'s'],9:[959,316,'s'],
10:[190,568],12:[305,583],13:[364,460],14:[420,590],16:[538,597],17:[596,474],18:[645,600],20:[750,597],22:[865,590],23:[923,463],24:[980,580],26:[1098,568],28:[1040,186],27:[248,185],15:[478,472],on:[167,72,'s']};
const KEYINFO=[['on','Grön knapp – Starta panelen'],[27,'PROG – Välj sport (före match)'],[15,'RESET – Med 16: Ny match med samma program'],[18,'Starta / stoppa tiden'],[28,'Hoppa över nedräkning · redo för ny period'],[10,'Mål hemmalag (blå 1, vänster)'],[26,'Mål bortalag (blå 1, höger)'],[16,'C – Håll in för att backa / häva · −1 sek vid tidsjustering'],[20,'+1 sek vid tidsjustering'],[17,'Time out (T) – 30 sek nedräkning'],[13,'Utvisning hemma – 1:a'],[12,'Utvisning hemma – 2:a samtidigt'],[14,'Utvisning hemma – 3:e samtidigt'],[23,'Utvisning borta – 1:a'],[24,'Utvisning borta – 2:a samtidigt'],[22,'Utvisning borta – 3:e samtidigt'],[0,'Små knappar 0–9: spelarnummer']];
const PEN={h:[13,12,14],a:[23,24,22]};
const teamName=t=>t==='h'?'hemmalaget':'bortalaget';

const S={len:'22',team:'h',slot:0,nr:'',role:'clock',focus:-1};
try{S.role=localStorage.getItem('lfbc-role')||'clock';if(S.role!=='ibis')S.role='clock'}catch(e){}

/* Situationer. clock/ibis = funktioner som returnerar steg {t, sub, k:[knappar], kind:'alt'|'auto', img} */
const SC=[
  {id:'fore',ibisLead:'Öppna matchen i IBIS i god tid före matchstart.',title:'Före match',seq:['27','12','18 / 28'],lead:'Starta panelen, kontrollera matchprogrammet och välj sedan om klockan ska räkna ned till matchstart.',
  clock:()=>[{h:'Starta panelen'},
             {t:'Tryck på den gröna knappen uppe till vänster',sub:'Panelen startar och displayen visar ”Inställningar”.',k:['on']},
             {t:'Tryck {27} (PROG) – Välj sport',k:[27]},
             {t:'Tryck {12} – Välj INNEBANDY',sub:'Displayen visar ”Inställningar/Spela”.',k:[12]},
             {h:'Kontrollera matchprogrammet'},
             {t:'Fel matchtid? Tryck {0}, sedan {1}',sub:'Bekräftar att du vill välja nytt program. Är tiden rätt hoppar du till steg 7.',k:[0,1],kind:'alt'},
             {t:`Bläddra med {9} till ${F().prog}`,sub:`Programmet för vald matchform: ${F().label}.`,k:[9],kind:'alt'},
             {t:'Tryck {23} – Verkställ',k:[23],kind:'alt'},
             {t:'Tryck {9} – Till startsidan för match',sub:'Klockan står nu på 10 min nedräkning.',k:[9]},
             {h:'Inför matchstart'},
             {t:'Tryck {18} – Starta nedräkning',sub:'Starta 10 min före matchstart. Klockan ljuder när nedräkningen är klar och är sedan redo för matchstart.',k:[18]},
             {t:'Tryck {28} – Hoppa över nedräkningen',sub:'Klockan går direkt till läget för matchstart.',k:[28],kind:'alt',tag:'Alternativ'}],
  ibis:()=>[{t:'Öppna matchen i Mitt IBIS',sub:'Saknar du inloggning? Be tränarna om länken till just den här matchen.'},
            {t:'Kontrollera båda lagens laguppställningar',sub:'K = lagkapten, M = målvakt och rätt tröjnummer. Säg till domaren om något är fel – Uppställningen låses vid matchstart.'},
            {t:'Välj Liverapportera matchen',img:'ibis1'}]},
 {id:'start',ibisLead:'Starta perioden i IBIS när domaren blåser igång.',title:'Match-/\u200Bperiodstart',seq:['18'],lead:'Starta när domaren blåser igång.',
  clock:()=>[{t:'Tryck {18} vid domarens signal – Tiden startar',k:[18]}],
  ibis:()=>[{t:'Välj Starta period 1',sub:'Inför period 2 och 3: Starta period 2 / Starta period 3.',img:'ibis2'}]},
 {id:'mal',hint:'Registrera målet först efter tekning',ibisHint:'Lag, tidpunkt, målskytt och assist',links:[['Blev det fel?','angra','Se Backa ett mål']],ibisLead:'Registrera målet när domarna har gett dig målskytt och assist.',title:'Mål',seq:['10 / 26'],big:1,team:1,ref:'goal',refText:'Domaren visar mål – Tiden stoppas.',lead:'Målet registreras först när spelet är igång igen efter tekningen.',
  clock:()=>[{pre:1},
             {t:'Tryck {18} vid domarens signal – Tiden startar',sub:'Vid tekningen.',k:[18]},
             {t:`Tryck {${S.team==='h'?10:26}} – Mål för ${teamName(S.team)}`,sub:'Registrera först när spelet är igång igen.',k:[S.team==='h'?10:26]}],
  ibis:()=>[{t:'Välj Lägg till matchhändelse',img:'ibis3'},
            {t:'Mål: lag, tidpunkt, målskytt och assist',sub:'Nummer får du av domarna. Tidpunkten står på den stoppade klockan.'}]},
 {id:'utvisning',tileTitle:'Utvisning',hint:'2 min',ibisHint:'Lag, tidpunkt, spelare och orsak',ibisTitle:'Utvisning',ibisLead:'Registrera utvisningen när domarna har gett dig spelare och orsak.',title:'Utvisning (2 min)',seq:['Nr','13 / 23'],big:1,team:1,nr:1,slot:1,ref:'pen',refText:'Domaren visar utvisning – Tiden stoppas.',lead:'Knappa in spelarens nummer och tryck lagets utvisningsknapp.',
  clock:()=>penSteps(false),
  links:[{clock:1,q:'Utvisning på båda lagen samtidigt?',t:'Får båda lagen utvisning i samma avbrott kvittas de. Lagen spelar lika många och ett mål häver inte utvisningarna. Registrera dem som vanligt – Båda spelarna sitter av sin tid.'},['Blev det mål i powerplay?','powerplay','Se Mål i powerplay'],['Blev det fel?','backautv','Se Backa en utvisning']],
  ibis:()=>penIbis()},
 {id:'langutv',ibisLead:'Registrera utvisningen när domarna har gett dig spelare och orsak.',hint:'2\u00a0+\u00a02\u00a0min och 2\u00a0+\u00a010\u00a0min',title:'Längre utvisning',seq:['Nr','13 / 23'],team:1,nr:1,slot:1,len:1,ref:'pen',refText:'Domaren visar utvisning – Tiden stoppas.',lead:'Gäller 2 + 2 min och 2 + 10 min. Matchklockan hanterar de första 2 minuterna – Resten håller du oftast koll på manuellt.',
  clock:()=>penSteps(true),
  links:[['Blev det mål i powerplay?','powerplay','Se Mål i powerplay'],['Blev det fel?','backautv','Se Backa en utvisning']],
  ibis:()=>penIbis()},
 {id:'timeout',hint:'30 sek räknas ned automatiskt',ibisHint:'Lag och tidpunkt',ibisLead:'Registrera vilket lag som tog time out och när.',title:'Time out',seq:['17','18'],ref:'stop',refText:'Domaren visar time out – Tiden stoppas.',lead:'Varje lag har en time out per match. Den kan begäras när som helst, utom vid straffslagsavgörande efter förlängning.',
  clock:()=>[{pre:1},{t:'Tryck {17} (T) vid domarens signal – Time out startar',sub:'När alla spelare har samlats vid sitt bås.',k:[17]},
             {t:'30 sek nedräkning startar av sig själv',sub:'Klockan ljuder när de 30 sekunderna har gått.',kind:'auto'},
             {t:'Tryck {18} vid domarens signal – Tiden startar',k:[18]}],
  ibis:()=>[{t:'Välj Lägg till matchhändelse',img:'ibis3'},{t:'Time out: lag och tidpunkt'}]},
 {id:'period',ibisLead:'Avsluta perioden i IBIS när slutsignalen har gått.',title:'Periodslut & paus',seq:['auto','18','28'],lead:'Vid periodslut sköter klockan sig själv.',
  clock:()=>[{t:`Tiden stoppas, klockan ljuder och ${F().pause} min paus startar`,sub:'Du behöver inte göra något.',kind:'auto'},
             {t:'Ska nästa period börja före pausen är slut? Tryck {18}',sub:'Stoppar pausklockan.',k:[18],kind:'alt'},
             {t:'…och sedan {28} – Redo för ny period',sub:'Starta sedan perioden – Se Match-/periodstart.',k:[28],kind:'alt'}],
  ibis:()=>[{t:'Välj Avsluta period',sub:'Nästa period startas under Match-/periodstart.'}]},
 {id:'powerplay',hint:'Kolla om utvisningen ska hävas',ibisHint:'Registrera målet som vanligt',ibisLead:'Målet registreras som vanligt. Hävningen av utvisningen sköts på klockan.',title:'Mål i powerplay',seq:['16','+','2 × 13 / 23'],team:1,slot:1,teamLabel:'Vilket lag har utvisningen?',lead:'Gör laget som spelar powerplay mål hävs normalt den utvisning som har kortast tid kvar. Häv den och registrera därefter målet som vanligt.',
  clock:()=>{const key=PEN[S.team][S.slot];return[
   {note:{v:'ok',q:'Häv utvisningen',t:'Vid mål i powerplay hävs normalt utvisningen med kortast tid kvar.'}},
   {note:{v:'warn',q:'Häv inte utvisningen vid',items:['Straffmål.','Lika många spelare på planen.','Kvittade utvisningar.','Personligt 10-minutersstraff.']}},
   {t:`Håll in {16} (C) och tryck samtidigt snabbt två gånger på {${key}}`,sub:`Häver ${['1:a','2:a','3:e'][S.slot]} utvisningen för ${teamName(S.team)}.`,k:[16,key]},
   {t:'Registrera målet som vanligt',sub:'Se Mål: Registrera målet när spelet är igång igen.'},
   {t:'Hade spelaren 2 + 2 min? Knappa in de resterande 2 min som en ny utvisning',sub:'Se Utvisning (2 min). Ett personligt 10-minutersstraff håller du koll på manuellt.',kind:'alt'}]},
  ibis:()=>[{t:'Registrera målet som vanligt',sub:'Lägg till matchhändelse → mål.'}]},
 {id:'angra',ibisLead:'Om ett mål blev fel i IBIS.',title:'Backa ett mål',seq:['16','+','10 / 26'],team:1,lead:'Om målet blev fel på tavlan.',
  clock:()=>[{t:`Håll in {16} (C) och tryck samtidigt på {${S.team==='h'?10:26}}`,sub:`Tar bort ett mål för ${teamName(S.team)}.`,k:[16,S.team==='h'?10:26]}],
  ibis:()=>ibisFix()},
 {id:'justera',title:'Justera matchtid',seq:['16','+','18','± tid'],lead:'När klockan visar fel tid och behöver rättas.',
  clock:()=>[{t:'Tryck {18} – Stoppa matchtiden',k:[18]},
             {t:'Håll in {16} (C) och tryck samtidigt på {18} – Tiden börjar blinka',k:[16,18]},
             {t:'Tryck {20} – +1 sekund',sub:'Tryck en gång per sekund.',k:[20],kind:'alt'},
             {t:'Tryck {16} – −1 sekund',sub:'Tryck en gång per sekund.',k:[16],kind:'alt'},
             {t:'Tryck {18} – Bekräfta justeringen',k:[18]},
             {t:'Tryck {18} vid domarens signal – Tiden startar',k:[18]}],
  ibis:()=>[{t:'Inget att göra i IBIS',kind:'auto'}]},
 {id:'straff',hint:'Tiden är stoppad under straffen',ibisHint:'Straffmål eller straffmiss',ibisLead:'Registrera straffen som straffmål eller straffmiss.',title:'Straff',note:'Ett mål på straff häver ingen utvisning.',clockNote:1,seq:['18'],ref:'straff',refText:'Domaren visar straff – Tiden stoppas.',lead:'Tiden ska vara stoppad under hela straffen och startas först när straffen är slagen och spelet sätts igång igen.',
  clock:()=>[{pre:1},
             {t:'Tryck {18} vid domarens signal – Tiden startar',sub:'Blev det mål: vid tekningen. Blev det miss: när spelet sätts igång igen.',k:[18]},
             {t:'Blev det mål? Registrera målet som vanligt',sub:'Se Mål: Registrera målet när spelet är igång igen.'}],
  ibis:()=>[{t:'Välj Lägg till matchhändelse',img:'ibis3'},{t:'Välj Straffmål eller Straffmiss',sub:'Fyll i tidpunkt och spelare.'}]},
 {id:'backautv',ibisLead:'Om en utvisning blev fel i IBIS.',title:'Backa en utvisning',seq:['16','+','2 × 13 / 23'],team:1,lead:'Om utvisningen blev fel – Fel spelare, fel lag eller fel knapp. Görs på samma sätt som när en utvisning hävs efter mål.',
  clock:()=>{const key=PEN[S.team][S.slot];return[
   {t:`Håll in {16} (C) och tryck samtidigt snabbt två gånger på {${key}}`,sub:`Tar bort ${['1:a','2:a','3:e'][S.slot]} utvisningen för ${teamName(S.team)}.`,k:[16,key],ctl:'slot'},
   {t:'Knappa in utvisningen på nytt om det behövs',sub:'Se Utvisning (2 min).'}]},
  ibis:()=>ibisFix()},
 {id:'slut',ibisLead:'Kontrollera alla händelser och godkänn matchprotokollet.',title:'Matchslut',seq:['16','+','15'],lead:'Återställ klockan inför nästa match.',
  clock:()=>[{t:'Kontrollera slutresultatet med den som sköter IBIS',sub:'Återställningen raderar resultatet på tavlan.'},
             {t:'Håll in {16} (C) och tryck samtidigt på {15} (RESET)',sub:'Klockan återställs till samma program inför nästa match.',k:[16,15]}],
  ibis:()=>[{t:'Välj Avsluta match'},{t:'Dubbelkolla att alla händelser stämmer',sub:'Mål, assist, utvisningar, straff och time out. Blev något fel? Tryck på de tre prickarna vid händelsen → Redigera.'},
            {note:{v:'crit',q:'När matchprotokollet är godkänt går det inte längre att rätta något!'}},
            {t:'Välj Godkänn matchprotokoll',sub:'Längst ner på sidan. Därefter godkänner domarna i sin egen app.'}]},
];

const FORMS={r15:{label:'3 × 15 min (rullande tid)',min:15,pause:5,eff:'last3',prog:'Junior (röd nivå) 3 × 15 min',who:'Röd nivå, B–E-klasser',desc:'Rullande tid. Effektiv tid de sista 3 minuterna av period 3. 5 min paus.'},
 e15:{label:'3 × 15 min (effektiv tid)',min:15,pause:5,eff:'all',prog:'Junior (röd nivå) 3 × 15 min',who:'Röd nivå, A-klasser',desc:'Effektiv tid hela matchen. 5 min paus.'},
 e20:{label:'3 × 20 min',min:20,pause:10,eff:'all',prog:'Senior 3 × 20 min',who:'J18 och seniorserier',desc:'Effektiv tid hela matchen. 10 min paus.'}};
let FORM=null;try{FORM=localStorage.getItem('lfbc-form')}catch(e){}
if(!FORMS[FORM])FORM=null;
const F=()=>FORMS[FORM||'r15'];
function setForm(f){FORM=f;try{localStorage.setItem('lfbc-form',f)}catch(e){}updChip()}
function updChip(){const c=document.getElementById('fchip');if(c)c.innerHTML=`<span class="sr">Matchform: </span>${FORM?F().label:'Välj matchform'}<span class="car" aria-hidden="true">▾</span>`}
function formView(){
  app.innerHTML=`${FORM?backLink():''}
  ${FORM?'':/* Första besöket: fråga först vad man sköter, sedan matchform (valet av matchform går vidare till startsidan) */`<div class="sc-head first"><div><h1 tabindex="-1">Vad sköter du?</h1><p>Guiden visar bara det som gäller för dig.</p></div>
   <div class="opt"><div class="seg" role="group" aria-label="Vad sköter du?"><button type="button" data-role="clock" aria-pressed="${S.role==='clock'}">Klockan</button><button type="button" data-role="ibis" aria-pressed="${S.role==='ibis'}">IBIS</button></div></div></div>`}
  <div class="sc-head"><div>${FORM?'<h1 tabindex="-1">Vilken match ska spelas?</h1>':'<h2 class="q">Vilken match ska spelas?</h2>'}<p>Valet styr speltid, pauser och när tiden ska stoppas. Du kan byta när som helst via knappen i headern.</p></div></div>
  <div class="forms">${Object.entries(FORMS).map(([k,f])=>`<button type="button" class="tile form" data-form="${k}" aria-pressed="${FORM===k}"><${FORM?'h2':'h3'} class="fl">${f.label}</${FORM?'h2':'h3'}><span class="who">${f.who}</span><span class="fd">${f.desc}</span></button>`).join('')}</div>`;
}
const FLOW=['fore','start','period','slut'];
const PLAY=['mal','utvisning','langutv','powerplay','timeout','straff'];
const FIX=['angra','backautv','justera'];
/* Funktionella notisfärger: ok = grön (bock), info = grågrön (i), warn = ockragul (triangel), crit = tegelröd (utropstecken i cirkel) */
const ICO={ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m7.6 12.3 3 3 5.8-6.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 info:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="7.4" r="1.4" fill="currentColor"/></svg>',
 warn:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 2.6 19.8h18.8Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 9.6v4.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.1" r="1.3" fill="currentColor"/></svg>',
 crit:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v6.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17" r="1.4" fill="currentColor"/></svg>'};
const noteBox=(v,inner,cls='')=>`<div class="note ${v}${cls}">${ICO[v]}<div class="nb">${inner}</div></div>`;
const CLOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9.5v4l2.6 2M9.5 2.5h5M12 2.5v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function penSteps(long){const key=PEN[S.team][S.slot];const digs=S.nr?[...S.nr].map(Number):[];
  const st=[{pre:1},
    {t:S.nr?`Knappa in ${[...S.nr].map(d=>`{${d}}`).join(' ')} och tryck direkt på {${key}}`:`Knappa in spelarens nummer och tryck direkt på {${key}}`,tag:'Snabbt i följd',
     sub:`Tryck numret och utvisningsknappen utan paus emellan – Annars registreras inte utvisningen. ${key} = ${['1:a','2:a','3:e'][S.slot]} utvisningen för ${teamName(S.team)}.${S.nr?'':' Skriv numret i rutan ovan så lyser rätt siffror.'}`,
     k:[...new Set(digs),key]},
    {t:'Tryck {18} vid domarens signal – Tiden startar',k:[18]}];
  if(long)st.push(S.len==='22'?{t:`Anteckna ${S.nr?'nr '+S.nr:'spelarens nummer'} och tiden`,
      sub:'De resterande 2 minuterna börjar när de första är slut. Eftersom tiden då går kan de inte knappas in exakt – Håll koll på dem manuellt. Gör motståndarlaget mål innan dess stoppas tiden – Knappa då in de resterande 2 minuterna som en ny utvisning.'}
    :{note:{v:'warn',parts:[['När börjar de 10 minuterna?','När de första 2 minuterna är slut, eller direkt om motståndarlaget gör mål.'],
      ['Under utvisningen','Påverkar inte antal spelare på plan och kan aldrig hävas. Håll koll på tiden manuellt.'],
      ['När får spelaren gå in?','Först när domaren säger till.']]}});
  return st}
function ibisFix(){return[{t:'Tryck på de tre prickarna längst till höger på händelsen',sub:'Går så länge matchprotokollet inte är godkänt.'},
  {t:'Välj Redigera och ändra det som blivit fel'},
  {t:'Ska händelsen bort? Välj Ta bort – Lägg vid behov in en ny',kind:'alt',tag:'Alternativ'}]}
function penIbis(){return[{t:'Välj Lägg till matchhändelse',img:'ibis3'},
  {t:'Utvisning: lag, tidpunkt, spelare och orsak',sub:'Välj orsak så visas rätt utvisningstid automatiskt. Uppgifterna får du av domarna.'}]}
function inlCtl(c){
  if(c==='slot')return `<div class="inl pre"><span>Är det lagets 1:a, 2:a eller 3:e utvisning just nu?</span><div class="seg">${['1:a','2:a','3:e'].map((l,i)=>`<button type="button" class="${S.team}" data-slot="${i}" aria-pressed="${S.slot===i}">${l}</button>`).join('')}</div></div>`;
  return ''}
/* Alternativ-steg får inget eget nummer, bara etiketten */
const isOpt=s=>s.tag==='Alternativ';
function nos(steps){let n=0;return steps.map(s=>(s.h||s.pre||s.note||s.kind==='auto'||isOpt(s))?null:++n)}
/* ”Se <situation>” i en stegtext blir en länk till den situationen (längsta titeln först, så ”Mål i powerplay” vinner över ”Mål”) */
const SEE=()=>SC.map(x=>[x.id,esc(x.title.replace(/\u200B/g,''))]).sort((a,b)=>b[1].length-a[1].length);
const seeLinks=h=>h.replace(new RegExp('Se ('+SEE().map(([,t])=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g'),(m,t)=>{const id=SEE().find(x=>x[1]===t)[0];return `<a class="see" href="#${id}" data-go="${id}">${m}</a>`});
/* Knappnummer i en stegrubrik skrivs {18} och visas som en liten tangent */
const keys=h=>h.replace(/\{(\d+)\}/g,'<kbd>$1</kbd>');
/* Notis bland stegen: punktlista med fet fråga, korta delar med fet rubrik (parts), eller viktig notis (imp) med ikon */
const noteHtml=n=>`${n.q?`<b>${esc(n.q)}</b>`:''}${n.items?`<ul>${n.items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${n.t?`<span class="sub">${esc(n.t)}</span>`:''}${n.parts?n.parts.map(([h,t])=>`<p class="part"><b>${esc(h)}</b><span class="sub">${esc(t)}</span></p>`).join(''):''}`;
function pad(steps,focus,nob){
  const rings=[],N=nos(steps);
  steps.forEach((s,i)=>(s.k||[]).forEach(k=>{const r=rings.find(x=>x.k===k);if(r)r.i.push(i);else rings.push({k,i:[i]})}));
  const lbl=ix=>ix.map(i=>N[i]).filter(n=>n!=null).join('+');
  const nm=k=>k==='on'?'grön startknapp':k;
  return `<div class="pad${rings.length?' has':''}${focus>=0?' focus':''}${nob?' nob':''}"><img src="${IMG.pad}" width="1289" height="674" alt="Matchklockans panel${rings.length?', markerade knappar: '+(focus>=0?rings.filter(r=>r.i.includes(focus)):rings).map(r=>nm(r.k)).join(', '):''}">${rings.map(r=>{const[x,y,s]=KEY[r.k];const w=s?6.8:10.2;
    const on=focus>=0&&r.i.includes(focus),t=on?lbl([focus]):lbl(r.i);return `<span class="ring${on?' on':''}" style="left:${x/12.89}%;top:${y/6.74}%;width:${w}%">${t?`<i>${t}</i>`:''}</span>`}).join('')}</div>`;
}
function stepList(steps,focus,clickable){
  const N=nos(steps);
  return `<ol class="steps">${steps.map((s,i)=>{if(s.h)return `<li class="grp"><h3>${esc(s.h)}</h3></li>`;if(s.note)return `<li class="nli">${noteBox(s.note.v||'info',noteHtml(s.note))}</li>`;if(s.pre)return `<li class="nli">${noteBox('warn','<b>Kontrollera att matchtiden är stoppad.</b><span class="sub">Om tiden fortfarande går, tryck på knapp 18.</span>')}</li>`;const c=clickable&&s.k&&s.k.length;return `<li>${clickable&&s.ctl?inlCtl(s.ctl):''}<div class="row ${s.kind||''}${isOpt(s)?' opt':''}${i===focus?' on':''}" ${c?`data-i="${i}" role="button" tabindex="0" aria-pressed="${i===focus}"`:''}><span class="n"${N[i]==null&&s.kind!=='auto'?' aria-hidden="true"':''}>${s.kind==='auto'?'–':N[i]??''}</span><div class="tx">${s.kind==='alt'||s.tag?`<span class="tag${s.kind==='alt'?'':' warn'}">${esc(s.tag||'Vid behov')}</span><br>`:''}${keys(esc(s.t))}${s.sub?`<small>${seeLinks(esc(s.sub))}</small>`:''}${s.img?`<img src="${IMG[s.img]}" width="${IMGINFO[s.img][0]}" height="${IMGINFO[s.img][1]}" loading="lazy" decoding="async" alt="${IMGINFO[s.img][2]}">`:''}</div>${c?`<span class="go" aria-hidden="true">${i===focus?'Visas':'Visa knappar'}</span>`:''}</div></li>`}).join('')}</ol>`;
}

function tiles(ids,seq){return ids.filter(id=>!(S.role==='ibis'&&['justera','langutv'].includes(id))).map(id=>SC.find(s=>s.id===id)).map(s=>`<a class="tile${s.big?' big':''}" href="#${s.id}" data-go="${s.id}"><h3>${S.role==='ibis'&&s.ibisTitle||s.tileTitle||s.title}</h3>${seq&&(S.role==='ibis'?s.ibisHint:s.hint)?`<div class="seq hint">${S.role==='ibis'?s.ibisHint:s.hint}</div>`:''}</a>`).join('')}
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function installTip(){if(standalone())return '';
  return noteBox('info',`<b>Tips!</b> Spara på hemskärmen så öppnas guiden som en app och fungerar även utan nät i hallen (efter första besöket).<span class="sub">iPhone: Dela <span aria-hidden="true">→</span> Lägg till på hemskärmen</span><span class="sub">Android: Menyn <span aria-hidden="true">⋮ →</span> Lägg till på startskärmen</span>`,' tip')}
function home(){
  app.innerHTML=`<h1 class="sr" tabindex="-1">Sekretariatet – Lomma FBC</h1><a class="know" href="#info" data-go="info"><span class="ico">${CLOCK}</span><span class="kt"><h2>Bra att veta innan matchstart!</h2>
   <span class="more">${S.role==='ibis'?'Speltid och domartecken':'Speltid, tidsregler, domartecken och knappkarta'}<span aria-hidden="true">&nbsp;›</span></span></span></a>
  <div class="intro"><div><h2>Under spel</h2></div></div>
  <div class="grid sp">${tiles(PLAY,1)}</div>
  <div class="intro"><div><h2>Start, paus och slut</h2></div></div>
  <div class="grid g4">${tiles(FLOW)}</div>
  <div class="intro"><div><h2>Blev det fel?</h2></div></div>
  <div class="grid">${tiles(FIX)}</div>
  <footer>${installTip()}<p class="meta">Gäller Stramatel-panelen i ${HALL}. Regler enligt Regelhandboken 2026. Senast kontrollerad: december 2026.</p></footer>`;
}

function teamSeg(label){return `<div class="opt"><span>${label||'Vilket lag?'}</span><div class="seg"><button type="button" class="h" data-team="h" aria-pressed="${S.team==='h'}">Hemma</button><button type="button" class="a" data-team="a" aria-pressed="${S.team==='a'}">Borta</button></div></div>`}
function lenSeg(){return `<div class="opt"><span>Vilken typ av utvisning?</span><div class="seg">${[['22','2 + 2 min'],['210','2 + 10 min']].map(([v,l])=>`<button type="button" class="${S.team}" data-len="${v}" aria-pressed="${S.len===v}">${l}</button>`).join('')}</div></div>`}
function slotSeg(){return `<div class="opt"><span>Vilken utvisning i laget just nu?</span><div class="seg">${['1:a','2:a','3:e'].map((l,i)=>`<button type="button" class="${S.team}" data-slot="${i}" aria-pressed="${S.slot===i}">${l}</button>`).join('')}</div></div>`}

function scenario(id){
  const s=SC.find(x=>x.id===id);if(!s){CUR='';return home()}/* okänd adress: startsidan, med startsidans titel */
  const cs=s.clock(),is=s.ibis();
  const showC=S.role!=='ibis',showI=S.role!=='clock';
  app.innerHTML=`${backLink()}
  <div class="sc-head"><div style="flex:1 1 300px"><h1 tabindex="-1">${S.role==='ibis'&&s.ibisTitle||s.title}</h1><p>${esc(S.role==='ibis'&&s.ibisLead||s.lead)}</p></div></div>
  ${showC&&(s.team||s.slot||s.nr||s.len)?`<div class="opts${s.slot?'':' tight'}">${s.team?teamSeg(s.teamLabel):''}${s.nr?`<div class="opt"><label for="nr">Spelarens nummer</label><input id="nr" class="num ${S.team}" inputmode="numeric" maxlength="2" value="${esc(S.nr)}" placeholder="–" autocomplete="off"></div>`:''}${s.slot?slotSeg():''}${s.len?lenSeg():''}</div>`:''}
  <div class="cols${showC&&showI?'':' one'}">
   ${showC?`<section class="card" id="clockCard"><h2>Klockan <small>Tryck på ett steg nedan för att se knappen</small></h2>${pad(cs,S.focus)}${stepList(cs,S.focus,1)}</section>`:''}
   ${showI?`<section class="card"><h2>IBIS <small>Onlinerapportering</small></h2>${stepList(is,-1,0)}</section>`:''}
  </div>${(s.links||[]).filter(x=>!(x.clock&&!showC)).map(x=>x.t?noteBox('info',`<b>${esc(x.q)}</b> ${esc(x.t)}`):noteBox('info',`<b>${esc(x[0])}</b> <a href="#${x[1]}" data-go="${x[1]}">${esc(x[2])}<span aria-hidden="true">&nbsp;›</span></a>`)).join('')}${s.tip?noteBox('info',esc(s.tip)):''}${s.note&&!(s.clockNote&&!showC)?noteBox('info',s.note.items?`<b>${esc(s.note.q)}</b><ul>${s.note.items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:esc(s.note)):''}${s.extra?`<section class="card extra"><h2>${esc(s.extra.h)}</h2><ul>${s.extra.items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section>`:''}
  <p style="margin-top:22px">${backLink()}</p>`;
}

/* Domarens tecken: [bild, namn, alt-text, vad det betyder för klockan, vad det betyder för protokollet i IBIS] */
function signs(){const ibis=S.role==='ibis';return [
  ['goal','Mål','mål','Stoppa tiden direkt.','Registreras som mål med målskytt och assist.'],
  ['pen','Utvisning','utvisning','Stoppa tiden direkt.','Registreras som utvisning med spelare och orsak.'],
  ['avv','Avvaktande utvisning','avvaktande utvisning','Vänta och stoppa tiden först vid avblåsning.','Inget att registrera än – Utvisningen registreras när domaren har blåst av.'],
  ['straff','Straff','straff','Stoppa tiden direkt.','Registreras som straffmål eller straffmiss.'],
  ['stop','Stopp av tid / time out','stopp av tid','Stoppa tiden direkt.','Time out registreras med lag och tidpunkt. Ett vanligt tidsstopp registreras inte.'],
  ['fri','Frislag','frislag',F().eff==='all'?'Stoppa tiden direkt.':'Stoppa tiden direkt endast vid effektiv speltid (sista 3 min).','Registreras inte i protokollet.']
 ].map(([img,n,alt,c,i])=>`<div class="ref"><img src="${IMG[img]}" width="192" height="240" loading="lazy" decoding="async" alt="Domarens tecken för ${alt}"><span>${n}<small>${ibis?i:c}</small></span></div>`).join('')}
/* Starta och stoppa tiden (från 18 i bottenfältet). Bara i Klockan-läget; texten följer vald matchform. */
function tidView(){if(S.role==='ibis'){CUR='';return home()}
  const roll=F().eff==='last3';
  app.innerHTML=`${backLink()}
  <div class="sc-head"><div><h1 tabindex="-1">Starta och stoppa tiden</h1><p>Gäller vald matchform: <b>${F().label}</b>. <a href="#matchform" data-go="matchform">Byt matchform<span aria-hidden="true">&nbsp;›</span></a></p></div></div>
  <div class="facts">
   <div class="fact"><b><span class="k">18</span> Start / stopp</b>Samma knapp startar och stoppar tiden. Den gula urtavlan längst ner i mitten.</div>
   ${roll?`<div class="fact"><b>Rullande tid</b>Stoppa tiden bara vid mål, utvisning, straff, time out eller när domaren visar tecken för stopp. Starta igen när spelet sätts igång.</div>
   <div class="fact"><b>Sista 3 min</b>av period 3 = Effektiv tid! Stoppa tiden vid varje avblåsning, starta när spelet sätts igång på nytt.</div>`
   :`<div class="fact"><b>Effektiv tid</b>Hela matchen: stoppa tiden vid varje avblåsning, starta när spelet sätts igång på nytt.</div>`}
   <div class="fact"><b>Domaren styr tiden</b>Stoppa och starta bara på domarens signal – Aldrig för att spelare, ledare eller publik ropar.</div>
  </div>
  <h2 class="refh">Domarens tecken</h2><div class="refs tid">${signs()}</div>
  <p style="margin-top:22px">${backLink()}</p>`;
}
function info(){const ibis=S.role==='ibis';
  app.innerHTML=`${backLink()}
  <div class="sc-head"><div><h1 tabindex="-1">Bra att veta innan matchstart</h1><p>Gäller vald matchform: <b>${F().label}</b>. <a href="#matchform" data-go="matchform">Byt matchform<span aria-hidden="true">&nbsp;›</span></a></p></div><h2 class="refh">Domarens tecken</h2><div class="refs">${signs()}</div></div>
  <div class="facts">
   <div class="fact"><b>3 × ${F().min} min</b>${ibis?`Speltid, med ${F().pause} min paus mellan perioderna.`:`Speltid. ${F().pause} min paus startar automatiskt efter varje period.`}</div>
   ${ibis?'':F().eff==='all'?`<div class="fact"><b>Effektiv tid</b>Stoppa tiden vid varje avblåsning/spelavbrott, starta när spelet sätts igång på nytt.</div>`:`<div class="fact"><b>Tiden stoppas</b>bara vid mål, utvisning, time out, straff eller när domaren visar tecken för stopp.</div>
   <div class="fact"><b>Sista 3 min</b>av period 3 = Effektiv tid! Stoppa tiden vid varje avblåsning/spelavbrott, starta när spelet sätts igång på nytt.</div>`}
   ${ibis?'':`<div class="fact"><b>Domaren styr tiden</b>Stoppa och starta bara på domarens signal – Aldrig för att spelare, ledare eller publik ropar.</div>`}
   <div class="fact"><b>Opartiska</b>Sekretariatet ska vara opartiskt och stötta domarna. Prata därför inte med spelare, ledare eller publik om domslut.</div>
   <div class="fact"><b>Osäker?</b>Fråga domaren direkt, till exempel om målskytt, assist eller utvisning.</div>
  </div>
  ${S.role==='ibis'?'':`<section class="card"><h2>Knappkarta <small>Tryck på en funktion nedan för att se knappen</small></h2>${pad([{k:[S.focus>=0?KEYINFO[S.focus][0]:18]}],0,1)}
   <div class="keylist">${KEYINFO.map(([k,t],i)=>`<button type="button" data-key="${i}" class="${(S.focus<0?KEYINFO.findIndex(x=>x[0]===18):S.focus)===i?'on':''}"><span class="k">${k===0?'0–9':k==='on'?'<svg viewBox="0 0 24 24" width="15" height="15" role="img" aria-label="Startknapp"><path d="M12 3v8M7.1 6.3a7.5 7.5 0 1 0 9.8 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>':k}</span>${t}</button>`).join('')}</div></section>`}`;
  if(S.role!=='ibis'&&S.focus>=0&&KEYINFO[S.focus][0]===0){/* visa alla siffror */
    const p=app.querySelector('.pad');p.outerHTML=pad([{k:[0,1,2,3,4,5,6,7,8,9]}],0,1)}
}

/* Kom man till en sida från en annan (t.ex. Starta och stoppa tiden från Utvisning) sparas ursprunget i historiken,
   och valen (lag, nummer …) sparas på ursprungssidan, så Tillbaka-knappen och webbläsarens bakåt återställer dem */
const isPage=id=>id==='tid'||id==='info'||SC.some(x=>x.id===id);
function pageTitle(id){const s=SC.find(x=>x.id===id);return id==='tid'?'Starta och stoppa tiden':id==='info'?'Bra att veta innan matchstart':(S.role==='ibis'&&s.ibisTitle||s.title).replace(/\u200B/g,'')}
let FROM=null;
function backLink(){return FROM?`<a class="back" href="#${FROM}" data-back><span aria-hidden="true">←</span> Tillbaka till ${esc(pageTitle(FROM))}</a>`:'<a class="back" href="./" data-go=""><span aria-hidden="true">←</span> Alla situationer</a>'}
function nav(id){const from=id&&id!==CUR&&isPage(CUR)?CUR:null;
  try{if(from)history.replaceState({...(history.state||{}),sel:{team:S.team,slot:S.slot,nr:S.nr,len:S.len}},'');
    history.pushState(id===CUR?history.state:from?{from}:null,'',id?'#'+id:location.pathname+location.search)}catch(e){}route(id)}
let CUR='';let booted=false;
function route(force){const id=typeof force==='string'?force:location.hash.slice(1);CUR=id;
  let st=null;try{st=history.state}catch(e){}const sel=st&&st.sel||{};FROM=st&&st.from!==id&&isPage(st.from)?st.from:null;
  S.focus=-1;S.team=sel.team==='a'?'a':'h';S.slot=[0,1,2].includes(sel.slot)?sel.slot:0;S.nr=/^\d{0,2}$/.test(sel.nr||'')?sel.nr||'':'';S.len=sel.len==='210'?'210':'22';if(!id)home();else if(id==='info')info();else if(id==='matchform')formView();else if(id==='tid')tidView();else scenario(id);window.scrollTo(0,0);
  setTitle();if(booted)app.querySelector('h1')?.focus({preventScroll:true});booted=true}
const SITE='Sekretariatet – Lomma FBC';
function setTitle(){const h=CUR&&app.querySelector('h1')?.textContent.trim();document.title=h?h+' – Sekretariatet':SITE}
function rerender(){const id=CUR;const y=window.scrollY;id==='info'?info():id==='matchform'?formView():id==='tid'?tidView():scenario(id);window.scrollTo(0,y);setTitle()}
function setRole(r){S.role=r;try{localStorage.setItem('lfbc-role',r)}catch(e){}document.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.role===r));document.querySelector('.dock .clk').hidden=r==='ibis';setHH()}

document.addEventListener('click',e=>{
  const w=e.target.closest('.wake');if(w){const on=w.getAttribute('aria-pressed')!=='true';setWake(on);toast(on?'Skärmen släcks inte medan guiden är öppen':'Skärmen släcks som vanligt igen');return}
  const fm=e.target.closest('[data-form]');if(fm){setForm(fm.dataset.form);nav('');return}
  /* Matchformsknappen fungerar som en rullista: ett andra klick när valet redan är öppet stänger det (till startsidan) */
  if(e.target.closest('#fchip')&&CUR==='matchform'&&FORM){nav('');return}
  const bk=e.target.closest('[data-back]');if(bk){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();history.back();return}
  const g=e.target.closest('[data-go]');if(g){if(g.tagName==='A'&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return;/* låt webbläsaren öppna länken i ny flik */e.preventDefault();nav(g.dataset.go);return}
  const r=e.target.closest('[data-role]');if(r){setRole(r.dataset.role);if(!CUR)home();else rerender();return}
  const t=e.target.closest('[data-team]');if(t){S.team=t.dataset.team;rerender();return}
  const ln=e.target.closest('[data-len]');if(ln){S.len=ln.dataset.len;rerender();return}
  const sl=e.target.closest('[data-slot]');if(sl){S.slot=+sl.dataset.slot;rerender();return}
  const k=e.target.closest('[data-key]');if(k){S.focus=+k.dataset.key;rerender();return}
  const li=e.target.closest('.row[data-i]');if(li){const i=+li.dataset.i;const kb=document.activeElement===li;S.focus=S.focus===i?-1:i;rerender();if(kb)document.querySelector(`.row[data-i="${i}"]`)?.focus({preventScroll:true})}
});
document.addEventListener('keydown',e=>{const li=e.target.matches?.('.row[data-i]')&&e.target;/* bara när själva steget har fokus, inte en länk i det */if(li&&(e.key==='Enter'||e.key===' ')){e.preventDefault();li.click()}});
/* Spelarnumret: uppdatera bara panelbilden och stegen, så fältet och skärmläsarens position lämnas i fred */
function updClock(){const s=SC.find(x=>x.id===CUR),c=document.getElementById('clockCard');if(!s||!c)return rerender();const cs=s.clock();
  c.querySelector('.pad').outerHTML=pad(cs,S.focus);c.querySelector('.steps').outerHTML=stepList(cs,S.focus,1)}
document.addEventListener('input',e=>{if(e.target.id==='nr'){const v=e.target.value.replace(/\D/g,'').slice(0,2);if(v!==e.target.value)e.target.value=v;if(v===S.nr)return;S.nr=v;updClock()}});
window.addEventListener('hashchange',route);
const SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
const MOON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>';
const modeBtn=document.getElementById('mode');
function setMode(m,auto){document.documentElement.classList.toggle('light',m==='light');document.querySelector('meta[name=theme-color]')?.setAttribute('content',m==='light'?'#F5F6F1':'#151B17');if(!auto)try{localStorage.setItem('lfbc-mode',m)}catch(e){}
  modeBtn.innerHTML=m==='light'?MOON+'<b>Mörkt läge</b>':SUN+'<b>Ljust läge</b>';modeBtn.setAttribute('aria-label',m==='light'?'Byt till mörkt läge':'Byt till ljust läge')}
/* Utan eget val följer sidan telefonens/datorns inställning */
const sysMode=()=>matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
let saved=null;try{saved=localStorage.getItem('lfbc-mode')}catch(e){}
let mode=saved||sysMode();
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change',()=>{let s=null;try{s=localStorage.getItem('lfbc-mode')}catch(e){}if(!s)setMode(sysMode(),true)});
modeBtn.addEventListener('click',()=>{const m=document.documentElement.classList.contains('light')?'dark':'light';setMode(m);toast(m==='light'?'Guiden visas i ljust läge':'Guiden visas i mörkt läge')});
function setHH(){const hd=document.querySelector('header');const st=getComputedStyle(hd).position==='sticky';document.documentElement.style.setProperty('--hh',(st?hd.offsetHeight+8:8)+'px');
  document.documentElement.style.setProperty('--dh',document.querySelector('.dock').offsetHeight+'px')}
window.addEventListener('resize',setHH);window.addEventListener('hashchange',setHH);
/* Håll skärmen tänd (Screen Wake Lock). Släpps av webbläsaren när fliken göms, tas tillbaka när den syns igen. */
const WAKE={on:false,lock:null};try{WAKE.on=localStorage.getItem('lfbc-wake')==='1'}catch(e){}
async function wakeReq(){if(!WAKE.on||WAKE.lock||!('wakeLock' in navigator)||document.visibilityState!=='visible')return;
  try{WAKE.lock=await navigator.wakeLock.request('screen');WAKE.lock.addEventListener('release',()=>{WAKE.lock=null})}catch(e){WAKE.lock=null}}
/* Kort besked ovanför bottenfältet */
let toastT;function toast(msg){const t=document.getElementById('toast');t.style.bottom=(document.querySelector('.dock').offsetHeight+12)+'px';t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3000)}
function setWake(on){WAKE.on=on;try{localStorage.setItem('lfbc-wake',on?'1':'0')}catch(e){}
  document.querySelectorAll('.wake').forEach(b=>b.setAttribute('aria-pressed',on));if(on)wakeReq();else{WAKE.lock?.release();WAKE.lock=null}}
document.addEventListener('visibilitychange',wakeReq);wakeReq();
document.querySelectorAll('.wake').forEach(b=>{b.hidden=!('wakeLock' in navigator);b.setAttribute('aria-pressed',WAKE.on)});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
setMode(mode,!saved);setRole(S.role);updChip();if(!FORM&&location.hash.length<=1)nav('matchform');else route();setHH();
}
