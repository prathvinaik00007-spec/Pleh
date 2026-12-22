(() => {
'use strict';
const screens=[...document.querySelectorAll('.screen')],dots=[...document.querySelectorAll('.dot')];
const canvas=document.getElementById('bouquetCanvas'),ctx=canvas.getContext('2d');
const envelope=document.getElementById('envelope'),paper=document.getElementById('paper');
let active='welcome',raf=0,startAt=0,width=1,height=1,dpr=1,stars=[];
const TAU=Math.PI*2;
// Three positions, relative scale, tilt, spin and stagger are taken from FLOWERS in luminous_peonies.py.
const FLOWERS=[{x:.68,y:.25,size:.205,spin:.5,delay:.2},{x:.28,y:.47,size:.19,spin:2.1,delay:.8},{x:.72,y:.68,size:.215,spin:3.6,delay:1.35}];
const LAYERS=[[1,7],[.86,7],[.70,8],[.54,8],[.38,7],[.22,6],[.08,4]],WORDS={petal:'peonylightsilk',stem:'stem',spark:'*+·'};
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
const ease=v=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3);
const rand=seed=>{let n=seed>>>0;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}};
function resize(){const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);width=Math.max(1,r.width);height=Math.max(1,r.height);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const q=rand(23);stars=Array.from({length:Math.max(32,Math.round(width*height/1150))},()=>({x:q()*width,y:q()*height,p:q()*TAU,s:.5+q()*1.2,r:.5+q()*1.1}));}
function stroke(points,color,w,alpha=1){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];ctx.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2)}ctx.lineTo(...points.at(-1));ctx.stroke();ctx.restore()}
function glyph(ch,x,y,size,color,alpha=1,rot=0,blur=5){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=alpha;ctx.font=`700 ${size}px ui-monospace,monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=blur;ctx.fillText(ch,0,0);ctx.restore()}
function bloom(f,cx,cy,r,progress,time,index){if(progress<=0)return;const open=ease(progress),random=rand(23+index*101);let n=0;
 LAYERS.forEach(([layer,count],li)=>{for(let p=0;p<count;p++){const angle=TAU*(p+(li%2)*.5)/count+li*.5+f.spin,reach=r*(.42+.58*layer)*open,half=r*.47*(.65+.35*layer)*open;
 for(let j=0;j<26;j++){const t=j/25,wave=Math.sin(t*12+angle*2+li)*.12+Math.sin(t*25+f.spin)*.04,along=reach*t,spread=half*Math.sin(Math.PI*t)**.75;
 for(const side of [-1,1]){const a=angle+side*(.08+.38*t)+wave,x=cx+Math.cos(angle)*along+Math.cos(a)*spread*.48,y=cy+Math.sin(angle)*along*.72+Math.sin(a)*spread*.48-Math.sin(t*Math.PI)*r*.08,shine=.55+.45*Math.sin(time*1.7+t*8+angle*3+side),ch=WORDS.petal[(n+j*3+(side>0?5:0))%WORDS.petal.length],color=li<2?'#d85d91':li<5?'#f28ab1':'#ffd0e1';glyph(ch,x,y,Math.max(5.2,Math.min(8.6,r*.047))*(.75+.25*shine),color,(.30+.68*open)*(.55+.45*shine),angle+side*.5,5)} }n++}});
 // Fine curled silk filaments and glowing flower centre.
 for(let k=0;k<18;k++){const a=TAU*k/18+f.spin,turn=2.1+(k%5)*.16;ctx.beginPath();for(let j=0;j<=44;j++){const t=j/44,rr=r*(.12+.92*t)*open,x=cx+Math.cos(a+turn*t)*rr,y=cy+Math.sin(a+turn*t)*rr*.68;if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.strokeStyle=k%3?'rgba(255,155,193,.40)':'rgba(255,218,233,.55)';ctx.lineWidth=.55;ctx.stroke()}
 const core=Math.max(3,r*.075*open),g=ctx.createRadialGradient(cx,cy,1,cx,cy,core*2.8);g.addColorStop(0,'rgba(255,238,246,.98)');g.addColorStop(.35,'rgba(255,160,197,.9)');g.addColorStop(1,'rgba(244,82,143,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,core*2.8,0,TAU);ctx.fill();
}
function draw(t){ctx.clearRect(0,0,width,height);ctx.fillStyle='#020405';ctx.fillRect(0,0,width,height);const time=(t-startAt)/1000,cx=width*.5,base=height*.99,scale=Math.min(width/340,height/480,1.25);
 const glow=ctx.createRadialGradient(cx,height*.52,5,cx,height*.52,width*.62);glow.addColorStop(0,'rgba(35,75,48,.25)');glow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
 stars.forEach(s=>{const p=.5+.5*Math.sin(time*s.s+s.p),r=s.r*(.6+p);ctx.fillStyle=`rgba(255,190,216,${.15+p*.65})`;ctx.fillRect(s.x-r/2,s.y-r/2,r,r)});
 FLOWERS.forEach((f,i)=>{const growth=ease((time-f.delay-.15)/3.8);if(!growth)return;const tx=cx+(f.x-.5)*width*.72*growth,ty=height*(.99-(.99-f.y)*growth),mx=cx+(tx-cx)*.35,my=base-(base-ty)*.48;
 const path=[[cx,base],[cx+(mx-cx)*.55,base-(base-my)*.55],[mx,my],[tx,ty]];stroke(path,'#243f2c',Math.max(3,5*scale));stroke(path,'#78946a',Math.max(1,1.35*scale),.8);
 if(growth>.35){const leaf=ease((growth-.35)/.5);ctx.save();ctx.translate(mx,my+height*.08);ctx.rotate(i===1?-.7:.55);ctx.fillStyle=`rgba(69,119,77,${leaf*.85})`;ctx.beginPath();ctx.ellipse(0,0,20*scale*leaf,7*scale*leaf,-.25,0,TAU);ctx.fill();ctx.restore()}
 bloom(f,tx,ty,width*f.size*.54,ease((time-f.delay-1.15)/3),time,i)});
 for(let i=0;i<22;i++){const x=(i*83.7+Math.sin(time*.35+i)*15)%width,y=(i*57.3+time*(7+i%4)*2)%(height+20)-10;glyph(i%4===0?'✧':'.',x,y,i%4===0?10:6,'#f6a9c6',.25+.35*(.5+.5*Math.sin(time+i)),0,5)}
}
const bouquet={start(){cancelAnimationFrame(raf);resize();startAt=performance.now();const frame=t=>{draw(t);raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame)},restart(){this.start()}};
function go(id){const target=document.getElementById(id);if(!target||!target.classList.contains('screen'))return;screens.forEach(s=>s.classList.toggle('active',s===target));active=id;dots.forEach((d,i)=>d.classList.toggle('on',i===screens.indexOf(target)));if(id==='bouquet')bouquet.start();else cancelAnimationFrame(raf)}
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.next)));
envelope.addEventListener('click',()=>{const opened=paper.classList.toggle('open');envelope.classList.toggle('open',opened);envelope.setAttribute('aria-expanded',String(opened));envelope.setAttribute('aria-label',opened?'Close the birthday letter':'Open the birthday letter')});
document.getElementById('replay').addEventListener('click',()=>bouquet.restart());window.addEventListener('resize',()=>{if(active==='bouquet'){resize();draw(performance.now())}});document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(active==='bouquet')bouquet.start()});
})();
