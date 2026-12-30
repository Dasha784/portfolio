const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=false;
const views=$$('.view');let cur='home',from='roboty',homeY=0;

/* ── плавна прокрутка колесом і по кнопках */
const lenis=window.Lenis?new Lenis({respectReducedMotion:false,lerp:.11,wheelMultiplier:1.05,prevent:n=>!!n.closest?.('.stage,.sec aside,#menu')}):null;
if(lenis){const tick=t=>{lenis.raf(t);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function go(y,fast){y=Math.max(0,Math.min(y,document.documentElement.scrollHeight-innerHeight));
  if(!lenis){scrollTo({top:y,behavior:fast?'auto':'smooth'});return}
  lenis.resize();lenis.scrollTo(y,fast?{immediate:true,force:true}:{duration:Math.min(1.5,.75+Math.abs(y-scrollY)/6000),easing:ease,force:true})}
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
    views.forEach(x=>{x.hidden=x!==v;x.classList.remove('out')});cur=name;
    if(name.startsWith('case-'))$('.back',v).href='#'+from;
    const h=$('h1',v);document.title=(name==='home'?'':h.textContent+' · ')+'Дар’я Шерстюк. Портфоліо';
  }
  if(name==='home'){const a=id!=='home'&&document.getElementById(id);go(back&&change?homeY:a?a.getBoundingClientRect().top+scrollY:0,change)}
  else go(0,true);
  if(change&&v.canvas)v.canvas.enter();
}
let busy=false,touched=false;['pointerdown','wheel','keydown','touchstart'].forEach(n=>addEventListener(n,()=>touched=true,{passive:true,once:true}));
function open(h){const t=h.slice(1),v=$('#v-'+CSS.escape(t)),next=v?t:'home';
  const run=()=>{busy=false;const same=next===cur&&next==='home';try{if(!same)history.pushState(null,'',next==='home'?clean():h)}catch{}route(false,t)};
  if(next===cur){run();return}
  if(busy)return;busy=true;$('#v-'+CSS.escape(cur)).classList.add('out');setTimeout(run,170)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();open(a.getAttribute('href'))});
addEventListener('popstate',()=>route(true));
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

/* ── полотно: ліва частина стоїть, синя трохи їздить і м’яко зупиняється біля країв */
const lim=(v,m)=>Math.max(-m,Math.min(m,v)),soft=(v,m)=>{const o=Math.abs(v)-m;return o>0?Math.sign(v)*(m+90*(1-1/(o/160+1))):v};
class Canvas{
  constructor(view){
    const s=this.s=$('.stage',view);this.g=$('.gridl',view);this.t=$('.ttl',view);
    this.c=$$('.snap',view).map(el=>({el,X:+el.dataset.x,Y:+el.dataset.y,r:getComputedStyle(el).getPropertyValue('--r').trim()}));
    this.x=this.y=this.vx=this.vy=this.mx=this.my=this.nx=this.ny=0;this.k=1;this.d=null;this.on=false;
    new ResizeObserver(()=>this.fit()).observe(s);
    s.addEventListener('pointerdown',e=>{if(e.button||this.d)return;
      this.skip=Math.hypot(this.vx,this.vy)>2;this.vx=this.vy=0;this.to=null;this.d={id:e.pointerId,x:e.clientX,y:e.clientY,ox:this.x,oy:this.y,h:[],on:false}});
    s.addEventListener('pointermove',e=>{const d=this.d;
      if(!d){if(e.pointerType==='mouse'&&!calm){const r=s.getBoundingClientRect();this.nx=-((e.clientX-r.left)/r.width-.5)*30;this.ny=-((e.clientY-r.top)/r.height-.5)*22;this.go()}return}
      if(e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(!d.on){if(Math.hypot(dx,dy)<5)return;d.on=true;this.skip=true;try{s.setPointerCapture(d.id)}catch{}s.classList.add('held','moved');this.k=1}
      this.x=soft(d.ox+dx,this.lx);this.y=soft(d.oy+dy,this.ly);d.h.push([e.timeStamp,e.clientX,e.clientY]);if(d.h.length>8)d.h.shift();this.go()});
    const up=e=>{const d=this.d;if(!d||e.pointerId!==d.id)return;this.d=null;s.classList.remove('held');if(!d.on)return;if(calm){this.x=lim(this.x,this.lx);this.y=lim(this.y,this.ly);this.go();return}
      const h=d.h.filter(q=>e.timeStamp-q[0]<110),a=h[0],b=h[h.length-1];
      if(h.length>1&&b[0]>a[0]){const q=16.7/(b[0]-a[0]),m=70;this.vx=Math.max(-m,Math.min(m,(b[1]-a[1])*q));this.vy=Math.max(-m,Math.min(m,(b[2]-a[2])*q))}this.go()};
    s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);s.addEventListener('lostpointercapture',e=>{if(e.target===s)up(e)});
    s.addEventListener('pointerleave',()=>{this.nx=this.ny=0;this.go()});
    s.addEventListener('click',e=>{if(this.skip&&e.detail){e.preventDefault();e.stopPropagation()}this.skip=false},true);
    s.addEventListener('dragstart',e=>e.preventDefault());
    s.addEventListener('wheel',e=>{e.preventDefault();s.classList.add('moved');const m=e.deltaMode?20:1;this.vx=this.vy=0;this.to=null;this.x=lim(this.x-(e.shiftKey?e.deltaY:e.deltaX)*m,this.lx);this.y=lim(this.y-(e.shiftKey?0:e.deltaY)*m,this.ly);this.go()},{passive:false});
    s.addEventListener('keydown',e=>{const k={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!k)return;e.preventDefault();s.classList.add('moved');const f=this.to||this;this.to={x:lim(f.x+k[0]*120,this.lx),y:lim(f.y+k[1]*120,this.ly)};this.go()});
    s.addEventListener('focusin',e=>{s.scrollLeft=s.scrollTop=0;const a=this.c.find(q=>q.el===e.target);if(a&&a.el.matches(':focus-visible')){this.vx=this.vy=0;this.to={x:lim(-a.x,this.lx),y:lim(-a.y,this.ly)};this.go()}});
  }
  fit(){const s=this.s,W=s.clientWidth,H=s.clientHeight;if(!W)return;
    const u=Math.max(.46,Math.min(W/1080,H/900,1.6)),sx=Math.max(u*.72,W/1080),sy=Math.max(u*.92,H/900),t=Math.min(u*1.05,W/850);
    s.style.setProperty('--u',u.toFixed(3));s.style.setProperty('--t',t.toFixed(3));s.style.setProperty('--c',(this.cell=Math.round(90*u))+'px');
    this.c.forEach(a=>{a.x=Math.abs(a.X)>500?Math.sign(a.X)*(315*sx+397*u):a.X*sx;a.y=a.Y*sy;a.w=a.el.offsetWidth;a.h=a.el.offsetHeight});
    this.tw=this.t.offsetWidth;this.th=75*t;
    // край там, де крайні картки видно повністю
    this.lx=Math.max(60,315*sx+(397+225)*u-W/2);this.ly=90*sy;this.x=lim(this.x,this.lx);this.y=lim(this.y,this.ly);
    this.gx=(W/2)%this.cell;this.gy=(H/2)%this.cell;this.draw()}
  enter(){this.x=this.y=this.vx=this.vy=0;this.to=null;this.fit();this.k=calm?1:0;this.draw();this.go()}
  go(){if(!this.on){this.on=true;this.last=0;requestAnimationFrame(n=>this.step(n))}}
  step(n){const f=this.last?Math.min(3,(n-this.last)/16.7):1;this.last=n;let live=false;
    if(!this.d&&this.to){const e=calm?1:1-Math.pow(.86,f);this.x+=(this.to.x-this.x)*e;this.y+=(this.to.y-this.y)*e;live=Math.abs(this.to.x-this.x)+Math.abs(this.to.y-this.y)>.3;if(!live)this.to=null}
    else if(!this.d&&(this.vx||this.vy||this.x!==lim(this.x,this.lx)||this.y!==lim(this.y,this.ly))){live=this.axis('x','vx',this.lx,f);live=this.axis('y','vy',this.ly,f)||live}
    const e=1-Math.pow(.9,f);this.mx+=(this.nx-this.mx)*e;this.my+=(this.ny-this.my)*e;if(Math.abs(this.nx-this.mx)+Math.abs(this.ny-this.my)>.1)live=true;
    if(this.k<1){this.k=Math.min(1,this.k+.022*f);live=true}
    this.draw();if(live)requestAnimationFrame(q=>this.step(q));else this.on=false}
  // інерція по одній осі: за краєм швидко гасне, і полотно пружно повертається
  axis(p,v,m,f){this[p]+=this[v]*f;const b=lim(this[p],m),o=this[p]-b;this[v]*=Math.pow(o?.6:.95,f);if(o)this[p]=b+o*Math.pow(.86,f);if(Math.abs(this[v])<.08)this[v]=0;if(Math.abs(this[p]-b)<.3)this[p]=b;return !!this[v]||this[p]!==b}
  draw(){if(!this.tw)return;const x=this.x+this.mx,y=this.y+this.my,c=this.cell;
    this.g.style.transform=`translate3d(${((x+this.gx+c/2)%c).toFixed(1)}px,${((y+this.gy+c/2)%c).toFixed(1)}px,0)`;
    this.t.style.transform=`translate3d(${(x-this.tw/2).toFixed(1)}px,${(y-this.th).toFixed(1)}px,0)`;
    this.c.forEach((a,i)=>{const p=Math.max(0,Math.min(1,this.k*1.5-i*.06)),q=1-Math.pow(1-p,4);
      a.el.style.transform=`translate3d(${(a.x*q+x-a.w/2).toFixed(1)}px,${(a.y*q+y-a.h/2).toFixed(1)}px,0) rotate(${a.r})`})}
}
$$('.sec').forEach(v=>v.canvas=new Canvas(v));
if(location.hash&&!$('#v-'+CSS.escape(location.hash.slice(1)))||location.hash==='#home')try{history.replaceState(null,'',clean())}catch{}
route();if(cur==='home')addEventListener('load',()=>{if(cur==='home'&&!touched)go(0,true)});
