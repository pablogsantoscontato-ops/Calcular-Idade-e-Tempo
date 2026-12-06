const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"'`]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c]));
const nf=(v,d=0)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const S={name:'',b:null,step:0,tick:null,ag:store.get('tv-agent')==='mike'?'mike':'vivi'};
const DAY=864e5,C=2*Math.PI*52;
const AG={
vivi:{n:'Vivi',a:'a Vivi',A:'A Vivi',de:'da Vivi',ao:'à Vivi',sub:'sua guia do tempo',art:'uma assistente',hi:'Oi! Eu sou <b>a Vivi</b>',swap:'Oi! Agora quem conversa com você sou eu, <b>a Vivi</b> 👋 Seguimos de onde paramos.',
 p:{name:'Primeiro, como posso te chamar?',nice:n=>`Prazer, <b>${n}</b>! ✨`,askdate:'Agora me diz: qual é a sua data de nascimento?',
 done:(n,a)=>`Pronto, ${n}! Você tem <b>${a}</b>. Olha só os números aí embaixo, eles se mexem em tempo real 👇`,doneW:(V,a)=>`Pronto! ${V} tem <b>${a}</b>. Os números aí embaixo já mudaram. 👇`,
 age:['Ainda tem muita estrada pela frente. 🚀','Muita coisa já aconteceu, e muito mais ainda vem. 🌟','Uma bela jornada até aqui. 🌅','Quanta história acumulada! 📖'],
 more:'Quer saber mais? Toque em uma sugestão ou escreva o que quiser.',keep:'Tudo bem, nada muda! Seguimos com o cálculo atual. 😉',thanks:n=>`Por nada, ${n}! 😊 Fico feliz que tenha gostado.`,hi:n=>`Oi, ${n}! O que você quer saber agora?`,
 unk:'Ainda não entendi essa, mas posso te contar outras coisas. Experimente uma sugestão:',help:'Posso falar do seu aniversário, signo, batimentos, sono e das suas horas, dias ou semanas vividos.',
 oops:'Opa, tropecei aqui! 😅 Quer recomeçar?',slow:'Calma, vamos mais devagar! 😅',back:n=>`Voltamos para o seu cálculo, ${n}! ✨`,
 plural:'Eu calculo uma pessoa de cada vez. 😊 Me diga qual delas, por exemplo “a do meu pai”.',leap29:'Que dia raro: 29 de fevereiro! 🍀 Nos anos comuns, o aniversário vira 1º de março.'}},
mike:{n:'Mike',a:'o Mike',A:'O Mike',de:'do Mike',ao:'ao Mike',sub:'seu guia do tempo',art:'um assistente',hi:'E aí! Eu sou <b>o Mike</b>',swap:'E aí! Agora quem conversa com você sou eu, <b>o Mike</b> 👋 Seguimos de onde paramos.',
 p:{name:'Bora começar! Como posso te chamar?',nice:n=>`Fala, <b>${n}</b>! Curti o nome. 🤙`,askdate:'Agora manda aí: qual é a sua data de nascimento?',
 done:(n,a)=>`Boa, ${n}! Você tem <b>${a}</b>. Olha os números aí embaixo, estão rodando ao vivo 👇`,doneW:(V,a)=>`Fechou! ${V} tem <b>${a}</b>. Os números aí embaixo já mudaram. 👇`,
 age:['Ainda tem muita pista pela frente. 🚀','Já rolou muita coisa, e ainda vem mais. 🔥','Que trajetória até aqui! 🌅','Quanta história pra contar! 📖'],
 more:'Quer ver mais? Toca numa sugestão ou manda a sua pergunta.',keep:'Tranquilo, nada muda! Seguimos com o cálculo atual. 🤝',thanks:n=>`Tamo junto, ${n}! 😄 Que bom que curtiu.`,hi:n=>`Fala, ${n}! O que você quer saber agora?`,
 unk:'Essa eu não peguei, mas tenho outras pra te mostrar. Dá uma olhada:',help:'Dá pra falar de aniversário, signo, batimentos, sono e das suas horas, dias ou semanas vividos.',
 oops:'Eita, travei aqui! 😅 Quer recomeçar?',slow:'Segura aí, vai com calma! 😅',back:n=>`Voltamos pro seu cálculo, ${n}! 🔙`,
 plural:'Eu calculo uma pessoa por vez, beleza? Fala qual delas, tipo “a do meu pai”. 😉',leap29:'Eita, 29 de fevereiro! Dia raro demais. 🍀 Em ano comum o aniversário cai em 1º de março.'}}};
const PH=()=>'Pergunte algo '+AG[S.ag].ao+'…';
const P=()=>AG[S.ag].p;
function applyAg(){const A=AG[S.ag];document.body.dataset.agent=S.ag;document.querySelectorAll('[data-ag]').forEach(e=>{e.textContent=A[e.dataset.ag]||''});
  document.querySelectorAll('.opt').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===S.ag)));if(S.step===2)$('in').placeholder=PH()}
$('pg').style.strokeDasharray=C;$('pg').style.strokeDashoffset=C;

/* ---------- cálculos ---------- */
function ymd(b,n){let y=n.getFullYear()-b.getFullYear(),m=n.getMonth()-b.getMonth(),d=n.getDate()-b.getDate();
  if(d<0){m--;d+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}if(m<0){y--;m+=12}return{y,m,d}}
const sod=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const isLeap=y=>(y%4===0&&y%100!==0)||y%400===0;
function leapDays(b){const n=new Date(),sb=sod(b);let c=0;for(let y=b.getFullYear();y<=n.getFullYear();y++)if(isLeap(y)){const d=new Date(y,1,29);if(d>=sb&&d<=n)c++}return c}
function nextLeap(){const n=new Date(),y=n.getFullYear(),t=sod(n);for(let k=y;k<y+9;k++)if(isLeap(k)&&(k>y||new Date(k,1,29)>=t))return k}
const lnote=x=>S.b&&S.b.getMonth()===1&&S.b.getDate()===29&&x.nb.getMonth()!==1?' <small>(como a data é 29/02, nos anos comuns ela vira 1º de março)</small>':'';
function lerr(t){let r=t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/),d,m,y;if(r){d=+r[1];m=+r[2];y=+r[3]}else if((r=t.match(/^(\d{4})-(\d{2})-(\d{2})$/))){y=+r[1];m=+r[2];d=+r[3]}else return '';
  return m===2&&d===29&&!isLeap(y)?`${y} não foi ano bissexto, então fevereiro teve só 28 dias. Confira a data! 📅`:''}
function nextBd(){const t=sod(new Date()),b=S.b;let nb=new Date(t.getFullYear(),b.getMonth(),b.getDate());if(nb<t||(+nb===+t&&b.getFullYear()===t.getFullYear()))nb=new Date(t.getFullYear()+1,b.getMonth(),b.getDate());
  const last=new Date(nb.getFullYear()-1,b.getMonth(),b.getDate());return{nb,days:Math.round((nb-t)/DAY),p:(t-last)/(nb-last),age:nb.getFullYear()-b.getFullYear()}}
function zodiac(b){const d=b.getDate(),m=b.getMonth()+1,k=m*100+d;
  return k>=1222||k<=119?'Capricórnio ♑':k<=218?'Aquário ♒':k<=320?'Peixes ♓':k<=419?'Áries ♈':k<=520?'Touro ♉':k<=620?'Gêmeos ♊':k<=722?'Câncer ♋':k<=822?'Leão ♌':k<=922?'Virgem ♍':k<=1022?'Libra ♎':k<=1121?'Escorpião ♏':'Sagitário ♐'}
const comp=n=>n.toLocaleString('pt-BR',{notation:'compact',compactDisplay:'long',maximumFractionDigits:1});
const long=d=>d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const plural=(n,a,b)=>`${nf(n)} ${n===1?a:b}`;
const agetxt=()=>{const a=ymd(S.b,new Date()),p=[];if(a.y)p.push(plural(a.y,'ano','anos'));if(a.m)p.push(plural(a.m,'mês','meses'));if(a.d)p.push(plural(a.d,'dia','dias'));if(!p.length)return 'menos de 1 dia';return p.length>1?p.slice(0,-1).join(', ')+' e '+p[p.length-1]:p[0]};

/* ---------- painel ao vivo ---------- */
const TL=[["Meses",0],["Semanas",0],["Dias",0],["Horas",0],["Minutos",0],["Segundos",0]];
$('st').innerHTML=TL.map((t,i)=>`<div class="t rv" style="--i:${i}"><b data-i="${i}">0</b><span>${t[0]}</span></div>`).join('');
function paint(k){const now=new Date(),ms=now-S.b,a=ymd(S.b,now);
  const v=[a.y*12+a.m,ms/(7*DAY),ms/DAY,ms/36e5,ms/6e4,ms/1e3];
  document.querySelectorAll('#st b').forEach(e=>e.textContent=nf(Math.floor(v[e.dataset.i]*k)));
  $('sum').innerHTML='<span>'+agetxt()+'</span>'}
function reveal(){try{reveal0()}catch(e){console.error(e)}}
function reveal0(){if(!S.b)return;clearInterval(S.tick);$('res').style.display='block';$('sw').textContent=S.who?'Idade '+S.who.de:'Sua idade';const t0=performance.now();
  const f=n=>{const p=Math.min(1,(n-t0)/1400);paint(1-Math.pow(1-p,4));if(p<1)requestAnimationFrame(f);else S.tick=setInterval(()=>{if(!document.hidden)paint(1)},1000)};requestAnimationFrame(f);
  const x=nextBd(),ms=Date.now()-S.b;
  $('rb').textContent=x.days===0?'🎂':nf(x.days);$('rs').textContent=x.days===0?'feliz aniversário!':(x.days===1?'dia até seu próximo aniversário':'dias até seu próximo aniversário');
  $('pg').style.strokeDashoffset=C*(1-(Math.max(0,Math.min(1,x.p))||0));
  const sj=S.who?S.who.n:'você';$('rt').innerHTML=x.days===0?`Hoje ${sj} completa <b>${x.age} anos</b>.`:`Em <b>${long(x.nb)}</b> ${sj} faz <b>${x.age} anos</b>.`+lnote(x);
  const born=S.b.toLocaleDateString('pt-BR',{weekday:'long'});
  $('fx').innerHTML=[['Signo',zodiac(S.b)],['Nasceu numa',born],['Batimentos estimados','cerca de '+comp(ms/6e4*70)],['Anos bissextos vividos',nf(leapDays(S.b))],['Ano de nascimento',S.b.getFullYear()+(isLeap(S.b.getFullYear())?' (bissexto)':' (comum)')],['Próximo ano bissexto',String(nextLeap())]].map((f,i)=>`<div class="t f rv" style="--i:${i+6}"><b>${f[1]}</b><span>${f[0]}</span></div>`).join('')}

/* ---------- outras pessoas ---------- */
function shake(el){el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk')}
function parseDate(t){let y,m,d,r=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(r){y=+r[1];m=+r[2];d=+r[3]}else{r=t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);if(!r)return null;d=+r[1];m=+r[2];y=+r[3]}
  const dt=new Date(y,m-1,d);return dt.getFullYear()===y&&dt.getMonth()===m-1&&dt.getDate()===d?dt:null}
const slp=ms=>{const d=ms/DAY/3;return d>=365?`${nf(d/365.25,1)} anos`:`${nf(d,0)} ${Math.round(d)===1?'dia':'dias'}`};
const CMDS='Comandos disponíveis:<br><b>/limpar</b> apaga a conversa e recomeça<br><b>/dicas</b> abre as dicas<br><b>/sobre</b> abre a página Sobre<br><b>/ajuda</b> mostra esta lista';
function cmd(c){const w=c.split(/\s+/)[0];
  if(/^(limpar|recomecar|reiniciar|reset|novo)$/.test(w))return start();
  user('/'+c);
  if(w==='dicas'||w==='sobre'){bot('Abrindo a página '+(w==='dicas'?'de dicas':'Sobre')+'! ✨');q=q.then(()=>{location.hash='#'+w});return}
  bot(w==='ajuda'?CMDS:'Não conheço esse comando. '+CMDS)}
function marcos(){const el=$('mc'),b=S.me&&S.me.b;
  if(!b){el.innerHTML='<p class="sub" style="margin:0;grid-column:1/-1">Calcule sua idade na página Início para ver seus marcos aqui.</p>';return}
  const t=sod(new Date()),K=[['10.000 dias',1e4*DAY],['1.000 semanas',7e3*DAY],['1 bilhão de segundos',1e12],['20.000 dias',2e4*DAY]];
  el.innerHTML=K.map(m=>{const d=new Date(+b+m[1]),diff=Math.round((sod(d)-t)/DAY);return `<div class="t f"><b>${m[0]}</b><span>${diff<0?'foi em ':diff===0?'é hoje! ':'em '}${d.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'})}${diff>0?` (faltam ${nf(diff)} dias)`:''}</span></div>`}).join('')}
const LIM=()=>S.step===0?80:S.step===1?10:240;
const clean=t=>String(t||'').slice(0,500).normalize('NFC').replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g,' ').replace(/\p{M}{3,}/gu,m=>m.slice(0,2)).replace(/\s+/g,' ').trim();
const BAD=/<[a-z!\/?]|javascript:|data:text|\bon\w+\s*=|\$\{|\{\{|https?:\/\/|www\./i;
const hits=[];
function flood(){const n=Date.now();while(hits.length&&n-hits[0]>10000)hits.shift();hits.push(n);return hits.length>8}
function cnt(){const c=$('cnt'),i=$('in'),l=LIM();c.textContent=i.type==='date'?'':i.value.length+'/'+l;c.classList.toggle('w',i.type!=='date'&&i.value.length>=l*.9)}
function warn(m){const c=$('cnt');c.textContent=m;c.classList.add('w');clearTimeout(c._t);c._t=setTimeout(cnt,2500)}
function fail(e){console.error(e);S.pend=null;bot(P().oops);chips(['Recomeçar'])}
const cap=s=>s[0].toUpperCase()+s.slice(1);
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
  if(nm&&!NOT.test(nm[1].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase())){const N=nm[1][0].toUpperCase()+nm[1].slice(1).toLowerCase();return{n:N,de:'de '+N}}
  if(/outra pessoa|outra idade|alguem|outra data/.test(s))return{n:'essa pessoa',de:'dessa pessoa'}}
function other(s,x,ms){const w=S.who,V=cap(w.n),de=w.de;
  if(/anivers|proxim/.test(s))return bot(x.days===0?`É hoje! Parabéns para ${w.n}! 🎉`:`O próximo aniversário ${de} é em <b>${long(x.nb)}</b>. Faltam <b>${plural(x.days,'dia','dias')}</b> para ${w.n} fazer <b>${x.age} anos</b>.${lnote(x)}`),1;
  if(/signo|zodiac|horoscopo/.test(s))return bot(`O signo ${de} é <b>${zodiac(S.b)}</b>.`),1;
  if(/nasc|semana em|dia em|que dia/.test(s))return bot(`${V} nasceu em <b>${long(S.b)}</b>.`),1;
  if(/batim|coracao/.test(s))return bot(`Com 70 batidas por minuto, em média, o coração ${de} já bateu cerca de <b>${comp(ms/6e4*70)}</b> de vezes. 💓 É uma estimativa.`),1;
  if(/sono|dorm/.test(s))return bot(`Dormindo um terço da vida, ${w.n} já passou cerca de <b>${slp(ms)}</b> dormindo. 😴 É uma média aproximada.`),1;
  if(/segundo/.test(s))return bot(`${V} já viveu <b>${nf(Math.floor(ms/1e3))} segundos</b>.`),1;
  if(/semana/.test(s))return bot(`${V} viveu <b>${nf(Math.floor(ms/7/DAY))} semanas</b>.`),1;
  if(/\bmes|meses/.test(s)){const a=ymd(S.b,new Date());return bot(`${V} já completou <b>${nf(a.y*12+a.m)} meses</b>.`),1}
  if(/idade|quantos anos/.test(s))return bot(`${V} tem <b>${agetxt()}</b>.`),1}

/* ---------- conversa ---------- */
const M=$('msgs');let q=Promise.resolve(),gen=0,busy=0;
const wait=t=>new Promise(r=>setTimeout(r,t));
const down=()=>{while(M.children.length>60)M.firstChild.remove();M.scrollTop=M.scrollHeight};
function user(t){const d=document.createElement('div');d.className='m u';d.textContent=t;M.appendChild(d);down()}
function bot(html,ms=650){const g=gen;busy++;q=q.then(async()=>{if(g!==gen)return;const d=document.createElement('div');d.className='m b dots';d.innerHTML='<i></i><i></i><i></i>';M.appendChild(d);down();
  await wait(ms);if(g===gen){d.className='m b';d.innerHTML=html;down()}else d.remove()}).catch(e=>console.error(e)).finally(()=>{busy--});return q}
function chips(list){const g=gen;q=q.then(()=>{if(g!==gen)return;list=list.map(c=>S.who&&c==='Outra pessoa'?'Voltar à minha idade':c);$('qr').innerHTML=list.map(c=>`<button class="chip">${c}</button>`).join('')})}
$('qr').onclick=e=>{const b=e.target.closest('.chip');if(b)say(b.textContent)};
const MENU=['Próximo aniversário','Signo','Dia em que nasci','Batimentos','Tempo dormindo','Anos bissextos','Outra pessoa','Recomeçar'];

function start(){S.step=0;S.name='';S.b=null;S.who=S.me=S.pend=S.nw=null;gen++;q=Promise.resolve();clearInterval(S.tick);M.innerHTML='';$('qr').innerHTML='';$('res').style.display='none';
  $('rb').textContent='?';$('rs').textContent='dias até seu próximo aniversário';$('pg').style.strokeDashoffset=C;$('rt').textContent='Conte sua data de nascimento para a contagem começar.';
  setIn('text','Seu nome… ou /ajuda');bot(AG[S.ag].hi+' 👋 Vou te ajudar a descobrir quanto tempo você já viveu.');bot(P().name,900)}
function setIn(type,ph){const i=$('in');i.type=type;i.placeholder=ph;i.value='';i.maxLength=LIM();cnt();if(type==='date'){i.max=new Date().toISOString().slice(0,10);i.min='1900-01-01'}}

function say(txt){try{say0(txt)}catch(e){fail(e)}}
function say0(txt){txt=clean(txt);if(busy>=3){shake($('in'));return}if(flood()){shake($('in'));warn(P().slow);return}if(txt.length>LIM()){shake($('in'));warn('Muito longo! O limite aqui é de '+LIM()+' caracteres.');return}if(!txt){shake($('in'));if(S.step<2)bot(S.step===1?'Escolha uma data de nascimento no campo, por favor. 📅':'Me diga seu nome primeiro. 🙂');return}if(BAD.test(txt)){shake($('in'));bot('Por segurança, não aceito códigos nem links aqui. 🙂 Escreva só texto normal.');return}if(txt[0]==='/')return cmd(txt.slice(1).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim());
  if(S.step===0){user(txt);const nm=txt.replace(/[^\p{L}\p{M}' .\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,80);if(!/\p{L}/u.test(nm)){shake($('in'));return bot('Hmm, não consegui ler isso como um nome. Pode digitar de novo, só com letras? 🙂')}S.name=nm;S.step=1;setIn('date','');
    bot(P().nice(esc(S.name)));bot(P().askdate,800);return}
  if(S.step===1){if(S.me&&/cancel|voltar/i.test(txt)){user(txt);S.nw=null;S.step=2;setIn('text',PH());bot(P().keep);return chips(MENU)}const d=parseDate(txt);
    if(!d||d>new Date()||d.getFullYear()<1900){shake($('in'));user(txt);bot(!d?(lerr(txt)||'Não consegui entender essa data. Use o seletor ou escreva assim: 25/12/1990. 📅'):d>new Date()?'Essa data está no futuro, e eu ainda não viajo no tempo! 😄 Escolha uma data de hoje para trás.':'Essa data é muito antiga. Escolha uma data a partir de 1900, por favor.');return}
    user(d.toLocaleDateString('pt-BR'));S.b=d;S.step=2;if(S.nw){S.who=S.nw;S.nw=null}else{S.who=null;S.me={b:d,name:S.name}}setIn('text',PH());
    const a=ymd(d,new Date()),x=nextBd();
    bot(S.who?P().doneW(esc(cap(S.who.n)),agetxt()):P().done(esc(S.name),agetxt()),900);
    q=q.then(()=>reveal());
    bot(x.days===0?(S.who?`Hoje é aniversário ${S.who.de}! 🎉🎂`:'Hoje é seu aniversário! 🎉🎂 Parabéns!'):Date.now()-S.b<864e5?'Nasceu hoje! Bem-vindo ao mundo! 🍼':a.y<18?P().age[0]:a.y<40?P().age[1]:a.y<65?P().age[2]:P().age[3]);
    if(d.getMonth()===1&&d.getDate()===29)bot(P().leap29);bot(P().more);chips(MENU);return}
  user(txt);reply(txt)}

function reply(t){if(!S.b)return start();const s=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),x=nextBd(),ms=Date.now()-S.b;
  const n=esc(S.name);
  const w=who(t,s);
  if(w&&w.pl){bot(P().plural);return chips(MENU)}
  if(S.pend&&!w){const neg=/\b(nao|cancel|deixa|continu)/.test(s),pos=/\b(sim|quero|pode|claro|isso|confirm|certeza|bora|vamos)/.test(s);
    if(neg){S.pend=null;bot(P().keep);return chips(MENU)}
    if(pos){S.nw=S.pend;S.pend=null;S.step=1;setIn('date','');bot(`Combinado! Qual é a data de nascimento ${S.nw.de}?`);return chips(['Cancelar'])}
    bot('Só para confirmar: você quer mesmo calcular a idade de outra pessoa? Responda sim ou não.');return chips(['Sim, quero calcular','Não, continuar como está'])}
  if(w){S.pend=w;bot(`Entendi! Você quer calcular a idade ${w.de}? 🤔`);bot('Isso começa um novo cálculo com outra data de nascimento, e os números da tela vão mudar. Posso continuar?',950);return chips(['Sim, quero calcular','Não, continuar como está'])}
  if(S.who&&S.me&&/voltar.*(minha|meu|mim)|minha idade|eu mesm|^(e )?(a|o) (minha|meu)\??$/.test(s.trim())){S.who=null;S.b=S.me.b;bot(P().back(n));q=q.then(()=>reveal());return chips(MENU)}
  if(/bissext/.test(s)){const lp=leapDays(S.b);return bot(`Desde ${S.who?'o nascimento '+S.who.de:'que você nasceu'}, já passaram <b>${plural(lp,'dia 29 de fevereiro','dias 29 de fevereiro')}</b>. O próximo ano bissexto é <b>${nextLeap()}</b>. 🗓️`)}
  if(S.who&&other(s,x,ms))return;
  if(/\bdicas?\b|comandos/.test(s)){bot('Abrindo a página de dicas pra você! ✨');q=q.then(()=>{location.hash='#dicas'});return}
  if(/recome|reinic|novo|limpar/.test(s))return start();
  if(/anivers|proxim/.test(s))return bot(x.days===0?'É hoje! Parabéns! 🎉':`Seu próximo aniversário é em <b>${long(x.nb)}</b>. Faltam <b>${plural(x.days,'dia','dias')}</b> para você fazer <b>${x.age} anos</b>.${lnote(x)}`);
  if(/signo|zodiac|horoscopo/.test(s))return bot(`Seu signo é <b>${zodiac(S.b)}</b>.`);
  if(/nasci|semana em|dia em|que dia/.test(s))return bot(`Você nasceu em <b>${long(S.b)}</b>.`);
  if(/batim|coracao/.test(s))return bot(`Com uma média de 70 batidas por minuto, seu coração já bateu cerca de <b>${comp(ms/6e4*70)}</b> de vezes. 💓 É uma estimativa, claro.`);
  if(/sono|dorm/.test(s))return bot(`Dormindo um terço da vida, você já passou cerca de <b>${slp(ms)}</b> dormindo. 😴 É uma média aproximada.`);
  if(/segundo/.test(s))return bot(`Você já viveu <b>${nf(Math.floor(ms/1e3))} segundos</b>. E mais um acabou de passar!`);
  if(/minuto/.test(s))return bot(`São <b>${nf(Math.floor(ms/6e4))} minutos</b> de vida até agora.`);
  if(/hora/.test(s))return bot(`São <b>${nf(Math.floor(ms/36e5))} horas</b> vividas.`);
  if(/semana/.test(s))return bot(`Você viveu <b>${nf(Math.floor(ms/7/DAY))} semanas</b>.`);
  if(/\bdias?\b/.test(s))return bot(`Já são <b>${nf(Math.floor(ms/DAY))} dias</b> de vida.`);
  if(/\bmes|meses/.test(s)){const a=ymd(S.b,new Date());return bot(`Você já completou <b>${nf(a.y*12+a.m)} meses</b>.`)}
  if(/idade|quantos anos/.test(s))return bot(`Você tem <b>${agetxt()}</b>.`);
  if(/obrigad|valeu|legal|top|massa|incrivel/.test(s))return bot(P().thanks(n));
  if(/\b(oi|ola|e ai|opa|bom dia|boa tarde|boa noite)\b/.test(s))return bot(P().hi(n)),chips(MENU);
  if(/quem e voce|vivi|mike|quem e/.test(s))return bot(`Sou ${AG[S.ag].a}, ${AG[S.ag].art} simples que mora neste site e adora contar o tempo. ⏳`);
  if(/sobre|ajuda|\?/.test(s))return bot(P().help),chips(MENU);
  bot(P().unk),chips(MENU)}

let lastClr=0;$('clr').onclick=()=>{const n=Date.now();if(n-lastClr<600)return;lastClr=n;start()};$('in').oninput=()=>{const i=$('in'),l=LIM();if(i.type!=='date'&&i.value.length>l)i.value=i.value.slice(0,l);cnt()};$('in').addEventListener('paste',e=>{const p=(e.clipboardData||window.clipboardData).getData('text')||'';if(clean(p).length>LIM()){e.preventDefault();shake($('in'));warn('Texto colado grande demais! O limite aqui é de '+LIM()+' caracteres.')}});$('send').onclick=()=>{say($('in').value);$('in').value='';cnt()};
$('in').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('send').click()}};
let lastAg=0;$('pick').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;const k=b.dataset.k;if(k!=='vivi'&&k!=='mike')return;if(k===S.ag)return;const n=Date.now();if(n-lastAg<500)return;lastAg=n;S.ag=k;store.set('tv-agent',k);applyAg();start()};
$('tg').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark';store.set('tv-theme',r.dataset.theme)};

let errs=0;const onErr=e=>{if(++errs>3)return;try{fail(e)}catch(_){}};
addEventListener('error',onErr);addEventListener('unhandledrejection',onErr);

/* ---------- mexida ao rolar ---------- */
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ly=scrollY,sg=0,pos=0,vel=0,run=false,lastV=0,idle=0;
function loop(){sg*=.86;vel=vel*.8+(sg-pos)*.14;pos+=vel;
  const v=Math.round(pos*100)/100;if(v!==lastV){lastV=v;document.documentElement.style.setProperty('--sv',v)}
  if(Math.abs(pos)>.004||Math.abs(vel)>.004||Math.abs(sg)>.004)requestAnimationFrame(loop);else{run=false;lastV=0;document.documentElement.style.setProperty('--sv',0)}}
if(!RM)addEventListener('scroll',()=>{const y=scrollY,dy=y-ly;ly=y;document.body.classList.add('sc');clearTimeout(idle);idle=setTimeout(()=>document.body.classList.remove('sc'),160);if(Math.abs(dy)>300||document.hidden)return;sg=Math.max(-1,Math.min(1,sg+dy/35));if(!run){run=true;requestAnimationFrame(loop)}},{passive:true});

/* ---------- navegação leve ---------- */
const pill=$('pill'),mn=$('main');let cur=null;
const route=()=>({'#sobre':'sobre','#dicas':'dicas'})[location.hash]||'home';
function pillTo(n){document.querySelectorAll('nav a').forEach(a=>{const on=a.dataset.p===n;a.classList.toggle('on',on);if(on){pill.style.left=a.offsetLeft+'px';pill.style.width=a.offsetWidth+'px'}})}
function show(n){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='p-'+n));cur=n;pillTo(n);if(n==='dicas')marcos();scrollTo({top:0,behavior:'instant'})}
function go(){const n=route();if(n===cur)return;pillTo(n);mn.classList.add('leave');setTimeout(()=>{show(n);mn.classList.remove('leave')},180)}
addEventListener('hashchange',go);addEventListener('resize',()=>pillTo(cur));
document.fonts&&document.fonts.ready.then(()=>pillTo(cur));
applyAg();show(route());start();
