{
const KEY='hunaoguan-1',$=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 玩家能改的：算分快慢、画面动不动、要不要先把能胡的牌拢到一起
const SETK='hunaoguan-set',SET=Object.assign({speed:1,calm:0,sort:1,all:0},(()=>{try{return JSON.parse(localStorage.getItem(SETK))||{}}catch{return {}}})());
const applySet=()=>{document.body.classList.toggle('calm',!!SET.calm);try{localStorage.setItem(SETK,JSON.stringify(SET))}catch{}};
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms*[1.7,1,.45][SET.speed]));
let S,sel=new Set(),fresh=new Set(),busy=false,line='',popAct=null,redo=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// 见过的道友，换一场也记着
const SEEN='hunaoguan-seen',seen=new Set((()=>{try{return JSON.parse(localStorage.getItem(SEEN))||[]}catch{return []}})());
// 看过说明的开光牌
const TOLD='hunaoguan-told',told=new Set((()=>{try{return JSON.parse(localStorage.getItem(TOLD))||[]}catch{return []}})());
const see=ids=>{ids.forEach(id=>id&&seen.add(id));try{localStorage.setItem(SEEN,JSON.stringify([...seen]))}catch{}};
// 每样新东西第一次出现时说一句，动手后就消失
const HINT={0:'一组牌加一个对子，即可胡牌',1:'道友在每次胡牌时提供加成',2:'犯“忌”的组不计底分',3:'胡牌含框内所示的牌，点亮该灯',6:'点击签筒，使用持有的签'};
// 打通过的仙人留下的信物，换一场也记着。架子上八个位置按上门的顺序排，rules.js 里还没有的先摆影子
const GOT='hunaoguan-tokens',SHELF=['gourd','sword','board','lotus','basket','donkey','flute','fan'],tokens=new Set((()=>{try{return JSON.parse(localStorage.getItem(GOT))||[]}catch{return []}})());
const HINT_GUEST={wild:'带葫芦的牌，可当作任意一张',cut:'移除的花色，当天不再出现',two:'两张相同的牌，可作一组刻子',small:'一组加一对，也可组成牌型',basket:'换掉的牌存于花篮，每次胡牌前可取回一张',ring:'八九一可作顺子，一至九缺一张可组成小龙',keep:'胡牌后可保留一组，用于下一次胡牌',fan:'所选的牌，可当作任意花色'};
const SUIT=['万','条','筒'];

// ---- 画布：按 832×440 排版再整体缩放；手机竖着拿就把画面转过来 ----
let W,H,side,iw,bot,G,small,toStage; // toStage：手指在屏幕上走了多少，换成画面里的多少
function measure(){
  const cs=getComputedStyle($('safe')),n=k=>parseFloat(cs[k])||0,rot=innerHeight>innerWidth;
  // 从主屏幕打开、手机竖着拿：状态栏往下还有约 28 像素会被系统弄糊，内容再让开一点
  const top=n('paddingTop'),app=rot&&top>0&&navigator.standalone===true;
  // 系统少给了底下一截（见 index.html）时，那截画不了东西，就把上面状态栏那截也空出来，画面正好居中
  const gap=app&&screen.height-innerHeight>20?top:0;
  const vw=rot?innerHeight-gap:innerWidth,vh=rot?innerWidth:innerHeight,safe=gap?0:rot?Math.max(top,n('paddingBottom'))+(app?28:0):Math.max(n('paddingLeft'),n('paddingRight')),sb=n(rot?'paddingLeft':'paddingBottom');
  const edge=k=>Math.max(safe/k,34);let u=Math.min(vw/900,vh/440);for(let i=0;i<9;i++)u=Math.min(vw/(832+2*edge(u)),vh/440);
  W=vw/u;H=vh/u;side=edge(u);iw=W-2*side;bot=Math.max(16,sb/u*.7);G=Math.min(1.4,H/440);small=u<.85;
  Object.assign($('stage').style,{width:W+'px',height:H+'px',transform:(rot?`translate(${innerWidth}px,${gap}px) rotate(90deg) `:'')+`scale(${u})`});
  toStage=rot?(x,y)=>[y/u,-x/u]:(x,y)=>[x/u,y/u];
  $('stage').style.setProperty('--side',side+'px');
}
const css=(id,o)=>{for(const k in o)$(id).style[k]=typeof o[k]==='number'?o[k]+'px':o[k]};

// ---- 小零件 ----
const tile=(t,c='')=>`<span class="tile ${c}">${face(t)}${badgeOn(t)}</span>`;
const minis=a=>a.length?`<span class="minis">${a.map(t=>tile(t)).join('')}</span>`:'';
const coinI=px(14,14,[['e','#f6b52a',6.5,6.5,5.6,5.6],['e','#ffd95e',6,6,4,4],['r',INK2,5,5,4,4],['r','#fdebc3',6,6,2,2]]);
const coin=n=>`<span class="coin">${coinI}${n}</span>`;
const lantern=(c,hi)=>px(20,26,[['r','#8a5521',9,0,2,4],['r','#f6b52a',6,4,8,2],['e',c,10,12,8.4,6.6],['e',hi,7,9,2,2],['r','#f6b52a',6,18,8,2],['r','#e2482a',8,20,1,4],['r','#e2482a',10,20,1,5],['r','#e2482a',12,20,1,4]]);
const LANTERN=[['#8fcf5a','#d3f0a0'],['#ff8a5a','#ffd0a8'],['#f2c14a','#fff0b0'],['#f3e6c0','#ffffff'],['#7cc3ef','#d2f0ff']].map(c=>lantern(...c));
const tubeI=px(22,30,[['r','#e8b765',5,2,3,16],['r','#e8b765',10,0,3,16],['r','#e8b765',15,3,3,16],['r','#c93a24',5,2,3,3],['r','#c93a24',10,0,3,3],['r','#c93a24',15,3,3,3],['r','#b8730f',3,13,17,16],['r','#d99a3c',5,13,3,16],['r','#8a5521',3,16,17,2],['r','#8a5521',3,25,17,2]]);
const rollI=px(24,24,[['r','#5fa84a',3,6,13,4],['r','#5fa84a',14,3,2,10],['r','#5fa84a',16,5,2,6],['r','#5fa84a',18,7,2,2],['r','#e08a2e',8,15,13,4],['r','#e08a2e',8,12,2,10],['r','#e08a2e',6,14,2,6],['r','#e08a2e',4,16,2,2]]);
const TOKEN={
 gourd:[['e','#d98a2b',12,17,7,6],['e','#d98a2b',12,8,4.6,4.4],['e','#f3b04c',10,16,2.6,3.4],['e','#f3b04c',11,7,1.6,1.8],['r','#c2301a',8,11,8,2],['r','#c2301a',16,12,2,5],['r','#5f8f3a',11,1,2,3],['r','#5f8f3a',13,1,4,2]],
 sword:[['l','#dfe8ef',20,2,8,14],['l','#dfe8ef',21,3,9,15],['l','#9fb4c4',21,4,10,15],['l','#f6b52a',5,12,11,18],['l','#f6b52a',5,13,10,18],['l','#7a4a22',7,16,3,20],['l','#7a4a22',8,17,4,21],['r','#c2301a',2,20,3,3]],
 board:[['r','#7fc7a0',4,3,6,17],['r','#7fc7a0',13,4,6,17],['r','#c4ecd3',5,4,2,14],['r','#c4ecd3',14,5,2,14],['r','#c2301a',7,2,9,2],['r','#c2301a',11,3,2,4]],
 lotus:[['e','#5f8f3a',12,20,9,2.6],['e','#f7a8c0',5.5,13,3.4,5],['e','#f7a8c0',18.5,13,3.4,5],['e','#f48fb0',8.5,11,3.4,6.6],['e','#f48fb0',15.5,11,3.4,6.6],['e','#ffd3e0',12,11,3.4,8],['r','#f6b52a',11,15,3,3]],
 basket:[['l','#8a5521',4,12,8,3],['l','#8a5521',8,3,16,3],['l','#8a5521',16,3,20,12],['e','#c98a45',12,17,8.6,5.6],['r','#8a5521',4,15,17,1],['r','#8a5521',6,19,13,1],['c','#f48fb0',7,10,2.8],['c','#ffd23f',12,8.6,2.8],['c','#7db8e6',17,10,2.8],['r','#fff8e8',6,9,2,2],['r','#e2482a',11,8,2,2],['r','#fff8e8',16,9,2,2]],
 donkey:[['e','#b8bcc6',11,14,7,4.4],['r','#b8bcc6',5,16,3,6],['r','#b8bcc6',14,16,3,6],['e','#b8bcc6',19,8,3.4,3.6],['l','#b8bcc6',15,12,18,9],['l','#b8bcc6',16,13,19,9],['r','#b8bcc6',17,1,2,5],['r','#b8bcc6',20,1,2,5],['r','#fff8e8',20,9,3,2],['r','#2b2b33',19,7,1,2],['l','#6d717c',4,12,2,17],['r','#c2301a',7,10,7,3],['r','#f6b52a',7,12,7,1]],
 flute:[['l','#5f8f3a',2,18,21,5],['l','#5f8f3a',2,19,21,6],['l','#a9cf6b',2,17,21,4],['r','#2b2b33',9,13,1,1],['r','#2b2b33',12,11,1,1],['r','#2b2b33',15,9,1,1],['r','#2b2b33',18,7,1,1],['l','#c2301a',4,18,5,23],['r','#f6b52a',4,21,3,2]],
 fan:[['e','#8fbf55',12,10,9,8],['e','#b9db7f',12,8,6.6,5],['l','#5f8f3a',12,3,12,18],['l','#5f8f3a',12,14,5,8],['l','#5f8f3a',12,14,19,8],['r','#8a5521',11,17,2,6],['r','#c2301a',10,20,4,1]]};
// 当天花色的小牌：万、条、筒各用一个图案，不带数字
const SUIT_ART=[img('g-wan',20,25,36,34),img('bird',20,25,39,47),img('dot-one',20,25,37,37)];
const hueTile=(k,c='')=>`<span class="tile suit ${c}" role="img" aria-label="${SUIT[k]}"><svg viewBox="0 0 40 50" aria-hidden="true">${SUIT_ART[k]}</svg></span>`;
const token=(id,p,c='')=>`<span class="token ${c}" style="--p:${p}px">${px(24,24,TOKEN[id])}</span>`;
const isWild=t=>rule(S,'wild')&&plain(t)===S.wild,isFan=t=>rule(S,'fan')&&S.fans.includes(plain(t)),gourdOn=t=>isWild(t)||isFan(t)?`<span class="gourd">${px(24,24,TOKEN[S.guest])}</span>`:'';
// 开光牌的角标：一字一色
const BADGE={gold:['金','#b87f0c'],fu:['福','#c93a24'],coin:['财','#3b7a34'],lamp:['灯','#d9641a'],cai:['彩','#7a3fa8'],xi:['喜','#c2185b'],yuan:['缘','#1f6f92']};
const badge=m=>`<i class="kg" style="--c:${BADGE[m][1]}">${BADGE[m][0]}</i>`,badgeOn=x=>markAt(x)?badge(markAt(x)):'';
const markSay=m=>(['xi','cai'].includes(m)?'':'胡牌时 ')+rich(MARKS[m].text);
// 座位对着五盏灯
const SEAT_C=['#4b9a3a','#d2452a','#c98a12','#8f8a78','#2f7fb8'],seatTag=(k,on)=>`<i class="seat ${on?'on':''}" style="--c:${SEAT_C[k]}">${ROWS[k]}</i>`;
const seated=()=>[0,1,2,3,4].map(k=>S.friends.find(x=>x.seat===k));
const times=n=>`×${+n.toFixed(2)}`;
// 小锦鲤加满番就变成龙。满没满问规则，变没变记在这位道友身上，播过动画才换样子
const koiFan=n=>FRIENDS.koi.f({},{n})[1],koiFull=x=>x.id==='koi'&&koiFan(x.n)>=koiFan(1e9);
const looks=id=>id==='koi'&&S.friends.some(x=>x.id===id&&x.dragon)?'dragon':id,named=id=>looks(id)==='dragon'?'小锦龙':FRIENDS[id].name;
const pal=(id,p,tag='span',extra='',tagged=true)=>`<${tag} class="pal r${FRIENDS[id].rare}" style="--p:${p}px" ${tag==='button'?`data-f="${id}" aria-label="${named(id)}"`:''}><span class="face"><img src="${portrait(looks(id))}" alt=""></span>${tagged?`<span class="name">${named(id)}</span>`:''}${extra}</${tag}>`;
const arrowI=px(9,9,[['r','#a8630f',1,3,4,3],['r','#a8630f',4,1,2,7],['r','#a8630f',6,3,1,3],['r','#a8630f',7,4,1,1]],{outline:false});
const egHtml=(e,key,w)=>`<div class="eg" ${w?`style="--w:${w}px"`:''}>${e.map((g,i)=>`<span>${g.map(t=>tile(t,!key||(Array.isArray(key)?key.includes(i):key(t))?'':'dim')).join('')}</span>`).join('')}</div>`;
const lot=(id,k)=>`<button class="stick" data-s="${k}" aria-label="${SIGNS[id].name}"><span>${SIGNS[id].grade}</span></button>`;
const rareTag=id=>`<span class="rare r${FRIENDS[id].rare}">${RARE[FRIENDS[id].rare]}</span>`;
const btn=(act,html,cls='',off=false)=>`<button class="btn ${cls}" data-act="${act}" ${off?'disabled':''}>${html}</button>`;
// 数字前后不断行
const keep=t=>t.replace(/ (\d+) /g,'\u00a0$1\u00a0');
// rules.js 说明里的记号：{} 标蓝，[] 加框；绿底分、红番、黄倍数、棕铜钱
const K=t=>`<b class="kw">${t}</b>`,box=t=>`<span class="bub ${t.endsWith('底分')?'b':t.endsWith('番')?'':t.endsWith('铜钱')?'c':'m'}">${t}</span>`,rich=t=>keep(t).replace(/\{(.+?)\}/g,(_,x)=>K(x)).replace(/\[(.+?)\]/g,(_,x)=>box(x));
const exTiles=(a,c='')=>`<span class="ex">${a.map(t=>tile(t,c)).join('')}</span>`;
const plaque=t=>`<div class="plaque">${t}</div>`;
const DECO='<div class="frame"></div><img class="vine" src="art/x-vine-left.png" alt=""><img class="vine r" src="art/x-vine-right.png" alt="">';

// ---- 牌桌 ----
// 挑了牌就只看挑的：最多 8 张随便挑，里面分最高的一副算分，其余陪打
const chosen=()=>sel.size&&sel.size<=maxPlay(S)?best(S,[...sel].map(i=>S.hand[i])):null;
// 玉板只要两张就成一组；第三张一样的也挑上了，就一起算在这组里，不算陪打
// 七星的七张当一组摆
const whole=(h,groups)=>h?.types.includes('xing')?[groups.flat()]:groups;
const pickOf=h=>{const left=[...sel],grab=t=>left.splice(left.findIndex(i=>S.hand[i]===t),1)[0],out=h.groups.map(x=>usedOf(x).map(grab));
  if(rule(S,'two'))h.groups.forEach((x,k)=>{if(x.k==='same'&&out[k].length<3&&left.some(i=>plain(S.hand[i])===x.t))out[k].push(grab(S.hand[left.find(i=>plain(S.hand[i])===x.t)]))});return whole(h,out)};
const byKind=(a,c)=>plain(a)-plain(c)||a-c; // 开光的挨着同一种牌
function layout(){
  const found=best(S),b=SET.sort&&found.size?found:null,used=new Set(),take=t=>{const i=S.hand.findIndex((x,j)=>x===t&&!used.has(j));used.add(i);return i};
  const order=(b?b.groups:[]).slice().sort((a,c)=>(a.k==='pair')-(c.k==='pair')),groups=whole(b,order.map(g=>usedOf(g).map(take)));
  return {b,order,groups,rest:S.hand.map((_,i)=>i).filter(i=>!used.has(i)).sort((a,c)=>isWild(S.hand[c])-isWild(S.hand[a])||byKind(S.hand[a],S.hand[c]))};
}
const sizeName=n=>n>3?`${n} 张`:n===3?'一组':n===2?'一对':'散牌';
// 一手牌按先后加了什么、加在哪里：kind 是中间的牌型，lamp 灯，sign 签，yi/ji 黄历，其余是道友
function stepsOf(h,real){
  const out=[{at:'kind',name:(real<h.size?'当':'')+(real<h.size&&h.size>3?' ':'')+sizeName(h.size),b:h.raw,f:1,m:1}],type={};
  for(const c of h.chips){
    if(c.who==='type'){const k=h.types.find(k=>TYPES[k].name===c.name);out.push(type[k]={at:'kind',...c})}
    else if(c.who==='gua'){const g=Object.keys(GUA).find(k=>GUA[k].name+'卦'===c.name),k=h.types.filter(k=>GUA[g].types.includes(k)).sort((a,b)=>TYPES[b].fan-TYPES[a].fan)[0];type[k].b+=c.b;type[k].f+=c.f;type[k].m*=c.m}
    else out.push({at:c.who||(c.name==='签'?'sign':'lamp'),...c});
  }
  // 开光牌：tile 是哪一张，加成就写在那张牌上。不加分的也写：给铜钱、点灯、换花色
  const mk=h.groups.flatMap(usedOf).filter(markAt),kind=x=>MARKS[markAt(x)],say=(tile,x)=>{const o=out.find(c=>c.at==='mark'&&c.tile===tile&&!c.say);o?Object.assign(o,x):out.push({at:'mark',tile,b:0,f:0,m:1,...x})};
  for(const x of mk)if(kind(x).coins)say(x,{coins:kind(x).coins});
  const lit=h.lights[h.lights.length-1],own=h.groups.some(g=>tilesOf(g).some(t=>rowOf(t)===lit))&&(lit===nextLamp(S)||has(S,'any')),L=mk.find(x=>kind(x).lamp); // 最后这盏不是牌点的，就是“灯”点的
  if(L!==undefined&&h.lights.length&&!own)say(L,{say:'亮灯'});
  for(const g of h.groups)usedOf(g).forEach((x,k)=>{const T=tilesOf(g),as=usedOf(g).length<T.length?T.find(t=>t%9===plain(x)%9)??plain(x):T[k];if(as!==plain(x)&&mk.includes(x)&&kind(x).suit)say(x,{say:'当'+tileName(as)})});
  return out;
}
const bub=c=>(c.b?`<span class="bub b">+${c.b}</span>`:'')+(c.f?`<span class="bub">${c.f>0?'+':''}${c.f} 番</span>`:'')+(c.m>1?`<span class="bub m">${times(c.m)}</span>`:'');
const kindHtml=(c,i)=>`<span class="kind">${c.name}${c.b?`<i>${i?'+':''}${c.b}</i>`:''}${c.f?`<u>${c.f} 番</u>`:''}${c.m>1?`<u>${times(c.m)}</u>`:''}</span>`;
let view={h:null,steps:[],extra:0};
// 只画前 n 步加的分；平时全画，胡的时候一步一步来
function drawScore(n=view.steps.length){
  const {h,steps}=view,on=steps.slice(0,n),at=k=>on.filter(c=>c.at===k),last=on[on.length-1],hop=k=>n<steps.length+1&&busy&&last&&last.at===k?'hop':'';
  let base=h?h.counted:0,fan=1,mul=1;on.slice(1).forEach(c=>{base+=c.b;fan+=c.f;mul*=c.m});fan=Math.max(1,fan);
  $('sum').innerHTML=h?`<span class="b">${base}</span>×<span class="f">${fan}<small>番</small></span>${mul>1?`<span class="m">${times(mul)}</span>`:''}=<strong class="${busy?'hop':''}">${Math.round(base*fan*mul)}</strong>`:'';
  const z=G*Math.min(1,($('board').clientWidth-34)/(($('sum').style.zoom=1,$('sum').offsetWidth)||1)/G);$('sum').style.zoom=z;
  $('names').innerHTML=h?at('kind').map(c=>`<span>${c.name}</span>`).join(''):'';
  $('kinds').innerHTML=(h&&busy?at('kind').map(kindHtml).join(''):'')+(h&&h.bad.length?`<span class="kind bad">犯忌 ${h.bad.length} 组，不计底分</span>`:'');
  const kw=[...$('kinds').children].reduce((a,e)=>a+e.offsetWidth+6,0);$('kinds').style.scale=Math.min(1,(iw-300)/(kw||1)); // 牌型多的时候缩一点
  $('lampadd').innerHTML=busy?at('lamp').map(bub).join(''):'';$('lampadd').className='flex '+hop('lamp');
  $('fuon').innerHTML=S.fu?fuArt(S.fu,46)+(busy?at('fu').map(bub).join(''):S.thunder?bub({m:3}):''):'';$('fuon').hidden=!S.fu;if(S.fu)$('fuon').setAttribute('aria-label',FU[S.fu].name);
  $('signadd').innerHTML=(busy?at('sign').map(bub).join(''):'')||(S.next.fan||S.next.mul>1?bub({f:S.next.fan,m:S.next.mul}):'');
  document.querySelectorAll('#pals .add').forEach(e=>{const id=e.parentNode.dataset.f;e.innerHTML=busy?at(id).map(bub).join(''):'';e.className='add '+hop(id)});
  document.querySelectorAll('#hand .got').forEach(e=>e.remove());
  if(busy){const ups=[...document.querySelectorAll('#hand .tile.count')];for(const c of at('mark')){const k=ups.findIndex(e=>S.hand[e.dataset.i]===c.tile);if(k>=0)ups.splice(k,1)[0].insertAdjacentHTML('beforeend',`<span class="got">${c.coins?`<span class="bub b">+${c.coins}${coinI}</span>`:''}${c.say?`<span class="bub m">${c.say}</span>`:''}${bub(c)}</span>`)}}
  $('cal').innerHTML=chipHtml(at('yi')[0],at('ji')[0],h?h.bad:[]);
}
// 黄历的一行：上面是黄历的说法，下面小一号写解释；字牌有七种，画不下，只写字
const sideHtml=r=>r.tiles.length>6?'':minis(r.tiles),dayBox=(t,off)=>`<span class="bub ${off?'zero':''}">${t}</span>`,addHtml=r=>r.add?dayBox(r.add,r.none):'',nameHtml=r=>`<b>${r.name}</b><small>${rich(r.say)}</small>`;
// 某一天黄历上的几行：name 用黄历的词，say 是下面那句解释，key 是这一行管的那条忌，none 是犯忌的组不计底分
function dayRows(k){
  const d=S.cal[k],y=d.yi&&YI[d.yi],out=[];
  if(y)out.push({yi:1,name:y.name,tiles:y.tiles,say:y.text,add:y.n?`+${yiOf(S,k)} 番`:''});
  for(const key of jiOf(d)){const j=TABOO[key];
    out.push({off:S.fu==='zhai'||!TABOO[key].bad&&has(S,'iron'),key,name:j.name,tiles:j.tiles,say:key==='visit'&&k===S.round&&S.rest?`${FRIENDS[S.rest].name}当天无效`:tabooSay(key),none:k===2,add:j.say?'':k<2?`每组 -${fineOf(S)} 番`:'不计底分'})}
  return out;
}
function calHtml(yi,ji,bad){
  const hurt=r=>r.key&&(TABOO[r.key].bad?bad.some(g=>TABOO[r.key].bad(g,view.h)):false);
  const row=r=>{const now=r.yi?yi&&yi.f&&`+${yi.f} 番`:ji&&`-${-ji.f} 番`;return `<p class="${r.off?'off':r.yi?yi?'hit':'':ji||hurt(r)?'hurt':''}"><span class="dot ${r.yi?'':'ji'}">${r.yi?'宜':'忌'}</span><span class="what">${nameHtml(r)}</span>${now?dayBox(now):addHtml(r)}</p>`};
  return `<h3 class="d${S.round}"><i></i>第 ${S.guan+1} 关 ${DAYS[S.round]}${hueTile(hueOf(S))}</h3>`+dayRows(S.round).map(row).join('');
}
// 桌上的小黄历：只写字，牌图点开看。仙人的规矩也并在这里
function chipHtml(yi,ji,bad){
  const hurt=r=>r.key&&TABOO[r.key].bad&&bad.some(g=>TABOO[r.key].bad(g,view.h));
  const row=r=>`<p class="${r.off?'off':r.yi?yi?'hit':'':ji||hurt(r)?'hurt':''}"><span class="dot ${r.yi?'':'ji'}">${r.yi?'宜':'忌'}</span><span class="what">${nameHtml(r)}</span>${addHtml({...r,add:r.add.replace('每组 ','')})}</p>`;
  const g=rule(S,'wild')?`<p>${token('gourd',24)}可当任意牌${tile(S.wild)}</p>`:rule(S,'fan')&&S.fans.length?`<p>${token('fan',24)}<span class="fans">${S.fans.map(t=>tile(t)).join('')}</span>${S.fans.length<5?'花色任意':''}</p>`:S.guest?`<p>${token(S.guest,24)}${GUESTS[S.guest].cut&&S.cut!=null?`已移除${HUE_NAME[S.cut]}`:GUESTS[S.guest].text.replace(/，.*/,'')}</p>`:'';
  return `<h3 class="d${S.round}">第 ${S.guan+1} 关 ${DAYS[S.round]}${opened(S,'cal')?`${hueTile(hueOf(S))}`:''}</h3>${(opened(S,'cal')?dayRows(S.round):[]).map(row).join('')}${g}`;
}
function place(gaps){
  const n=S.friends.length,lamp=opened(S,'lamp'),tw=Math.min((iw-gaps*9-4)/Math.max(14,S.hand.length),60),handTop=bot+tw*157/118+10,p=88,bench=handTop+8,ah=92*Math.min(G,1.3);
  const palsTop=H-bench-(n||opened(S,'lamp')?p+4:0),z=Math.min(G,1.25),bh=110*z,l=36*z,bw=Math.min(400*G,iw-2*238),top=14+Math.max(0,palsTop-14-bh-l-90)*.35,below=top+bh+8,lampTop=palsTop-l*1.3-5;
  css('hand',{bottom:bot});$('hand').style.setProperty('--w',tw+'px');
  css('board',{left:(iw-bw)/2,width:bw,top,height:bh});css('lamps',{top:lampTop});$('lamps').style.setProperty('--l',l+'px');$('lamps').style.setProperty('--gap',94-l+'px');
  const zone=below+Math.max(0,((lamp?lampTop:palsTop)-below-30)*.5);css('kinds',{top:zone});css('hint',{top:zone});
  css('bench',{left:iw/2-250,bottom:bench});$('bench').hidden=!n&&!lamp;css('pals',{left:-20,right:20,bottom:bench+5,gap:94-p});
  css('fuon',{left:(iw+bw)/2+7,top:top-2});
  css('tube',{left:iw/2+224,bottom:bench});$('signadd').style.cssText=`left:${iw/2+248}px;bottom:${bench+70}px`;
  for(const k of ['swap','play'])css(k,{bottom:bench,height:ah});
  $('lamps').hidden=!lamp;$('tube').hidden=!opened(S,'sign')&&!S.signs.length;
  return {lamp};
}
function draw(){
  const {b,order,groups,rest}=layout(),mine=chosen(),h=sel.size?mine:b,goal=goalOf(S),p=place(groups.length);
  const picked=mine?pickOf(mine).flat():[],real=mine?picked.length:groups.flat().length;view={h,steps:h?stepsOf(h,h.size?real:0):[],extra:mine?sel.size-real:0};see(S.friends.map(x=>x.id));
  $('goal').textContent=`${S.got} / ${goal}`;$('fill').style.transform=`scaleX(${Math.min(1,S.got/goal)})`;
  $('tube').innerHTML=`${tubeI}${S.signs.length?`<b class="mark">${S.signs.length}</b>`:''}`;$('tube').disabled=!S.signs.length;
  const nx=nextLamp(S),soon=h?h.lights:[];
  $('lamps').classList.toggle('dark',!!bans(S,'dark'));$('lampset').innerHTML=ROWS.map((r,i)=>`<span class="lamp ${S.lit[i]?'on':soon.includes(i)?'on soon':i===nx&&!bans(S,'dark')?'next':''}">${LANTERN[i]}<b>${r}</b></span>`).join('');
  $('pals').innerHTML=(p.lamp||S.friends.length?seated():[]).map(x=>x?pal(x.id,88,'button',`<span class="add"></span>${x.id===S.rest?'<span class="rest">歇</span>':''}`,false):'<span class="pal"></span>').join('');
  drawScore();
  const t=i=>`<button class="tile${fresh.has(i)?' new':''}" data-i="${i}" aria-pressed="${sel.has(i)}" aria-label="${tileName(S.hand[i])}">${face(S.hand[i])}${gourdOn(S.hand[i])}${badgeOn(S.hand[i])}</button>`;
  $('hand').className='hand';$('hand').innerHTML=groups.map((g,k)=>`<div class="grp${sel.size?' plain':b.bad.includes(order[k])?' bad':''}">${g.map(t).join('')}</div>`).join('')+rest.map(t).join('');
  const lost=mine&&tabooed(S,[...sel].map(i=>S.hand[i]),mine);
  const cap=swapMax(S),hint=line||(sel.size>cap&&cap<MAX_SWAP&&!mine?.size?`当天每次最多换 ${cap} 张`:lost?`${sizeName(lost.size)}的胡法犯忌，得分仅 ${lost.total}`:S.plays===S.startPlays&&S.swaps===SWAPS+bans(S,'swaps')&&!S.used?(S.guest?stepOf(S)===0&&HINT_GUEST[Object.keys(HINT_GUEST).find(k=>rule(S,k))]:HINT[stepOf(S)])||'':stepOf(S)===0&&S.plays===PLAYS-1&&!S.used?'胡牌时可加选无用的牌，一并换新':h||sel.size?'':'选择手牌，换牌或打出');
  $('hint').textContent=hint;$('hint').hidden=!hint;
  $('basket').hidden=!rule(S,'basket');if(S.basket){$('basket').innerHTML=`${token('basket',30)}<b>${S.basket.length}</b>`;$('basket').disabled=!S.basket.length;$('basket').classList.toggle('used',S.picked)}
  $('swap').innerHTML=`${sel.size?`换 ${sel.size} 张`:'换牌'}<small>剩 ${S.swaps} 次</small>`;$('swap').disabled=!canSwap(S,sel.size||1);
  $('play').innerHTML=`${h&&h.size<=3?'打':'胡'}<small>剩 ${S.plays} 次</small>`;$('play').disabled=sel.size>maxPlay(S)||(!h&&!sel.size);
  tip=null;firstTip();
}
function doSwap(){if(!busy&&!sel.size){line='请先选择要换的牌';return draw()}if(busy||!canSwap(S,sel.size))return;line='';fresh=new Set(sel);cnt().sw.push(sel.size);swap(S,[...sel]);sel.clear();draw();fresh.clear();save()}
// 算分时按钮照常亮着，重复点由 busy 挡住。不要在这里先 disabled、算完再恢复：iPhone 上出现过牌已经算完，两个按钮还灰着点不动，点一下牌才好
async function doPlay(){
  if(busy||S.mode!=='play'||sel.size>maxPlay(S))return;const mine=chosen(),{b,groups:auto}=layout(),h=sel.size?mine:b;if(!h&&!sel.size)return;
  const groups=mine?pickOf(mine):sel.size?[]:auto,ids=sel.size?[...sel]:groups.flat();line='';busy=true;$('hint').hidden=true;
  if(h){
    // 打出去的牌全程抬着，陪打的也一样；算分的那几组再依次跳一下
    const mark=(is,c)=>is.forEach(i=>$('hand').querySelector(`[data-i="${i}"]`).classList.add(c));mark(ids,'up');
    $('hand').classList.add('playing');drawScore(1);
    for(const g of groups){mark(g,'count');await wait(170)}
    for(let k=2;k<=view.steps.length;k++){drawScore(k);await wait(view.steps[k-1].at==='kind'?420:320)}
    await wait(500);
  }
  cnt().hu.push(h?h.total:0);const tail=S.tail,kept=play(S,h,ids);if(S.tail!==tail)line=`${FRIENDS.gecko.name}：增加 1 次胡牌`;sel.clear();fresh=new Set(S.hand.map((_,i)=>i).filter(i=>i>=kept));
  busy=false;const over=S.mode==='won'||S.mode==='miss';if(over)record();if(S.mode==='won')finishRound(S);
  save();
  if(over){$('goal').textContent=`${S.got} / ${goalOf(S)}`;$('fill').style.transform=`scaleX(${Math.min(1,S.got/goalOf(S))})`;busy=true;await wait(650);busy=false;veil()}else{draw();if(S.mode==='keep')veil()}
  fresh.clear();
}

// 开光牌的效果写在牌上方。每种第一次摸到时自己出来，记在这台手机上；以后长按再看
let tip=null,held=false,press=0;const onTable=()=>S.mode==='play'&&['pop','veil','home'].every(k=>$(k).hidden);
function hideTip(){if(!tip)return;if(tip.m&&onTable()&&Date.now()-tip.at>600){told.add(tip.m);try{localStorage.setItem(TOLD,JSON.stringify([...told]))}catch{}}tip=null;$('hand').querySelector('.tip')?.remove()}
function showTip(i,first){
  const e=document.querySelector(`#hand [data-i="${i}"]`),m=markAt(S.hand[i]);if(!e||!m)return;hideTip();tip={i,m:first?m:null,at:Date.now()};
  $('hand').insertAdjacentHTML('beforeend',`<div class="tip">${badge(m)}<span>${markSay(m)}</span><i></i></div>`);
  const b=$('hand').lastElementChild,g=e.parentNode.id==='hand'?0:e.parentNode.offsetLeft,x=g+e.offsetLeft+e.offsetWidth/2,w=b.offsetWidth,l=Math.max(0,Math.min($('hand').clientWidth-w,x-w/2));
  b.style.left=l+'px';b.lastElementChild.style.left=x-l+'px';
}
function firstTip(){if(tip||busy||!onTable())return;const i=S.hand.findIndex(x=>markAt(x)&&!told.has(markAt(x)));if(i>=0)showTip(i,true)}
document.addEventListener('pointerdown',e=>{hideTip();held=false;clearTimeout(press);const b=e.target.closest?.('#hand [data-i]');if(b&&!busy&&badgeOn(S.hand[b.dataset.i]))press=setTimeout(()=>{held=true;showTip(+b.dataset.i)},380)},true);
for(const k of ['pointerup','pointercancel'])document.addEventListener(k,()=>clearTimeout(press),true);
document.addEventListener('click',()=>setTimeout(firstTip)); // 等这一下点完再看

// ---- 过关之间 ----
// 道友的说明和当前加成。数都由 rules.js 的 nowOf、handAdd 算，和胡牌算分是同一份
const HUE_NAME=['万字','条子','筒子'];
const stage=()=>S.mode==='shop'?dawnOf(S):S; // 小卖部里看下一天
// 说明里举得出具体牌的，后面摆一例
const FRIEND_EG={ducks:[23,24],elephant:[20,21],hopper:[11,12,14],butterfly:[0,10,20],roo:[31,31]};
const sayOf=(id,T)=>{const h=FRIENDS[id].today&&opened(T,'cal')?hueOf(T):undefined;return `<span class="say2">${rich(FRIENDS[id].text.replace('当日花色',x=>h===undefined?x:HUE_NAME[h]))}${FRIEND_EG[id]?' '+exTiles(FRIEND_EG[id]):''}</span>`};
const ZERO={b:'<span class="bub b">+0 底分</span>',f:'<span class="bub">+0 番</span>',m:'<span class="bub m">×1</span>'};
const plus=([b,f,m,c],u)=>(b?`<span class="bub b">+${b} 底分</span>`:'')+(f?`<span class="bub">+${f} 番</span>`:'')+(m>1?`<span class="bub m">${times(m)}</span>`:'')+(c?`<span class="bub c">+${c} 铜钱</span>`:'')||ZERO[u]||'<span class="bub no">+0</span>';
const listed=(n,L)=>n.kind==='per'?L.map((v,i)=>`${i+1} 组 ${plus(v)}`).join(' '):(n.kind==='eg'?'符合时 ':'')+plus(L[0],n.unit);
// 这个数是怎么来的：累计到多少，从什么时候算起
const SINCE={koi:x=>`入观后已过 ${x.n} 天`,bee:x=>`入观后点满 ${x.n} 圈灯`,phoenix:x=>`入观后点满 ${x.n} 圈灯`,snake:x=>`入观后拆了 ${x.n} 个福袋`,taotie:x=>`入观后花了 ${x.n} 铜钱`,
  myna:(x,c,T)=>T.said?.length?`今天胡过${T.said.map(k=>TYPES[k].name).join('、')}`:'今天还没有胡过牌型',pangolin:(x,c)=>`今天已胡 ${c.done} 把`,mayfly:(x,c)=>c.done?'今天第一把已胡过':'今天第一把还没胡',tanuki:(x,c)=>`今天已换掉 ${c.toss} 张`,sloth:(x,c)=>c.used?'这一把换过牌':'这一把没换过牌',
  moth:(x,c)=>`亮着 ${c.lit} 盏灯`,qilin:(x,c)=>`亮着 ${c.lit} 盏灯`,turtle:(x,c)=>`${5-c.lit} 盏灯没亮`,sheep:(x,c)=>`隔壁有 ${c.near(x)} 位灯亮着`};
const SOFT_FROM=BOSS.findIndex(b=>Object.keys(b).join('|').split('|').some(k=>!TABOO[k].bad))+1,FROM_TYPE={ducks:'sidui',elephant:'gao',sparrow:'xi',spider:'zhi',frog:'long'},jiNames=L=>L.map(k=>TABOO[k].name).join('、');
// 不加分或看黄历的道友，写清今天有没有用上
function stateSay(id,T){
  const day=S.mode==='shop'?DAYS[T.round]:'今天',F=FRIENDS[id],known=opened(T,'cal')&&jiOf(T.cal[T.round]||{}).length+!!T.cal[T.round].yi;
  if(F.today)return opened(T,'cal')&&hueOf(T)!==undefined?'花色每天更换':'花色每天更换，翻开黄历可见';
  if(id==='hedgehog'){const L=known?jiToday(T,true):[];return L.length?`${day}：${L.map(k=>JI[k].say).join('、')}，已挡下`:`${known?day+'没有，':''}第 ${SOFT_FROM} 关起的凶日才有`}
  if(id==='lion'||id==='tapir'){const L=known?jiToday(T,false):[];return known?L.length&&T.fu!=='zhai'?`${day}忌${jiNames(L)}`:`${day}没有这类忌`:''}
  if(id==='shiba')return known?T.cal[T.round].yi&&yiOf(T)?`${day}宜${YI[T.cal[T.round].yi].name}`:`${day}没有加番的宜`:'';
  if(id==='hopper'){const L=[0,1,2].filter(s=>T.lit[rowOf(s*9)]);return L.length?`现在能跳：${L.map(s=>HUE_NAME[s]).join('、')}`:'现在万、条、筒的灯都没亮'}
  if(S.mode!=='shop'&&id==='gecko')return S.tail===S.guan?'本关已用过':'本关还没用';
  if(S.mode!=='shop'&&id==='cat')return S.used?'这一把已用过':'这一把还没用';
  if(id==='candle'&&T.lit.every(Boolean))return '本关已点满，×2 已算过';
  const t=FROM_TYPE[id]&&TYPES[FROM_TYPE[id]];return t?`${t.name} ${t.fan} 番${t.note&&!['spider','sparrow'].includes(id)?'：'+t.note:''}`:'';
}
// 货架上的：写现在请来马上加多少，从零攒的就是 0。看牌的道友只在座位灯亮、数字和说明不一样时写
function wareNow(id){
  if(S.mode!=='shop')return '';
  const T=stage(),seat=[0,1,2,3,4].find(k=>!T.friends.some(y=>y.seat===k)),x={id,n:0,seat};T.friends=[...T.friends,x];
  const n=nowOf(T,x);if(n.kind!=='live'&&!n.on)return id==='hedgehog'?`<small class="wnow">第 ${SOFT_FROM} 关起才有用</small>`:'';
  return `<span class="wnow">${n.kind==='per'?'1 组':n.kind==='eg'?'符合时':'当前'} ${plus(n.now[0],n.unit)}</span>`;
}
// 小卡片放 card，占满整个画面的放 full
function show(id,html,full){$(id).hidden=false;$(id+'card').hidden=!!full;$(id+'full').hidden=!full;$(id+(full?'full':'card')).innerHTML=html;$(id+(full?'card':'full')).innerHTML='';$(id+'card').scrollTop=0}
const ware=(id,foot,w=84)=>`<div class="ware"><div class="flex"><img src="${portrait(id)}" alt="" style="width:${w}px;height:${w}px"><div><h2>${FRIENDS[id].name}</h2>${rareTag(id)}${FRIENDS[id].today&&S.mode==='shop'?'<small class="wnow"> 每天更换</small>':''}${wareNow(id)}</div></div><p>${sayOf(id,stage())}</p>${foot}</div>`;
const tri=l=>`<span class="tri">${[...l].reverse().map(x=>`<i class="${x==='1'?'':'y'}"></i>`).join('')}</span>`;
const bagI=px(24,24,[['e','#c93a24',12,15,8.6,7.6],['r','#c93a24',8,4,8,6],['e','#ff7a4a',8.5,13,2.4,3],['r','#f6b52a',7,8,10,2],['r','#f6b52a',11,13,3,6],['r','#f6b52a',9,15,7,2]]);
// 翻开的福袋和舍牌。picked 是点中的第几张；翻开的记在存档里，刷新了还在
let picked=new Set();
const extras=()=>S.extra||[],owned=t=>S.deck[t]+extras().filter(x=>plain(x)===t).length; // 自己的牌堆里这种牌一共几张，算上开光的
// 小卖部的两个入口。挑福袋、舍牌、挑卦会盖住小卖部，那时只留用得上的那一个
const LOOK={types:'<button class="tool" data-act="types">牌型</button>',deck:'<button class="tool" data-act="deck">牌堆</button>'},lookHead=(t,k)=>`<div class="head"><h1>${t}</h1>${LOOK[k]}</div>`;
function openHtml(){
  const o=S.shop.open,bag=o.bag,ts=bag?bag.map(x=>x.m?marked(x.t,x.m):x.t):o.cut,one=bag&&bag[[...picked][0]],n=picked.size;
  const cell=(t,i)=>{const x=bag&&bag[i];return `<button class="draw5 ${picked.has(i)?'on':''}" data-act="five:${i}" aria-pressed="${picked.has(i)}">${`<span class="tile">${face(t)}${gourdOn(t)}${badgeOn(t)}</span>`}<b>${tileName(t)}</b>${bag?`<small>${x.m?'开光牌':'普通牌'}</small>`:''}</button>`};
  const say=!bag?'':!one?'':one.m?`加入牌堆。${markSay(one.m)}`:`加入牌堆，由 ${owned(one.t)} 张增至 ${owned(one.t)+1} 张`;
  return `${lookHead(bag?'福袋：选择一张加入牌堆':'舍牌：最多移除两张','deck')}<div class="five">${ts.map(cell).join('')}</div>${bag?`<p class="say5 say2">${say||'&nbsp;'}</p>`:''}<div class="row">${btn('fiveno','放弃')}${btn('fiveok',bag?'加入':n?`移除 ${n} 张`:'移除',bag?'gold':'red',!n)}</div>`;
}
// 挑一卦：前两关过关送的、小卖部花钱问的，都是这一张
const guaHtml=(offer,title)=>`${lookHead(title,'types')}<div class="pick guas">${offer.map(k=>{const lv=S.gua[k]||0,up=(a,b,c,t)=>`<span class="lvup ${c}">${a}${arrowI}<b>${b}</b>${t}</span>`;
    return `<div class="ware"><div class="gh">${tri(GUA[k].line)}<h2>${GUA[k].name}</h2></div>${GUA[k].types.filter(t=>typeOn(S,t)).map(t=>{const T=TYPES[t];return `<div class="gt"><p><b>${T.name}</b></p>${egHtml(T.eg,T.key,T.big?16:22)}</div>`}).join('')}<div class="gb ${lv?'up':''}">${(([b0,,m0],[b1,,m1])=>`底分 ${lv?up('+'+b0,'+'+b1,'g',''):`<b class="g">+${b1}</b>`}<span>番数</span> ${lv?up(times(m0),times(m1),'',''):`<b class="m">${times(m1)}</b>`}`)(guaOf(k,lv),guaOf(k,lv+1))}</div>${btn('gua:'+k,'选择','gold price')}</div>`}).join('')}</div>`;
function shopHtml(){
  const lamp=opened(S,'lamp',1);
  const L=S.shop,full=S.friends.length>=MAX_FRIENDS,nr=(S.round+1)%3,g=G,top=100*Math.min(g,1.2),foot=104,ch=Math.min(300,H-top-foot-bot-14),y=top+(H-top-foot-bot-14-ch)/2;
  const thing=(act,icon,name,c,off)=>`<button class="thing" data-act="${act}" ${off?'disabled':''}><span class="ic">${icon}</span><span><h2>${name}</h2>${coin(c)}</span></button>`;
  return `<div class="wood"></div><div class="awn"></div><div class="in"><div class="ab flex till" style="left:0;top:8px">${plaque('小卖部')}${LOOK.types}${LOOK.deck}</div>
  <img class="ab" src="art/dog.png" alt="" style="height:${100*g}px;top:${y-100*g+10}px;left:50%;transform:translateX(-50%)">
  ${L.fu?`<button class="ab fuhang" data-act="fu" aria-label="${FU[L.fu].name}">${fuArt(L.fu,Math.round(44*Math.min(g,1.2)))}</button>`:''}
  <div class="ab money" style="right:0;top:10px;z-index:3">${coin(S.coins)}</div>
  <div class="ab shelf" style="top:${y}px;height:${ch}px;--g:${Math.min(g,1.2)}"><div class="col ${canAsk(S)?'three':''}">${opened(S,'sign',1)?thing('lot',tubeI,'求签',LOT_PRICE,S.signs.length>=MAX_SIGNS||S.coins<LOT_PRICE):''}${canAsk(S)?thing('ask','<span class="asktri">'+tri('101')+'</span>','问卦',guaPrice(S),S.coins<guaPrice(S)):''}${thing('roll',rollI,'换一批',rollPrice(S),S.coins<rollPrice(S))}</div>
  ${L.offers.map((id,k)=>id?ware(id,btn('buy:'+k,coin(PRICE[FRIENDS[id].rare]),'gold price',full||S.coins<PRICE[FRIENDS[id].rare]),84*Math.min(g,1.1)):'<div class="ware gone"><p>已入观</p></div>').join('')}
  <div class="col">${thing('bag',bagI,'福袋',bagPrice(S),S.coins<bagPrice(S))}${thing('she',tile(33)+'<b class="mark">－</b>','舍牌',CUT_PRICE,!L.cut||S.coins<CUT_PRICE)}</div></div></div>
  <div class="counter" style="height:${foot+bot-4}px"></div>
  <div class="in"><div class="ab own" style="bottom:${bot}px;height:${foot-12}px"><div class="flex" style="gap:12px">${(lamp?seated():seated().filter(Boolean)).map((x,k)=>x?pal(x.id,68,'button',(lamp?seatTag(k,S.lit[k]):'')+(full?`<span class="back">退 ${sellPrice(x.id)}</span>`:'')):`<span class="pal empty" style="--p:68px">${seatTag(k,S.lit[k])}</span>`).join('')}</div><div class="flex" style="gap:8px">${S.signs.map(lot).join('')}</div>${btn('next',`第 ${S.guan+1+(nr===0)} 关 ${DAYS[nr]}`,'red go')}</div></div>`;
}
// 过了一天的结算：铜钱从哪来一行一行跳出来。最后一关打完不再花钱，只报分
function tallyHtml(){
  const T=S.tally,boss=T.round===2,bill=S.mode==='end'?[]:T.bill,row=(html,i,c='')=>`<p class="${c}" style="--i:${i}">${html}</p>`;
  const rows=[...bill.map(([t,n],i)=>row(`<span>${t}</span><b>+${n}</b>`,i)),...(T.sign?[row(`<span>${FRIENDS.monkey.name}</span><b>签 +1</b>`,bill.length)]:[])];
  return `<div class="tally ${boss?'boss':''}"><h1>第 ${T.guan+1} 关${boss?'通过':' '+DAYS[T.round]}</h1>${boss?sixLamps(T.guan+1):''}<div class="flex"><div class="won"><i>过</i><strong>${T.got}</strong><small>目标分 ${T.goal}</small></div>${rows.length?`<div class="bill">${rows.join('')}${bill.length?row(`<span>铜钱</span>${coin(T.coins)}`,rows.length+1,'all'):''}</div>`:''}</div>${btn('tallied',S.mode==='shop'?'去小卖部':'继续','red go')}</div>`;
}
// 鱼跃龙门：锦鲤跳过山门，一道光，变成龙。关了动画就直接看到龙
function leapHtml(){
  return `<div class="leap"><div class="sky"><span class="moon"></span><span class="gateicon">${px(36,24,GATE)}</span><i class="ray"></i>${[0,1,2,3,4,5,6,7].map(i=>`<i class="spark" style="--a:${i*45}deg"></i>`).join('')}<img class="fish" src="${portrait('koi')}" alt=""><img class="long" src="${portrait('dragon')}" alt=""><span class="sea"></span><i class="flash"></i></div><h1>小锦鲤化为龙</h1><p class="say2">每次胡牌 ${box(`+${koiFan(1e9)} 番`)}</p>${btn('leapt','好','gold')}</div>`;
}
function veil(){
  if(S.tally)return show('veil',tallyHtml());
  if(S.friends.some(x=>koiFull(x)&&!x.dragon))return show('veil',leapHtml());
  const m=S.mode;if(m==='next'){nextRound(S);return go(true)} // 第 1 关还没有小卖部，过了直接翻日历
  $('veil').hidden=m==='play';if(m==='play')return draw();
  see(m==='gift'?S.giftOffer:m==='shop'?S.shop.offers:[]);
  if(m==='gift')show('veil',`<h1>过关，选择一位道友同行</h1><div class="pick">${S.giftOffer.map(id=>ware(id,btn('gift:'+id,'请','gold price'))).join('')}</div>`);
  if(m==='gua')show('veil',guaHtml(S.guaOffer,'过关，选择一卦，提升所列牌型'));
  if(m==='shop')S.shop.open?show('veil',S.shop.open.gua?guaHtml(S.shop.open.gua,'选择一卦，提升所列牌型'):openHtml()):show('veil',shopHtml(),true);
  if(m==='miss')show('veil',`<h1>未达标，还差 ${goalOf(S)-S.got} 分</h1><div class="row">${btn('retry','重新开始当天','gold')}</div>`);
  if(m==='cut')show('veil',cutHtml());
  if(m==='fan')show('veil',fanHtml());
  if(m==='keep')show('veil',keepHtml());
  if(m==='end')show('veil',endHtml());
}
// ---- 仙人来串门 ----
// 宝剑：看着手牌和当天的黄历，挑一种花色斩掉
// 挑的时候要看得到手牌和当天的黄历
const lookRow=(hand,end='')=>`<div class="row cutrow">${opened(S,'cal')?`<div class="cal">${calHtml(null,null,[])}</div>`:''}${hand.length?`<div class="has">${hand.slice().sort(byKind).map(t=>tile(t)).join('')}</div>`:''}${end}</div>`;
// 芭蕉扇：三种里扇一种。笛子：刚胡的几组里留一组，隔天开头也一样
const fanHtml=()=>`<h1>选择一种牌，此后可当作任意花色</h1><div class="pick cuts three">${S.fanOffer.map(t=>`<div class="ware"><div class="has big">${tile(t)}</div>${btn('fan:'+t,'选择','gold price')}</div>`).join('')}</div>${lookRow(S.hand)}`;
const keepHtml=()=>`<h1>选择一组，保留至下一次胡牌</h1><div class="pick cuts three">${S.offer.map((a,k)=>`<div class="ware"><div class="has big">${a.map(t=>tile(t)).join('')}</div>${btn('keep:'+k,'保留','gold price')}</div>`).join('')}</div>${lookRow(S.hand,btn('keep:','均不保留'))}`;
function cutHtml(){
  const inSuit=k=>S.hand.filter(t=>suitOf(plain(t))===k).sort(byKind),rest=S.hand.filter(t=>plain(t)>26).sort(byKind);
  return `<h1>选择当天移除的花色</h1><div class="pick cuts">${SUIT.map((n,k)=>`<div class="ware"><div class="has">${inSuit(k).map(t=>tile(t)).join('')||'<span>手牌中没有</span>'}</div>${btn('cut:'+k,`移除${HUE_NAME[k]}`,'gold price')}</div>`).join('')}</div><div class="row cutrow">${opened(S,'cal')?`<div class="cal">${calHtml(null,null,[])}</div>`:''}${rest.length?`<div class="has">${rest.map(t=>tile(t)).join('')}</div>`:''}</div>`;
}
const shelfHtml=()=>`<div class="tokens">${SHELF.map(id=>{const g=GUESTS[id];return `<span class="slot ${g?'':'none'}">${token(id,58,tokens.has(id)?'':'shade')}<small>${g?g.name:'?'}</small></span>`}).join('')}</div>`;
function endHtml(){
  const id0=S.guest||'base';if(!tokens.has(id0)){tokens.add(id0);try{localStorage.setItem(GOT,JSON.stringify([...tokens]))}catch{}}
  const g=S.guest&&GUESTS[S.guest],nx=nextGuest(),n=nx&&GUESTS[nx],four=!SHELF.some(id=>tokens.has(id));
  return `<div class="sill"></div><h1 style="margin:10px 0 4px">${g?`六关通过，${g.name}赠${g.item}`:'六关全部通过'}</h1>${g?shelfHtml():`<div class="row" style="gap:26px">${S.friends.map(x=>pal(x.id,60)).join('')}</div>`}
  <div class="row">${n?`<div class="knock">${four?SHELF.slice(0,4).map(k=>token(k,40)).join(''):token(nx,46)}<div><b>${four?'四位仙人来串门':n.name+'来串门'}</b>${four?'':`<p>${n.text}</p>`}</div>${btn('pick:'+nx,'看看','red')}</div>`:''}${btn('home','首页')}${btn('log','战绩')}${btn('new','再玩一场','gold')}</div>`;
}
// 回合开始。每天都先看日历，点亮今天，再介绍新出现的东西
function go(first){
  $('home').hidden=true;
  S.cnt=null;S.startPlays=S.plays;sel.clear();line='';save();veil();
  if(first&&['play','cut','fan','keep'].includes(S.mode))calPage(true);else intro();
}
const mark=k=>{S[k]=true;S.snap=JSON.stringify({...JSON.parse(S.snap),[k]:true});save()};
function intro(){
  if(stepOf(S)===OPEN.sign&&S.signs.length&&!S.signSeen){mark('signSeen');drawLot(S.signs.length-1,'获赠一支签')}
  if(stepOf(S)===OPEN.lamp&&!S.lampSeen&&!S.guest){mark('lampSeen');lampPop()}
}

// ---- 战绩 ----
// 每天得几分、胡几次、换几次、重来几次，用来校准试打的电脑。只存在这台手机里，玩家自己点复制才拿得走，页面不往外发
const LOG='hunaoguan-log',KEEP_LOG=20,logs=(()=>{try{return JSON.parse(localStorage.getItem(LOG))||[]}catch{return []}})();
const cnt=()=>S.cnt||(S.cnt={sw:[],hu:[]}); // 这回合每次换几张、每把几分
const saveLog=()=>{try{localStorage.setItem(LOG,JSON.stringify(logs))}catch{}};
function newLog(){if(logs.length&&!logs[logs.length-1].days.length)logs.pop();logs.push({v:RULES,guest:S.guest||null,seed:S.seed,days:[]});logs.splice(0,logs.length-KEEP_LOG);saveLog()}
function record(){
  if(!logs.length)newLog();const L=logs[logs.length-1].days,day=S.cal[S.round];let d=L[L.length-1];
  if(!d||d.g!==S.guan||d.r!==S.round)L.push(d={...(logs[logs.length-1].v!==RULES&&{v:RULES}),g:S.guan,r:S.round,goal:goalOf(S),cal:opened(S,'cal')?day:{},fr:S.friends.map(x=>x.id),...(S.fu&&{fu:S.fu}),tries:[]});
  d.tries.push({ok:S.mode==='won',got:S.got,...cnt()});saveLog();
}
let logAt=null; // 正在看第几场，null 是最新的
const played=()=>logs.filter(m=>m.days.length),shownLog=()=>{const L=played();return L[logAt??L.length-1]};
function logPop(k=null){
  logAt=k;const L=played(),i=k??L.length-1,m=L[i],row=d=>{const t=d.tries[d.tries.length-1];return `<tr><td>第 ${d.g+1} 关 ${DAYS[d.r]}</td><td>${t.got} / ${d.goal}</td><td>${t.hu.length}</td><td>${t.sw.length}</td><td>${d.tries.length-1}</td></tr>`};
  if(!m)return pop(`<h1>战绩</h1><p>打完一天就有了</p><div class="row">${btn('close','关闭')}</div>`);
  pop(`<div class="flex logtop">${L.length>1?btn('logat:'+(i-1),'上一场','',!i):''}<h1>战绩${L.length>1?` ${i+1}/${L.length}`:''}</h1>${L.length>1?btn('logat:'+(i+1),'下一场','',i===L.length-1):''}</div><p>${[m.guest&&GUESTS[m.guest].name,logEnd(m),m.seed&&'签号 '+m.seed].filter(Boolean).join('，')}</p><div class="log scroll"><table><tr><th></th><th>分</th><th>胡</th><th>换牌</th><th>重来</th></tr>${[...m.days].reverse().map(row).join('')}</table></div><div class="row">${btn('copylog','复制','gold')}${btn('close','关闭')}</div>`);
}
async function copyLog(){
  const t=logShare(shownLog()),b=document.querySelector('[data-act="copylog"]');let ok=false;
  try{await navigator.clipboard.writeText(t);ok=true}catch{
    const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px';document.body.append(a);a.select();a.setSelectionRange(0,t.length);try{ok=document.execCommand('copy')}catch{}a.remove()}
  if(ok){if(b)b.textContent='复制好了';return}
  pop(`<h1>长按全选，再复制</h1><textarea class="logtext" readonly></textarea><div class="row">${btn('close','关闭')}</div>`);document.querySelector('.logtext').value=t;
}

// ---- 首页 ----
const homeI=px(24,22,[['r','#c93a24',10,2,4,2],['r','#c93a24',7,4,10,2],['r','#c93a24',4,6,16,2],['r','#c93a24',1,8,22,2],['r','#ff7a4a',10,2,2,1],['r','#ff7a4a',7,4,4,1],['r','#ff7a4a',4,6,5,1],['r','#fdebc3',4,10,16,10],['r','#8a5521',10,13,4,7],['r','#f6b52a',6,13,2,3],['r','#f6b52a',16,13,2,3]]);
const redLamp=px(22,30,[['r','#8a5521',10,0,2,4],['r','#f6b52a',7,4,8,2],['e','#e2382a',10.5,13,9.4,7.4],['e','#ff7a4a',7,10,3,3],['r','#a92418',10,6,1,14],['r','#f6b52a',7,20,8,2],['r','#f6b52a',8,22,1,5],['r','#f6b52a',10,22,2,7],['r','#f6b52a',13,22,1,5]]);
const LAMP_AT=[[-212,212],[-178,202],[-146,198],[146,198],[178,202],[212,212]],FLIES=[[-330,190],[-190,70],[330,210],[210,40],[-400,90],[390,120]];
const untouched=()=>S.mode==='play'&&!S.guan&&!S.round&&!S.got&&S.plays===S.startPlays&&S.swaps===SWAPS;
let gate=null;
function home(){
  const end=S.mode==='end',fresh=untouched(),nr=(S.round+1)%3,shop=['shop','next'].includes(S.mode),over=S.round===2&&['gua','shop','end'].includes(S.mode);
  const lit=S.guan+(over?1:0),nx=nextGuest(),g=S.guest&&!end&&GUESTS[S.guest].name;
  const where=`第 ${S.guan+1+(shop&&nr===0)} 关`,sub=end?'':fresh?g||'':g?`${g} · ${where}`:`${where} · ${DAYS[shop?nr:S.round]}`;
  const at=(x,b,o='')=>`style="left:calc(50% + ${x}px);bottom:${b}px;${o}"`;
  $('home').innerHTML=`<div class="pets">${[['dog',-368,144,136],['rabbit',233,140,122]].map(([f,x,b,w])=>`<img src="art/${f}.png" alt="" ${at(x,b,`width:${w}px`)}>`).join('')}</div>
  ${LAMP_AT.map(([x,b],i)=>`<span class="redlamp ${i<lit?'on':''}" ${at(x-17,b)}>${redLamp}</span>`).join('')}
  <h1 class="gatename" aria-label="胡闹观"><span>胡</span><span>闹</span><span>观</span></h1>
  ${SHELF.filter(id=>tokens.has(id)).map((id,i)=>`<span ${at(-150+i*38,396)}>${token(id,36)}</span>`).join('')}
  <img class="cat" src="art/cat.png" alt="">
  <button class="btn red enter" data-act="enter">${end||fresh?'开始':'继续'}${sub?`<small>${sub}</small>`:''}</button>
  ${!end&&!fresh?btn('pick','选关','second'):nx&&(end||baseDone())?btn('pick:'+nx,`${token(nx,28)}${GUESTS[nx].name}来了`,'second'):''}
  <div class="hang" style="right:calc(50% + 206px)">${btn('book',`道友 <small>${seen.size}/${Object.keys(FRIENDS).length}</small>`)}</div>
  <div class="hang" style="left:calc(50% + 214px)">${btn('log','战绩')}</div>
  <div class="corner">${btn('cabin','返回')}${btn('guide','玩法')}${btn('set','设置')}</div>
  ${FLIES.map(([x,b],i)=>`<i class="fly" ${at(x,b,`animation-delay:${-i*1.1}s`)}></i>`).join('')}`;
  // 一格两个版面像素，宽取偶数，山门才在正中
  let w=Math.ceil(W/2);w+=w%2;const h=Math.ceil(H/2);if(!gate||gate.width!==w||gate.height!==h)paintGate(gate=gate||document.createElement('canvas'),w,h);
  Object.assign(gate.style,{width:w*2+'px',height:h*2+'px',left:(W-w*2)/2+'px'});$('home').prepend(gate);$('home').hidden=false;
}

// ---- 选关：平时六关和八位仙人摆在一起，看清规矩再开始 ----
const litOf=()=>S.guan+(S.round===2&&['gua','shop','end'].includes(S.mode)?1:0);
const sixLamps=n=>`<span class="six">${LAMP_AT.map((_,i)=>`<span class="redlamp ${i<n?'on':''}">${redLamp}</span>`).join('')}</span>`;
// tokens 里的 base 是打通过平时六关；早先的存档只有战绩，也认
const baseDone=()=>tokens.size>0||logs.some(m=>!m.guest&&m.days.some(d=>d.g===GUANS-1&&d.r===2&&d.tries.some(t=>t.ok)));
const unlocked=id=>id==='base'||!!SET.all||id===S.guest||(SHELF.indexOf(id)<4?baseDone():SHELF.slice(0,4).some(k=>tokens.has(k)));
// 下一位能请的仙人
const nextGuest=()=>SHELF.find(id=>GUESTS[id]&&unlocked(id)&&!tokens.has(id));
const gourdTile=`<span class="tile"><span class="only">${px(24,24,TOKEN.gourd)}</span></span>`,run=a=>`<span class="flex">${a.map(t=>t<0?gourdTile:tile(t)).join('')}</span>`;
const RULE_EG={gourd:()=>run([2,3,-1])+'='+run([2,3,4]),sword:()=>run([2])+`<span class="cutted">${tile(10)}</span>`+run([19]),board:()=>run([15,15])+'='+run([15,15,15]),lotus:()=>run([9,10,11])+run([15,15])+'= 清一色',basket:()=>`<span class="cutted">${tile(4)}</span>${token('basket',44)}`+run([4]),donkey:()=>run([18,19,20,21,23,24,25,26]),flute:()=>run([31,31,31])+`${token('flute',44)}`+run([31,31,31]),fan:()=>run([13])+`${token('fan',44)}=`+run([4,13,22])};
// 签号：不填就随机。手机竖着拿时画面是转过来的，系统键盘会横在错的方向，所以自己画数字
let pickSeed='',typing='';
function seedPop(){
  pop(`<h1>签号</h1><div class="digits">${Array.from({length:SEED_LEN},(_,i)=>`<b>${typing[i]||''}</b>`).join('')}</div>
  <div class="pad">${[1,2,3,4,5,6,7,8,9,0].map(n=>btn('digit:'+n,n,'',typing.length>=SEED_LEN)).join('')}</div>
  <div class="row">${btn('seedset:','随机')}${btn('undigit','删','',!typing)}${btn('seedset:'+typing,'好','gold',typing.length<SEED_LEN)}</div>`);
}
function pickPage(id){
  id=id||S.guest||nextGuest()||'base';const g=GUESTS[id],ok=unlocked(id),name=k=>!unlocked(k)?'？':GUESTS[k].name,doing=!pickSeed&&!untouched()&&S.mode!=='end'&&(S.guest||'base')===id,ph=H-bot-76;
  const card=(k,icon,n,done)=>`<button class="stop ${k===id?'on':''} ${unlocked(k)?'':'none'}" data-act="pick:${k}">${icon}<b>${n}</b>${done?'<i class="done">过</i>':unlocked(k)?'':`<i class="lock">${lockI}</i>`}</button>`;
  const sz=Math.min(62*G,76);
  pop(`${DECO}<div class="in"><div class="ab" style="left:0;top:14px">${btn('close','返回')}</div><div class="ab mid" style="top:14px;pointer-events:none">${plaque('选关')}</div><div class="ab" style="right:0;top:14px">${btn('seed','签号 '+(pickSeed||'随机'))}</div>
  <div class="ab stops" style="top:76px;height:${ph}px">${card('base',`<span class="gateicon" style="width:${sz*1.5}px">${px(36,24,GATE)}</span>`,'胡闹观',baseDone())}${SHELF.map(k=>card(k,token(k,sz,unlocked(k)?'':'shade'),name(k),tokens.has(k))).join('')}</div>
  <div class="ab about" style="top:76px;height:${ph}px">${id!=='base'&&!ok?`${token(id,92,'shade')}<h2>?</h2><p>${SHELF.indexOf(id)<4?'打通胡闹观就来':'打通任意一位仙人就来'}</p>`:g?`${token(id,92)}<h2>${g.name}</h2><p>${g.text}</p><div class="flex rule">${RULE_EG[id]()}</div>`:`<span class="gateicon" style="width:150px">${px(36,24,GATE)}</span><h2>胡闹观</h2><p>六关，每关三天</p>${sixLamps(doing?litOf():baseDone()?6:0)}`}
  ${doing||ok?`<div class="row">${doing?btn('close2','继续','red go'):btn('begin:'+id,'开始','red go')}</div>`:''}</div></div>`,null,true);
  redo=()=>pickPage(id);
}
const lockI=px(16,18,[['r','#8a8f99',4,1,8,2],['r','#8a8f99',3,2,2,7],['r','#8a8f99',11,2,2,7],['r','#f6b52a',1,8,14,9],['r','#ffd95e',1,8,14,2],['r','#3b2413',7,11,2,4]]);
const GATE=[['r','#3f8a80',9,2,18,3],['r','#a5d6b4',9,2,18,1],['r','#3f8a80',7,5,22,2],['r','#3f8a80',4,7,28,2],['r','#3f8a80',2,8,32,2],['r','#a5d6b4',2,9,32,1],['r','#f2c14a',4,10,28,1],['r','#17323c',11,8,14,5],['r','#f2c14a',12,9,3,3],['r','#ff8a5a',16,9,3,3],['r','#f2c14a',20,9,3,3],['r','#c4452b',6,12,24,10],['r','#ffd98a',12,14,12,8],['r','#fff0bd',14,16,8,6],['r','#8f241b',10,13,2,9],['r','#8f241b',24,13,2,9],['r','#b5a69e',4,22,28,2]];
// ---- 玩法说明：一页一件事，按说明书分条目写 ----
const GUIDE={hu:'怎么胡',fen:'算分',cal:'黄历',lamp:'五行灯',pal:'道友',sign:'签和符',shop:'小卖部',bag:'福袋',gua:'八卦'};
const GUIDE_GUEST={}; // 小动物
function guidePage(tab='hu'){
  // 说明书的写法：左边是条目，右边是正文
  const rb=a=>`<dl class="rb rt">${a.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`,def=(n,t,a,w)=>`<div class="${w?'w':''}"><span class="pgx">${a.map(t=>tile(t)).join('')}</span><span>${K(n)}<small>${t}</small></span></div>`;
  const ware=(icon,name,price,say)=>`<div class="gs"><span class="ic">${icon}</span><div><b>${name}</b>${coin(price)}<p>${say}</p></div></div>`;
  const body={
    hu:()=>rb([['目标','每天设有目标分。当天各次胡牌的得分累计达到目标分，进入下一天。'],
      ['行动',`每天可胡牌 ${K(PLAYS+' 次')}、换牌 ${K(SWAPS+' 次')}，每次最多选 ${K(MAX_SWAP+' 张')}，随后补至 ${HAND} 张。`],
      ['胡牌',`一次胡牌由一个对子和至多两组牌构成。顺子、刻子各为一组。<div class="df">${def('顺子','同花色，数字相连',[1,2,3])}${def('刻子','三张相同的牌',[31,31,31])}${def('对子','两张相同的牌',[23,23])}${def('字牌','不能组成顺子',[27,28,29,30,31,32,33],1)}</div>`],
      ['特例','四个不同的对子，或七种字牌各一张，也可胡牌。道友可放宽限制。'],
      ['计分',`所选的牌中，只有得分最高的一副计分，其余弃置。未能胡牌时也可打出，一组底分 ${ONE_SET}，散牌底分 ${LOOSE}，同样消耗一次胡牌。`],
      ['未达标','胡牌次数用尽而未达到目标分，当天重新开始。']]),
    fen:()=>rb([['公式',`<span class="exl">得分 = ${box('底分')} × ${box('番')} × ${box('倍数')}</span>`],
      ['底分',`由胡牌张数决定：2 张 ${BASE[0]}，5 张 ${BASE[1]}，8 张或七星 ${BASE[2]}，11 张 ${BASE[3]}。组成牌型时，另加该牌型的底分。`],
      ['番','基础为 1 番，再加上牌型、道友、亮灯和黄历“宜”所给的番。'],
      ['倍数','番数全部相加之后，再乘以倍数。有多项倍数时，依次相乘。'],
      ['牌型','胡牌 8 张及以上时计算牌型，七星只需 7 张。符合多种牌型时同时计算，已包含在其他牌型中的不重复计算。'],
      ['示例',`<span class="exl">${exTiles([0,1,2])}${exTiles([22,23,24])}${exTiles([14,14])} 平胡</span><br>底分 ${BASE[2]} + ${typeBase('ping')}，番 1 + ${TYPES.ping.fan}，得分 ${BASE[2]+typeBase('ping')} × ${1+TYPES.ping.fan} = ${(BASE[2]+typeBase('ping'))*(1+TYPES.ping.fan)}`]]),
    cal:()=>rb([['日程','每关三天，依次进行。黄历自第一关凶日起生效。<div class="dy"><span class="d0">平日</span>宜<span class="d1">忙日</span>宜、忌<span class="d2">凶日</span>忌，一至两条</div>'],
      ['宜','胡牌符合“宜”所列条件，获得所示的番。少数“宜”改为增加换牌次数或铜钱。'],
      ['忌',`${K('忙日')}　每有一组犯忌，扣 ${FINE[0]} 番，第四关起扣 ${FINE[3]} 番。<br>${K('凶日')}　犯忌的组不计底分，番照常计算。部分“忌”改为限制行动，例如减少换牌次数。`],
      ['例外','对子不视为一组，不会犯忌。胡“四对”时，每个对子视为一组。'],
      ['花色','每天指定一种当日花色，供部分道友的效果使用。'],
      ['示例',`<span class="exl">凶日忌刻子 ${exTiles([1,2,3])}${exTiles([31,31,31],'dim')}${exTiles([23,23])} 底分由 ${BASE[2]} 降为 ${BASE[1]}</span>`]]),
    lamp:()=>`<div class="lamps big">${ROWS.map((r,i)=>`<span class="lamp on ${i===0?'next':''}">${LANTERN[i]}<b>${r}</b><small>${['条','中发白','万','筒','东南西北'][i]}</small></span>`).join('')}</div>`+rb([['次序','由木至水依次点亮，红框所示为下一盏。五行灯自第二关起出现。'],
      ['点亮','胡牌中有一组或一个对子属于该灯对应的牌，即点亮该灯。每次胡牌点亮一盏，亮灯保留至下一天。'],
      ['加成',`每盏亮灯 ${box('+1 番')}　五盏全亮的胡牌 ${box('×2')} 随后全部熄灭，重新依次点亮。`],
      ['座位','五个座位分别对应五盏灯。灯亮时，该座道友的效果增强。']]),
    pal:()=>`<div class="flex big gseat">${[['bear',0,1],['koi',1,1],['frog',2,0]].map(([f,k,on])=>pal(f,86,'span',seatTag(k,on))).join('')}</div>`+rb([['上限',`最多同行 ${K(MAX_FRIENDS+' 位')}。第一天过关时获赠一位，此后在小卖部购买。`],
      ['效果','每次胡牌时自动生效。写明“永久”的加成持续累积，道友下山后不再保留。'],
      ['座位',`座位对应的灯亮起时，底分和番的加成放大：木、火、土 ${box('×'+SEAT[0])} 金 ${box('×'+SEAT[3])} 水 ${box('×'+SEAT[4])} 倍数加成另加 ${box('+0.5 倍')} 没有数值的效果另得 ${box(`+${SEAT_FAN} 番`)}`],
      ['换座','点击道友查看说明，拖动头像更换座位，次数不限。']]),
    sign:()=>rb([['获得',`第三关平日获赠一支签。此后可在小卖部求签，每支 ${LOT_PRICE} 铜钱。`],
      ['持有',`最多持有 ${K(MAX_SIGNS+' 支')}。不需要的签可在小卖部退回，得 ${LOT_BACK} 铜钱。`],
      ['使用','点击签筒使用。每支签只能使用一次，不消耗胡牌或换牌次数。'],
      ['符',`自第三关起，凶日后的小卖部偶尔出售一张符，${FU_PRICE} 铜钱，对下一关有效。`]])+`<div class="fus rt">${Object.keys(FU).map(k=>`<span>${fuArt(k,34)}</span><div><b>${FU[k].name}</b><p>${rich(FU[k].text)}</p></div>`).join('')}</div>`,
    shop:()=>`<div class="gshop">${ware(`<img src="${portrait('bear')}" alt="">`,'道友',`${PRICE[0]} 至 ${PRICE[3]}`,'下山时退还一半')}${ware(rollI,'换一批',ROLL_PRICE,'更换在售的两位道友')}${ware(tubeI,'求签',LOT_PRICE,'随机获得一支签')}${ware(bagI,'福袋',BAG_PRICE,`${BAG} 张牌中选 1 张加入牌堆`)}${ware(tile(33)+'<b class="mark">－</b>','舍牌',CUT_PRICE,'翻开 5 张，最多移除 2 张')}${ware('<span class="asktri">'+tri('101')+'</span>','问卦',GUA_PRICE,'三卦中选一卦升级')}</div>`+rb([['营业','自第一关凶日起，每天过关后开放。第三关平日结束后开始提供问卦。'],
      ['收入',`每天过关得 4 铜钱，每剩余 1 次胡牌另得 1 铜钱，凶日另得 2 铜钱。`],
      ['涨价','同一次进店，换一批、福袋、问卦每购买一次，价格上涨 1 铜钱。舍牌每次进店限一次。']]),
    bag:()=>rb([['福袋',`打开后翻出 ${BAG} 张牌，选择 1 张加入牌堆，也可放弃。`],
      ['开光牌','角上带印记的牌为开光牌。胡牌时使用这张牌，触发对应效果。只有这一张带有效果，同种的其他牌不受影响。']])+`<div class="marks rt">${Object.keys(MARKS).map((m,i)=>`<span class="tile">${face([4,10,22,31,15,33,27][i])}${badge(m)}</span><p>${rich(MARKS[m].text)}</p>`).join('')}</div>`,
    gua:()=>rb([['效果',`每卦对应一至三种牌型。每升一级，对应牌型 ${box(`+${guaOf('qian',1)[0]} 底分`)} 并提高倍数：震、巽、离 ${box(`+${guaOf('zhen',1)[2]-1} 倍`)} 其余 ${box(`+${guaOf('qian',1)[2]-1} 倍`)}`],
      ['获得',`前两关过关时，各可免费选择一卦。此后在小卖部问卦，${GUA_PRICE} 铜钱起。`]])+`<div class="ggua">${Object.values(GUA).map(g=>`<div>${tri(g.line)}<b>${g.name}</b><p>${g.types.map(t=>TYPES[t].name).join('<br>')}</p></div>`).join('')}</div>`}[tab]();
  const y=document.querySelector('#pop .side')?.scrollTop||0;
  pop(`${DECO}<div class="in"><nav class="ab side scroll" style="bottom:${bot+76}px">${Object.entries(GUIDE).map(([k,n])=>`<button class="${k===tab?'on':''}" data-act="guide:${k}">${n}</button>`).join('')}</nav><div class="ab sideoff" style="bottom:${bot}px">${btn('close',closeWord(),'red')}</div>
  <div class="ab sheet guide" style="left:158px;right:0;top:16px;bottom:${bot}px">${body}${tab==='fen'?btn('types','看牌型表','gold'):''}${GUIDE_GUEST[tab]?`<img class="guest" src="art/${GUIDE_GUEST[tab]}.png" alt="">`:''}</div></div>`,null,true);
  // 换页后目录停在原处，选中的那条露全；上下还有没露出来的，那一头就淡出
  const side=document.querySelector('#pop .side'),fade=()=>{side.classList.toggle('up',side.scrollTop>2);side.classList.toggle('down',side.scrollTop+side.clientHeight<side.scrollHeight-2)};
  side.scrollTop=y;const on=side.querySelector('.on'),t=on.offsetTop;side.scrollTop=Math.max(t+on.offsetHeight*1.5-side.clientHeight,Math.min(side.scrollTop,t-on.offsetHeight/2));
  side.addEventListener('scroll',fade);fade();
  redo=()=>guidePage(tab);
}
function setPop(){
  const seg=(k,names)=>`<span class="flex seg">${names.map(([n,i])=>btn(`opt:${k}:${i}`,n,SET[k]===i?'gold':'')).join('')}</span>`;
  pop(`<h1>设置</h1><div class="opts"><b>算分</b>${seg('speed',[['慢',0],['正常',1],['快',2]])}<b>画面动画</b>${seg('calm',[['开',0],['关',1]])}<b>帮我凑牌</b>${seg('sort',[['开',1],['关',0]])}<b>全部解锁<small>试玩用</small></b>${seg('all',[['开',1],['关',0]])}</div><div class="row">${btn('wipe','清空记录')}${btn('close','好','red')}</div>`);
}
function menuPop(){pop(`<h1>第 ${S.guan+1} 关 ${DAYS[S.round]}</h1>${sixLamps(litOf())}<div class="menu">${btn('guide','玩法')}${btn('book','道友')}${btn('set','设置')}${btn('home','回首页')}</div>${btn('close','接着打','red go')}`)}
function signsPop(){pop(`<h1>选择要使用的签</h1><div class="row" style="gap:26px">${S.signs.map((id,k)=>`<button class="lab" data-s="${k}"><span class="stick big"><span>${SIGNS[id].grade}</span></span><b>${SIGNS[id].name}</b></button>`).join('')}</div><div class="row">${btn('close','关闭')}</div>`)}
function bookPage(){
  const n=Math.min(100,(iw-9*4)/10-8);
  pop(`${DECO}<div class="in"><div class="ab" style="left:0;top:14px">${btn('close','返回')}</div><div class="ab mid" style="top:14px;pointer-events:none">${plaque(`道友 ${seen.size} / ${Object.keys(FRIENDS).length}`)}</div>
  <div class="ab scroll" style="left:0;right:0;top:76px;bottom:${bot}px"><div class="book ten">${Object.keys(FRIENDS).map(id=>seen.has(id)?pal(id,n,'button'):`<span class="pal unseen" style="--p:${n}px"><span class="face"><img src="${portrait(id,true)}" alt=""></span><span class="name">?</span></span>`).join('')}</div></div></div>`,null,true);
  redo=bookPage;
}

// ---- 小窗 ----
// 能叠着打开的页面记在 pages 里，关上就回到上一层；asking 是盖在上面的确认或挑牌，关掉它时下面那页还在
let pages=[],asking=false;
function pop(html,act,full){popAct=act||null;redo=null;asking=true;show('pop',html,full)}
const closePop=()=>{$('pop').hidden=true;popAct=redo=null;pages=[];asking=false};
const list=()=>document.querySelector('#pop .scroll');
function reopen(){const p=pages[pages.length-1];p.run();asking=false;if(p.y&&list())list().scrollTop=p.y}
// 同一页换个分栏只算一层
function open(key,run){const p=pages[pages.length-1];if(p&&p.key===key)p.run=run,p.y=0;else{if(p&&!asking&&list())p.y=list().scrollTop;pages.push({key,run,y:0})}reopen()}
function back(){if(!asking)pages.pop();if(pages.length)reopen();else closePop()}
const closeWord=()=>pages.length>1?'返回':'关闭';
// 这一关的日历：每天的宜、忌和目标分。只露当前这一关
function calPage(start=false){
  const g=Math.min(G,1.3),top=72*Math.min(g,1.1),foot=64*Math.min(g,1.15),ch=Math.min(412,H-top-foot-bot-10),y=top+(H-top-foot-bot-10-ch)/2;
  const row=r=>r.off?`<div class="dl"><span class="dot ji gone">忌</span><div class="dt off">${nameHtml(r)}</div><div class="dv by">${S.fu==='zhai'?fuArt(S.fu,17)+FU[S.fu].name:`<img src="${portrait('hedgehog')}" alt="" style="width:26px;height:26px">${FRIENDS.hedgehog.name}`}</div></div>`:`<div class="dl"><span class="dot ${r.yi?'':'ji'}">${r.yi?'宜':'忌'}</span><div class="dt">${nameHtml(r)}</div><div class="dv">${sideHtml(r)}${addHtml(r)}</div></div>`;
  // 头两天还没有宜忌，只写目标分
  const on=r=>S.guan*3+r>=OPEN.cal,page=r=>`<div class="page ${r===S.round?'now':''} ${r<S.round?'past':''}"><h3 class="d${r}"><i></i>${DAYS[r]}${on(r)?`${hueTile(hueOf(S,r))}`:'<i></i>'}</h3>${r===2&&S.guan===GUANS-1?'<div class="worst">诸事不宜</div>':''}${on(r)?dayRows(r).map(row).join(''):''}<div class="goal ${on(r)?'':'only1'}">${goalOf({...S,round:r})} 分<span class="hard">难${[0,1,2].map(k=>`<i class="${k<=r?'on':''}"></i>`).join('')}</span></div>${r<S.round?'<div class="stamp">过</div>':''}</div>`;
  const days=[0,1,2];
  pop(`${DECO}<div class="in">${rule(S,'wild')?`<div class="ab flex today" style="left:0;top:9px">葫芦牌 <span class="tile">${face(S.wild)}${gourdOn(S.wild)}</span></div>`:''}<div class="ab mid" style="top:14px">${plaque(`第 ${S.guan+1} 关`)}</div><div class="ab days" style="top:${y}px;height:${ch}px;--g:${g}">${days.map(page).join('')}</div><div class="ab mid" style="bottom:${bot}px">${btn(start?'start':'close',start?'开始':'关闭','red go')}</div></div>`,null,true);
  redo=()=>calPage(start);
}
// 换到第 i 座会加多少：真的换一遍再算
function seatNow(T,me,i){
  const C={...T,mode:'shop',friends:T.friends.map(x=>({...x}))};moveSeat(C,me.seat,i);const n=nowOf(C,C.friends.find(x=>x.id===me.id)),[b,f,m]=n.now[0];
  return (b?`<i class="b">+${b}</i>`:'')+(f?`<i>+${f}</i>`:'')+(m>1?`<i class="m">${times(m)}</i>`:'')||'<i class="no">+0</i>';
}
function friendPop(id){
  const me=S.friends.find(x=>x.id===id),k=S.friends.indexOf(me),own=!!me,shop=own&&S.mode==='shop',lamp=own&&opened(S,'lamp',S.mode==='shop'?1:0),T=stage();let extra='';
  const n=own&&nowOf(T,me),L=[],h=S.mode==='play'&&!busy?view.h:null;
  if(own&&id===T.rest)L.push('今天歇着，不起作用');
  else if(own){
    if(n.kind!=='seat'||n.on)L.push(`${n.kind==='seat'?'座位灯亮':'当前'} ${listed(n,n.now)}`);
    const [b,f,m]=n.now[0],seat=n.kind==='seat'||!n.on?'':b||f?`座位灯亮 ${times(seatOf(me.seat).n)}`:m>1?`座位灯亮 +${seatOf(me.seat).m} 倍`:'',say=[n.kind==='live'?SINCE[id](me,n.c,T):stateSay(id,T),seat].filter(Boolean).join('，');if(say)L.push(`<small>${say}</small>`);
    if(h){const v=handAdd(S,h,id);if(n.kind==='per'||n.kind==='eg'||FRIENDS[id].coins||FRIENDS[id].lampCoin||n.kind==='live'&&String(v.slice(0,3))!==String(n.now[0]))L.push(`${sel.size?'选中的牌':'这手牌'} ${plus(v,n.unit)}`)}
  }
  extra=L.map(t=>`<div class="nowl">${t}</div>`).join('');
  if(own&&id==='fox'&&!shop&&S.rest!=='fox')extra+=btn('fox',S.foxUsed?'本次已使用':sel.size===1?'变为…':'请先选择 1 张手牌','gold',S.foxUsed||sel.size!==1);
  // 一排都是自己的道友：点谁看谁，按住拖到别的座就换座
  const row=lamp||own&&S.friends.length>1?`<div class="seats">${seated().map((x,i)=>{const s=(lamp?seatTag(i,S.lit[i]):'')+(x?`<img src="${portrait(looks(x.id))}" alt="">`:'<span></span>')+(lamp?`<em>${seatNow(T,me,i)}</em>`:'');return x?`<button class="spot ${x===me?'on':''}" data-seat="${i}" data-act="see:${x.id}" aria-label="${named(x.id)}">${s}</button>`:`<div class="spot" data-seat="${i}">${s}</div>`}).join('')}</div><small>${[lamp?'座位下是换过去后的加成':'',canSeat(S)?'拖动可换座':''].filter(Boolean).join('，')}</small>`:'';
  pop(`<div class="info ${row?'mine':''}">${`<div class="flex who">${pal(id,row?72:92)}<div><span>${rareTag(id)} ${sayOf(id,T)}</span>${row?extra:''}</div></div>`}${row?'':extra}${row}<div class="row">${shop?btn('sell:'+k,`下山，退 ${coin(sellPrice(id))}`):''}${btn('close','好')}</div></div>`);
}
// 弹窗里拖道友换座。动了 8 像素才算拖，不然算点；松手时离哪个座最近就坐哪，离原座最近或拖远了就回原位
let drag=null,dropped=0;
const spotNear=(x,y)=>{let b=null;for(const e of document.querySelectorAll('#popcard .spot')){const r=e.getBoundingClientRect(),d=Math.hypot(x-(r.left+r.right)/2,y-(r.top+r.bottom)/2);if(d<Math.max(r.width,r.height)&&(!b||d<b.d))b={e,d}}return b&&b.e!==drag.el?b.e:null};
function dragEnd(){const el=drag.el;document.querySelector('.spot.to')?.classList.remove('to');el.classList.remove('lift');el.querySelector('img').style.transform='';drag=null}
document.addEventListener('pointerdown',e=>{dropped=0;const el=e.target.closest?.('#popcard button.spot');if(!drag&&el&&!busy&&e.button===0&&canSeat(S))drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,on:false}});
document.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.el.isConnected)return drag=null;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;if(!drag.on){if(Math.hypot(x,y)<8)return;drag.on=true;drag.el.setPointerCapture(e.pointerId)}
  const el=drag.el,face=el.querySelector('img'),[a,b]=toStage(x,y),to=spotNear(e.clientX,e.clientY);el.classList.add('lift');face.style.transform=`translate(${a}px,${b}px) scale(1.25)`;
  document.querySelectorAll('.spot.to').forEach(s=>s!==to&&s.classList.remove('to'));to?.classList.add('to')});
document.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.on||!drag.el.isConnected)return drag=null;
  const from=+drag.el.dataset.seat,to=spotNear(e.clientX,e.clientY);dropped=Date.now();dragEnd();
  if(to&&moveSeat(S,from,+to.dataset.seat)){save();if(S.mode==='shop')veil();else draw();ACT.see(S.friends.find(x=>x.seat===+to.dataset.seat).id)}});
document.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id)dragEnd()});
document.addEventListener('click',e=>{if(Date.now()-dropped<400){dropped=0;e.stopPropagation();e.preventDefault()}},true); // 拖完松手不算点
// 第一次有灯时，放大给看一眼
const lampPop=()=>pop(`<h1>五行灯</h1><div class="lamps big">${ROWS.map((r,i)=>`<span class="lamp on ${i===nextLamp(S)?'next':''}">${LANTERN[i]}<b>${r}</b><small>${['条','中发白','万','筒','东南西北'][i]}</small></span>`).join('')}</div><div class="rt"><p>由木至水依次点亮。胡牌含${K('框内所示的牌')}，点亮该灯</p><p>每盏亮灯 ${box('+1 番')}　五盏全亮 ${box('×2')} 随后全部熄灭</p><p>座位上方的灯亮起时，该道友效果增强</p></div>${btn('close','关闭','gold')}`);
// 签文：抽到新的一支就换下一条，之后再看还是这条。讲到第几条记在本机，下一场接着往下
const VERSE='hunaoguan-verse';
function verseOf(id,fresh){let v={};try{v=JSON.parse(localStorage.getItem(VERSE))||{}}catch{}const n=VERSES[id].length;if(fresh||v[id]===undefined){v[id]=v[id]===undefined?Math.floor(Math.random()*n):(v[id]+1)%n;try{localStorage.setItem(VERSE,JSON.stringify(v))}catch{}}return VERSES[id][v[id]].split('|')}
// 抽签：点一下晃签筒，掉出一支，再翻开。中途再点一下就直接看结果
function drawLot(k,title){
  verseOf(S.signs[k],true);
  if(still)return signPop(k,title);
  pop(`<div class="draw" id="draw"><h1>${title}</h1><div class="tube"><i></i><i></i><i></i><i></i><i></i><b></b></div><p>点击签筒，抽取一支</p></div>`);
  let step=0,timer;const box=$('draw'),end=()=>{clearTimeout(timer);if(box.isConnected)signPop(k,title,true)};
  box.closest('.veil').onclick=e=>{e.stopPropagation();if(step++){box.closest('.veil').onclick=null;return end()}box.className='draw go';box.querySelector('p').textContent='…';timer=setTimeout(()=>{box.closest('.veil').onclick=null;end()},1500)};
}
// 符：挂在小卖部的点开能买，贴在牌桌上的点开看是什么
function fuPop(id,sell=false){
  const F=FU[id];pop(`<div class="info">${fuArt(id,72)}<h2>${F.name}</h2><span class="say2">${rich(F.text)}</span>${sell?'<small>购买后，下一关三天内有效</small>':'<small>本关三天内有效</small>'}<div class="row">${sell?btn('buyfu','购买 '+coin(FU_PRICE),'gold',S.coins<FU_PRICE):''}${btn('close',sell?'取消':'关闭')}</div></div>`);
}
function signPop(k,title='',flip=false){
  if(title&&S.mode==='shop')veil(); // 翻开以后才把签摆到柜台上
  const s=SIGNS[S.signs[k]],need=s.pick||0,num=S.mode==='play'&&!busy,ok=sel.size===need&&!(S.signs[k]==='dye'&&[...sel].some(i=>plain(S.hand[i])>26));
  const late=signOff(S,S.signs[k]);
  pop(`<div class="info">${title?`<h1>${title}</h1>`:''}<div class="flex fate ${flip?'fresh':''}"><div class="stick big ${flip?'flip':''}"><span>${s.grade}</span></div><p class="verse">${verseOf(S.signs[k]).map(x=>`<span>${x}</span>`).join('')}</p></div><h2>${s.name}</h2><span class="say2">${rich(s.text)}</span><div class="row">${num&&!title?btn('use:'+k,late?late:ok||!need?'使用':`请先选择 ${need} 张${S.signs[k]==='dye'?'万、条、筒':'手牌'}`,'gold',!!late||need>0&&!ok):''}${S.mode==='shop'&&!title?btn('unlot:'+k,`退签，得 ${coin(LOT_BACK)}`):''}${btn('close','关闭')}</div></div>`);
}
// 34 种牌一眼看完：红点是牌堆里还有的，空格是已经出来的；金色的牌手里有
function leftPop(title,counts,act,off=()=>false,from=S.wall,num=false){
  const mineSet=new Set(S.mode==='play'?S.hand.map(plain):[]),lit=t=>[...new Set(from.filter(x=>markAt(x)&&plain(x)===t))];
  const cell=t=>{const n=counts[t],full=Math.max(owned(t),n);return `<button class="cell ${n?'':'zero'} ${n===1?'last':''} ${mineSet.has(t)?'have':''}" ${act?`data-t="${t}" ${off(t)?'disabled':''}`:`data-look="${t}"`} aria-label="${tileName(t)}，剩 ${n} 张"><span class="face34">${tile(t)}${gourdOn(t)}${lit(t).slice(0,3).map(badgeOn).join('')}</span>${num?`<b class="num ${n>4?'more':n<4?'less':''}">${n}</b>`:`<span class="pips">${Array.from({length:full},(_,i)=>`<i class="${i<n?'':'no'}"></i>`).join('')}</span>`}</button>`};
  pop(`<div class="head"><h1>${title}</h1><button class="x" data-act="close" aria-label="关闭">×</button></div><div class="deck"><div class="grid">${Array.from({length:34},(_,t)=>cell(t)).join('')}</div>${extras().length?`<div class="legend">${[...new Set(extras().map(markAt))].sort((a,b)=>MARK_KEYS.indexOf(a)-MARK_KEYS.indexOf(b)).map(m=>`<p>${badge(m)}<span class="say2">${rich(MARKS[m].text)}</span></p>`).join('')}</div>`:''}</div>`,act);
  if(act)return;
  $('popcard').querySelector('.grid').addEventListener('click',e=>lookAt(e.target.closest('[data-look]'),counts,from));
  redo=()=>leftPop(title,counts,act,off,from,num); // 转屏时重画，收起点开的那张
}
// 点一张牌：普通的一张、每种开光各一张排开，下面写张数，牌局里是还剩几张。再点一下或点空处就收起
function lookAt(cell,counts,from){
  const g=$('popcard').querySelector('.grid'),old=g.querySelector('.look');old?.remove();g.querySelector('.on')?.classList.remove('on');if(!cell||old&&old.dataset.of===cell.dataset.look)return;
  cell.classList.add('on');const t=+cell.dataset.look,mine=L=>L.filter(x=>markAt(x)&&plain(x)===t),now=mine(from),kinds=[...new Set([...(from===S.wall?mine(extras()):[]),...now])].sort((a,b)=>a-b);
  const one=(x,n)=>`<div class="${n?'':'zero'}" aria-label="${markAt(x)?MARKS[markAt(x)].name:'普通'}，${n} 张"><span class="tile">${face(x)}${gourdOn(x)}${badgeOn(x)}</span><b class="num">${n}</b></div>`;
  g.insertAdjacentHTML('beforeend',`<div class="look" data-of="${t}">${one(t,counts[t]-now.length)}${kinds.map(x=>one(x,now.filter(y=>y===x).length)).join('')}</div>`);
  // 放在牌的旁边，不盖住点的那张
  const b=g.lastElementChild,x=cell.offsetLeft,w=cell.offsetWidth,right=x+w/2<g.clientWidth/2;b.style.gridTemplateColumns=`repeat(${Math.min(4,kinds.length+1)},auto)`;
  b.style.left=(right?x+w+6:x-b.offsetWidth-6)+'px';b.style.top=Math.min(g.offsetHeight-b.offsetHeight,Math.max(0,cell.offsetTop+cell.offsetHeight/2-b.offsetHeight/2))+'px';
}
// 小卖部里看自己的整副牌：删掉的、加进来的、开光的都算上；比 4 张多的绿，少的红
const deckPop=()=>{const n=Array.from({length:34},(_,t)=>owned(t));leftPop(`牌堆共 ${n.reduce((a,b)=>a+b)} 张`,n,null,undefined,extras(),true)};
// 牌型表：分四页，从小到大；关键的牌亮着，其余变暗；金色的是这一手有的
const SHAPES=[['散牌','未组成任何一组',[[2],[13],[30]],LOOSE],['一对','两张相同的牌',[[6,6]],BASE[0]],['一组','一组顺子或刻子，无对子',[[1,2,3]],ONE_SET],['5 张','一组加一个对子',[[1,2,3],[23,23]],BASE[1]],['8 张','两组加一个对子、四对，或七星',[[1,2,3],[31,31,31],[23,23]],BASE[2]],['11 张','三组加一个对子，须有大肚蛙',[[1,2,3],[13,13,13],[21,22,23],[31,31]],BASE[3]]];
function typesPop(tab='8'){
  const h=S.mode==='play'?view.h:null,now=new Set(h?h.types:[]),cols=tab==='8'&&!small?3:2,avail=H-16-bot,book=tab==='book',nt=tab==='8'?8:11;
  const card=(name,note,val,e,key,on)=>`<div class="tcard ${on?'now':''}"><h2><span>${name}</span><em>${val}</em></h2><p>${note}</p>${egHtml(e,key)}</div>`;
  const cards=tab==='0'?SHAPES.map(([n,t,e,b])=>card(n,t,`<span class="bub b">底分 ${b}</span>`,e,null,h&&sizeName(h.size)===n)):book?[]:Object.keys(TYPES).filter(k=>typeOn(S,k)&&!TYPES[k].big===(tab==='8')).map(k=>{const t=TYPES[k],g=Object.keys(GUA).find(x=>GUA[x].types.includes(k)),lv=S.gua[g]||0,[gb,,gm]=guaOf(g,lv);return card(t.name,noteOf(S,k),`<span class="bub b">+${typeBase(k)+gb}</span><span class="bub">${t.fan} 番</span>${lv?`<span class="bub m">${times(gm)}</span>`:''}`,t.eg,t.key,now.has(k))});
  const cw=(iw-126-(cols-1)*8)/cols,rows=Math.ceil(cards.length/cols),fit=(avail-(rows-1)*7)/rows,rh=tab==='8'&&small?avail/2.6:tab==='8'&&fit<74?(avail-21)/3.6:Math.min(196,fit);
  const body=book?`<div class="book">${Object.keys(FRIENDS).map(id=>seen.has(id)?pal(id,74,'button'):`<span class="pal unseen" style="--p:74px"><span class="face"><img src="${portrait(id,true)}" alt=""></span><span class="name">?</span></span>`).join('')}</div>`:cards.join('');
  pop(`${DECO}<div class="in"><div class="ab tabs" style="bottom:${bot}px">${[['0','底分'],['8','8 张'],['1',`11 张${has(S,'belly')?'':'<small>须有大肚蛙</small>'}`]].map(([k,t])=>btn('types:'+k,t,k===tab?'gold tab':'tab')).join('')}${btn('close',closeWord(),'red tab')}</div>
  <div class="ab ${book?'':'tgrid'} scroll" style="left:126px;right:0;top:16px;height:${avail}px;--w:${Math.min(38,(cw-22-(nt===8?16:24))/nt-(cols===3?.9:0))}px;grid-template-columns:repeat(${cols},1fr);grid-auto-rows:${rh}px;--fs:${small?1.2:cols===2?1.25:Math.min(.98,G)}">${body}</div></div>`,null,true);
  redo=()=>typesPop(tab);
}
const ACT={
  home:()=>{closePop();home()},cabin:()=>location.replace('../index.html'),enter:()=>{if(S.mode==='end'||untouched()&&!S.guest)return ACT.pick('base');$('home').hidden=true},pick:id=>open('pick',()=>pickPage(id)),seed:()=>{typing=pickSeed;open('seed',seedPop)},digit:n=>{typing+=n;open('seed',seedPop)},undigit:()=>{typing=typing.slice(0,-1);open('seed',seedPop)},seedset:v=>{pickSeed=v;ACT.close()},close2:()=>{closePop();$('home').hidden=true},begin:id=>untouched()||S.mode==='end'?ACT.go(id):pop(`<h1>要新开一场吗？</h1><p>没打完的这场会结束</p><div class="row">${btn('close','再想想')}${btn('go:'+id,'新开','gold')}</div>`),go:id=>id==='base'?ACT.new():ACT.invite(id),
  guide:t=>open('guide',()=>guidePage(t)),set:()=>open('set',setPop),opt:(k,v)=>{SET[k]=+v;applySet();if(!busy)draw();ACT.set()},wipe:()=>pop(`<h1>清空所有记录？</h1><p>这场牌局、战绩、道友和信物都会没有</p><div class="row">${btn('close','再想想')}${btn('wiped','清空','red')}</div>`),wiped:()=>{for(const k of [KEY,SEEN,GOT,LOG,TOLD])localStorage.removeItem(k);location.reload()},book:()=>open('book',bookPage),
 
  close:back,start:()=>{closePop();intro()},types:t=>open('types',()=>typesPop(t)),deck:()=>open('deck',deckPop),
  gift:id=>{pickGift(S,id);go(true)},next:()=>{nextRound(S);go(true)},gua:k=>{S.mode==='gua'?pickGua(S,k):takeGua(S,k);save();veil()},
  leapt:()=>{S.friends.forEach(x=>{if(koiFull(x))x.dragon=true});save();veil()},tallied:()=>{delete S.tally;save();veil()},retry:()=>{S=retry(S);go()},new:()=>{closePop();S=newGame(undefined,null,pickSeed||undefined);pickSeed='';newLog();go(true)},invite:id=>{closePop();S=newGame(undefined,id,pickSeed||undefined);pickSeed='';newLog();go(true)},log:()=>open('log',()=>logPop()),logat:k=>open('log',()=>logPop(+k)),copylog:copyLog,cut:k=>{cutSuit(S,+k);save();veil()},
  buy:k=>{if(buyFriend(S,+k)){save();veil()}},roll:()=>{if(reroll(S)){save();veil()}},
  sell:k=>{sellFriend(S,+k);closePop();save();veil()},
  fu:()=>fuPop(S.shop.fu,true),buyfu:()=>{if(buyFu(S)){closePop();save();veil()}},
  unlot:k=>{sellLot(S,+k);closePop();save();veil()},
  lot:()=>{if(buyLot(S)){save();drawLot(S.signs.length-1,'求签')}},
  ask:()=>{if(askGua(S)){save();veil()}},
  bag:()=>{picked.clear();if(openBag(S)){save();veil()}},she:()=>{picked.clear();if(openCut(S)){save();veil()}},
  five:i=>{i=+i;const bag=S.shop.open.bag;if(picked.has(i))picked.delete(i);else{if(bag)picked.clear();if(picked.size<2)picked.add(i)}veil()},
  fiveno:()=>{S.shop.open.bag?takeBag(S,null):takeCut(S,[]);save();veil()},fiveok:()=>{const o=S.shop.open,a=[...picked];if(!a.length)return;o.bag?takeBag(S,o.bag[a[0]]):takeCut(S,a.map(i=>o.cut[i]));picked.clear();save();veil()},
  see:id=>open('friend',()=>friendPop(id)),
  fan:t=>{pickFan(S,+t);save();veil()},keep:k=>{const kept=keepGroup(S,k===''?null:+k);fresh=new Set(S.hand.map((_,i)=>i).filter(i=>i>=kept));save();veil();fresh.clear()},
  fox:()=>{const [i]=sel;leftPop('选择要变为的牌',leftCounts(S),t=>{if(foxTurn(S,i,t))changed([i])})},
  use:k=>{const id=S.signs[k];if(SIGNS[id].any)return leftPop('选择要变为的牌',leftCounts(S),t=>changed(useSign(S,+k,[...sel],t)));changed(useSign(S,+k,[...sel]))}};
function changed(ids){if(!ids)return;closePop();sel.clear();fresh=new Set(ids);line='';draw();fresh.clear();save()}

$('hand').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(held){held=false;return}if(!b||busy)return; // 长按是看，不是挑
  const i=+b.dataset.i;line='';
  if(sel.has(i))sel.delete(i);else sel.add(i);if(sel.size>maxPlay(S))line=`每次最多选择 ${maxPlay(S)} 张`;draw()});
$('swap').addEventListener('click',doSwap);$('play').addEventListener('click',doPlay);
$('left').addEventListener('click',()=>!busy&&leftPop('牌堆剩余',leftCounts(S)));$('basket').addEventListener('click',()=>{if(busy)return;const [i]=sel,ok=sel.size===1&&!S.picked,n=Array(34).fill(0);S.basket.forEach(t=>n[plain(t)]++);leftPop(S.picked?'本次已取回':ok?'选择要取回的牌':'请先选择 1 张手牌，再来交换',n,ok?t=>{if(takeBack(S,i,S.basket.find(x=>x>33&&plain(x)===t)??t))changed([i])}:null,t=>!n[t],S.basket)});$('types').addEventListener('click',()=>!busy&&ACT.types());
$('menu').addEventListener('click',()=>!busy&&open('menu',menuPop));$('tube').addEventListener('click',()=>!busy&&(S.signs.length>1?open('signs',signsPop):open('sign',()=>signPop(0))));$('fuon').addEventListener('click',()=>!busy&&S.fu&&open('fu',()=>fuPop(S.fu)));$('lamps').addEventListener('click',()=>!busy&&open('lamp',lampPop));$('cal').addEventListener('click',()=>!busy&&open('cal',calPage));
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]'),f=e.target.closest('button[data-f]'),s=e.target.closest('[data-s]'),t=e.target.closest('[data-t]');if(busy)return;
  if(a){const [k,...v]=a.dataset.act.split(':');ACT[k](...v)}else if(t&&popAct)popAct(+t.dataset.t);else if(f)open('friend',()=>friendPop(f.dataset.f));else if(s)open('sign',()=>signPop(+s.dataset.s));else if(e.target===$('pop')&&!$('popcard').hidden)back()});
// 长按不弹图片预览和系统菜单，也拖不动；复制战绩的文字框照常能用
for(const k of ['contextmenu','dragstart'])document.addEventListener(k,e=>{if(!e.target.closest?.('textarea'))e.preventDefault()});
addEventListener('resize',()=>{measure();if(busy)return;draw();if(!$('home').hidden)home();if(S.mode==='shop')veil();if(pages.length&&!asking)reopen();else if(redo)redo()});
// 2026-12-27 从三关加到六关：旧存档里“只认”写在忌里、打完三关就算结束，读进来时改成新写法。大家都打完旧的那场后可以删掉
function upgrade(S){
  // 2026-12-27 道友有了座位，小卖部的删牌、加牌换成福袋和舍牌。大家都打完旧的那场后可以删掉
  if(S.friends.some(x=>x.seat===undefined)){sit(S);if(S.mode==='play'&&(S.used||S.got||S.plays<S.startPlays))S.began=true}
  migrate(S);
  // 2026-12-27 葫芦牌从每回合换一种改成整关同一种：打到一半的存档接着用当前那种，打完旧的那场后可以删掉
  if(rule(S,'wild')&&S.wildGuan===undefined){const p=JSON.parse(S.snap);p.wild=S.wild;p.wildGuan=p.guan;S.snap=JSON.stringify(p);S.wildGuan=S.guan}
  // 2026-12-27 凶日改成只有忌、目标分重定：旧黄历的凶日没有 k，补上折扣，还按原来的分打。打完旧的那场后可以删掉
  const WAS={gourd:[550,1800,1900,4800,4900,6500],sword:[600,1700,1700,4900,4100,5300],board:[850,2200,1700,6000,3700,4800],lotus:[500,1300,1400,3600,3600,4700]}[S.guest]||[300,1050,1100,2700,2800,3700];
  const fix=p=>p.cal.forEach((d,r)=>{
    // 只有旧黄历没有 k。现在的黄历也会抽到“只认”，带着 k，不能动
    if(d.ji in ONLY&&!d.k)Object.assign(d,{yi:null,only:d.ji,ji:'same'});
    // 2026-12-28 以前没看 k，现在的“只认”凶日重开一次就多一条忌刻子。k 正好是这条“只认”在黄历表里的数，就是被改坏的，改回去
    else if(d.only&&d.ji==='same'&&d.k===BOSS[p.guan][d.only]){d.ji=d.only;delete d.only}
    if(r===2&&!d.k)d.k=WAS[p.guan]/goalsOf(S)[p.guan][2]});
  fix(S);if(S.snap){const p=JSON.parse(S.snap);fix(p);S.snap=JSON.stringify(p)}
  if(S.mode==='end'&&S.guan<GUANS-1){S.mode='gua';S.guaOffer=shuffle(Object.keys(GUA),luck(S,'gua')).slice(0,3)}
  return S;
}
// 打开一律先到首页；只有牌打到一半、页面自己换新版本时，才接着留在牌桌（第一次打开平台也会递一个空的 d）
const start=d=>{applySet();const mid=d&&d.v===1&&d.playing&&Date.now()-d.at<15000;S=d&&d.v===1?d:null;if(S){delete S.playing;delete S.at}if(!S)try{S=JSON.parse(localStorage.getItem(KEY))}catch{}if(S&&S.v===1)upgrade(S);if(!S||S.v!==1){S=newGame();newLog();S.startPlays=S.plays}measure();draw();veil();if(!mid)home();document.fonts.ready.then(()=>!busy&&drawScore())};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({...S,playing:$('home').hidden,at:Date.now()}));
if(hot?.ready)hot.ready(start);else start(hot?.data);
}
