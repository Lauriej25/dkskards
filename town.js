// Original Collector Town movement and pixel-art renderer, restored for the Viewing Room.
// All rooms use the same published catalogue and destinations as the main site.
import { boot } from './app.js';
import { forSale, isGraded, gradeText, fmtAUD } from './config.js';
import { smallFront } from './slab.js';
import { STAMPS, stamp, read as readLogbook, visit, clearNews } from './logbook.js';

const cfg = await boot('town');
// What changed since this browser's last visit lights that building's windows.
const town = visit(cfg), news = town.news;
const canvas=document.querySelector('#town'),ctx=canvas.getContext('2d'),dialog=document.querySelector('#room');
const player={x:745,y:560,dir:'down',step:0},camera={x:0,y:0};let scene='town',keys=new Set(),last=0,origin=null,path=[],arrival=null,target=null,nearby=null,returnPoint={x:745,y:560};
const shops=[{x:220,y:190,w:230,h:170,name:'CARD SHOP',sub:'GRADED · SINGLES · SEALED',key:'buy',colour:'#c9d8de',roof:'#6d8395'},{x:970,y:180,w:230,h:170,name:'MARKET HALL',sub:'MARKET · GRADES',key:'sell',colour:'#f2cf8d',roof:'#a17b5d'},{x:230,y:680,w:230,h:165,name:'CARD HUNT LODGE',sub:'FIND YOUR NEXT CARD',key:'trade',colour:'#c5dfb3',roof:'#6e8b74'},{x:990,y:680,w:230,h:165,name:'COLLECTOR CLUB',sub:'MEMBERS · SERVICES',key:'enquire',colour:'#d1c6e7',roof:'#8b819c'}];
const trees=[];for(let x=30;x<1500;x+=70){trees.push({x,y:60},{x,y:970})}for(let y=130;y<960;y+=70){trees.push({x:40,y},{x:1460,y})}for(const [x,y] of [[540,200],[610,170],[860,190],[870,255],[145,380],[530,810],[890,830],[1300,740],[1330,280],[150,740],[580,900],[850,900]])trees.push({x,y});
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function text(t,x,y,c='#fff3d3',size=14){ctx.fillStyle=c;ctx.font=`bold ${size}px monospace`;ctx.textAlign='center';ctx.fillText(t,Math.round(x),Math.round(y))}
function tree(x,y){rect(x-24,y+12,56,15,'#587553');rect(x-6,y-12,13,35,'#876745');rect(x-24,y-38,48,39,'#34554a');rect(x-31,y-29,62,20,'#34554a');rect(x-23,y-48,46,38,'#49765a');rect(x-16,y-54,31,24,'#6e9164');rect(x-18,y-40,8,8,'#99b17e');rect(x+9,y-17,13,7,'#294b42')}
function card(x,y,c){rect(x,y,16,23,'#f7d97d');rect(x+2,y+2,12,13,c);rect(x+6,y+5,4,7,'#f8f0ca');rect(x+3,y+17,10,3,'#937b53')}
function building(s){rect(s.x+8,s.y+15,s.w,s.h+6,'#5b7658');rect(s.x,s.y+36,s.w,s.h-36,'#e1d1ae');rect(s.x,s.y+137,s.w,33,'#a98e69');for(let x=s.x;x<s.x+s.w;x+=24)rect(x,s.y+144,2,25,'#877454');rect(s.x-13,s.y+2,s.w+26,48,'#384a52');rect(s.x-9,s.y-2,s.w+18,42,s.roof);rect(s.x+2,s.y-12,s.w-4,20,s.roof);for(let y=s.y;y<s.y+38;y+=10){rect(s.x-4,y,s.w+8,2,'#ffffff25');for(let x=s.x+((y-s.y)%20?15:0);x<s.x+s.w;x+=24)rect(x,y,2,10,'#172e423e')}rect(s.x+12,s.y+48,s.w-24,26,'#374952');rect(s.x+12,s.y+48,s.w-24,3,s.colour);text(s.name,s.x+s.w/2,s.y+66,s.colour,15);for(const x of [s.x+17,s.x+s.w-65]){rect(x-4,s.y+84,52,48,'#8c765c');const lit=!!news[s.key];rect(x,s.y+87,44,39,lit?'#f3cf86':'#31596c');rect(x+2,s.y+88,40,5,lit?'#fff1c2':'#8fcbd0');card(x+4,s.y+98,'#8267a6');card(x+24,s.y+98,'#af6c77')}const dx=s.x+s.w/2;rect(dx-21,s.y+89,42,81,'#705b4e');rect(dx-15,s.y+95,30,75,'#293d48');rect(dx-11,s.y+100,22,31,'#b0d6d2');rect(dx+7,s.y+145,4,4,'#f3d784');if(news[s.key]){rect(dx+28,s.y+104,10,14,'#384a52');rect(dx+30,s.y+106,6,10,'#ffe7a3')}rect(dx-28,s.y+170,56,12,'#dfc99b');rect(dx-32,s.y+183,64,8,'#aa976e');text(s.sub,dx,s.y+213,'#314f43',11)}
function person(x,y,colour,dir,step){rect(x-10,y+11,23,7,'#516e52');let walk=Math.sin(step)*3;rect(x-7,y+6,6,10+walk,'#384755');rect(x+2,y+6,6,10-walk,'#384755');rect(x-8,y+14+walk,7,4,'#f6ebc9');rect(x+2,y+14-walk,7,4,'#f6ebc9');rect(x-9,y-9,18,19,colour);rect(x-13,y-5,5,12,'#edb789');rect(x+9,y-5,5,12,'#edb789');rect(x-7,y-24,15,15,'#efbd91');rect(x-9,y-29,19,9,'#7c6750');rect(x+(dir==='left'?-13:dir==='right'?5:-9),y-23,18,4,'#50493e');if(dir!=='up'){rect(x+(dir==='left'?-6:4),y-17,3,3,'#2c333e')}else rect(x-6,y-1,12,12,'#c69559')}
function drawTown(t){ctx.save();ctx.translate(-Math.round(camera.x),-Math.round(camera.y));rect(0,0,1500,1000,'#78966c');for(let y=0;y<1000;y+=28)for(let x=0;x<1500;x+=28){const n=(x*17+y*11)%71;if(n<22){rect(x+5,y+8,3,5,'#69885e');rect(x+9,y+5,3,8,'#69885e')}if(n>65){rect(x+10,y+10,4,4,'#e3c98d')}}rect(100,430,1300,160,'#b9aa84');rect(685,110,120,800,'#b9aa84');shops.forEach(s=>rect(s.x+s.w/2-33,s.y+170,66,s.key==='buy'||s.key==='sell'?440-s.y-170:80,'#b9aa84'));rect(318,590,65,90,'#b9aa84');rect(1073,590,65,90,'#b9aa84');for(let x=105;x<1390;x+=35){rect(x,440,18,3,'#ab9e75');rect(x+5,574,19,3,'#d8c59a')}rect(1120,440,220,143,'#a39970');rect(1132,448,195,123,'#567f95');rect(1141,458,178,104,'#75a8b4');for(let y=470;y<555;y+=24){for(let x=1146;x<1300;x+=40)rect(x+(Math.floor(t/800)%2)*4,y,17,3,'#b8dcd2')}rect(630,464,53,62,'#81765d');rect(635,460,43,55,'#f1dfad');text('DK',657,481,'#525b49',16);text('TOWN',657,500,'#525b49',11);rect(650,523,9,16,'#81765d');for(const x of [525,895]){rect(x,471,70,12,'#8c6349');rect(x,490,70,9,'#a57a54');rect(x+5,500,5,15,'#695541');rect(x+59,500,5,15,'#695541')}for(let x=145;x<490;x+=24){rect(x,615,8,24,'#e7dcb2');rect(x,621,24,5,'#d1bf98')}for(let x=930;x<1300;x+=24){rect(x,115,8,24,'#e7dcb2');rect(x,121,24,5,'#d1bf98')}for(const [x,y] of [[500,370],[900,375],[185,800],[1280,840],[570,650],[855,700]]){rect(x,y,44,24,'#6e8c58');for(let i=0;i<4;i++){rect(x+i*10+3,y+5,5,7,i%2?'#f0c16f':'#e5a1ba');rect(x+i*10+5,y+12,2,8,'#385e46')}}
const sprites=[...shops.map(s=>({y:s.y+s.h,draw:()=>building(s)})),...trees.map(a=>({y:a.y,draw:()=>tree(a.x,a.y)})),{y:player.y,draw:()=>person(player.x,player.y,'#d2ad70',player.dir,player.step)},{y:550,draw:()=>person(950,550,'#bb7cc0','left',0)},{y:398,draw:()=>person(475,398,'#d49d58','down',0)}];sprites.sort((a,b)=>a.y-b.y).forEach(s=>s.draw());ctx.restore();}
const $=s=>document.querySelector(s),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const rooms = {
  buy: {
    name: 'Card Shop', description: 'Browse the display cases, or jump straight to the full catalogue.',
    displays: [
      { title:'Graded cards', kind:'graded', description:'Photographed graded cards in the current catalogue.' },
      { title:'Raw singles', kind:'raw', description:'Singles listed in the current catalogue.' },
      { title:'Sealed products', kind:'sealed', description:'Booster packs, boxes and sealed products.' },
      { title:'The counter', kind:'all', description:'See what is currently listed in the Viewing Room.' }
    ]
  },
  sell: {
    name:'Market Hall', description:'Explore market information, example grade prices and certification.',
    displays:[
      { title:'Market board', description:'Browse the tracked cards and the market data in the Viewing Room.', links:[['Open the Market board','market.html']] },
      { title:'Grade prices', description:'See how example prices change by grade.', links:[['View example prices by grade','index.html#ladderTitle']] },
      { title:'Card movements', description:'Explore the example 30-day price movements.', links:[['See what is moving','index.html#movingTitle']] },
      { title:'Check a cert', description:'Verify a PSA, CGC or BGS certificate using the existing cert checker.', links:[['Open the cert checker','index.html#verify']] }
    ]
  },
  trade: {
    name:'Card Hunt Lodge', description:'Looking for something specific? Visit the desk for card hunts and sourcing.',
    displays:[
      { title:'Card Hunt', description:'Tell DKsKards the card, your budget and the grade you have in mind.', links:[['Start a Card Hunt','index.html#hunt']] },
      { title:'Sourcing', description:'Explore the current sourcing service in the Viewing Room.', links:[['View sourcing details','index.html#sourcingNote']] },
      { title:'Sample report', description:'See an example of the written research and calls included in a report.', links:[['See a sample report','index.html#reportTable']] },
      { title:'Collector desk', description:'Have a question about a card or collection? Get in touch with DKsKards.', links:[['Message DKsKards','https://www.instagram.com/dkskards/']] }
    ]
  },
  enquire:{
    name:'Collector Club', description:'Explore membership, collection audits and ways to get in touch.',
    displays:[
      { title:'Membership', description:'Compare the proposed membership tiers and their benefits.', links:[['View membership','index.html#membership']] },
      { title:'Portfolio audit', description:'Explore the existing portfolio audit service for your collection.', links:[['View portfolio audits','index.html#hunt']] },
      { title:'Viewing Room', description:'Return to the main DKsKards site and its featured collection.', links:[['Open the Viewing Room','index.html']] },
      { title:'Get in touch', description:'Ask about collecting, a listing or a service.', links:[['Message DKsKards','https://www.instagram.com/dkskards/']] }
    ]
  }
};
const roomNames = Object.fromEntries(Object.entries(rooms).map(([id,room])=>[id,room.name]));
const fixtures=[
  {x:125,y:195,w:170,h:95,type:0,colour:'#e9c77e'},
  {x:665,y:195,w:170,h:95,type:1,colour:'#b9c8d2'},
  {x:125,y:360,w:170,h:75,type:2,colour:'#c5b4d6'},
  {x:650,y:355,w:195,h:90,type:3,colour:'#a9c5b4'}
];
function setStatus(msg){$('#status').textContent=msg}
function stop(){keys.clear();path=[];arrival=null;target=null;document.querySelectorAll('.town-key.is-held').forEach(b=>b.classList.remove('is-held'))}
function bounds(){return scene==='town'?{minX:85,minY:105,maxX:1415,maxY:930}:{minX:65,minY:175,maxX:895,maxY:560}}
function blocked(x,y){const b=bounds();if(x<b.minX||x>b.maxX||y<b.minY||y>b.maxY)return true;if(scene!=='town')return fixtures.some(f=>x>f.x-13&&x<f.x+f.w+13&&y>f.y-15&&y<f.y+f.h+15);return shops.some(s=>x>s.x-13&&x<s.x+s.w+13&&y>s.y+30&&y<s.y+s.h+14)||trees.some(a=>Math.abs(x-a.x)<23&&Math.abs(y-a.y)<18)||(x>1106&&x<1348&&y>426&&y<595)||(x>625&&x<690&&y>452&&y<540)||[525,895].some(bx=>x>bx-10&&x<bx+80&&y>460&&y<520)||(x>135&&x<500&&y>609&&y<645)||(x>920&&x<1310&&y>107&&y<145)}
function clearLine(a,b){const steps=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/4);for(let i=1;i<=steps;i++)if(blocked(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))return false;return true}
// Cardinal grid routes keep touch destinations reachable around scenery.
function routeTo(tx,ty,onArrive){stop();const b=bounds();tx=Math.max(b.minX,Math.min(b.maxX,tx));ty=Math.max(b.minY,Math.min(b.maxY,ty));const cols=(scene==='town'?150:96)+1,rows=(scene==='town'?100:60)+1,N=cols*rows;const id=(x,y)=>y*cols+x,point=i=>({x:(i%cols)*10,y:Math.floor(i/cols)*10});const previous=new Int32Array(N);previous.fill(-2);let start=-1,dist=Infinity;for(let yy=-2;yy<=2;yy++)for(let xx=-2;xx<=2;xx++){const gx=Math.round(player.x/10)+xx,gy=Math.round(player.y/10)+yy,p={x:gx*10,y:gy*10},d=Math.hypot(p.x-player.x,p.y-player.y);if(gx>=0&&gx<cols&&gy>=0&&gy<rows&&d<dist&&!blocked(p.x,p.y)&&clearLine(player,p)){start=id(gx,gy);dist=d}}if(start<0){setStatus('Try moving a step, then tap again.');return false}const queue=new Int32Array(N);let head=0,tail=1;queue[0]=start;previous[start]=-1;let best=start,bestD=Infinity;while(head<tail){const n=queue[head++],p=point(n),d=(p.x-tx)**2+(p.y-ty)**2;if(d<bestD){bestD=d;best=n}if(d<=16)break;const gx=n%cols,gy=Math.floor(n/cols);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=gx+dx,yy=gy+dy;if(xx<0||xx>=cols||yy<0||yy>=rows)continue;const ni=id(xx,yy);if(previous[ni]!==-2||blocked(xx*10,yy*10))continue;previous[ni]=n;queue[tail++]=ni}}const raw=[];for(let n=best;n!==-1;n=previous[n])raw.push(point(n));raw.reverse();let current={x:player.x,y:player.y};while(raw.length){let far=0;for(let i=1;i<raw.length;i++){if(clearLine(current,raw[i]))far=i;else break}current=raw[far];path.push(current);raw.splice(0,far+1)}if(bestD<250&&clearLine(current,{x:tx,y:ty}))path.push({x:tx,y:ty});target=path.at(-1);arrival=bestD<900?onArrive:null;setStatus(onArrive?'On my way…':'Tap somewhere else to change direction.');return true}
function showRoomGuide(fresh){
  const room=rooms[scene], shortcuts=$('#room-shortcuts');
  $('#location').textContent=room?.name||'Town square';
  $('#map-title').textContent=room?.name||'Town square';
  $('#town-room-description').textContent=room?.description||'Choose a building to head straight inside, or explore at your own pace.';
  $('#leave-room').hidden=!room;
  shortcuts.hidden=!room;shortcuts.replaceChildren();
  document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===scene)));
  markDestinations();
  if(room){
    if(fresh){
      const box=node('div',null,'town-news');box.append(node('h3','New since your last visit'),node('p',fresh.text,'small'));
      if(fresh.hunt&&readLogbook()?.hunt){const h=readLogbook().hunt;box.append(node('p',`Your brief for ${h.target}, sent ${new Date(h.sentAt).toLocaleDateString('en-AU',{day:'numeric',month:'short'})}. Reports take 48 to 72 hours and arrive by email.`,'small muted'))}
      else if(fresh.items?.length){const ul=node('ul');fresh.items.slice(0,4).forEach(t=>ul.append(node('li',t)));box.append(ul)}
      shortcuts.append(box);
    }
    shortcuts.append(node('h3','Inside this room'));
    room.displays.forEach((display,type)=>{
      const btn=node('button',display.title,'btn btn-line');
      btn.type='button';btn.onclick=()=>openInteraction(type,btn);shortcuts.append(btn);
    });
  }
}
function enterRoom(key){
  const shop=shops.find(s=>s.key===key);if(!shop)return;
  stop();returnPoint={x:shop.x+shop.w/2,y:shop.y+shop.h+60};
  scene=key;player.x=480;player.y=510;player.dir='up';
  const fresh=news[key];showRoomGuide(fresh);
  if(fresh){clearNews(key);delete news[key]}
  const earned=[stamp('walk',{start:true}),key==='enquire'&&stamp('club',{start:true})].filter(Boolean).at(-1);
  renderLogbook();
  if(earned){setStatus(`Logbook stamp: ${earned.title}. ${earned.why}`);resize();canvas.focus({preventScroll:true});return}
  setStatus('Tap a display, or choose one from the room guide.');resize();canvas.focus({preventScroll:true});
}
function exitRoom(){
  stop();scene='town';Object.assign(player,returnPoint);player.dir='down';showRoomGuide();
  setStatus('Back in town. Tap a building to visit.');resize();canvas.focus({preventScroll:true});
}
function roomFixtureLabel(f){return rooms[scene]?.displays[f.type]?.title||''}
function drawRoom(){ctx.save();ctx.translate(-Math.round(camera.x),-Math.round(camera.y));rect(0,0,960,600,'#242434');rect(40,80,880,490,'#493e42');rect(52,150,856,410,'#b99b77');for(let y=155;y<560;y+=28){rect(52,y,856,2,'#aa8568');for(let x=52+(y%56?42:0);x<908;x+=85)rect(x,y,2,28,'#b08d6e')}rect(52,90,856,65,'#e6d7ae');rect(52,140,856,15,'#837762');const shop=shops.find(s=>s.key===scene);rect(350,90,260,43,'#3c4653');rect(350,90,260,3,shop.colour);text(roomNames[scene].toUpperCase(),480,117,shop.colour,18);for(const x of [110,800]){rect(x,102,45,36,'#6e6859');rect(x+4,106,37,27,'#9bd0d3');rect(x+20,106,4,27,'#e8deb6')}rect(356,335,248,165,'#728c83');rect(365,344,230,147,'#394e58');rect(371,350,218,135,'#506e76');text('DKsKards',480,412,'#e5e5bd',26);text('VIEWING ROOM',480,437,'#c7e0c2',12);const things=fixtures.map(f=>({y:f.y+f.h,draw:()=>{rect(f.x+4,f.y+8,f.w,f.h,'#967555');rect(f.x,f.y,f.w,f.h,'#715b50');rect(f.x+5,f.y+4,f.w-10,20,f.colour);text(roomFixtureLabel(f),f.x+f.w/2,f.y+19,'#293947',12);rect(f.x+7,f.y+29,f.w-14,f.h-39,'#8eb0b5');for(let x=f.x+17;x<f.x+f.w-20;x+=28)card(x,f.y+37,f.type===1?'#ca765b':'#927caa');rect(f.x+7,f.y+f.h-8,f.w-14,5,'#dbc393')}}));things.push({y:player.y,draw:()=>person(player.x,player.y,'#d2ad70',player.dir,player.step)},{y:325,draw:()=>person(744,325,'#b7a5cc','down',0)});things.sort((a,b)=>a.y-b.y).forEach(s=>s.draw());rect(430,548,100,25,'#4f4552');rect(444,550,72,8,shop.colour);text('EXIT ↓',480,587,'#f6e7c2',15);ctx.restore()}
function syncCamera(){const w=scene==='town'?1500:960,h=scene==='town'?1000:600;camera.x=Math.max(0,Math.min(w-canvas.width,player.x-canvas.width/2));camera.y=Math.max(0,Math.min(h-canvas.height,player.y-canvas.height/2))}
function draw(t){syncCamera();if(scene==='town')drawTown(reduced.matches?0:t);else drawRoom();if(target){ctx.save();ctx.translate(-camera.x,-camera.y);ctx.strokeStyle='#fff4c7';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(target.x,target.y+9,14,7,0,0,Math.PI*2);ctx.stroke();ctx.restore()}}
function nearestInteraction(){if(scene==='town')return null;if(player.y>508&&Math.abs(player.x-480)<70)return {type:'exit',label:'Back to town'};let near=null,best=105;fixtures.forEach(f=>{const d=Math.hypot(player.x-(f.x+f.w/2),player.y-(f.y+f.h+33));if(d<best){best=d;near={type:f.type,label:roomFixtureLabel(f)}}});return near}
function update(dt){if(dialog.open)return;let dx=(keys.has('right')?1:0)-(keys.has('left')?1:0),dy=(keys.has('down')?1:0)-(keys.has('up')?1:0);if(dx||dy){path=[];arrival=null;target=null;const l=Math.hypot(dx,dy);dx/=l;dy/=l}else if(path.length){const next=path[0],d=Math.hypot(next.x-player.x,next.y-player.y);if(d<=185*dt){player.x=next.x;player.y=next.y;path.shift();if(!path.length){const callback=arrival;arrival=null;target=null;callback?.();}dx=dy=0}else{dx=(next.x-player.x)/d;dy=(next.y-player.y)/d}}if(dx||dy){player.dir=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';player.step+=dt*13;const nx=player.x+dx*185*dt,ny=player.y+dy*185*dt;if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny}if(scene==='town'){const door=shops.find(s=>Math.abs(player.x-(s.x+s.w/2))<27&&player.y>s.y+s.h+13&&player.y<s.y+s.h+32);if(door)enterRoom(door.key)}else if(player.y>545&&Math.abs(player.x-480)<42){exitRoom()}nearby=nearestInteraction();const action=$('#interact');action.disabled=!nearby;const label=nearby?nearby.label+' (E)':'Interact (E)';if(action.title!==label){action.title=label;action.setAttribute('aria-label',label)}}
function node(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
function addLink(parent,label,href,primary=false){
  const a=node('a',label,primary?'btn btn-lamp':'btn btn-line');a.href=href;
  if(href.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer'}
  parent.append(a);
}
function showCatalogue(content,kind){
  const listings=forSale(cfg).filter(l=>!l.sample).filter(l=>kind==='all'||(kind==='graded'?isGraded(l):kind==='raw'?l.grader==='Raw':l.grader==='Sealed'));
  const rows=listings.slice().sort((a,b)=>(b.listedAt||'').localeCompare(a.listedAt||'')).slice(0,4);
  if(!rows.length)content.append(node('p','No listings in this display right now. You can still browse the full catalogue.','muted small'));
  else{
    const list=node('ul',null,'town-list');
    for(const listing of rows){
      const li=node('li'), link=node('a');link.href='card.html?id='+encodeURIComponent(listing.id);
      if(listing.images?.front){
        const image=node('img');image.src=smallFront(listing);image.alt='';image.loading='lazy';image.decoding='async';
        image.addEventListener('error',()=>image.replaceWith(node('span','◇','town-card-placeholder')),{once:true});link.append(image);
      }else link.append(node('span','◇','town-card-placeholder'));
      const details=node('span');details.append(node('strong',listing.title),node('small',gradeText(listing)));
      const label=listing.priceAUD==null?'Preview':fmtAUD(listing.priceAUD);
      link.append(details,node('span',label,'town-list-price num'));li.append(link);list.append(li);
    }
    content.append(list);
  }
  if(cfg.previewMode)content.append(node('p','Catalogue preview. Stock and orders are pending confirmation.','small muted'));
  addLink(content,'Browse full catalogue','shop.html',true);
}
function openInteraction(type,trigger){
  if(type==='exit'){exitRoom();return}
  const room=rooms[scene],display=room?.displays[type];if(!display)return;
  stop();origin=trigger||canvas;const content=$('#room-content');content.replaceChildren();
  $('#room-label').textContent=room.name;$('#room-title').textContent=display.title;
  content.append(node('p',display.description,'muted'));
  if(display.kind)showCatalogue(content,display.kind);
  else{const links=node('div',null,'town-action-links');for(const [label,href] of display.links)addLink(links,label,href,true);content.append(links)}
  dialog.showModal();$('#close').focus();
}
function tick(t){
  const dt=Math.min((t-last)/1000||0,.04);last=t;
  if(!document.hidden){update(dt);draw(t)}
  requestAnimationFrame(tick)
}
function resize(){const mobile=matchMedia('(max-width:680px)').matches;canvas.width=mobile?600:scene==='town'?1200:960;canvas.height=mobile?600:scene==='town'?800:600;syncCamera();draw(0)}
function mapPoint(clientX,clientY){const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/canvas.width,r.height/canvas.height),ox=(r.width-canvas.width*scale)/2,oy=(r.height-canvas.height*scale)/2;const x=(clientX-r.left-ox)/scale,y=(clientY-r.top-oy)/scale;if(x<0||y<0||x>canvas.width||y>canvas.height)return null;return {x:x+camera.x,y:y+camera.y}}
function mapTap(p){if(!p||dialog.open)return;canvas.focus({preventScroll:true});if(scene==='town'){const s=shops.find(s=>p.x>s.x-12&&p.x<s.x+s.w+12&&p.y>s.y-12&&p.y<s.y+s.h+20);if(s){routeTo(s.x+s.w/2,s.y+s.h+24,()=>enterRoom(s.key));return}}else{if(p.y>533&&Math.abs(p.x-480)<60){routeTo(480,540,exitRoom);return}const f=fixtures.find(f=>p.x>f.x-12&&p.x<f.x+f.w+12&&p.y>f.y-15&&p.y<f.y+f.h+15);if(f){routeTo(f.x+f.w/2,f.y+f.h+35,()=>openInteraction(f.type));return}}routeTo(p.x,p.y)}
let pointerStart=null;canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;pointerStart={x:e.clientX,y:e.clientY,id:e.pointerId}});canvas.addEventListener('pointerup',e=>{if(pointerStart&&pointerStart.id===e.pointerId&&Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)<12)mapTap(mapPoint(e.clientX,e.clientY));pointerStart=null});canvas.addEventListener('pointercancel',()=>{pointerStart=null});
const mapping={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down'};canvas.addEventListener('keydown',e=>{const key=mapping[e.key]||mapping[e.key.toLowerCase()];if(key){e.preventDefault();keys.add(key)}if((e.key==='e'||e.key==='E'||e.key==='Enter')&&nearby){e.preventDefault();openInteraction(nearby.type)}if(e.key==='Escape'&&scene!=='town'){e.preventDefault();exitRoom()}});window.addEventListener('keyup',e=>keys.delete(mapping[e.key]||mapping[e.key.toLowerCase()]));window.addEventListener('blur',stop);canvas.addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('resize',resize);
document.querySelectorAll('[data-move]').forEach(b=>{
  const direction=b.dataset.move;
  const down=()=>{stop();keys.add(direction);b.classList.add('is-held')};
  const up=()=>{keys.delete(direction);b.classList.remove('is-held')};
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down()});
  for(const type of ['pointerup','pointercancel','lostpointercapture','blur'])b.addEventListener(type,up);
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)down()}});
  b.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();up()}});
});
document.querySelectorAll('[data-room]').forEach(b=>b.addEventListener('click',()=>{enterRoom(b.dataset.room);canvas.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'nearest'})}));
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{stop();origin?.focus({preventScroll:true})});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
$('#leave-room').onclick=exitRoom;
$('#interact').onclick=()=>{if(nearby)openInteraction(nearby.type,$('#interact'))};
// Lit buildings also say so in the building list, for anyone not using the map.
function markDestinations(){
  document.querySelectorAll('[data-room]').forEach(b=>{
    b.querySelector('.town-new')?.remove();
    const n=news[b.dataset.room];if(!n)return;
    const tag=node('span',n.text,'town-new');b.querySelector('small')?.after(tag);
  });
}
// The Collector's logbook: eight buying skills. Stays in this browser only.
function renderLogbook(){
  const box=$('#logbook');if(!box)return;
  const got=readLogbook()?.stamps||{},n=STAMPS.filter(s=>got[s.id]).length;
  $('#logbook-count').textContent=`${n} of ${STAMPS.length}`;
  $('#logbook-bar').style.setProperty('--done',n/STAMPS.length);
  const list=$('#logbook-list');list.replaceChildren();
  for(const s of STAMPS){
    const li=node('li',null,got[s.id]?'is-done':'');
    const mark=node('span',got[s.id]?'✓':'',"town-stamp");mark.setAttribute('aria-hidden','true');
    const body=node('span');
    if(got[s.id]){body.append(node('strong',s.title),node('small',s.why))}
    else{const a=node('a',s.title);a.href=s.href;body.append(a)}
    li.append(mark,body,node('span',got[s.id]?'Stamped':'To do','sr-only'));list.append(li);
  }
  $('#logbook-done').hidden=n<STAMPS.length;
}
const lit=Object.values(news);
if(lit.length)setStatus(`Since your last visit: ${lit.map(n=>n.text.charAt(0).toLowerCase()+n.text.slice(1)).join(' · ')}. Lit windows show where.`);
else if(town.first)setStatus('Welcome to Collector Town. Tap a building to visit. Your logbook is in the town guide.');
renderLogbook();
showRoomGuide();resize();requestAnimationFrame(tick);
