/* TempoVivo · efeitos 3D
   - galáxia 3D desenhada no canvas de fundo (sem bibliotecas)
   - inclinação 3D dos cartões que seguem o mouse
   - parallax da cena do giroscópio
   - revelação 3D dos elementos ao rolar
   Tudo pausa com a aba escondida e pode ser desligado (modo leve). */
(function(){'use strict';
var d=document,root=d.documentElement,W=window;
var RM=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=W.matchMedia('(hover: hover) and (pointer: fine)').matches;
var saved=null;try{saved=localStorage.getItem('tv-3d')}catch(e){}
var on=saved?saved!=='off':!RM;
root.classList.toggle('lite',!on);

/* ---------- galáxia ---------- */
var cv=d.getElementById('bg'),g=cv&&cv.getContext('2d');
var P=[],w=0,h=0,dpr=1,rot=0,vel=0,mx=0,my=0,tmx=0,tmy=0,running=false,lt=0,slow=0,lowN=false;
var rnd=Math.random;
function gauss(){return(rnd()+rnd()+rnd()-1.5)/1.5}
var PAL={core:[235,228,255],pink:[176,150,255],blue:[124,140,255],teal:[90,200,190],white:[215,222,245]};
function mix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function col(c,a,k){return'rgba('+Math.round(c[0]*k)+','+Math.round(c[1]*k)+','+Math.round(c[2]*k)+','+a.toFixed(2)+')'}
function build(){
  var n=w<720?360:w<1100?700:1050;if(lowN)n=Math.round(n*.5);P=[];
  for(var i=0;i<n;i++){var p={},c;
    if(i<n*.8){ /* braços espirais */
      var arm=i%3,r=Math.pow(rnd(),.8)*1.15+.04,a=arm*2.0944+r*3.2+gauss()*.28/(r+.35);
      p.x=Math.cos(a)*r;p.z=Math.sin(a)*r;p.y=gauss()*.07*(1.3-r*.7);
      c=r<.28?mix(PAL.core,PAL.pink,r/.28):r<.72?mix(PAL.pink,PAL.blue,(r-.28)/.44):mix(PAL.blue,PAL.teal,Math.min(1,(r-.72)/.45));
      p.s=rnd()*rnd()*2.4+.7;p.a=.5+rnd()*.5;
    }else{ /* estrelas distantes */
      var u=rnd()*2-1,th=rnd()*6.2832,R=2.2+rnd()*2.6,q=Math.sqrt(1-u*u);
      p.x=q*Math.cos(th)*R;p.z=q*Math.sin(th)*R;p.y=u*R;c=PAL.white;p.s=rnd()*1.3+.5;p.a=.3+rnd()*.5}
    p.cd=col(c,p.a,1);p.cl=col(c,Math.min(1,p.a*.9),.55);P.push(p)}
}
function size(){if(!g)return;var nw=innerWidth,nh=innerHeight,re=nw!==w;w=nw;h=nh;
  dpr=Math.min(W.devicePixelRatio||1,w<720?1:1.5);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);if(re||!P.length)build();if(!running)draw()}
function draw(){if(!g)return;var dark=root.dataset.theme!=='light';
  g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);
  var so=Math.min(1.5,(W.scrollY||0)/Math.max(1,h));
  var yaw=rot+mx*.35,pit=1.12+my*.14-so*.3;
  var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
  var f=Math.min(w,h)*(w<720?1.1:.95)*(1+so*.2),ox=w*(w>1020?.7:.5)+mx*24,oy=h*.5-so*h*.05,cam=2.7;
  var gr=g.createRadialGradient(ox,oy,0,ox,oy,f*.42);
  gr.addColorStop(0,dark?'rgba(170,150,255,.12)':'rgba(91,108,240,.10)');gr.addColorStop(.4,dark?'rgba(124,140,255,.05)':'rgba(138,104,240,.04)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  if(dark)g.globalCompositeOperation='lighter';
  for(var i=0,n=P.length;i<n;i++){var p=P[i],x1=p.x*cy-p.z*sy,z1=p.x*sy+p.z*cy,y1=p.y*cp-z1*sp,z2=p.y*sp+z1*cp+cam;
    if(z2<.25)continue;var k=f/z2,X=ox+x1*k,Y=oy+y1*k;if(X<-6||Y<-6||X>w+6||Y>h+6)continue;
    var s=p.s*k/250;if(s<.6)s=.6;var al=((5.4-z2)/3)*(dark?.75:.85);g.globalAlpha=al<.18?.18:al>1?1:al;g.fillStyle=dark?p.cd:p.cl;
    if(s>1.9){g.beginPath();g.arc(X,Y,s*.6,0,6.2832);g.fill()}else g.fillRect(X-s/2,Y-s/2,s,s)}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}
/* no celular a galáxia roda a 30 quadros por segundo: metade do trabalho, mesma sensação */
var cap30=W.matchMedia('(max-width: 720px), (pointer: coarse)').matches,acc=0,dms=0,dn=0;
function frame(t){if(!on||d.hidden){running=false;return}
  var dt=lt?Math.min(64,t-lt):16;lt=t;
  if(cap30){acc+=dt;if(acc<30){requestAnimationFrame(frame);return}dt=acc;acc=0}
  if(dt>(cap30?50:34))slow++;else if(slow>0)slow-=.25;
  if(slow>60&&!lowN){lowN=true;build()} /* aparelho lento: metade das estrelas */
  rot+=dt*(.00004+vel*.0005);vel*=.93;mx+=(tmx-mx)*.045;my+=(tmy-my)*.045;
  var t0=performance.now();draw();dms+=performance.now()-t0;dn++;requestAnimationFrame(frame)}
function kick(){if(on&&!running&&g&&!d.hidden){running=true;lt=0;requestAnimationFrame(frame)}}

/* ---------- mouse: galáxia + cena do herói ---------- */
var scene=d.getElementById('scene'),pq=false;
function moveScene(){pq=false;if(!scene||!on)return;scene.style.setProperty('--px',(tmx*16).toFixed(2));scene.style.setProperty('--py',(tmy*-10).toFixed(2))}
if(fine)W.addEventListener('pointermove',function(e){tmx=e.clientX/w*2-1;tmy=e.clientY/h*2-1;if(!pq){pq=true;requestAnimationFrame(moveScene)}},{passive:true});
var ly=W.scrollY;
W.addEventListener('scroll',function(){var y=W.scrollY,dy=Math.abs(y-ly);ly=y;if(dy<400)vel=Math.min(1.2,vel+dy/900);if(!running&&!on)draw()},{passive:true});
W.addEventListener('resize',size);
d.addEventListener('visibilitychange',kick);

/* ---------- inclinação 3D dos cartões ---------- */
var cur=null;
function reset(el){el.classList.remove('hov');el.style.removeProperty('--rx');el.style.removeProperty('--ry')}
if(fine){
  d.addEventListener('pointermove',function(e){var el=e.target.closest?e.target.closest('.tilt'):null;
    if(el!==cur){if(cur)reset(cur);cur=el}
    if(!el||!on)return;var r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height,m=+el.dataset.tilt||8;
    el.style.setProperty('--ry',((px-.5)*m*2).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-py)*m*2).toFixed(2)+'deg');
    el.style.setProperty('--mx',(px*100).toFixed(1)+'%');el.style.setProperty('--my',(py*100).toFixed(1)+'%');el.classList.add('hov')},{passive:true});
  d.documentElement.addEventListener('pointerleave',function(){if(cur){reset(cur);cur=null}})}

/* ---------- revelação ao rolar ---------- */
var io='IntersectionObserver' in W?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -4% 0px'}):null;
function observe(scope){(scope||d).querySelectorAll('.rv:not(.in)').forEach(function(el){if(io)io.observe(el);else el.classList.add('in')})}

W.FX={
  get on(){return on},
  set:function(v){on=!!v;try{localStorage.setItem('tv-3d',on?'on':'off')}catch(e){}root.classList.toggle('lite',!on);
    if(!on){if(cur){reset(cur);cur=null}if(scene){scene.style.setProperty('--px',0);scene.style.setProperty('--py',0)}draw()}else kick()},
  observe:observe,
  bench:function(n){n=n||200;var t=performance.now();for(var i=0;i<n;i++)draw();return +((performance.now()-t)/n).toFixed(3)},
  stats:function(){var r={desenhoMs:dn?+(dms/dn).toFixed(2):0,quadros:dn,estrelas:P.length,dpr:dpr,limite30:cap30,reduzido:lowN};dms=0;dn=0;return r},
  redraw:function(){if(!running)draw()}
};
/* cena do herói fora da tela: pausa os anéis */
if(scene&&io){new IntersectionObserver(function(es){scene.classList.toggle('off',!es[0].isIntersecting)}).observe(scene)}
size();kick();
})();
