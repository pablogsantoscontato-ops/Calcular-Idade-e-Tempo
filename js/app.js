/* TempoVivo · chat, cálculos, páginas e painel ao vivo */
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"'`]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c]));
const nf=(v,d=0)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const FX=window.FX||{on:false,set(){},observe(){},redraw(){}};
const S={name:'',b:null,step:0,tick:0,anim:0,ag:store.get('tv-agent')==='mike'?'mike':'vivi',who:null,me:null,pend:null,nw:null};
const DAY=864e5,C=2*Math.PI*52;

/* ---------- guias ---------- */
const AG={
vivi:{n:'Vivi',a:'a Vivi',A:'A Vivi',de:'da Vivi',ao:'à Vivi',sub:'sua guia do tempo',art:'uma assistente',other:'Mike',hi:'Oi! Eu sou <b>a Vivi</b>',
 p:{name:'Primeiro, como posso te chamar?',nice:n=>`Prazer, <b>${n}</b>!`,askdate:'Agora me diz: qual é a sua data de nascimento? Pode usar o seletor ou digitar, tipo 25/12/1990.',
 done:(n,a)=>`Pronto, ${n}! Você tem <b>${a}</b>. Os números aí embaixo estão contando ao vivo.`,doneW:(V,a)=>`Pronto! ${V} tem <b>${a}</b>. Os números da tela já mudaram.`,
 age:['Ainda tem muita estrada pela frente.','Muita coisa já aconteceu, e muito mais ainda vem.','Uma bela jornada até aqui.','Quanta história acumulada!'],
 more:'Quer saber mais? Toque em uma sugestão ou escreva o que quiser.',keep:'Tudo bem, nada muda! Seguimos com o cálculo atual.',thanks:n=>`Por nada${n?', '+n:''}! Fico feliz que tenha gostado.`,hi:n=>`Oi${n?', '+n:''}! O que você quer saber agora?`,
 unk:'Ainda não entendi essa, mas posso te contar outras coisas. Experimente uma sugestão:',help:'Posso falar do seu aniversário, signo, batimentos, sono, marcos e das suas horas, dias ou semanas vividos. Também respondo dúvidas sobre o site. Digite <b>/ajuda</b> para ver os comandos.',
 oops:'Opa, tropecei aqui! Quer recomeçar?',slow:'Calma, vamos mais devagar!',back:n=>`Voltamos para o seu cálculo, ${n}!`,
 plural:'Eu calculo uma pessoa de cada vez. Me diga qual delas, por exemplo “a do meu pai”.',leap29:'Que dia raro: 29 de fevereiro! Nos anos comuns, o aniversário vira 1º de março.'}},
mike:{n:'Mike',a:'o Mike',A:'O Mike',de:'do Mike',ao:'ao Mike',sub:'seu guia do tempo',art:'um assistente',other:'Vivi',hi:'E aí! Eu sou <b>o Mike</b>',
 p:{name:'Bora começar! Como posso te chamar?',nice:n=>`Fala, <b>${n}</b>! Curti o nome.`,askdate:'Agora manda aí: qual é a sua data de nascimento? Usa o seletor ou digita, tipo 25/12/1990.',
 done:(n,a)=>`Boa, ${n}! Você tem <b>${a}</b>. Olha os números aí embaixo, estão rodando ao vivo.`,doneW:(V,a)=>`Fechou! ${V} tem <b>${a}</b>. Os números da tela já mudaram.`,
 age:['Ainda tem muita pista pela frente.','Já rolou muita coisa, e ainda vem mais.','Que trajetória até aqui!','Quanta história pra contar!'],
 more:'Quer ver mais? Toca numa sugestão ou manda a sua pergunta.',keep:'Tranquilo, nada muda! Seguimos com o cálculo atual.',thanks:n=>`Tamo junto${n?', '+n:''}! Que bom que curtiu.`,hi:n=>`Fala${n?', '+n:''}! O que você quer saber agora?`,
 unk:'Essa eu não peguei, mas tenho outras pra te mostrar. Dá uma olhada:',help:'Dá pra falar de aniversário, signo, batimentos, sono, marcos e das suas horas, dias ou semanas vividos. Também tiro dúvidas sobre o site. Manda <b>/ajuda</b> pra ver os comandos.',
 oops:'Eita, travei aqui! Quer recomeçar?',slow:'Segura aí, vai com calma!',back:n=>`Voltamos pro seu cálculo, ${n}!`,
 plural:'Eu calculo uma pessoa por vez, beleza? Fala qual delas, tipo “a do meu pai”.',leap29:'Eita, 29 de fevereiro! Dia raro demais. Em ano comum o aniversário cai em 1º de março.'}}};
const hello=()=>{const h=new Date().getHours();return h>=5&&h<12?'Bom dia!':h>=12&&h<18?'Boa tarde!':'Boa noite!'};
/* frases que passam devagar embaixo do contador */
const MUSE=['Cada um desses segundos foi seu.','Os números crescem enquanto você lê esta frase.','Não é sobre quanto tempo passou, e sim sobre o que vem agora.','Que tal mandar para alguém especial descobrir a idade também?','Tem uma história inteira dentro desses números.'];
let museI=0,museT=0;
function muse(){const el=$('muse');clearInterval(museT);el.textContent=MUSE[museI%MUSE.length];
  museT=setInterval(()=>{if(document.hidden)return;el.classList.add('fade');setTimeout(()=>{museI++;el.textContent=MUSE[museI%MUSE.length];el.classList.remove('fade')},600)},9000)}
const PH=()=>'Pergunte algo '+AG[S.ag].ao+'…';
const P=()=>AG[S.ag].p;
function applyAg(){const A=AG[S.ag];document.body.dataset.agent=S.ag;document.querySelectorAll('[data-ag]').forEach(e=>{e.textContent=A[e.dataset.ag]||''});if(S.step===2)$('in').placeholder=PH()}

/* ---------- cálculos de data ---------- */
const sod=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const isLeap=y=>(y%4===0&&y%100!==0)||y%400===0;
/* data de nascimento + k meses. Dia que não existe no mês vira o último dia do mês,
   exceto 29/02, que nos anos comuns vira 1º de março (igual ao aniversário). */
function addM(b,k){const y=b.getFullYear(),m=b.getMonth()+k,d=b.getDate(),last=new Date(y,m+1,0).getDate();
  if(d<=last)return new Date(y,m,d);
  if(b.getMonth()===1&&d===29&&(k%12===0))return new Date(y,m,29);/* overflow para 1º de março */
  return new Date(y,m,last)}
function ymd(b,n){const t=sod(n);let k=(t.getFullYear()-b.getFullYear())*12+t.getMonth()-b.getMonth();
  if(addM(b,k)>t)k--;if(k<0)k=0;
  return{y:Math.floor(k/12),m:k%12,d:Math.round((t-addM(b,k))/DAY),k}}
function bdayIn(y){const b=S.b;return b.getMonth()===1&&b.getDate()===29&&!isLeap(y)?new Date(y,2,1):new Date(y,b.getMonth(),b.getDate())}
function leapDays(b){const n=new Date(),sb=sod(b);let c=0;for(let y=b.getFullYear();y<=n.getFullYear();y++)if(isLeap(y)){const d=new Date(y,1,29);if(d>=sb&&d<=n)c++}return c}
function nextLeap(){const n=new Date(),y=n.getFullYear(),t=sod(n);for(let k=y;k<y+9;k++)if(isLeap(k)&&(k>y||new Date(k,1,29)>=t))return k}
function nextBd(){const t=sod(new Date()),b=S.b;let y=t.getFullYear(),nb=bdayIn(y);
  if(nb<t||(+nb===+t&&b.getFullYear()===y))nb=bdayIn(++y);
  const last=bdayIn(y-1);return{nb,days:Math.round((nb-t)/DAY),p:(t-last)/(nb-last),age:y-b.getFullYear()}}
const lnote=x=>S.b&&S.b.getMonth()===1&&S.b.getDate()===29&&x.nb.getMonth()!==1?' <small>(como a data é 29/02, nos anos comuns ela vira 1º de março)</small>':'';
function lerr(t){let r=t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/),d,m,y;if(r){d=+r[1];m=+r[2];y=+r[3]}else if((r=t.match(/^(\d{4})-(\d{2})-(\d{2})$/))){y=+r[1];m=+r[2];d=+r[3]}else return '';
  if(m===2&&d===29&&!isLeap(y))return `${y} não foi ano bissexto, então fevereiro teve só 28 dias. Confira a data!`;
  if(m<1||m>12)return 'O mês precisa estar entre 1 e 12. Confira a data!';
  if(d<1||d>new Date(y,m,0).getDate())return `Esse mês não tem dia ${d}. Confira a data!`;return ''}
function parseDate(t){let y,m,d,r=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(r){y=+r[1];m=+r[2];d=+r[3]}else{r=t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);if(!r)return null;d=+r[1];m=+r[2];y=+r[3]}
  const dt=new Date(y,m-1,d);return dt.getFullYear()===y&&dt.getMonth()===m-1&&dt.getDate()===d?dt:null}
function zodiac(b){const k=(b.getMonth()+1)*100+b.getDate();
  return k>=1222||k<=119?'Capricórnio ♑':k<=218?'Aquário ♒':k<=320?'Peixes ♓':k<=419?'Áries ♈':k<=520?'Touro ♉':k<=620?'Gêmeos ♊':k<=722?'Câncer ♋':k<=822?'Leão ♌':k<=922?'Virgem ♍':k<=1022?'Libra ♎':k<=1121?'Escorpião ♏':'Sagitário ♐'}
const comp=n=>n.toLocaleString('pt-BR',{notation:'compact',compactDisplay:'long',maximumFractionDigits:1});
const prim=t=>t.replace(/(^|\s)1 de /,'$11º de ');
const long=d=>prim(d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));
const onDay=d=>{const w=d.toLocaleDateString('pt-BR',{weekday:'long'});return(/sábado|domingo/.test(w)?'no ':'na ')+long(d)};
const dlong=d=>prim(d.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}));
const plural=(n,a,b)=>`${nf(n)} ${n===1?a:b}`;
const agetxt=()=>{const a=ymd(S.b,new Date()),p=[];if(a.y)p.push(plural(a.y,'ano','anos'));if(a.m)p.push(plural(a.m,'mês','meses'));if(a.d)p.push(plural(a.d,'dia','dias'));if(!p.length)return 'menos de 1 dia';return p.length>1?p.slice(0,-1).join(', ')+' e '+p[p.length-1]:p[0]};
const slp=ms=>{const d=ms/DAY/3;return d>=365?`${nf(d/365.25,1)} anos`:`${nf(Math.round(d))} ${Math.round(d)===1?'dia':'dias'}`};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;

/* ---------- painel ao vivo ---------- */
const TL=['Meses completos','Semanas','Dias','Horas','Minutos','Segundos'];
$('st').innerHTML=TL.map((t,i)=>`<div class="t tilt rv" style="--i:${i}"><b data-i="${i}">0</b><span>${t}</span></div>`).join('');
const statEls=[...document.querySelectorAll('#st b')];
let odoLen=-1;
function odo(n){const s=nf(n),el=$('odo');
  if(s.length!==odoLen){odoLen=s.length;el.innerHTML=[...s].map(c=>/\d/.test(c)?'<span class="dg"><span>'+[0,1,2,3,4,5,6,7,8,9].map(d=>'<i>'+d+'</i>').join('')+'</span></span>':'<span class="sp">'+c+'</span>').join('')}
  const cols=el.querySelectorAll('.dg>span');let j=0;for(const c of s)if(c>='0'&&c<='9')cols[j++].style.transform='translateY(-'+c+'em)';
  el.setAttribute('aria-label',s+' segundos vividos')}
function paint(k){const now=new Date(),ms=now-S.b,a=ymd(S.b,now);
  const v=[a.k,ms/(7*DAY),ms/DAY,ms/36e5,ms/6e4,ms/1e3];
  statEls.forEach(e=>{e.textContent=nf(Math.floor(v[e.dataset.i]*k))});
  odo(Math.floor(v[5]*k));$('sum').innerHTML='<span>'+agetxt()+'</span>'}
function stopTick(){clearTimeout(S.tick);S.anim++}
function tick(){if(!S.b)return;if(!document.hidden)paint(1);S.tick=setTimeout(tick,1000-Date.now()%1000+15)}
function reveal(){try{reveal0()}catch(e){console.error(e)}}
function reveal0(){if(!S.b)return;stopTick();const id=S.anim,r=$('res');r.hidden=false;
  $('sw').textContent=S.who?'Idade '+S.who.de:'Sua idade';$('sw2').textContent=S.who?S.who.n:'você';
  const t0=performance.now(),o=$('odo');o.classList.add('fast');
  const f=n=>{if(id!==S.anim)return;const p=Math.min(1,(n-t0)/1400);paint(1-Math.pow(1-p,4));if(p<1)requestAnimationFrame(f);else{o.classList.remove('fast');tick()}};requestAnimationFrame(f);
  const x=nextBd(),ms=Date.now()-S.b,a=ymd(S.b,new Date());
  $('rb').textContent=x.days===0?'Hoje':nf(x.days);$('rs').textContent=x.days===0?'feliz aniversário!':(x.days===1?'dia até o próximo aniversário':'dias até o próximo aniversário');
  $('pg').style.strokeDashoffset=C*(1-(Math.max(0,Math.min(1,x.days===0?1:x.p))||0));
  const sj=S.who?S.who.n:'você';$('rt').innerHTML=x.days===0?`Hoje ${esc(sj)} completa <b>${x.age} anos</b>.`:`${cap(onDay(x.nb).slice(0,3))}<b>${onDay(x.nb).slice(3)}</b>, ${esc(sj)} faz <b>${x.age} anos</b>.`+lnote(x);
  const by=S.b.getFullYear();
  $('fx').innerHTML=[['Signo',zodiac(S.b)],['Nasceu numa',S.b.toLocaleDateString('pt-BR',{weekday:'long'})],['Batimentos estimados','~'+comp(ms/6e4*70)],['Tempo dormindo (média)','~'+slp(ms)],
    ['Luas cheias vistas','~'+nf(Math.floor(ms/(29.530589*DAY)))],['Voltas ao redor do Sol',nf(a.y)],['Ano de nascimento',by+(isLeap(by)?' (bissexto)':' (comum)')],['Dias 29/02 vividos',nf(leapDays(S.b))]]
    .map((f,i)=>`<div class="t f tilt rv" style="--i:${i}"><b>${esc(f[1])}</b><span>${f[0]}</span></div>`).join('');
  marcos();muse();FX.observe(r)}
function marcos(){const b=S.b,t=sod(new Date()),y=b.getFullYear(),mo=b.getMonth(),dd=b.getDate();
  const K=[['1 milhão de minutos',new Date(+b+1e6*6e4)],['10.000 dias',new Date(y,mo,dd+1e4)],['1.000 semanas',new Date(y,mo,dd+7e3)],['100.000 horas',new Date(+b+1e5*36e5)],
    ['500 meses',addM(b,500)],['1 bilhão de segundos',new Date(+b+1e12)],['20.000 dias',new Date(y,mo,dd+2e4)],['30.000 dias',new Date(y,mo,dd+3e4)]];
  K.sort((a,b)=>a[1]-b[1]);let nx=false;
  $('mc').innerHTML=K.map((m,i)=>{const diff=Math.round((sod(m[1])-t)/DAY),isN=!nx&&diff>=0;if(isN)nx=true;
    return `<div class="t f tilt rv${isN?' nx':''}" style="--i:${i}"><b>${m[0]}</b><span>${diff<0?'foi em '+dlong(m[1]):diff===0?'é hoje!':'em '+dlong(m[1])+` · faltam ${plural(diff,'dia','dias')}`}</span></div>`}).join('')}

/* ---------- outras pessoas ---------- */
const RL={mae:['mãe','f'],mamae:['mãe','f'],pai:['pai','m'],papai:['pai','m'],irmao:['irmão','m'],irma:['irmã','f'],filho:['filho','m'],filha:['filha','f'],tio:['tio','m'],tia:['tia','f'],primo:['primo','m'],prima:['prima','f'],amigo:['amigo','m'],amiga:['amiga','f'],namorado:['namorado','m'],namorada:['namorada','f'],esposa:['esposa','f'],esposo:['esposo','m'],marido:['marido','m'],sogro:['sogro','m'],sogra:['sogra','f'],neto:['neto','m'],neta:['neta','f'],madrinha:['madrinha','f'],padrinho:['padrinho','m'],chefe:['chefe','m'],colega:['colega','m'],padrasto:['padrasto','m'],madrasta:['madrasta','f'],parceiro:['parceiro','m'],parceira:['parceira','f'],ficante:['ficante','m'],conhecido:['conhecido','m'],conhecida:['conhecida','f'],vizinho:['vizinho','m'],vizinha:['vizinha','f'],noivo:['noivo','m'],noiva:['noiva','f'],companheiro:['companheiro','m'],companheira:['companheira','f'],cunhado:['cunhado','m'],cunhada:['cunhada','f'],genro:['genro','m'],nora:['nora','f'],sobrinho:['sobrinho','m'],sobrinha:['sobrinha','f'],afilhado:['afilhado','m'],afilhada:['afilhada','f'],enteado:['enteado','m'],enteada:['enteada','f'],professor:['professor','m'],professora:['professora','f'],ex:['ex','m']};
const mkw=(noun,g)=>({n:(g==='f'?'sua ':'seu ')+noun,de:(g==='f'?'da sua ':'do seu ')+noun});
const RK=new RegExp('\\b('+Object.keys(RL).concat(['avo','vovo','vo']).join('|')+')\\b');
const PLR=new RegExp('\\b('+Object.keys(RL).filter(k=>k!=='ex').map(k=>/r$/.test(k)?k+'es':k+'s').concat(['avos','vovos','vos']).join('|')+')\\b');
const NOT=/^(meu|minha|meus|minhas|seu|sua|dia|ano|anos|mes|voce|voces|vc|mim|hoje|mundo|terra|universo|planeta|sol|lua|brasil|internet|site|vivi|mike|nascimento|vida|gente|pessoa|outra|outro|ela|ele|dela|dele|tempo|uma|um|nos|verdade|idade|casamento|namoro|nossa|nosso|hora|horas|semana|esse|essa|este|esta|isso|aquele|aquela|aries|touro|gemeos|cancer|leao|virgem|libra|escorpiao|sagitario|capricornio|aquario|peixes)$/;
function who(t,s){const m=s.match(RK);
  if(m&&/\b(minha|meu|do|da|dos|das|dela|dele|e a|e o)\b/.test(s)){
    if(/^(avo|vovo|vo)$/.test(m[1])){const tl=t.toLowerCase(),f=/(?:^|\s)(?:avó|vovó|vó)(?=\s|$|[?!.,])/.test(tl)?1:/(?:^|\s)(?:avô|vovô|vô)(?=\s|$|[?!.,])/.test(tl)?0:/\b(minha|da|dela)\b/.test(s);return f?mkw('avó','f'):mkw('avô','m')}
    const r=RL[m[1]];return mkw(r[0],r[1])}
  if(PLR.test(s)&&/\b(meus|minhas|dos|das)\b/.test(s))return{pl:1};
  const nm=t.match(/(?:^|\s)(?:idade|anos|aniversario|aniversário|signo)\s+(?:do|da|de)\s+(\p{L}{2,30})(?=\s|$|[?!.,])/iu)||t.match(/^(?:e\s+)?(?:a|o)\s+(?:do|da)\s+(\p{L}{2,30})(?=\s|$|[?!.,])/iu);
  if(nm&&!NOT.test(norm(nm[1]))){const N=nm[1][0].toUpperCase()+nm[1].slice(1).toLowerCase();return{n:N,de:'de '+N}}
  if(/outra pessoa|outra idade|alguem|outra data/.test(s))return{n:'essa pessoa',de:'dessa pessoa'}}
function other(s,x,ms){const w=S.who,V=esc(cap(w.n)),de=esc(w.de),wn=esc(w.n);
  if(/anivers|proxim/.test(s))return bot(x.days===0?`É hoje! Parabéns para ${wn}!`:`O próximo aniversário ${de} é ${onDay(x.nb).slice(0,3)}<b>${onDay(x.nb).slice(3)}</b>. Faltam <b>${plural(x.days,'dia','dias')}</b> para ${wn} fazer <b>${x.age} anos</b>.${lnote(x)}`),1;
  if(/signo|zodiac|horoscopo/.test(s))return bot(`O signo ${de} é <b>${zodiac(S.b)}</b>.`),1;
  if(/nasc|semana em|dia em|que dia/.test(s))return bot(`${V} nasceu em <b>${long(S.b)}</b>.`),1;
  if(/batim|coracao/.test(s))return bot(`Com 70 batidas por minuto, em média, o coração ${de} já bateu cerca de <b>${comp(ms/6e4*70)}</b> de vezes. É uma estimativa.`),1;
  if(/sono|dorm/.test(s))return bot(`Dormindo um terço da vida, ${wn} já passou cerca de <b>${slp(ms)}</b> dormindo. É uma média aproximada.`),1;
  if(/segundo/.test(s))return bot(`${V} já viveu <b>${nf(Math.floor(ms/1e3))} segundos</b>.`),1;
  if(/minuto/.test(s))return bot(`${V} já viveu <b>${nf(Math.floor(ms/6e4))} minutos</b>.`),1;
  if(/hora/.test(s))return bot(`${V} já viveu <b>${nf(Math.floor(ms/36e5))} horas</b>.`),1;
  if(/semana/.test(s))return bot(`${V} viveu <b>${nf(Math.floor(ms/7/DAY))} semanas</b>.`),1;
  if(/\bdias?\b/.test(s))return bot(`${V} já viveu <b>${nf(Math.floor(ms/DAY))} dias</b>.`),1;
  if(/\bmes|meses/.test(s))return bot(`${V} já completou <b>${nf(ymd(S.b,new Date()).k)} meses</b>.`),1;
  if(/idade|quantos anos/.test(s))return bot(`${V} tem <b>${agetxt()}</b>.`),1}

/* ---------- perguntas sobre o site (FAQ do chat) ---------- */
const CMDS='Comandos disponíveis:<br><b>/limpar</b> recomeça a conversa<br><b>/faq</b> abre as perguntas frequentes<br><b>/sobre</b> abre a página Sobre<br><b>/inicio</b> volta ao início<br><b>/tema</b> troca entre claro e escuro<br><b>/3d</b> liga ou desliga as animações 3D<br><b>/ajuda</b> mostra esta lista';
const FAQ=[
 [/privacidade|meus dados|\bdados\b|segur|salva|guarda|armazen|envia|rastrei|cookie/,()=>'Pode ficar tranquilo: <b>tudo é calculado no seu navegador</b>. Seu nome e sua data de nascimento não são enviados nem guardados em servidor nenhum. O navegador só lembra o tema, o guia e se o 3D está ligado.'],
 [/como (e |o site |voce |voces )?(calcul|cont|funciona)|formula|de onde (vem|sai)|como sabe/,()=>'Anos, meses e dias saem do <b>calendário real</b>: conto os meses completos desde o nascimento e depois os dias que sobram. Semanas, dias e horas vêm do tempo total vivido, e minutos e segundos contam desde a <b>meia-noite do dia em que você nasceu</b>, no fuso do seu aparelho.'],
 [/celular|tablet|ipad|computador|\bpc\b|notebook|mobile|iphone|android|tela/,()=>'Funciono em <b>celular, tablet e computador</b>. No celular o menu fica embaixo, perto do polegar, e o chat abre em tela cheia nas outras páginas.'],
 [/\btema\b|modo (escuro|claro|noturno)|tela (escura|clara)/,()=>'Toque no botão de sol/lua no topo, ou digite <b>/tema</b>, para alternar entre claro e escuro.'],
 [/\b3d\b|animac|pesad|lento|lenta|travand|travou|bateria|leve/,()=>`As animações 3D estão <b>${FX.on?'ligadas':'desligadas'}</b>. Toque no botão <b>3D</b> no topo ou digite <b>/3d</b> para ${FX.on?'ativar o modo leve':'ligar de novo'}.`],
 [/quem (te )?(criou|fez|desenvolveu|programou)|criador|credito|autor|\bclaude\b|anthropic|inteligencia artificial|\bias\b|quem e o pablo/,()=>'O TempoVivo foi criado por <b>Pablo Santos</b>, com a ajuda do <b>Claude</b> (da Anthropic) e de outras IAs. Veja os créditos na página Sobre.'],
 [/\bfaq\b|duvidas|perguntas frequentes/,()=>{q=q.then(()=>nav('faq'));return 'Abrindo as perguntas frequentes pra você!'}],
 [/comando/,()=>CMDS],
 [/exat|precis[aã]o|estimativ/,()=>'Idade, meses, semanas, dias e horas são <b>exatos</b> pelo calendário. Já batimentos (70 por minuto) e sono (um terço da vida) são <b>estimativas</b> com médias de adultos.'],
 [/1900|data minima|muito antiga/,()=>'Aceito datas de <b>1900</b> até hoje. É um limite de segurança para evitar datas digitadas por engano.'],
 [/29 de fevereiro|29\/02|bissext/,()=>'Quem nasceu em <b>29 de fevereiro</b> comemora em 1º de março nos anos comuns, e eu aviso isso. Depois de calcular, pergunte “anos bissextos” para ver quantos 29/02 você já viveu.',1],
 [/outra pessoa|outra idade|idade d[aoe] (minha|meu)/,()=>'Dá sim! Depois de calcular a sua idade, escreva algo como “e a da minha mãe?” e eu peço a nova data.',1]];
function faq(s,pre){for(const [re,f,late] of FAQ)if((!pre||!late)&&re.test(s))return f();return null}
const QUESTION=/\?|^(como|o que|oque|qual|quais|quem|por ?que|pq|onde|quando|posso|da pra|tem como|funciona|e seguro|voce)\b/;
const GREET=/^(oi+|ola|opa|e ai|eai|hey|hello|hi|bom dia|boa tarde|boa noite|salve|fala)( (vivi|mike|tudo bem|td bem))?[!.,? ]*$/;

/* ---------- conversa ---------- */
const M=$('msgs');let q=Promise.resolve(),gen=0,busy=0;
const wait=t=>new Promise(r=>setTimeout(r,t));
const down=()=>{while(M.children.length>80)M.firstChild.remove();M.scrollTop=M.scrollHeight};
function user(t){const d=document.createElement('div');d.className='m u';d.textContent=t;M.appendChild(d);down()}
function bot(html,ms=650){const g=gen;busy++;q=q.then(async()=>{if(g!==gen)return;const d=document.createElement('div');d.className='m b dots';d.innerHTML='<i></i><i></i><i></i>';M.appendChild(d);down();
  await wait(ms);if(g===gen){d.className='m b';d.innerHTML=html;down()}else d.remove()}).catch(e=>console.error(e)).finally(()=>{busy--});return q}
function chips(list){const g=gen;q=q.then(()=>{if(g!==gen)return;list=list.map(c=>S.who&&c==='Outra pessoa'?'Voltar à minha idade':c);$('qr').innerHTML=list.map(c=>`<button class="chip" type="button">${esc(c)}</button>`).join('');down()})}
$('qr').onclick=e=>{const b=e.target.closest('.chip');if(b)say(b.textContent)};
const MENU=['Ver meus números','Próximo aniversário','Signo','Dia em que nasci','Batimentos','Marcos','Anos bissextos','Outra pessoa','Recomeçar'];

function start(){S.step=0;S.name='';S.b=null;S.who=S.me=S.pend=S.nw=null;gen++;q=Promise.resolve();stopTick();clearInterval(museT);M.innerHTML='';$('qr').innerHTML='';$('res').hidden=true;odoLen=-1;
  $('rb').textContent='?';$('rs').textContent='dias até o próximo aniversário';$('pg').style.strokeDashoffset=C;$('rt').textContent='Conte sua data de nascimento para a contagem começar.';
  setIn('text','Seu nome… ou /ajuda');bot(hello()+' '+AG[S.ag].hi.replace(/^(Oi|E aí)! /,'')+'. Vou te ajudar a descobrir quanto tempo você já viveu.');bot(P().name,900)}
const LIM=()=>S.step===0?80:S.step===1?10:240;
const today=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};
function setIn(type,ph){const i=$('in');i.type=type;i.placeholder=ph;i.value='';i.maxLength=type==='date'?10:LIM();cnt();if(type==='date'){i.max=today();i.min='1900-01-01'}else{i.removeAttribute('max');i.removeAttribute('min')}}
const clean=t=>String(t||'').slice(0,500).normalize('NFC').replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g,' ').replace(/\p{M}{3,}/gu,m=>m.slice(0,2)).replace(/\s+/g,' ').trim();
const BAD=/<[a-z!\/?]|javascript:|data:text|\bon\w+\s*=|\$\{|\{\{|https?:\/\/|www\./i;
const hits=[];
function flood(){const n=Date.now();while(hits.length&&n-hits[0]>10000)hits.shift();hits.push(n);return hits.length>8}
function cnt(){const c=$('cnt'),i=$('in'),l=LIM();c.textContent=i.type==='date'?'':i.value.length+'/'+l;c.classList.toggle('w',i.type!=='date'&&i.value.length>=l*.9)}
function warn(m){const c=$('cnt');c.textContent=m;c.classList.add('w');clearTimeout(c._t);c._t=setTimeout(cnt,2500)}
function shake(el){el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk')}
function fail(e){console.error(e);S.pend=null;bot(P().oops);chips(['Recomeçar'])}

function cmd(c){const w=c.split(/\s+/)[0];
  if(/^(limpar|recomecar|reiniciar|reset|novo)$/.test(w))return start();
  user('/'+c);
  const pg={faq:'faq',dicas:'faq',duvidas:'faq',ajuda2:'faq',sobre:'sobre',creditos:'sobre',inicio:'inicio',home:'inicio'}[w];
  if(pg){bot('Abrindo '+{faq:'as perguntas frequentes',sobre:'a página Sobre',inicio:'o início'}[pg]+'!');q=q.then(()=>nav(pg));return}
  if(w==='tema'){toggleTheme();return bot('Pronto, tema trocado!')}
  if(w==='3d'||w==='leve'){const v=w==='leve'?false:!FX.on;set3d(v);return bot(v?'Animações 3D ligadas!':'Modo leve ativado: animações 3D desligadas.')}
  bot(w==='ajuda'?CMDS:'Não conheço esse comando. '+CMDS)}

function say(txt){try{say0(txt)}catch(e){fail(e)}}
function say0(txt){txt=clean(txt);if(busy>=3){shake($('in'));return}if(flood()){shake($('in'));warn(P().slow);return}
  if(txt.length>LIM()&&!(S.step===1&&txt.length<=80)){shake($('in'));warn('Muito longo! O limite aqui é de '+LIM()+' caracteres.');return}
  if(!txt){shake($('in'));if(S.step<2)bot(S.step===1?'Escolha uma data de nascimento no campo, por favor.':'Me diga seu nome primeiro.');return}
  if(BAD.test(txt)){shake($('in'));bot('Por segurança, não aceito códigos nem links aqui. Escreva só texto normal.');return}
  if(txt[0]==='/')return cmd(norm(txt.slice(1)).trim());
  const s=norm(txt);
  if(S.step===0){user(txt);
    if(GREET.test(s)){bot(`Oi! ${P().name}`);return}
    if(QUESTION.test(s)){const a=faq(s);bot(a||'Boa pergunta! Já já eu respondo.');bot('Mas antes, como posso te chamar?',800);return}
    let nm=txt.replace(/^(meu nome (é|e)|me chamo|eu sou( o| a)?|sou( o| a)?|pode me chamar de|me chama de|chama de)\s+/i,'');
    nm=nm.replace(/[^\p{L}\p{M}' .\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,40);
    if(!/\p{L}/u.test(nm)){shake($('in'));return bot('Hmm, não consegui ler isso como um nome. Pode digitar de novo, só com letras?')}
    nm=nm.split(' ').map(p=>/^(da|de|do|das|dos|e)$/i.test(p)?p.toLowerCase():p[0].toUpperCase()+p.slice(1)).join(' ');
    S.name=nm;S.step=1;setIn('date','');bot(P().nice(esc(S.name)));bot(P().askdate,800);chips([]);return}
  if(S.step===1){
    if(/cancel|voltar/.test(s)&&S.me){user(txt);S.nw=null;S.step=2;setIn('text',PH());bot(P().keep);return chips(MENU)}
    const d=parseDate(txt);
    if(!d&&!/\d/.test(txt)){user(txt);const a=faq(s);if(a){bot(a);bot('Agora me passa a data de nascimento'+(S.nw?' '+esc(S.nw.de):'')+', por favor.',800);return}shake($('in'));return bot('Não consegui entender essa data. Use o seletor ou escreva assim: 25/12/1990.')}
    if(!d||d>new Date()||d.getFullYear()<1900){shake($('in'));user(txt);bot(!d?(lerr(txt)||'Não consegui entender essa data. Use o seletor ou escreva assim: 25/12/1990.'):d>new Date()?'Essa data está no futuro, e eu ainda não viajo no tempo! Escolha uma data de hoje para trás.':'Essa data é muito antiga. Escolha uma data a partir de 1900, por favor.');return}
    user(d.toLocaleDateString('pt-BR'));S.b=d;S.step=2;if(S.nw){S.who=S.nw;S.nw=null}else{S.who=null;S.me={b:d,name:S.name}}setIn('text',PH());
    const a=ymd(d,new Date()),x=nextBd();
    bot(S.who?P().doneW(esc(cap(S.who.n)),agetxt()):P().done(esc(S.name),agetxt()),900);
    q=q.then(()=>reveal());
    bot(x.days===0&&d<sod(new Date())?(S.who?`Hoje é aniversário ${esc(S.who.de)}!`:'Hoje é seu aniversário! Parabéns!'):+d===+sod(new Date())?'Nasceu hoje! Bem-vindo ao mundo!':a.y<18?P().age[0]:a.y<40?P().age[1]:a.y<65?P().age[2]:P().age[3]);
    if(d.getMonth()===1&&d.getDate()===29)bot(P().leap29);
    if(cur!=='home')bot('Seus números ficam na página Início. Toque em “Ver meus números” para ver.');
    bot(P().more);chips(MENU);return}
  user(txt);reply(txt,s)}

function reply(t,s){if(!S.b)return start();const x=nextBd(),ms=Date.now()-S.b,n=esc(S.name);
  const w=who(t,s);
  if(w&&w.pl){bot(P().plural);return chips(MENU)}
  if(S.pend&&!w){const neg=/\b(nao|cancel|deixa|continu)/.test(s),pos=/\b(sim|quero|pode|claro|isso|confirm|certeza|bora|vamos|ok)\b/.test(s);
    if(neg){S.pend=null;bot(P().keep);return chips(MENU)}
    if(pos){S.nw=S.pend;S.pend=null;S.step=1;setIn('date','');bot(`Combinado! Qual é a data de nascimento ${esc(S.nw.de)}?`);return chips(['Cancelar'])}
    bot('Só para confirmar: você quer mesmo calcular a idade de outra pessoa? Responda sim ou não.');return chips(['Sim, quero calcular','Não, continuar como está'])}
  if(w){S.pend=w;bot(`Entendi! Você quer calcular a idade ${esc(w.de)}?`);bot('Isso começa um novo cálculo com outra data de nascimento, e os números da tela vão mudar. Posso continuar?',950);return chips(['Sim, quero calcular','Não, continuar como está'])}
  if(S.who&&S.me&&/voltar.*(minha|meu|mim)|minha idade|eu mesm|^(e )?(a|o) (minha|meu)\??$/.test(s.trim())){S.who=null;S.b=S.me.b;bot(P().back(n));q=q.then(()=>reveal());return chips(MENU)}
  if(/ver (meus|os) numeros|ver numeros|meus numeros/.test(s)){bot(S.who?'Mostrando os números '+esc(S.who.de)+'!':'Aqui estão seus números!',400);q=q.then(()=>showRes());return}
  if(/bissext/.test(s)){const lp=leapDays(S.b);return bot(`Desde ${S.who?'o nascimento '+esc(S.who.de):'que você nasceu'}, já passaram <b>${plural(lp,'dia 29 de fevereiro','dias 29 de fevereiro')}</b>. O próximo ano bissexto é <b>${nextLeap()}</b>.`)}
  if(/^marcos?$|marcos|10\.?000 dias|bilhao de segundos/.test(s)){const el=[...document.querySelectorAll('#mc .t')],nx=el.find(e=>e.classList.contains('nx'));
    bot(nx?`O próximo marco é <b>${esc(nx.querySelector('b').textContent)}</b>: ${esc(nx.querySelector('span').textContent)}. A lista completa está na página Início.`:'Todos os marcos da lista já passaram. Que história!');return}
  const pre=faq(s,1);if(pre)return bot(pre);
  if(S.who&&other(s,x,ms))return;
  if(/recome|reinic|limpar/.test(s))return start();
  if(/anivers|proxim/.test(s))return bot(x.days===0?'É hoje! Parabéns!':`Seu próximo aniversário é ${onDay(x.nb).slice(0,3)}<b>${onDay(x.nb).slice(3)}</b>. Faltam <b>${plural(x.days,'dia','dias')}</b> para você fazer <b>${x.age} anos</b>.${lnote(x)}`);
  if(/signo|zodiac|horoscopo/.test(s))return bot(`Seu signo é <b>${zodiac(S.b)}</b>.`);
  if(/nasci|semana em|dia em|que dia/.test(s))return bot(`Você nasceu em <b>${long(S.b)}</b>.`);
  if(/batim|coracao/.test(s))return bot(`Com uma média de 70 batidas por minuto, seu coração já bateu cerca de <b>${comp(ms/6e4*70)}</b> de vezes. É uma estimativa, claro.`);
  if(/sono|dorm/.test(s))return bot(`Dormindo um terço da vida, você já passou cerca de <b>${slp(ms)}</b> dormindo. É uma média aproximada.`);
  if(/segundo/.test(s))return bot(`Você já viveu <b>${nf(Math.floor(ms/1e3))} segundos</b>. E mais um acabou de passar!`);
  if(/minuto/.test(s))return bot(`São <b>${nf(Math.floor(ms/6e4))} minutos</b> de vida até agora.`);
  if(/hora/.test(s))return bot(`São <b>${nf(Math.floor(ms/36e5))} horas</b> vividas.`);
  if(/semana/.test(s))return bot(`Você viveu <b>${nf(Math.floor(ms/7/DAY))} semanas</b>.`);
  if(/\bdias?\b/.test(s))return bot(`Já são <b>${nf(Math.floor(ms/DAY))} dias</b> de vida.`);
  if(/\bmes|meses/.test(s))return bot(`Você já completou <b>${nf(ymd(S.b,new Date()).k)} meses</b>.`);
  if(/lua/.test(s))return bot(`Você já viu cerca de <b>${nf(Math.floor(ms/(29.530589*DAY)))} luas cheias</b>.`);
  if(/idade|quantos anos/.test(s))return bot(`Você tem <b>${agetxt()}</b>.`);
  if(/obrigad|valeu|legal|top|massa|incrivel|show|demais/.test(s))return bot(P().thanks(n));
  if(GREET.test(s)||/\b(oi|ola|e ai|opa|bom dia|boa tarde|boa noite)\b/.test(s))return bot(P().hi(n)),chips(MENU);
  if(/quem e voce|quem e (a vivi|o mike)|vivi|mike/.test(s))return bot(`Sou ${AG[S.ag].a}, ${AG[S.ag].art} que mora neste site e adora contar o tempo.`);
  const late=faq(s);if(late)return bot(late);
  if(/sobre|ajuda|\?/.test(s))return bot(P().help),chips(MENU);
  bot(P().unk),chips(MENU)}

/* ---------- chat flutuante (FAQ e Sobre) ---------- */
const chatEl=$('chat'),dock=$('dock'),slot=$('slot'),modal=$('modal'),fab=$('fab');
let lastFocus=null;
function openChat(){if(!modal.hidden)return;lastFocus=document.activeElement;slot.appendChild(chatEl);modal.hidden=false;document.body.classList.add('lock');
  requestAnimationFrame(()=>requestAnimationFrame(()=>modal.classList.add('open')));down();if(matchMedia('(pointer:fine)').matches)setTimeout(()=>$('in').focus({preventScroll:true}),350)}
function closeChat(){if(modal.hidden)return;modal.classList.remove('open');document.body.classList.remove('lock');dock.appendChild(chatEl);modal.hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}
fab.onclick=openChat;
modal.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeChat()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeChat()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-chat]');if(b){e.preventDefault();openChat()}});
function showRes(){const go=()=>{const r=$('res');if(!r.hidden)r.scrollIntoView({behavior:'smooth',block:'start'})};if(cur!=='home'){nav('inicio');setTimeout(go,650)}else go()}
$('go').onclick=()=>{$('app').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('in').focus({preventScroll:true}),500)};

/* ---------- controles ---------- */
let lastClr=0;$('clr').onclick=()=>{const n=Date.now();if(n-lastClr<600)return;lastClr=n;start()};
$('in').oninput=()=>{const i=$('in'),l=LIM();if(i.type!=='date'&&i.value.length>l)i.value=i.value.slice(0,l);cnt()};
$('in').addEventListener('paste',e=>{const p=(e.clipboardData||window.clipboardData).getData('text')||'';if(clean(p).length>LIM()){e.preventDefault();shake($('in'));warn('Texto colado grande demais! O limite aqui é de '+LIM()+' caracteres.')}});
$('send').onclick=()=>{const i=$('in'),v=i.value;i.value='';say(v);cnt()};
$('in').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('send').click()}};
let lastAg=0;$('swap').onclick=()=>{const n=Date.now();if(n-lastAg<500)return;lastAg=n;S.ag=S.ag==='vivi'?'mike':'vivi';store.set('tv-agent',S.ag);applyAg();start()};
function toggleTheme(){const r=document.documentElement,t=r.dataset.theme==='light'?'dark':'light';r.dataset.theme=t;store.set('tv-theme',t);
  document.querySelector('meta[name=theme-color]').content=t==='light'?'#f5f6fa':'#06080f';FX.redraw()}
$('tg').onclick=toggleTheme;
function set3d(v){FX.set(v);$('fx3d').setAttribute('aria-pressed',String(FX.on));$('fx3d').title=FX.on?'Desligar as animações 3D (modo leve)':'Ligar as animações 3D'}
$('fx3d').onclick=()=>set3d(!FX.on);

/* ---------- busca no FAQ ---------- */
$('fq').oninput=()=>{const v=norm($('fq').value.trim());let n=0;
  document.querySelectorAll('#faqs .qa').forEach(d=>{const ok=!v||norm(d.textContent).includes(v);d.hidden=!ok;if(ok){n++;d.classList.add('in')}});$('fq0').hidden=n>0};

let errs=0;const onErr=e=>{if(++errs>3)return;try{fail(e.error||e.reason||e)}catch(_){}};
addEventListener('error',onErr);addEventListener('unhandledrejection',onErr);

/* ---------- páginas com transição 3D ---------- */
const pill=$('pill'),mn=$('main'),navEl=$('nav');let cur=null,navT=0;
const ROUTES={'':'home','#':'home','#inicio':'home','#home':'home','#faq':'faq','#dicas':'faq','#sobre':'sobre'};
const route=()=>ROUTES[location.hash]||'home';
function nav(p){if(location.hash==='#'+p)go();else location.hash='#'+p}
function pillTo(n){navEl.querySelectorAll('a').forEach(a=>{const on=a.dataset.p===n;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');if(on){pill.style.left=a.offsetLeft+'px';pill.style.width=a.offsetWidth+'px'}})}
function show(n){const pg=$('p-'+n);document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p===pg));cur=n;pillTo(n);document.title=pg.dataset.title;
  fab.hidden=n==='home';if(n==='home')closeChat();scrollTo({top:0,behavior:'instant'});FX.observe(pg)}
function go(){const n=route();if(n===cur){scrollTo({top:0,behavior:'smooth'});return}pillTo(n);clearTimeout(navT);
  if(!FX.on||cur===null){show(n);return}
  mn.classList.add('leave');navT=setTimeout(()=>{mn.classList.remove('leave');mn.classList.add('enter');show(n);void mn.offsetWidth;mn.classList.remove('enter')},300)}
addEventListener('hashchange',go);addEventListener('resize',()=>pillTo(cur));
document.fonts&&document.fonts.ready.then(()=>pillTo(cur));
$('yr').textContent=new Date().getFullYear();
applyAg();set3d(FX.on);go();start();
