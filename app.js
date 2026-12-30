const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=false,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const root=document.documentElement,views=$$('.view');let cur='home',from='roboty',homeY=0;

/* ── плавна прокрутка колесом і по кнопках */
const lenis=window.Lenis?new Lenis({respectReducedMotion:false,lerp:.11,wheelMultiplier:1.05,prevent:n=>!!n.closest?.('.stage,.sec aside,#menu')}):null;
if(lenis){const tick=t=>{lenis.raf(t);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function go(y,fast){y=Math.max(0,Math.min(y,document.documentElement.scrollHeight-innerHeight));
  if(!lenis){scrollTo({top:y,behavior:fast?'auto':'smooth'});return}
  lenis.resize();lenis.scrollTo(y,fast?{immediate:true,force:true}:{duration:Math.min(1,.55+Math.abs(y-scrollY)/9000),easing:ease,force:true})}
history.scrollRestoration='manual';

/* ── сторінки: #sajty, #case-bhcm, #kontakty … */
// Якорі головної (#roboty тощо) в адресу не пишемо: після оновлення сайт завжди починається з першого екрана
const clean=()=>location.pathname+location.search;
function route(back,to){
  const id=to||location.hash.slice(1)||'home';let v=$('#v-'+CSS.escape(id));const name=v?id:'home';v=v||$('#v-home');
  $('#menu').hidden=true;$('#burger').setAttribute('aria-expanded','false');
  const was=cur,change=name!==cur;
  if(change){
    if(was==='home')homeY=scrollY;
    if(was!=='home'&&!was.startsWith('case-'))from=was;else if(was==='home')from='roboty';
    views.forEach(x=>{x.hidden=x!==v;x.classList.remove('out')});cur=name;v.style.animation=back?'none':'';if(name.startsWith('case-'))$$('img',v).forEach(i=>i.loading='eager');
    if(name.startsWith('case-'))follow(v,name);
    v.classList.remove('past');
    const h=$('h1',v);document.title=(name==='home'?'':h.textContent+' · ')+'Дар’я Шерстюк. Портфоліо';
  }
  if(name==='home'){const a=id!=='home'&&document.getElementById(id);go(back&&change?homeY:a?a.getBoundingClientRect().top+scrollY:0,change)}
  else go(0,true);
  tint();show();if(change&&v.canvas)v.canvas.enter(back)
}
// наступна робота береться з того розділу, звідки зайшли; після останньої пропонуємо наступний розділ
function follow(v,name){$('.back',v).href='#'+from;const o=ORD[from];if(!o)return;
  const i=o.c.findIndex(c=>c[0]===name),n=o.c[i+1]||(i<0?o.c[0]:o.n);$$('.go',v).forEach(g=>{g.href='#'+n[0];$('span',g).textContent=n[1]})}
let busy=false,touched=false;['pointerdown','wheel','keydown','touchstart'].forEach(n=>addEventListener(n,()=>touched=true,{passive:true,once:true}));
function open(h,src){const t=h.slice(1),v=$('#v-'+CSS.escape(t)),next=v?t:'home',key=src?.dataset.to||'';
  let hit=null;
  const run=()=>{busy=false;const same=next===cur&&next==='home';try{if(!same)history.pushState(null,'',next==='home'?clean():h)}catch{}route(false,t);
    if(key){hit=$$(`img[data-k="${key}"]`,v).pop();if(hit){hit.loading='eager';const b=hit.closest('.dec')||hit,phone=innerWidth<=1000,q=(phone?hit:b).getBoundingClientRect();go(q.top+scrollY-(phone?Math.max(76,(innerHeight-q.height)/2):96),true);show(v)}}};
  if(next===cur){run();return}
  if(busy)return;busy=true;
  // фото з дошки летить на своє місце в кейсі: копія рухається лише через transform і opacity
  const im=!still&&src?.matches('.snap')&&$('.ph img',src);
  if(im?.complete&&im.animate){
    const b=im.getBoundingClientRect(),w=im.offsetWidth,hh=im.offsetHeight,x=b.x+b.width/2,y=b.y+b.height/2,ang=getComputedStyle(src).getPropertyValue('--r').trim()||'0deg',f=im.cloneNode();
    f.className='fly-ph';f.removeAttribute('data-k');f.style.cssText=`left:${x-w/2}px;top:${y-hh/2}px;width:${w}px;height:${hh}px;object-fit:${getComputedStyle(im).objectFit}`;document.body.append(f);run();
    const t=(hit||$('.ci',v)).getBoundingClientRect(),k=Math.max(t.width/w,.2);
    const an=f.animate([{transform:`rotate(${ang})`,opacity:1},{opacity:1,offset:.6},{transform:`translate(${t.x+t.width/2-x}px,${t.y+t.height/2-y}px) scale(${k})`,opacity:0}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
    an.onfinish=an.oncancel=()=>f.remove();setTimeout(()=>f.remove(),600);return}
  $('#v-'+CSS.escape(cur)).classList.add('out');setTimeout(run,still?0:120)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();open(a.getAttribute('href'),a)});
addEventListener('popstate',()=>{root.classList.add('back-nav');route(true);show($('.view:not([hidden])'));root.classList.remove('back-nav')});
$('#burger').onclick=()=>{$('#menu').hidden=false;$('#burger').setAttribute('aria-expanded','true');$('#close').focus()};
const shut=()=>{$('#menu').hidden=true;$('#burger').setAttribute('aria-expanded','false');$('#burger').focus()};
$('#close').onclick=shut;addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#menu').hidden)shut()});

/* ── стрічка розділів */
{const r=$('#rail'),p=$('#prev'),n=$('#next'),step=()=>$('.fc',r).offsetWidth+parseFloat(getComputedStyle(r).columnGap);
const upd=()=>{p.disabled=r.scrollLeft<4;n.disabled=r.scrollLeft>r.scrollWidth-r.clientWidth-4};
p.onclick=()=>r.scrollBy({left:-step(),behavior:calm?'auto':'smooth'});n.onclick=()=>r.scrollBy({left:step(),behavior:calm?'auto':'smooth'});
r.addEventListener('scroll',upd,{passive:true});new ResizeObserver(upd).observe(r);
let d=null;r.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)d={x:e.clientX,l:r.scrollLeft,on:false}});
addEventListener('pointermove',e=>{if(!d)return;const k=e.clientX-d.x;if(!d.on&&Math.abs(k)>6){d.on=true;r.classList.add('drag')}if(d.on)r.scrollLeft=d.l-k});
addEventListener('pointerup',e=>{if(!d)return;const g=d;d=null;if(!g.on)return;const s=step(),k=e.clientX-g.x,to=Math.round((r.scrollLeft-k*.25)/s)*s;r.scrollTo({left:to,behavior:calm?'auto':'smooth'});setTimeout(()=>r.classList.remove('drag'),calm?0:420)})}

/* ── полотно: дошку можна трохи посунути, а кожне фото взяти й перекласти окремо */
const lim=(v,m)=>Math.max(-m,Math.min(m,v)),soft=(v,m)=>{const o=Math.abs(v)-m;return o>0?Math.sign(v)*(m+90*(1-1/(o/160+1))):v};
// на телефоні низ екрана перекриває панель браузера: центр рахуємо по видимій частині
const bar=()=>{const p=document.createElement('i');p.style.cssText='position:fixed;visibility:hidden;height:100lvh';document.body.append(p);const l=p.offsetHeight;p.style.height='100svh';const s=p.offsetHeight;p.remove();return Math.max(0,l-s)};
class Canvas{
  constructor(view){
    const s=this.s=$('.stage',view);this.g=$('.gridl',view);this.t=$('.ttl',view);this.wd=$('.world',view);
    this.c=$$('.snap',view).map((el,i)=>({el,X:+el.dataset.x,Y:+el.dataset.y,r:parseFloat(getComputedStyle(el).getPropertyValue('--r')),ox:0,oy:0,vx:0,vy:0,up:0,lean:0,i}));
    this.x=this.y=this.vx=this.vy=this.mx=this.my=this.nx=this.ny=0;this.z=3;this.k=1;this.d=null;this.on=false;
    new ResizeObserver(()=>this.fit()).observe(s);
    s.addEventListener('pointerdown',e=>{if(e.button||this.d)return;const el=e.target.closest('.snap'),a=el&&this.c.find(q=>q.el===el);
      this.skip=Math.hypot(this.vx,this.vy)>2;this.vx=this.vy=0;this.to=null;if(a){a.vx=a.vy=0;if(this.k<1)this.k=1}
      this.d={id:e.pointerId,x:e.clientX,y:e.clientY,ox:a?a.ox:this.x,oy:a?a.oy:this.y,h:[],on:false,a}});
    s.addEventListener('pointermove',e=>{const d=this.d;
      if(!d){if(e.pointerType==='mouse'){const r=s.getBoundingClientRect();this.nx=-((e.clientX-r.left)/r.width-.5)*30;this.ny=-((e.clientY-r.top)/r.height-.5)*22;this.go()}return}
      if(e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(!d.on){if(Math.hypot(dx,dy)<5)return;d.on=true;this.skip=true;this.k=1;try{s.setPointerCapture(d.id)}catch{}s.classList.add('held');if(d.a){d.a.el.style.zIndex=++this.z;d.a.el.classList.add('up')}}
      if(d.a){d.a.ox=d.ox+dx;d.a.oy=d.oy+dy;d.a.pull=lim((e.clientX-(d.lx??e.clientX))*.9,14);d.lx=e.clientX}
      else{this.x=soft(d.ox+dx,this.lx);this.y=soft(d.oy+dy,this.ly)}
      d.h.push([e.timeStamp,e.clientX,e.clientY]);if(d.h.length>8)d.h.shift();this.go()});
    const up=e=>{const d=this.d;if(!d||e.pointerId!==d.id)return;this.d=null;s.classList.remove('held');if(d.a){d.a.el.classList.remove('up');d.a.pull=0}if(!d.on)return;
      const o=d.a||this,h=d.h.filter(q=>e.timeStamp-q[0]<110),a=h[0],b=h[h.length-1];
      if(h.length>1&&b[0]>a[0]){const q=16.7/(b[0]-a[0]);o.vx=lim((b[1]-a[1])*q,d.a?38:70);o.vy=lim((b[2]-a[2])*q,d.a?38:70)}this.go()};
    s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);s.addEventListener('lostpointercapture',e=>{if(e.target===s)up(e)});
    s.addEventListener('pointerleave',()=>{this.nx=this.ny=0;this.go()});
    s.addEventListener('click',e=>{if(this.skip&&e.detail){e.preventDefault();e.stopPropagation()}this.skip=false},true);
    s.addEventListener('dragstart',e=>e.preventDefault());s.addEventListener('contextmenu',e=>{if(e.pointerType==='touch')e.preventDefault()});
    s.addEventListener('wheel',e=>{e.preventDefault();const m=e.deltaMode?20:1;this.vx=this.vy=0;this.to=null;this.x=lim(this.x-(e.shiftKey?e.deltaY:e.deltaX)*m,this.lx);this.y=lim(this.y-(e.shiftKey?0:e.deltaY)*m,this.ly);this.go()},{passive:false});
    s.addEventListener('keydown',e=>{const k={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!k)return;e.preventDefault();const f=this.to||this;this.to={x:lim(f.x+k[0]*120,this.lx),y:lim(f.y+k[1]*120,this.ly)};this.go()});
    s.addEventListener('focusin',e=>{s.scrollLeft=s.scrollTop=0;const a=this.c.find(q=>q.el===e.target);if(a&&a.el.matches(':focus-visible')){this.vx=this.vy=0;this.to={x:lim(-a.x-a.ox,this.lx),y:lim(-a.y-a.oy,this.ly)};this.go()}});
  }
  fit(){const s=this.s,W=s.clientWidth,b=bar(),H=s.clientHeight-b;if(!W)return;this.wd.style.top=H/2+'px';
    const ph=W<700,u=Math.max(.46,Math.min(W/1080,H/900,1.6)),sx=Math.max(u*.72,W/1080),sy=Math.max(u*.92,H/900),t=Math.min(u*1.05,W/850);
    s.style.setProperty('--u',u.toFixed(3));s.style.setProperty('--t',t.toFixed(3));s.style.setProperty('--c',(this.cell=Math.round(90*u))+'px');
    this.c.forEach(a=>{a.x=Math.abs(a.X)>500?Math.sign(a.X)*(315*sx+397*u):a.X*sx;a.y=a.Y*sy+(ph&&a.Y>200?22:0);a.w=a.el.offsetWidth;a.h=a.el.offsetHeight;if(ph&&Math.abs(a.X)<500)a.x=lim(a.x,W/2-a.w/2-9)});
    this.tw=this.t.offsetWidth;this.th=75*t+(ph?16:0);
    // край там, де крайні картки видно повністю; картку не можна закинути далі за край дошки
    this.lx=Math.max(60,315*sx+(397+225)*u-W/2);this.ly=90*sy;this.bx=W/2+this.lx-30*u;this.by=H/2+this.ly-20;this.x=lim(this.x,this.lx);this.y=lim(this.y,this.ly);
    this.gx=(W/2)%this.cell;this.gy=(H/2)%this.cell;this.draw()}
  enter(back){this.x=this.y=this.vx=this.vy=0;this.to=null;this.z=3;this.c.forEach(a=>{a.ox=a.oy=a.vx=a.vy=0;a.el.style.zIndex=''});this.k=back||still?1:0;this.fit();if(this.k)return;
    const im=this.c.map(a=>{const i=$('img',a.el);i.loading='eager';return i.decode().catch(()=>{})}),run=this.run=Symbol();
    Promise.race([Promise.all(im),new Promise(r=>setTimeout(r,250))]).then(()=>{if(this.run===run){this.play=true;this.go()}})}
  go(){if(!this.on){this.on=true;this.last=0;requestAnimationFrame(n=>this.step(n))}}
  step(n){const f=this.last?Math.min(3,(n-this.last)/16.7):1;this.last=n;let live=false;
    if((!this.d||this.d.a)&&this.to){const e=1-Math.pow(.86,f);this.x+=(this.to.x-this.x)*e;this.y+=(this.to.y-this.y)*e;live=Math.abs(this.to.x-this.x)+Math.abs(this.to.y-this.y)>.3;if(!live)this.to=null}
    else if((!this.d||this.d.a)&&(this.vx||this.vy||this.x!==lim(this.x,this.lx)||this.y!==lim(this.y,this.ly))){live=this.axis('x','vx',this.lx,f);live=this.axis('y','vy',this.ly,f)||live}
    const e=1-Math.pow(.9,f);this.mx+=(this.nx-this.mx)*e;this.my+=(this.ny-this.my)*e;if(Math.abs(this.nx-this.mx)+Math.abs(this.ny-this.my)>.1)live=true;
    for(const a of this.c){const held=this.d?.on&&this.d.a===a;
      if(!held&&(a.vx||a.vy)){const q=Math.pow(.92,f);a.ox+=a.vx*f;a.oy+=a.vy*f;a.vx*=q;a.vy*=q;
        const X=a.x+a.ox,Y=a.y+a.oy,bx=this.bx-a.w/2,by=this.by-a.h/2;if(Math.abs(X)>bx&&X*a.vx>0)a.vx*=-.45;if(Math.abs(Y)>by&&Y*a.vy>0)a.vy*=-.45;if(Math.hypot(a.vx,a.vy)<.1)a.vx=a.vy=0;live=true}
      if(!held){const X=a.x+a.ox,Y=a.y+a.oy,bx=Math.max(Math.abs(a.x),this.bx-a.w/2),by=Math.max(Math.abs(a.y),this.by-a.h/2),q=1-Math.pow(.8,f);if(Math.abs(X)>bx+.5){a.ox+=(lim(X,bx)-X)*q;live=true}if(Math.abs(Y)>by+.5){a.oy+=(lim(Y,by)-Y)*q;live=true}}
      const q=1-Math.pow(held?.72:.84,f),l=held?(a.pull||0):lim(a.vx*.5,10);a.up+=((held?1:0)-a.up)*q;a.lean+=(l-a.lean)*q;if(held)a.pull=(a.pull||0)*Math.pow(.86,f);if(a.up>.004||Math.abs(a.lean)>.03||held)live=true;else a.up=a.lean=0}
    if(this.k<1&&this.play){this.k=Math.min(1,this.k+.038*f);live=true;if(this.k===1)this.play=false}
    this.draw();if(live)requestAnimationFrame(q=>this.step(q));else this.on=false}
  // інерція по одній осі: за краєм швидко гасне, і полотно пружно повертається
  axis(p,v,m,f){this[p]+=this[v]*f;const b=lim(this[p],m),o=this[p]-b;this[v]*=Math.pow(o?.6:.95,f);if(o)this[p]=b+o*Math.pow(.86,f);if(Math.abs(this[v])<.08)this[v]=0;if(Math.abs(this[p]-b)<.3)this[p]=b;return !!this[v]||this[p]!==b}
  draw(){if(!this.tw)return;const x=this.x+this.mx,y=this.y+this.my,c=this.cell,m=v=>(v%c+c)%c;
    this.g.style.transform=`translate3d(${m(x+this.gx+c/2).toFixed(1)}px,${m(y+this.gy+c/2).toFixed(1)}px,0)`;
    this.t.style.transform=`translate3d(${(x-this.tw/2).toFixed(1)}px,${(y-this.th).toFixed(1)}px,0)`;
    // фото по черзі «лягають» на дошку
    for(const a of this.c){const p=Math.max(0,Math.min(1,this.k*1.45-a.i*.06)),q=1-Math.pow(1-p,3),d=(1-q);
      a.el.style.opacity=p<1?Math.min(1,p*3).toFixed(2):'';
      a.el.style.transform=`translate3d(${(a.x+a.ox+x-a.w/2).toFixed(1)}px,${(a.y+a.oy+y-a.h/2-d*16).toFixed(1)}px,0) rotate(${(a.r+a.lean+d*(a.i%2?4:-4)).toFixed(2)}deg) scale(${(1+a.up*.07+d*.08).toFixed(3)})`}}
}
/* ── поява під час прокрутки: один раз, трохи раніше, ніж блок зайде в екран */
root.classList.add('js');
const wait=new Set();
const reveal=(e,fast)=>{if(!wait.delete(e))return;io.unobserve(e);if(fast){e.classList.add('now');requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.remove('now')))}e.classList.add('on')};
const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting)reveal(e.target,e.boundingClientRect.top<innerHeight*.5)}),{threshold:.05,rootMargin:'0px 0px 40px 0px'});
const mark=(sel,c)=>$$(sel).forEach(e=>{e.classList.add(c);wait.add(e);io.observe(e)});
// таблиці, картки й підписи з'являються цілком; картинки не ховаємо, лише трохи підсуваємо
mark('.view .pad>.h2,.feed .row .h2,.ex,.intro>p,.insp,.sum>*,.tbl,.steps,.w8,.bio>*,.rail .fc,.field>*','rv');
mark('.dec>.full,.dec .duo,.ba figure,.crabs,.pal,.pat,.phs','rt');
$$('.rail .fc,.bio>*,.field>*,.sum>*').forEach(e=>e.style.setProperty('--dl',Math.min(3,[...e.parentNode.children].indexOf(e))*45+'ms'));
// страховка: усе, що вже на екрані або вище, показуємо одразу
const show=()=>wait.forEach(e=>{const b=e.getBoundingClientRect();if((b.width||b.height)&&b.top<innerHeight)reveal(e,true)});
let sw;addEventListener('scroll',()=>{clearTimeout(sw);sw=setTimeout(show,90)},{passive:true});addEventListener('pageshow',show);addEventListener('resize',show);
/* ── колір під панелями браузера, як у того блоку, що зараз на екрані */
function tint(){const h=cur==='home',c=h?(scrollY<innerHeight*.6?'var(--blue)':'var(--cream)'):cur.startsWith('case-')?'#fff':'var(--cream)';if(tint.c!==c){tint.c=c;document.body.style.setProperty('--bg',c);root.style.background=c}
  if(cur.startsWith('case-'))$('#v-'+cur).classList.toggle('past',scrollY>innerHeight*.5)}
addEventListener('scroll',tint,{passive:true});
/* ── картинки для карток і обкладинок вантажимо заздалегідь, щоб не було порожніх рамок */
addEventListener('load',()=>setTimeout(async()=>{if(navigator.connection?.saveData)return;for(const i of [...$$('.snap img'),...$$('.ci')]){const p=new Image();p.src=i.src;await p.decode().catch(()=>{});i.loading='eager'}},400));
$$('.sec').forEach(v=>v.canvas=new Canvas(v));
if(location.hash&&!$('#v-'+CSS.escape(location.hash.slice(1)))||location.hash==='#home')try{history.replaceState(null,'',clean())}catch{}
route();if(cur==='home')addEventListener('load',()=>{if(cur==='home'&&!touched)go(0,true)});
