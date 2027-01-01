const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu and current section
const menu=$('.menu'),links=$('#links'),shut=()=>{links.classList.remove('open');menu.setAttribute('aria-expanded',false)};
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',links.classList.toggle('open')));
links.addEventListener('click',shut);addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){shut();menu.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.nav'))shut()});
const here=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('a',links).forEach(a=>{const on=a.hash==='#'+e.target.id;a.classList.toggle('on',on);on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})}),{rootMargin:'-45% 0px -50%'});
$$('section[id]').forEach(s=>here.observe(s));

// Reveal on scroll; anything already passed is shown too
const rev=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.add('in2');rev.unobserve(e.target)}}),{rootMargin:'0px 0px -8%'});
$$('.rv').forEach(e=>rev.observe(e));
$$('.cards .rv,.gal .rv').forEach((e,i)=>{e.style.transitionDelay=(i%2)*90+'ms';e.addEventListener('transitionend',()=>e.style.transitionDelay='',{once:true})});

// Timeline fills as you read
const time=$('.time');let tick=false;
const fill=()=>{tick=false;const r=time.getBoundingClientRect();time.style.setProperty('--p',Math.max(0,Math.min(1,(innerHeight*.62-r.top)/r.height)))};
if(!calm){fill();addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(fill)}},{passive:true})}

// Light follows the pointer on cards
$$('.spot').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.x+'px');c.style.setProperty('--y',e.clientY-r.y+'px')}));

// Project details
const dlg=$('#dlg');let from;
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>{const p=b.closest('.proj');from=b;$('.dh',dlg).replaceChildren($('.th svg',p).cloneNode(true));$('.db',dlg).replaceChildren(...$('.more',p).cloneNode(true).childNodes);dlg.showModal();dlg.scrollTop=0}));
$('.x',dlg).addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});dlg.addEventListener('close',()=>from&&from.focus({preventScroll:true}));

// Contact form: writes an email in the visitor's own email app
const form=$('#form'),rules={nm:v=>v?'':'Enter your name.',em:v=>/^\S+@\S+\.\S+$/.test(v)?'':'Enter an email address, like name@example.com.',ms:v=>v?'':'Write a short message.'};
const test=id=>{const i=$('#'+id),m=rules[id](i.value.trim());$('#'+id+'-e').textContent=m;i.setAttribute('aria-invalid',!!m);i.setAttribute('aria-describedby',id+'-e');return !m};
Object.keys(rules).forEach(id=>$('#'+id).addEventListener('input',()=>{if($('#'+id).getAttribute('aria-invalid')==='true')test(id)}));
form.addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(rules).filter(id=>!test(id));if(bad.length){$('#'+bad[0]).focus();return}
  const v=id=>$('#'+id).value.trim();location.href='mailto:adityasinghstd@gmail.com?subject='+encodeURIComponent('Portfolio message from '+v('nm'))+'&body='+encodeURIComponent(v('ms')+'\n\n'+v('nm')+'\n'+v('em'));
  $('#st').textContent='Your email app should open now. If it doesn’t, write to adityasinghstd@gmail.com.'});

// Silver silk background (small WebGL shader, no library)
{const c=$('#silk'),gl=c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform vec2 r,m;uniform float t;
void main(){vec2 u=(gl_FragCoord.xy-.5*r)/min(r.x,r.y*1.6)*1.6;
vec2 p=mat2(.88,.47,-.47,.88)*u+m*vec2(.05,.04);float s=t*.16;
float w=p.x*2.3+.55*sin(p.y*1.5+s)+.28*sin(p.y*3.1-s*1.3+p.x*1.7)+.12*sin(p.y*5.3+p.x*3.+s*.9);
float a=w*2.2+.9*sin(w*1.3+s*.7),q=w*5.1+1.2*sin(p.y*1.9-s);
float h=.5+.5*sin(a),k=.5+.5*sin(q);float v=.03+.2*pow(h,2.2)+.42*pow(h,11.)+.09*pow(k,3.)*(.35+h)+.16*pow(k,14.)*h;
v*=.62+.38*sin(p.y*1.4+w*.8+s);v*=smoothstep(-1.1,.75,u.x+u.y*.2);
v+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)*.014;gl_FragColor=vec4(vec3(v),1.);}`));
gl.linkProgram(p);if(gl.getProgramParameter(p,gl.LINK_STATUS)){gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(p,n),ur=U('r'),um=U('m'),ut=U('t');let mx=0,my=0,tx=0,ty=0,clock=14,last=0,on=false,seen=true,paused=calm;
const size=()=>{const k=Math.min(1,1100/Math.max(c.clientWidth,c.clientHeight));c.width=c.clientWidth*k;c.height=c.clientHeight*k;gl.viewport(0,0,c.width,c.height)};
const paint=()=>{mx+=(tx-mx)*.04;my+=(ty-my)*.04;gl.uniform2f(ur,c.width,c.height);gl.uniform2f(um,mx,my);gl.uniform1f(ut,clock);gl.drawArrays(gl.TRIANGLES,0,3)};
const run=n=>{if(!seen||paused){on=false;return}clock+=Math.min(.05,(n-last)/1000);last=n;paint();requestAnimationFrame(run)},go=()=>{if(!on&&seen&&!paused){on=true;last=performance.now();requestAnimationFrame(run)}};
size();paint();go();addEventListener('resize',()=>{size();paint()});
new IntersectionObserver(([e])=>{seen=e.isIntersecting;go()}).observe(c);
$('.hero').addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2});
addEventListener('motion',e=>{paused=e.detail;go()});
}else c.remove()}else c.remove()}

// One switch for all continuous motion
$$('.pause').forEach(b=>b.addEventListener('click',()=>{const off=b.getAttribute('aria-pressed')!=='true';$$('.pause').forEach(x=>{x.setAttribute('aria-pressed',off);x.textContent=off?'Play motion':'Pause motion'});dispatchEvent(new CustomEvent('motion',{detail:off}))}));

// Photo card leans toward the pointer
if(!calm&&matchMedia('(hover:hover)').matches){const ph=$('.hero .photo');$('.hero').addEventListener('pointermove',e=>{ph.style.setProperty('--ry',(e.clientX/innerWidth-.5)*16+'deg');ph.style.setProperty('--rx',(.5-e.clientY/innerHeight)*10+'deg')})}

// Achievement numbers count up once
if(!calm){const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,n=parseInt(el.textContent),t0=performance.now();
  const f=t=>{const k=Math.min(1,(t-t0)/1500);el.textContent=Math.round(n*(1-Math.pow(1-k,4)))+'+';if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.6});
  $$('.wins strong').filter(e=>/^\d+\+$/.test(e.textContent)).forEach(e=>co.observe(e))}

// Scroll scene: chrome beads form a chart, an arrow, then a play button
{const c=$('#orbs'),reel=$('.reel'),beats=$$('.beat'),gl=!calm&&c.getContext('webgl',{antialias:false,alpha:false});
const plain=()=>document.documentElement.classList.add('noreel');
if(!gl)plain();else{
const N=innerWidth<700?2600:5200,R=Math.random,shapes=[[],[],[],[]],seed=[];
const box=(x0,x1,y0,y1,z)=>{const w=x1-x0,h=y1-y0,d=2*z,A=[h*d,w*d,w*h],s=R()*(2*A[0]+A[1]+2*A[2]),q=R()<.5?0:1;if(s<2*A[0])return[q?x0:x1,y0+R()*h,(R()-.5)*d];if(s<2*A[0]+A[1])return[x0+R()*w,y1,(R()-.5)*d];return[x0+R()*w,y0+R()*h,q?z:-z]};
const hs=[.5,.85,.7,1.2,1.5,2.05],hsum=hs.reduce((a,b)=>a+b+.15,0);
const inside=(p,x,y)=>{let o=false;for(let i=0,k=p.length-1;i<p.length;k=i++)if((p[i][1]>y)!==(p[k][1]>y)&&x<(p[k][0]-p[i][0])*(y-p[i][1])/(p[k][1]-p[i][1])+p[i][0])o=!o;return o};
// outline points give crisp edges, filled faces give body
const solid=(p,z)=>{if(R()<.45){const L=p.map((a,i)=>{const b=p[(i+1)%p.length];return Math.hypot(b[0]-a[0],b[1]-a[1])});let s=R()*L.reduce((a,b)=>a+b),i=0;while(s>L[i])s-=L[i++];const a=p[i],b=p[(i+1)%p.length],k=s/L[i];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,(R()-.5)*2*z]}let x,y;do{x=R()*3-1.5;y=R()*3-1.5}while(!inside(p,x,y));return[x,y,R()<.5?z:-z]};
const arrow=[[-1.3,-.82],[-.45,.03],[-.05,-.37],[.63,.31],[.3,.64],[1.3,1.0],[.94,0],[.93,.01],[-.05,-.97],[-.45,-.57],[-1,-1.12]],tri=[[-.36,-.6],[-.36,.6],[.66,0]];
for(let i=0;i<N;i++){
 shapes[0].push((R()-.5)*6.4,(R()-.5)*4.2,(R()-.5)*4);
 let s=R()*hsum,b=0;while(b<5&&s>hs[b]+.15)s-=hs[b++]+.15;const x=-1.32+b*.48;shapes[1].push(...box(x,x+.31,-1.05,-1.05+hs[b],.13));
 shapes[2].push(...solid(arrow,.2));
 if(R()<.62){const a=R()*6.2832,f=R()*6.2832,q=1.22+.14*Math.cos(f);shapes[3].push(q*Math.cos(a),q*Math.sin(a),.14*Math.sin(f))}else shapes[3].push(...solid(tri,.16));
 seed.push(R(),R(),R())}
const sh=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o},p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,`attribute vec3 a0,a1,a2,a3,sd;uniform float g,t,px,wide;uniform vec2 r,m;varying float vz,vs;
float k(float x){return smoothstep(0.,1.,clamp(x*1.6-sd.x*.6,0.,1.));}
void main(){float A=k(g),B=k(g-1.),C=k(g-2.);vec3 q=mix(mix(mix(a0,a1,A),a2,B),a3,C);
q.x+=wide*(1.-A)*2.1;float fly=sin(3.1416*B)+sin(3.1416*C);vec3 d=sd-.5;q+=d*fly*1.5+vec3(sin(q.y*2.+t),cos(q.x*2.+t),sin(q.x+t))*fly*.16;
q+=vec3(sin(t*.5+sd.y*40.),cos(t*.43+sd.z*40.),sin(t*.37+sd.x*40.))*mix(.14,.006,A);
float w=-.42+m.x*.35+.16*sin(t*.35)+(B+C)*.16,e=.12-m.y*.2;q.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*q.xz;q.yz=mat2(cos(e),-sin(e),sin(e),cos(e))*q.yz;
float z=5.2-q.z,f=wide>.5?min(2.5,r.x/r.y*1.5):2.35*min(1.,r.x/r.y*1.34);vec2 o=wide>.5?vec2(.46,0.):vec2(0.,.3);
vec2 s=q.xy*f/z;gl_Position=vec4(s.x*r.y/r.x+o.x,s.y+o.y,(z-5.2)/5.,1.);vz=z;vs=sd.y;gl_PointSize=px*(.65+sd.z*.75)*5.2/z;}`));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying float vz,vs;void main(){vec2 c=gl_PointCoord*2.-1.;float d=dot(c,c);if(d>1.)discard;vec3 n=vec3(c.x,-c.y,sqrt(1.-d));
float l=max(dot(n,normalize(vec3(-.45,.75,.55))),0.),v=.07+l*l*.72+pow(l,14.)*1.1+smoothstep(.1,.0,abs(n.y+.25))*.24+pow(1.-n.z,3.)*.3;v*=.65+vs*.5;v*=smoothstep(7.6,4.,vz);gl_FragColor=vec4(vec3(v+.035),1.);}`));
gl.linkProgram(p);
if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(p));plain()}else{gl.useProgram(p);
[...shapes,seed].forEach((d,i)=>{const l=gl.getAttribLocation(p,['a0','a1','a2','a3','sd'][i]);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)});
gl.enable(gl.DEPTH_TEST);gl.clearColor(.0353,.0353,.0353,1);
const U={};['g','t','px','wide','r','m'].forEach(n=>U[n]=gl.getUniformLocation(p,n));
let g=0,clock=0,last=0,on=false,seen=false,off=false,mx=0,my=0,tx=0,ty=0;
const goal=()=>{const b=reel.getBoundingClientRect(),q=Math.max(0,Math.min(.9999,-b.top/(b.height-innerHeight)))*3,i=Math.floor(q),f=Math.max(0,Math.min(1,(q-i-.05)/.6));
 beats.forEach((e,n)=>{e.classList.toggle('on',n===i);e.classList.toggle('past',n<i)});return i+f*f*(3-2*f)};
const size=()=>{const d=Math.min(devicePixelRatio||1,1.75);c.width=c.clientWidth*d;c.height=c.clientHeight*d;gl.viewport(0,0,c.width,c.height);gl.uniform2f(U.r,c.width,c.height);const wide=innerWidth>900;gl.uniform1f(U.wide,wide?1:0);gl.uniform1f(U.px,Math.max(3,c.height*(wide?.0125:.0085)))};
const paint=()=>{gl.uniform1f(U.g,g);gl.uniform1f(U.t,clock);gl.uniform2f(U.m,mx,my);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,N)};
const run=n=>{if(!seen){on=false;return}const dt=Math.min(.05,(n-last)/1000);last=n;if(!off)clock+=dt;const to=goal();g+=(to-g)*Math.min(1,dt*7);mx+=(tx-mx)*.05;my+=(ty-my)*.05;paint();requestAnimationFrame(run)};
size();paint();addEventListener('resize',()=>{size();paint()});
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen&&!on){on=true;last=performance.now();requestAnimationFrame(run)}}).observe(reel);
reel.addEventListener('pointermove',e=>{if(off)return;tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2});
addEventListener('motion',e=>off=e.detail);
}}}
