const $=id=>document.getElementById(id), T=THREE, V=T.Vector3
const colors='ff5017 ffc427 c5fa37 16895a 00c4bb 3572f9 693ceb c77aff ff7cb0 cb1637 754835 c7a47b fffdf6 e5e1d6 a8abad 62646a 282832 111114'.split(' ').map(c=>'#'+c)
const names=['Upper','Overlay','Lining','Laces','Midsole','Tread'], finishes=['Mesh','Suede','Smooth']
const initial=()=>({model:0,c:[0,17,16,13,13,17].map(i=>colors[i]),f:[0,1,0,0,2,2]})
let state=initial(),part=0,historyStack=[],yaw=.43,pitch=.34,zoom=1
try{state=JSON.parse(localStorage.vndlzm)||state}catch{}
const canvas=document.querySelector('canvas'),scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.1,100)
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
scene.add(new T.HemisphereLight(0xffffff,0xe3dfdc,1.65))
for(let [x,y,z,n] of [[-3,6,4,2],[2,3,-4,1.45]]){
 let l=new T.DirectionalLight(0xffffff,n);l.position.set(x,y,z);scene.add(l)
}
function texture(draw){
 let c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'))
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const grain=texture(g=>{for(let i=0;i<65536;i++){g.fillStyle='hsl(0 0% '+(65+35*Math.random())+'%)';g.fillRect(i%256,i>>8,1,1)}})
const mesh=texture(g=>{g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='#666';for(let i=0;i<256;i+=8)for(let j=0;j<256;j+=8){g.beginPath();g.ellipse(i+(j%16?2:6),j+4,2,3,.35,0,7);g.fill()}})
mesh.repeat.set(5,2);grain.repeat.set(3,2)
const shadow=texture(g=>{let r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'#15110eee');r.addColorStop(.66,'#17131066');r.addColorStop(1,'#17131000');g.fillStyle=r;g.fillRect(0,0,256,256)})
let floor=new T.Mesh(new T.PlaneGeometry(8.1,3.4),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
floor.rotation.x=-Math.PI/2;scene.add(floor)
let shoe=new T.Group();scene.add(shoe)
const mats=names.map(()=>new T.MeshStandardMaterial({side:T.DoubleSide})),metal=new T.MeshStandardMaterial({color:0x888888,metalness:.6})
function add(geo,m){
 let obj=new T.Mesh(geo,mats[m]||m);shoe.add(obj);return obj
}
function sheet(m,fn,n=80,k=24){
 let pos=[],uv=[],idx=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
 let a=pos.length/3;pos.push(...fn(i/n,j/k));uv.push(i/n,j/k)
 if(i*j)idx.push(a-n-2,a-1,a,a-n-2,a,a-n-1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();add(geo,m)
}
function cord(m,fn,r,n=40){
 let pts=Array.from({length:n+1},(_,i)=>new V(...fn(i/n)))
 add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,8),m)
}
const {sin,cos,PI,exp,sqrt}=Math, sq=x=>x*x
function build(){
 shoe.children.forEach(o=>o.geometry.dispose());shoe.clear()
 const thick=state.model===1?.37:0, H=.58+thick
 const width=x=>Math.sqrt(Math.max(0,1-(x/3)**6))*(.87+.19*exp(-sq((x+1.6)/1.15))-.09*exp(-sq((x-.9)/.85)))
 const lift=x=>.28*exp(-sq((x+3)/.72))+.09*exp(-sq((x-3)/.5))
 const ring=(u,r,h)=>{let a=u*2*PI,x=3*cos(a);return [x*r,lift(x)+h,width(x)*Math.sign(sin(a))*r]}
 function band(m,profile){
 for(let j=1;j<profile.length;j++){
 let [r,h]=profile[j-1],[s,y]=profile[j]
 sheet(m,(u,v)=>ring(u,r+(s-r)*v,h+(y-h)*v),180,2)
 }}
 band(5,[[0,.08],[.98,.08],[1.01,.14],[1.01,.21]])
 band(4,[[1.01,.21],[1.022,.26],[1.018,H-.05],[1,H],[.95,H+.03]])
 band(2,[[.95,H+.03],[.92,H+.09],[.86,H+.045],[0,H+.015]])
 for(let h of [.29,H-.07])cord(4,u=>ring(u,1.02,h),.013,180)
 for(let x=-2.86;x<2.96;x+=.19){
 let o=add(new T.BoxGeometry(.135,.145,width(x)*1.95),5);o.position.set(x,lift(x)+.08,0)
 }
 const end=a=>.37+1.12*sq(sin(a)),top=x=>.62+.85*exp(-sq((x-.12)/1.13))
 function skin(x,a,r=0){
 let t=Math.min(1,Math.max(0,(x+2.94)/.68)),q=sqrt(1-sq(1-t))
 return [x,H+lift(x)+(q*top(x)+r)*cos(a)+.018,(width(x)*.95+r)*sin(a)]
 }
 const angle=v=>(v-.5)*PI
 sheet(0,(u,v)=>skin(-2.94+(end(angle(v))+2.94)*u,angle(v)),100,60)
 const edge=u=>skin(end(angle(u)),angle(u),.008)
 cord(2,edge,.094,100)
 sheet(2,(u,v)=>skin(end(angle(v))-.19*u,angle(v),.027))
 sheet(1,(u,v)=>skin(-2.94+u*(.51+.45*sq(sin(angle(v)))),angle(v),.036))
 cord(3,u=>skin(-2.47+.45*sq(sin(angle(u))),angle(u),.043),.009,80)
 for(let sign of [-1,1]){
 const side=(x,a,r)=>skin(x,a*sign,r)
 sheet(1,(u,v)=>{let a=.55+v*1.02;return side(-1.47+.99*v+u*(.55+.29*sin(PI*v)),a,.043)})
 sheet(1,(u,v)=>{let a=.83+v*.74;return side(end(a)-.22-u*(.25+.36*v),a,.04)})
 for(let j=0;j<2;j++)sheet(4,(u,v)=>side(-.11+j*.29+.55*v+.135*u,.9+.54*v,.061))
 if(state.model!==2)sheet(1,(u,v)=>side(-1.55+1.77*u,.4+.25*v,.055))
 }
 if(state.model!==2)for(let j=0;j<6;j++){
 let x=-1.38+.285*j
 for(let sign of [-1,1]){
 let o=add(new T.TorusGeometry(.074,.021,8,20),metal)
 o.position.set(...skin(x,.515*sign,.078));o.rotation.x=PI/2+.515*sign
 cord(3,u=>skin(x+sign*.09*cos(PI*u),(u-.5)*1.04,.099+.055*sin(PI*u)+(sign+1)*.023),.045)
 }}
}
function render(){
 let aspect=canvas.clientWidth/canvas.clientHeight,s=Math.max(3.9/aspect,2.18)/zoom
 Object.assign(camera,{left:-s*aspect,right:s*aspect,top:s,bottom:-s})
 camera.updateProjectionMatrix()
 camera.position.set(-12*sin(yaw)*cos(pitch),1+12*sin(pitch),12*cos(yaw)*cos(pitch));camera.lookAt(0,1,0);renderer.render(scene,camera)
}
new ResizeObserver(()=>{renderer.setSize(canvas.parentElement.clientWidth,canvas.parentElement.clientHeight,false);canvas.style.width=canvas.style.height='100%';render()}).observe(canvas.parentElement)
function buttons(id,items,action){
 items.forEach((s,i)=>{let b=document.createElement('button');b.onclick=()=>action(i);b.title=s;b.setAttribute('aria-label',s)
 if(id==='swatches')b.style.background=s;else b.textContent=s
 $(id).append(b)})
}
function mark(id,i){Array.from($(id).children).forEach((el,j)=>{el.classList.toggle('on',i===j);el.setAttribute('aria-pressed',i===j)})}
function sync(){
 $('model').selectedIndex=state.model
 document.querySelector('h1').textContent=$('model').value
 $('parts').children[3].disabled=state.model===2
 if(state.model===2&&part===3)part=0
 mark('parts',part);mark('finish',state.f[part]);mark('swatches',colors.indexOf(state.c[part]))
 $('hex').textContent=$('picker').value=state.c[part];$('undo').disabled=!historyStack.length
 mats.forEach((m,i)=>{m.color.set(state.c[i]);m.map=m.bumpMap=[mesh,grain,null][state.f[i]];m.bumpScale=.012;m.roughness=[.84,1,.39][state.f[i]];m.needsUpdate=true})
 try{localStorage.vndlzm=JSON.stringify(state)}catch{}
 render()
}
function change(fn){historyStack.push(structuredClone(state));if(historyStack.length>80)historyStack.shift();let prev=state.model;fn();if(prev!==state.model)build();sync()}
buttons('parts',names,i=>{part=i;sync()})
buttons('finish',finishes,i=>change(()=>state.f[part]=i))
buttons('swatches',colors,i=>change(()=>state.c[part]=colors[i]))
buttons('views',['3D','Side','Top'],i=>{[yaw,pitch]=[[.43,.34],[0,.04],[0,1.57]][i];zoom=1;mark('views',i);render()})
mark('views',0)
$('undo').onclick=()=>{state=historyStack.pop();build();sync()}
$('reset').onclick=()=>change(()=>{state=initial();part=0;$('views').firstChild.click()})
$('model').onchange=e=>change(()=>state.model=e.target.selectedIndex)
$('picker').onchange=e=>change(()=>state.c[part]=e.target.value)
$('mix').onclick=()=>change(()=>{let a=colors[Math.floor(Math.random()*12)],b=colors[12+Math.floor(Math.random()*6)];state.c=Math.random()<.5?[a,b,colors[17],b,colors[13],colors[17]]:[b,colors[16],b,a,b,a]})
$('plus').onclick=()=>{zoom=Math.min(2,zoom+.15);render()}
$('minus').onclick=()=>{zoom=Math.max(.6,zoom-.15);render()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);let x=e.clientX,y=e.clientY
 canvas.onpointermove=f=>{if(!canvas.hasPointerCapture(f.pointerId))return
 yaw+=(f.clientX-x)*.012;pitch=Math.max(.01,Math.min(1.57,pitch+(f.clientY-y)*.01));x=f.clientX;y=f.clientY;mark('views',-1);render()}}
$('save').onclick=()=>{
 let ratio=renderer.getPixelRatio(),w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setPixelRatio(2048/w);render()
 let out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height
 let ctx=out.getContext('2d');ctx.fillStyle='#f1f1ee';ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(canvas,0,0)
 ctx.fillStyle='#171717';ctx.font='italic 900 48px Arial';ctx.fillText('VNDLZM   /   '+$('model').value.toUpperCase(),60,90)
 state.c.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(60+i*88,out.height-105,80,48)})
 let a=document.createElement('a');a.href=out.toDataURL();a.download='VNDLZM-'+state.model+'.png';a.click()
 renderer.setPixelRatio(ratio);render()
}
build();sync()
