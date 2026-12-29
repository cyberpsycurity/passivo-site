/* Passivo: golden-hour sun rays in the header, card glow and reveal on scroll. */
{
const top=document.querySelector("header.top");
const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const track=matchMedia("(pointer: fine) and (min-width: 701px)").matches&&!rm;
if(top){
 const cv=document.createElement("canvas");cv.className="fx";cv.setAttribute("aria-hidden","true");top.insertBefore(cv,top.firstChild);
 const c=cv.getContext("2d");
 let W=0,H=0,tx=null,ty=null,last=-1e9,run=false,inView=true,fr=0,nudge=0,ang=null;
 const size=()=>{W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.max(1,Math.round(W));cv.height=Math.max(1,Math.round(H))};
 const small=()=>W<701;
 // glints on the water: fixed random points in a strip near the horizon
 const G=Array.from({length:70},(_,i)=>({x:Math.random(),y:Math.random(),p:Math.random()*6.28,s:.6+Math.random()*1.4,k:.6+Math.random()}));
 const horizon=()=>H*(small()?.70:.68);
 const glints=(t,cx,boost)=>{const hy=horizon();for(const g of G){const y=hy+g.y*H*.12,x=g.x*W,near=Math.max(0,1-Math.abs(x-cx)/(W*.35));
   const a=(.08+.5*near*boost)*(.5+.5*Math.sin(g.p+t/700*g.k));if(a<.02)continue;c.save();c.translate(x,y);c.scale(2.6,.5);
   const r=g.s*(2+near*3),gr=c.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,"rgba(255,244,228,"+a+")");gr.addColorStop(1,"rgba(255,244,228,0)");c.fillStyle=gr;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore()}};
 const lean=(ox,oy,base)=>{const r=cv.getBoundingClientRect(),idle=!track||tx===null||performance.now()-last>4000;
   if(!idle){const a=Math.atan2(tx-(r.left+ox),(r.top+oy)-ty)*180/Math.PI,nd=Math.max(-8,Math.min(8,(a-base)*.25));nudge+=(nd-nudge)*.01}else nudge*=.995;return nudge};
 const wedge=(ox,oy,deg,len,half,col,a0,a1)=>{const r=deg*Math.PI/180,ex=ox+Math.sin(r)*len,ey=oy-Math.cos(r)*len,gr=c.createLinearGradient(ox,oy,ex,ey);
   gr.addColorStop(0,"rgba("+col+","+a0+")");gr.addColorStop(.55,"rgba("+col+","+a1+")");gr.addColorStop(1,"rgba("+col+",0)");c.fillStyle=gr;
   for(const s of[1,.66,.36]){const t=Math.tan(half*s*Math.PI/180)*len,px=Math.cos(r)*t,py=Math.sin(r)*t;c.beginPath();c.moveTo(ox,oy);c.lineTo(ex-px,ey-py);c.lineTo(ex+px,ey+py);c.closePath();c.globalAlpha=.45;c.fill()}c.globalAlpha=1;return[ex,ey]};
 const glow=(x,y,rad,col,a,sq)=>{c.save();c.translate(x,y);c.scale(1,sq||1);const g=c.createRadialGradient(0,0,0,0,0,rad);g.addColorStop(0,"rgba("+col+","+a+")");g.addColorStop(.45,"rgba("+col+","+a*.4+")");g.addColorStop(1,"rgba("+col+",0)");c.fillStyle=g;c.beginPath();c.arc(0,0,rad,0,7);c.fill();c.restore()};
 // SUN: low golden-hour sun on the horizon, soft rays fanning into the dusk, glints on the water below it
 const sun=t=>{const ox=W*(small()?.7:.74),oy=horizon(),len=Math.hypot(W,H)*.95,n=small()?7:11,drift=rm?0:Math.sin(t/26000)*4,nd=lean(ox,oy,0);
   for(let i=0;i<n;i++){const base=-78+i*(156/(n-1)),wob=rm?0:Math.sin(t/(17000+i*1300)+i*1.7)*2.2;wedge(ox,oy,base+drift+wob+nd*(1-Math.abs(base)/90),len,small()?3.2:2.4,"246,210,180",.10,.045)}
   glow(ox,oy,W*.42,"240,170,120",.22,.55);glow(ox,oy,W*.12,"255,232,205",.55,1);glow(ox,oy,W*.035,"255,248,236",.9,1);
   glints(t,ox,1)};
 const draw=t=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation="lighter";sun(t)};
 const loop=t=>{if(!run)return;if(++fr%2===0)draw(t);requestAnimationFrame(loop)};
 const go=()=>{if(rm){draw(0);return}const want=inView&&!document.hidden;if(want&&!run){run=true;requestAnimationFrame(loop)}else if(!want)run=false};
 size();addEventListener("resize",()=>{size();if(rm)draw(0)});
 if("ResizeObserver" in window)new ResizeObserver(()=>{size();if(rm)draw(0)}).observe(top);
 if("IntersectionObserver" in window)new IntersectionObserver(es=>{inView=es.some(e=>e.isIntersecting);go()}).observe(cv);
 document.addEventListener("visibilitychange",go);go();
 if(track)addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const r=cv.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom){tx=null;return}tx=e.clientX;ty=e.clientY;last=performance.now()},{passive:true});
}
// glow that follows the pointer on cards
for(const el of document.querySelectorAll(".card"))el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect();el.style.setProperty("--mx",(e.clientX-r.left)+"px");el.style.setProperty("--my",(e.clientY-r.top)+"px")},{passive:true});
// reveal sections as they scroll in
if("IntersectionObserver" in window&&!rm){document.documentElement.classList.add("jsrv");const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}},{threshold:.12});for(const el of document.querySelectorAll(".rv"))io.observe(el)}
}
