// 胡闹观的规则。只算，不碰页面；页面和电脑试玩用同一份。
// 牌：0-8 万，9-17 条，18-26 筒，27-33 东南西北中发白
// 规则版本，战绩里会记。改了会影响分数的规则就换一个：月日加字母
const RULES='1228e';
// 手牌、牌堆里一张牌是一个数字：0 到 33 是普通牌，34 以上是开光牌（34 × 第几种印记 + 是哪种牌）
const plain=x=>x%34;
const suitOf=x=>plain(x)<27?Math.floor(plain(x)/9):3;
const newWall=rnd=>{const w=[];for(let t=0;t<34;t++)for(let k=0;k<4;k++)w.push(t);for(let i=w.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[w[i],w[j]]=[w[j],w[i]]}return w};
// 蚱蜢、花蝴蝶的怪顺子：odds 是现在谁能凑、怎么凑，同一位每把只用一组。t 记数字最小的那张
const oddsOf=S=>S.friends.filter(x=>x.id!==S.rest&&FRIENDS[x.id].odd).map(x=>({id:x.id,f:(t,c)=>FRIENDS[x.id].odd(S,t,c)}));
const oddRun=(odd,q)=>{const a=q.slice().sort((x,y)=>x%9-y%9);return {k:'run',t:a[0],q:a,odd,mix:new Set(a.map(suitOf)).size>1}};
const mixedRuns=(t,c)=>{const v=t%9,out=[];for(let s=Math.max(0,v-2);s<=Math.min(6,v);s++){const [a,b]=[s,s+1,s+2].filter(x=>x!==v);for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=i*9+a,y=j*9+b;if(x>t&&y>t&&c[x]&&c[y]&&!(i===suitOf(t)&&j===i))out.push([t,x,y])}}return out};
// 这一组算哪种花色；花色不一样的那组不算任何一种
const setSuit=g=>g.mix?-1:suitOf(g.t);
// 列出手牌能拆出的所有“成组”办法：最多 maxSets 组 + 1 对
// more：布袋鼠（pouch）、念旧象（twin）少一张也算一组，use 里只有真有的那两张
function splits(hand,maxSets=2,ring=false,odds=[],more={}){
  const c=Array(34).fill(0);hand.forEach(t=>c[t]++);const out=[],cur=[];
  const twins=(t,u,sets,pair)=>{if(!more.twin||sets+2>maxSets)return;const a=runOf(u);
    for(const x of a){const two=a.filter(y=>y!==x),all=[...a,...two];all.forEach(y=>c[y]--);if(all.every(y=>c[y]>=0)){cur.push({k:'run',t:u},{k:'run',t:u,use:two});go(t,sets+2,pair);cur.length-=2}all.forEach(y=>c[y]++)}};
  const go=(t,sets,pair)=>{
    while(t<34&&!c[t])t++;
    if(t>=34){out.push(cur.slice());return}
    if(sets<maxSets){
      if(c[t]>=3){c[t]-=3;cur.push({k:'same',t});go(t,sets+1,pair);cur.pop();c[t]+=3}
      if(more.pouch&&t>26&&c[t]>=2&&!cur.some(g=>g.t===t&&g.use)){c[t]-=2;cur.push({k:'same',t,use:[t,t]});go(t,sets+1,pair);cur.pop();c[t]+=2}
      if(t<27&&t%9<7&&c[t+1]&&c[t+2]){c[t]--;c[t+1]--;c[t+2]--;cur.push({k:'run',t});go(t,sets+1,pair);cur.pop();c[t]++;c[t+1]++;c[t+2]++;twins(t,t,sets,pair)}
      if(t<27)for(const o of odds)if(!cur.some(g=>g.odd===o.id))for(const q of o.f(t,c)){q.forEach(x=>c[x]--);cur.push(oddRun(o.id,q));go(t,sets+1,pair);cur.pop();q.forEach(x=>c[x]++)}
      if(ring&&t<27&&t%9===0)for(const u of [t+7,t+8]){const a=runOf(u);if(a.every(x=>c[x])){a.forEach(x=>c[x]--);cur.push({k:'run',t:u});go(t,sets+1,pair);cur.pop();a.forEach(x=>c[x]++);twins(t,u,sets,pair)}}
    }
    if(!pair&&c[t]>=2){c[t]-=2;cur.push({k:'pair',t});go(t,sets,true);cur.pop();c[t]+=2}
    c[t]--;go(t,sets,pair);c[t]++;
  };
  go(0,0,false);return out;
}
// 四对：四个不同的对子也能胡，四张一样不当两对
function fourPairs(hand){
  const n={};hand.forEach(t=>n[t]=(n[t]||0)+1);const p=Object.keys(n).filter(t=>n[t]>1).map(Number),out=[];
  for(let a=0;a<p.length;a++)for(let b=a+1;b<p.length;b++)for(let c=b+1;c<p.length;c++)for(let d=c+1;d<p.length;d++)out.push([p[a],p[b],p[c],p[d]].map(t=>({k:'pair',t})));
  return out;
}
// 张果老的八九一、九一二也记成顺子，t 是打头那张，数字过了九绕回一
const runOf=t=>[0,1,2].map(i=>t-t%9+(t%9+i)%9);
const tilesOf=g=>g.q?g.q:g.k==='run'?runOf(g.t):Array(g.k==='same'?3:g.k==='one'?1:2).fill(g.t);

// 一组在手里实际占哪几张；葫芦和玉板会让它和算分用的牌不一样
const usedOf=g=>g.use||tilesOf(g);
// skip 是不给这位仙人出的凶日搭配：正好打掉他的本事，比别的搭配难一大截。贪杯（只胡 2 次）哪位仙人都吃不消，一律不出。
// 仙人来串门：每位一条规矩，整场有效。规矩写成开关，规则代码只看开关，不看是谁；加新仙人就加一条。goals 由 guestbal.js 跑出来
const GUESTS={
  gourd:{name:'铁拐李',item:'葫芦',text:'每关指定一种牌，可当作任意一张',wild:1,goals:[[200,500,700],[1200,2200,3100],[4600,5900,6000],[7900,9400,9500],[10300,14600,18200],[18300,20700,26100]]},
  sword:{name:'吕洞宾',item:'宝剑',text:'每天开始时，选择一种花色移除',cut:1,goals:[[250,550,800],[1400,2100,3000],[5000,6200,6300],[7200,8600,9100],[9900,12800,15500],[15600,17400,23500]]},
  board:{name:'曹国舅',item:'玉板',text:'两张相同的牌可作刻子，中发白各多 3 张',more:{31:3,32:3,33:3},skip:c=>c.length>1&&c.includes('same'),two:1,goals:[[450,900,1200],[2000,3000,4600],[7100,7300,7500],[9500,10700,10800],[11700,14200,15900],[16000,18900,21400]]},
  lotus:{name:'何仙姑',item:'荷花',text:'胡 5 张也可组成牌型',small:1,goals:[[450,950,1300],[1800,2700,3800],[6400,6900,7300],[8400,10000,12000],[12100,14200,19800],[19900,20000,30000]]},
  basket:{name:'蓝采和',item:'花篮',text:'可取回一张换掉的牌，每次胡牌前限一次，一、九各多 1 张',basket:1,more:{0:1,8:1,9:1,17:1,18:1,26:1},goals:[[400,850,1100],[1700,2600,3600],[6400,7700,7800],[8600,10500,10700],[12100,16000,17300],[18100,21900,26700]]},
  donkey:{name:'张果老',item:'纸驴',text:'九与一相连，一至九缺一张可组成小龙',ring:1,gap:1,goals:[[100,300,400],[800,1200,1900],[3500,3700,3900],[5000,5700,6800],[7100,9000,11600],[11700,14300,18900]]},
  flute:{name:'韩湘子',item:'笛子',text:'胡牌后可保留一组，用于下一次胡牌，字牌各多 1 张',keep:1,more:{27:1,28:1,29:1,30:1,31:1,32:1,33:1},goals:[[150,300,400],[750,1600,2200],[3500,4300,4400],[6300,6800,8400],[8500,10500,15800],[15900,17000,24600]]},
  fan:{name:'汉钟离',item:'芭蕉扇',text:'每关选择一种牌，花色任意',fan:1,goals:[[150,300,400],[1000,1600,2200],[5000,5300,5400],[7500,8300,9300],[10700,14400,16900],[17000,19900,28700]]}};
const rule=(S,k)=>!!(S.guest&&GUESTS[S.guest][k]);
// 有葫芦、玉板或芭蕉扇时列出所有成组办法：先列每一组差几张真牌，再看差的能不能用万能牌顶上。同一种牌最多当四张用
// 万能牌分成几堆：葫芦牌只有一堆，什么都能顶；扇过的牌按数字分九堆，只顶同一个数字。第十堆是东南西北中发白，永远是空的
function looseSplits(S,hand){
  const w=rule(S,'wild')?S.wild:-1,free=rule(S,'fan')?S.fans||[]:[],c=Array(34).fill(0),need=rule(S,'two')?2:3,maxSets=maxSetsOf(S),out=[];
  const pile=t=>w>=0?0:t<27?t%9:9,J=Array.from({length:10},()=>[]);
  const own={...S.own};hand.forEach(t=>own[t]>0?(own[t]--,c[t]++):t===w||t>33||free.includes(t)?J[pile(plain(t))].push(t):c[t]++);if(w>=0)J[0].length=Math.min(J[0].length,4);
  const odds=oddsOf(S),any=Array(34).fill(1),G=[],P=[],lack=Array(10).fill(0),n=Array(34).fill(0),full=Array(34).fill(0),cur=[];
  const put=g=>{for(const [t,q] of g.m)for(let i=0;i<q;i++)if(++n[t]>c[t])lack[pile(t)]++;for(const t of tilesOf(g))full[t]++;cur.push(g)};
  const back=g=>{cur.pop();for(const t of tilesOf(g))full[t]--;for(const [t,q] of g.m)for(let i=0;i<q;i++)if(n[t]-->c[t])lack[pile(t)]--};
  const fits=g=>lack.every((k,i)=>k<=J[i].length)&&tilesOf(g).every(t=>full[t]<=4),add=(L,g)=>{put(g);if(fits(g))L.push(g);back(g)};
  for(let t=0;t<34;t++){
    add(G,{k:'same',t,m:[[t,need]]});if(need>2&&t>26&&has(S,'pouch'))add(G,{k:'same',t,m:[[t,2]]});add(P,{k:'pair',t,m:[[t,2]]});
    if(t<27&&t%9<7)add(G,{k:'run',t,m:[[t,1],[t+1,1],[t+2,1]]});
    if(t<27)for(const o of odds)for(const q of o.f(t,any)){const g=oddRun(o.id,q);add(G,{...g,m:g.q.map(x=>[x,1])})}
  }
  const twin=has(S,'twin')&&maxSets>1,shorts=t=>runOf(t).map(x=>({k:'run',t,m:runOf(t).filter(y=>y!==x).map(y=>[y,1])}));
  const emit=()=>{const left=c.slice(),pool=J.map(a=>a.slice());out.push(cur.map(g=>({k:g.k,t:g.t,...(g.q?{q:g.q,odd:g.odd,mix:g.mix}:{}),...(g.k==='run'&&g.m.length<3?{lamp:g.m.map(x=>x[0])}:{}),use:g.m.flatMap(([t,q])=>Array.from({length:q},()=>left[t]-->0?t:pool[pile(t)].pop()))})))};
  const go=(i,sets)=>{
    emit();for(const p of P){put(p);if(fits(p))emit();back(p)}
    if(sets<maxSets)for(let j=i;j<G.length;j++){if(G[j].odd&&cur.some(g=>g.odd===G[j].odd))continue;put(G[j]);if(fits(G[j])){go(j,sets+1);if(twin&&sets+2<=maxSets&&G[j].k==='run'&&!G[j].odd)for(const g of shorts(G[j].t)){put(g);if(fits(g))go(j,sets+2);back(g)}}back(G[j])}
  };
  go(0,0);
  const four=(i,k)=>{if(k===4)return emit();for(let j=i;j<P.length;j++){put(P[j]);if(fits(P[j]))four(j+1,k+1);back(P[j])}};
  four(0,0);return out;
}
// 开光牌：福袋里挑到就往牌堆里新增一张，只有这一张有加成。f(整把, 它在哪一组) 返回 [加底分, 加番, 番翻几倍]
const MARKS={
  gold:{name:'金',text:'[+80 底分]',w:20,f:()=>[80]},
  fu:{name:'福',text:'[+12 番]',w:20,f:()=>[0,12]},
  coin:{name:'财',text:'[+3 铜钱]',w:16,coins:3},
  lamp:{name:'灯',text:'点亮下一盏灯',w:16,lamp:1},
  cai:{name:'彩',text:'万、条、筒通用 [+40 底分]',w:8,suit:1,f:()=>[40]},
  xi:{name:'喜',text:'作为对子 [×3]',w:12,f:(c,g)=>[0,0,g.k==='pair'?3:1]},
  yuan:{name:'缘',text:'[×1.5]',w:12,f:()=>[0,0,1.5]}};
const MARK_KEYS=['gold','fu','coin','lamp','cai','xi','yuan'],marked=(t,m)=>34*(MARK_KEYS.indexOf(m)+1)+t,markAt=x=>x<34?null:MARK_KEYS[Math.floor(x/34)-1];
// “彩”那张换成三种花色各试一遍；葫芦牌本来就什么都能当，不用再换。一次最多换四张，多出来的当原来的花色
function suitless(S,hand){
  const w=rule(S,'wild')?S.wild:-1,X=hand.filter(x=>x>33);if(!X.length)return null;
  const list=X.slice(0,4),rest=[...hand.filter(x=>x<34),...X.slice(4).map(plain)],seen=new Set(),out=[];
  const go=(i,acc)=>{if(i===list.length){const key=acc.slice().sort((a,b)=>a-b).join();if(seen.has(key))return;seen.add(key);const h=[...rest,...acc],nat=Array(34).fill(0);rest.forEach(t=>nat[t]++);
      for(const G of waysOf0(S,h)){for(const first of G.some(g=>usedOf(g).some(u=>nat[u]&&acc.includes(u)))?[false,true]:[false]){const left=nat.slice(),pool=acc.map((u,k)=>[u,list[k]]);out.push(G.map(g=>({...g,use:usedOf(g).map(u=>{const k=pool.findIndex(p=>p[0]===u);if(left[u]>0&&(k<0||!first)){left[u]--;return u}return pool.splice(k,1)[0][1]})})))}}return}
    for(let s=0;s<3;s++){const u=s*9+plain(list[i])%9;if(u!==w)go(i+1,[...acc,u])}};
  go(0,[]);return out;
}
// 分组时只看是哪种牌，分好以后再换成手里真正的那几张，有开光的先用上。同一种牌有几张不同印记的，谁进哪一组都试一遍
const orders=a=>a.length<2?[a]:a.flatMap((x,i)=>a.indexOf(x)<i?[]:orders([...a.slice(0,i),...a.slice(i+1)]).map(o=>[x,...o]));
function realTiles(hand,G){
  const have={};for(const x of hand)if(x>33)(have[plain(x)]=have[plain(x)]||[]).push(x);
  let all=[{}];for(const t in have)if(G.some(g=>usedOf(g).includes(+t)))all=all.flatMap(h=>[...orders(have[t])].flatMap(o=>[{...h,[t]:o}]));
  // 刻子吃三张、对子吃两张时，“喜”放哪一组有差别，所以两种吃法都列
  return all.flatMap(h=>[false,true].map(rev=>{const left={};for(const t in h)left[t]=h[t].slice();const use=new Map();
    for(const g of rev?[...G].reverse():G)use.set(g,usedOf(g).map(x=>x<34&&left[x]&&left[x].length?left[x].shift():x));
    return G.map(g=>({...g,use:use.get(g)}))})).filter((x,i,a)=>!i||JSON.stringify(a[0])!==JSON.stringify(x));
}
// 七星：东南西北中发白各一张，没有组也没有对子。葫芦牌能顶缺的那几张
const STAR=[27,28,29,30,31,32,33];
function starWay(S,hand){
  const w=rule(S,'wild')?S.wild:-1,spare=hand.filter(t=>t===w);if(has(S,'blank')&&w!==BLANK)spare.push(...hand.filter(t=>t===BLANK).slice(1));
  const G=STAR.map(t=>{if(t!==w&&hand.includes(t))return {k:'one',t,use:[t]};const x=spare.shift();return {k:'one',t,use:[x],...(x!==undefined&&x!==w?{lamp:[x]}:{})}});
  return G.every(g=>g.use[0]!==undefined)?[G]:[];
}
function waysOf(S,hand){
  const own=hand.every(x=>x<34);if(own)return [...waysOf0(S,hand),...starWay(S,hand)];
  const w=rule(S,'wild')?S.wild:-1,free=x=>markAt(x)==='cai'&&plain(x)<27&&plain(x)!==w,h=hand.map(x=>free(x)?x:plain(x)),real=hand.filter(x=>!free(x)); // 只有“彩”带着印记进去分组
  return [...(!rule(S,'fan')&&suitless(S,h)||waysOf0(S,h)),...starWay(S,h)].flatMap(G=>realTiles(real,G));
}
const waysOf0=(S,hand)=>has(S,'blank')&&!(rule(S,'wild')&&S.wild===BLANK)?blankWays(S,hand):edgeWays(S,hand);
// few：外面已经换过牌了，变色龙看整手牌时就只再变 1 张，免得太慢；玩家挑好的牌（最多 11 张）不限
const edgeWays=(S,hand,few)=>[...hueAll(S,hand,few),...(has(S,'edge')?[...new Set(hand)].filter(t=>EDGE[t]!==undefined&&!(rule(S,'wild')&&t===S.wild)).flatMap(t=>swapWays(S,hand,[[t,EDGE[t]]],(T,h)=>hueAll(T,h,true))):[])];
// 葫芦、玉板、芭蕉扇本来就慢，看整手牌时换过一种就不再套别的
const slowHand=(S,hand)=>hand.length>11&&(rule(S,'wild')||rule(S,'two')||rule(S,'fan'));
const hueAll=(S,hand,few)=>few&&slowHand(S,hand)?waysAs(S,hand):has(S,'hue')?[...nearWays(S,hand),...hueWays(S,hand,few)]:nearWays(S,hand);
// 横行蟹：一和二、八和九互相当
const EDGE={};for(const s of [0,9,18])for(const [a,b] of [[0,1],[7,8]]){EDGE[s+a]=s+b;EDGE[s+b]=s+a}
// 白鹭：几张白板各当东南西北中发里的一种；点灯还看白板自己。看整手牌时最多当 4 张，免得太慢；玩家挑好的牌不限
function blankWays(S,hand){
  const n=Math.min(hand.filter(t=>t===BLANK).length,slowHand(S,hand)?1:hand.length>11?4:11),out=edgeWays(S,hand);
  // 换过的都要用上，所以当成的那种至少得有两张（葫芦牌能补，不管），最多四种
  const ok=L=>{const K=[...new Set(L)];return K.length<5&&(rule(S,'wild')||K.every(u=>L.filter(x=>x===u).length+hand.filter(t=>t===u).length>1))};
  const go=(L,from)=>{if(L.length&&ok(L))out.push(...swapWays(S,hand,L.map(u=>[BLANK,u]),(T,h)=>edgeWays(T,h,true)));if(L.length<n)for(let u=from;u<BLANK;u++)go([...L,u],u)};
  go([],27);return out;
}
// 点灯看的那几张：缺的那张不算
const lampOf=g=>g.lamp||(g.k==='run'&&usedOf(g).length<3?usedOf(g):tilesOf(g).slice(0,g.k==='same'?usedOf(g).length:9));
// 分好以后换回手里真正的那几张。have 是没换过的牌，swaps 是 [手里的牌, 当成的牌]。换成的牌只能是它自己，不能再当葫芦牌、扇过的牌去顶别的；换了却没用上，或者归不回去，就返回 null
function giveBack(G,have,swaps){
  const left=have.slice(),pool=swaps.slice(),H=G.map(g=>({use:usedOf(g).slice(),lamp:lampOf(g).slice()})),done=H.map(h=>h.use.map(()=>false));
  for(const b of new Set(swaps.map(x=>x[1])))for(let i=0;i<H.length;i++){
    let over=H[i].use.filter(u=>u===b).length-H[i].lamp.filter(u=>u===b).length;
    for(let j=0;over>0;j++)if(H[i].use[j]===b){if(left[b]<1)return null;left[b]--;done[i][j]=true;over--}
  }
  H.forEach((h,i)=>h.use.forEach((u,j)=>{if(done[i][j])return;if(left[u]>0){left[u]--;return}const k=pool.findIndex(p=>p[1]===u);if(k<0)return;const a=pool.splice(k,1)[0][0];h.lamp[h.lamp.indexOf(u)]=a;h.use[j]=a}));
  return pool.length?null:G.map((g,i)=>({...g,...H[i]}));
}
// 把手里几张 a 当成 b 再分组，换过的都得用上
// 换成的恰好是葫芦牌、扇过的那种：记下有几张（own），分组时只当它自己
function ownOf(S,swaps){const own={...S.own};for(const [,b] of swaps)if(rule(S,'wild')&&b===S.wild||rule(S,'fan')&&(S.fans||[]).includes(b))own[b]=(own[b]||0)+1;return {...S,own}}
function swapWays(S,hand,swaps,ways){
  const own=hand.slice();for(const [a] of swaps)own.splice(own.indexOf(a),1);
  const have=Array(34).fill(0);own.forEach(t=>have[t]++);
  return ways(ownOf(S,swaps),[...own,...swaps.map(x=>x[1])]).map(G=>giveBack(G,have,swaps)).filter(Boolean);
}
const nearWays=(S,hand)=>has(S,'near')?[...waysAs(S,hand),...nearFour(S,hand)]:waysAs(S,hand);
// 鸳鸯：四对里有一对是挨着的两张，这两张还是各算各的
function nearFour(S,hand){
  const out=[];
  for(let t=0;t<26;t++)if(t%9<8&&hand.includes(t)&&hand.includes(t+1)){
    const rest=hand.slice();rest.splice(rest.indexOf(t),1);rest.splice(rest.indexOf(t+1),1);
    const own=[...new Set(rest)].filter(u=>rest.filter(x=>x===u).length>1).map(u=>({k:'pair',t:u}));
    const w=rule(S,'wild')?S.wild:-1,free=u=>u===w||rule(S,'fan')&&S.fans.includes(u);
    const P=w<0&&!rule(S,'fan')?own:loosePairs(rest,free,w);
    for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)for(let c=b+1;c<P.length;c++){
      const G=[P[a],P[b],P[c]];if(new Set(G.map(g=>g.t)).size<3||G.some(g=>g.t===t))continue;
      const left=rest.slice();if(!G.flatMap(usedOf).every(u=>{const k=left.indexOf(u);if(k<0)return false;left.splice(k,1);return true}))continue;
      out.push([...G,{k:'pair',t,q:[t,t+1]}]);
    }
  }
  return out;
}
// 有葫芦牌、扇过的牌时能凑的对子：两张真的，或者一张真的加一张顶上的
const loosePairs=(hand,free,w)=>[...Array(34).keys()].flatMap(t=>{const own=hand.filter(x=>x===t).length,sub=[...new Set(hand)].filter(x=>free(x)&&x!==t&&(x===w||t<27&&x%9===t%9));return [...(own>1?[{k:'pair',t}]:[]),...(own?sub.map(x=>({k:'pair',t,use:[t,x]})):[])]});
const BLANK=33;
const waysAs=(S,hand)=>[...(rule(S,'wild')||rule(S,'two')||rule(S,'fan')?looseSplits(S,hand):[...splits(hand,maxSetsOf(S),rule(S,'ring'),oddsOf(S),{pouch:has(S,'pouch'),twin:has(S,'twin')}),...fourPairs(hand),...(rule(S,'gap')?gapLong(hand):[])]),...(has(S,'web')?webLong(S,hand):[])];
// 变色龙：当天那种花色的牌，每一张都能当另外两种
const hueOf=(S,round=S.round)=>S.cal[round].hue;
// 把要变的几张换过去再分组。变了却没用上的，和没变是一回事，不重复列。看整手牌时最多变 4 张，免得太慢；葫芦、玉板、芭蕉扇本来就慢，最多变 2 张。玩家挑好的牌不限
function hueWays(S,hand,few){
  const d=hueOf(S),w=rule(S,'wild')?S.wild:-1,on=t=>t<27&&t!==w&&suitOf(t)===d,A=hand.filter(on).sort((a,b)=>a-b),rest=hand.filter(t=>!on(t)),loose=rule(S,'wild')||rule(S,'two')||rule(S,'fan'),most=hand.length>11?few?1:loose?2:4:A.length,out=[];
  const go=(i,as,turned)=>{
    if(i<A.length){for(let s=0;s<3;s++)if((s===d||turned<most)&&!(i&&A[i]===A[i-1]&&s<suitOf(as[i-1])))go(i+1,[...as,s*9+A[i]%9],turned+(s!==d));return}
    if(!turned)return;
    const have=Array(34).fill(0);rest.forEach(t=>have[t]++);as.forEach((t,k)=>{if(t===A[k])have[t]++});
    const swaps=as.map((t,k)=>[A[k],t]).filter(([own,t])=>t!==own),T=ownOf(S,swaps),h=[...rest,...as];
    for(const G of slowHand(S,hand)?waysAs(T,h):nearWays(T,h)){const H=giveBack(G,have,swaps);if(H)out.push(H)}
  };
  go(0,[],0);return out;
}
// 蜘蛛：一到八或二到九，每个数一张，最多两种花色。蚱蜢也在时能跳过中间一个数，跳的那格两边的花色都要亮着灯
const TWO_SUITS=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]];
function webLong(S,hand){
  const w=rule(S,'wild')?S.wild:-1,mine=t=>(S.own||{})[t]>0,J=w>=0?hand.filter(t=>t===w).length-((S.own||{})[w]||0):0,lit=t=>S.lit[rowOf(t)],hop=S.friends.some(x=>x.id==='hopper'&&x.id!==S.rest),out=[],seen=new Set();
  const fans=rule(S,'fan')?hand.filter(t=>t<27&&(S.fans||[]).includes(t)):[]; // 芭蕉扇扇过的牌花色随便当，葫芦牌顶哪个数都行
  for(let skip=0;skip<9;skip++){
    const mid=skip>0&&skip<8;if(mid&&!hop)continue;
    for(const pair of TWO_SUITS){
      let left=J;const N=[];
      for(let i=0;i<9;i++)if(i!==skip){
        const L=pair.map(s=>s*9+i).filter(t=>!mid||Math.abs(i-skip)>1||lit(t)),own=L.find(t=>(t!==w||mine(t))&&hand.includes(t)),fan=fans.find(t=>t%9===i);
        if(own!==undefined)N.push([own,own]);else if(L.length&&fan!==undefined)N.push([L[0],fan]);else if(L.length&&left-->0)N.push([L[0],w]);else break;
      }
      const key=N.join('|');if(N.length<8||seen.has(key))continue;seen.add(key);
      out.push([N.slice(0,3),N.slice(3,6),N.slice(6)].map(n=>{const q=n.map(x=>x[0]);return {k:'run',t:q[0],q,use:n.map(x=>x[1]),web:1,...(new Set(q.map(suitOf)).size>1?{mix:1}:{})}}));
    }
  }
  return out;
}
// 张果老的小龙：一种花色一到九里有八张就能胡，缺的那张纸驴顶上。不要对子，正好 8 张
const gapLong=hand=>[0,9,18].flatMap(b=>{const N=[0,1,2,3,4,5,6,7,8].map(i=>b+i),no=N.filter(t=>!hand.includes(t));return no.length>1?[]:(no.length?no:N).map(m=>[b,b+3,b+6].map(t=>({k:'run',t,use:runOf(t).filter(x=>x!==m)})))});


const PLAYS=4,SWAPS=6,MAX_SWAP=8,HAND=14,MAX_FRIENDS=5,MAX_SIGNS=2,GUANS=6;
// 每关三个回合的目标分，由 sim.js 试出来
const GOALS=[[150, 300, 400], [850, 1300, 1800], [3100, 3400, 3600], [4800, 5700, 6400], [7000, 9200, 12000], [9700, 13300, 18400]];
const BASE=[5,20,40,150],LOOSE=1,ONE_SET=10; // 2、5、8、11 张；散牌；只有一组、没有对子
const ROWS=['木','火','土','金','水']; // 条、中发白、万、筒、风
const rowOf=t=>t>30?1:t>26?4:[2,0,3][suitOf(t)];
const isTerm=t=>t<27&&(t%9===0||t%9===8);

// 道友。f(c) 返回 [加底分, 加番, 番翻几倍]；其余字段是改规则的开关
const suitSets=(c,s)=>c.sets.filter(g=>setSuit(g)===s).length;
// live：加多少只看牌局现状，不看胡哪副牌，b 底分、f 番、m 倍。看牌的写 eg：正好做到时整把牌里有什么，per 是按组数算的；nowOf 拿它去算“现在做到了加多少”
const sameSets=(n,t)=>Array(n).fill({k:'same',t});
// 说明里的记号：{} 是哪一类牌或牌型，页面标蓝；[] 是加成，页面加框，单位决定颜色。用在只能放纯字的地方时去掉
const bare=t=>t.replace(/[{}[\]]/g,'');
const FRIENDS={
  bear:{name:'竹熊',rare:0,text:'每组{条子} [+2 番]',per:1,eg:n=>({sets:sameSets(n,9)}),f:c=>[0,2*suitSets(c,1)]},
  mouse:{name:'算盘鼠',rare:1,text:'每组{当日花色} [+1 铜钱]',today:1,coins:c=>suitSets(c,c.hue)},
  parrot:{name:'抄书鹦',rare:0,text:'每组{当日花色} [+3 番]',today:1,per:1,eg:(n,c)=>({sets:sameSets(n,9*c.hue)}),f:c=>[0,3*suitSets(c,c.hue)]},
  crane:{name:'醉鹤',rare:0,text:'胡牌含{中发白} [+6 番]',eg:()=>({groups:[{t:31}]}),f:c=>[0,c.groups.some(g=>g.t>30)?6:0]},
  horse:{name:'追风驹',mul:1,rare:1,text:'胡牌含{东南西北} [×2]',eg:()=>({groups:[{t:27}]}),f:c=>[0,0,c.groups.some(g=>g.t>26&&g.t<31)?2:1]},
  calico:{name:'三花猫',rare:0,text:'胡牌含{万、条、筒}三种花色 [+4 番]',eg:()=>({tiles:[0,9,18]}),f:c=>[0,[0,1,2].every(s=>c.tiles.some(t=>suitOf(t)===s))?4:0]},
  rabbits:{name:'三胞胎兔',mul:1,rare:1,text:'胡牌含两组{刻子} [×2]',eg:()=>({sets:sameSets(2,0)}),f:c=>[0,0,c.sets.filter(g=>g.k==='same').length>1?2:1]},
  worm:{name:'蜈蚣',rare:0,text:'每组{顺子} [+15 底分]',per:1,eg:n=>({sets:Array(n).fill({k:'run',t:0})}),f:c=>[15*c.sets.filter(g=>g.k==='run').length]},
  ducks:{name:'鸳鸯',rare:2,text:'{四对}中的一对，可为相邻两张',near:1},
  crab:{name:'横行蟹',rare:2,text:'{一与二}、{八与九}可以互换，每次胡牌限一张',edge:1},
  frog:{name:'大肚蛙',rare:2,text:'一次最多可胡{11 张}，并可组成{一条龙}',belly:1},
  firefly:{name:'萤火虫',rare:1,text:'每天开始时，点亮一盏灯，最后一盏除外',start:1},
  moth:{name:'守灯蛾',rare:0,text:'每盏亮灯 [+5 底分]',live:'b',f:c=>[5*c.lit]},
  angler:{name:'灯笼鱼',mul:1,rare:2,text:'五盏灯全亮的胡牌 [×2]',eg:()=>({lit:5}),f:c=>[0,0,c.lit===5?2:1]},
  toad:{name:'招财蟾',rare:0,text:'每组{刻子} [+1 铜钱]',coins:c=>c.sets.filter(g=>g.k==='same').length},
  pixiu:{name:'貔貅',rare:1,text:'每次胡牌 [+1 铜钱] 犯忌时不计',coins:c=>+(c.size>0&&!c.faults)},
  koi:{name:'小锦鲤',rare:2,text:'每天永久 [+1 番] 满 8 番化为龙',grow:1,live:'f',f:(c,me)=>[0,Math.min(8,me.n)]},
  bee:{name:'采药蜂',rare:1,text:'每点满五盏灯，永久 [+12 底分] 最高 60',grow:1,live:'b',f:(c,me)=>[Math.min(60,12*me.n)]},
  sloth:{name:'树懒',rare:0,text:'此次胡牌前未换牌 [+30 底分]',live:'b',f:c=>[c.used?0:30]},
  turtle:{name:'懒龟',rare:0,text:'每盏未亮的灯 [+5 底分]',live:'b',f:c=>[5*(5-c.lit)]},
  elephant:{name:'念旧象',rare:2,text:'组成{一般高}时，第二组顺子只需两张',twin:1},
  tanuki:{name:'拾荒狸',rare:0,text:'当天每换掉一张{字牌} [+3 底分]',live:'b',f:c=>[3*c.toss]},
  owl:{name:'守夜枭',rare:1,text:'每天胡牌次数 +1',play:1},
  myna:{name:'学舌八哥',rare:1,text:'当天胡过的{牌型}，其番数计入之后每次胡牌',live:'f',f:c=>[0,c.said]},
  sheep:{name:'串门羊',rare:1,text:'相邻道友的座位灯亮起，每位 [+3 番]',live:'f',f:(c,me)=>[0,3*c.near(me)]},
  shiba:{name:'翻历犬',mul:1,rare:2,text:'胡牌符合黄历的{宜} [×1.5]',eg:()=>({yi:1}),f:c=>[0,0,c.yi?1.5:1]},
  monkey:{name:'摇签猴',rare:1,text:'每过一关，获得一支签',lot:1},
  cat:{name:'豆包',rare:2,text:'每次胡牌前，首次换牌不计次数',free:1},
  fox:{name:'九尾狐',rare:3,text:'每次胡牌前，可将一张手牌变为任意一张',fox:1},
  qilin:{name:'麒麟',rare:3,text:'点灯不限次序与盏数，每盏亮灯 [+1 番]',any:1,live:'f',f:c=>[0,c.lit]},
  // 化解：挡住黄历的忌
  lion:{name:'石狮子',rare:0,text:'每次胡牌，免除一组犯忌',guard:1},
  hedgehog:{name:'刺猬',rare:0,text:'免除限制换牌、胡牌、道友和点灯的{忌}',iron:1},
  tapir:{name:'食梦貘',rare:1,text:'每组犯忌 [+5 番]',per:1,eg:n=>({faults:n}),f:c=>[0,5*c.faults]},
  gecko:{name:'壁虎',rare:1,text:'未达到目标分时，增加一次胡牌，每关一次',tail:1},
  // 修炼：越养越强
  snake:{name:'白蛇',rare:1,text:'每开一个福袋，永久 [+5 底分] 最高 50',grow:1,live:'b',f:(c,me)=>[Math.min(50,5*me.n)]},
  taotie:{name:'饕餮',mul:1,rare:2,text:'每花费 15 铜钱，永久 [+0.1 倍] 最高 [×1.6]',grow:1,live:'m',f:(c,me)=>[0,0,Math.min(16,10+Math.floor(me.n/15))/10]},
  phoenix:{name:'凤凰',mul:1,rare:3,text:'每点满五盏灯，永久 [+0.3 倍] 最高 [×3]',grow:1,live:'m',f:(c,me)=>[0,0,Math.min(30,10+3*me.n)/10]},
  // 变通：改凑牌的规矩。odd(S,t,c) 列出以 t 这张为最小编号的怪顺子，每把只能用一组
  hopper:{name:'蚱蜢',rare:1,text:'{亮灯花色}的一组顺子，可跳过一个数字',odd:(S,t,c)=>S.lit[rowOf(t)]?[[1,3],[2,3]].filter(d=>t%9<6&&c[t+d[0]]&&c[t+d[1]]).map(d=>[t,t+d[0],t+d[1]]):[]},
  chameleon:{name:'变色龙',rare:3,text:'{当日花色}可当作其他花色，点灯仍按原花色',hue:1,today:1},
  butterfly:{name:'花蝴蝶',rare:2,text:'{一组}顺子可混合花色',odd:(S,t,c)=>mixedRuns(t,c)},
  sparrow:{name:'错步雀',rare:1,text:'两种花色的顺子相差一格，也可组成{喜相逢}',step:1},
  roo:{name:'布袋鼠',rare:1,text:'两张相同的{字牌}，可作一组刻子',pouch:1},
  egret:{name:'白鹭',rare:1,text:'{白板}可当作其他任意字牌',blank:1},
  // 招财
  hamster:{name:'仓鼠',rare:1,text:'每点亮一盏灯 [+1 铜钱]',lampCoin:1},
  squirrel:{name:'松鼠',rare:1,text:'过关时，手牌每剩一对 [+1 铜钱] 最多 3',saver:1},
  // 神通
  candle:{name:'烛龙',rare:2,text:'五灯点满，本关不熄灭，全亮 [×2] 每关一次',stay:1},
  spider:{name:'蜘蛛',rare:3,text:'数字相连的八张，最多两种花色，可组成{小龙}',web:1},
  // 增益
  mayfly:{name:'蜉蝣',rare:0,text:'每天首次胡牌 [+6 番]',live:'f',f:c=>[0,c.done?0:6]},
  pangolin:{name:'穿山甲',rare:0,text:'当天每胡过一次牌 [+10 底分]',live:'b',f:c=>[10*c.done]},
  rooster:{name:'打更鸡',rare:1,text:'胡牌点亮新灯 [+6 番]',eg:()=>({fresh:1}),f:c=>[0,c.fresh?6:0]},
  deer:{name:'白鹿',rare:1,text:'胡牌含两组{当日花色}顺子 [×2]',today:1,mul:1,eg:(n,c)=>({sets:Array(2).fill({k:'run',t:9*c.hue})}),f:c=>[0,0,c.sets.filter(g=>isRun(g)&&setSuit(g)===c.hue).length>1?2:1]}};
const RARE=['黄阶','玄阶','地阶','天阶'],PRICE=[4,6,8,10],ODDS=[60,28,10,2];

// 签。pick 是要先挑几张手牌
const SIGNS={
  wish:{grade:'上上签',name:'心想事成',text:'选择 1 张手牌，变为任意一张',pick:1,any:1},
  triple:{grade:'上上签',name:'好事成双',text:'下一次胡牌 [×2]'},
  lamp:{grade:'上上签',name:'一路亮堂',text:'依次点亮两盏灯，最后一盏除外'},
  twin:{grade:'上签',name:'有样学样',text:'依次选择 2 张手牌，后一张变为前一张',pick:2},
  dye:{grade:'上签',name:'改头换面',text:'选择 3 张万、条、筒，变为手牌中最多的花色',pick:3},
  tea:{grade:'上签',name:'多喝热水',text:'当天换牌次数 +2'},
  redo:{grade:'中签',name:'推倒重来',text:'更换全部手牌，换牌次数 +1'},
  wind:{grade:'中签',name:'借东风',text:'选择 2 张手牌，变为一对{东风}',pick:2},
  fire:{grade:'中签',name:'借个火',text:'选择 2 张手牌，变为一对{红中}',pick:2},
  lose:{grade:'下签',name:'破财消灾',text:'换牌次数 -2，下一次胡牌 [+20 番]'},
  worst:{grade:'下下签',name:'否极泰来',text:'随机更换 3 张手牌，下一次胡牌 [×2]'}};

// 符。过完凶日的小卖部偶尔摆出一张，买了就贴上，管下一关三天，没过重来也还在。S.fu 是贴着的那张
const FU={
  zhai:{name:'镇宅符',text:'黄历的{忌}全部无效'},
  lei:{name:'五雷符',text:'每天首次胡牌 [×3]'},
  xing:{name:'神行符',text:'每天换牌次数 +4'},
  cai:{name:'招财符',text:'过关时，每剩 1 次胡牌 [+2 铜钱]'}};
const FU_PRICE=8,FU_ODDS=1/3,FU_FROM=2; // FU_FROM：过完第几关（0 起）的凶日开始有

// 黄历。tiles 是画在黄历上的牌
const YI={
  wan:{name:'交易',text:'每组{万字}',n:2,tiles:[0],f:c=>suitSets(c,0)},
  tiao:{name:'栽种',text:'每组{条子}',n:2,tiles:[10],f:c=>suitSets(c,1)},
  tong:{name:'纳财',text:'每组{筒子}',n:2,tiles:[18],f:c=>suitSets(c,2)},
  zi:{name:'祈福',text:'含{字牌}',n:3,tiles:[27,28,29,30,31,32,33],f:c=>+c.groups.some(g=>g.t>26)},
  same:{name:'竖柱',text:'每组{刻子}',n:3,tiles:[19,19,19],f:c=>c.sets.filter(g=>g.k==='same').length},
  edge:{name:'安门',text:'每张{一、九}',n:1,tiles:[0,8],f:c=>c.tiles.filter(isTerm).length},
  run:{name:'造桥',text:'{平胡}',n:3,tiles:[2,3,4],f:c=>+c.types.includes('ping')},
  mid:{name:'裁衣',text:'{断幺九}',n:3,tiles:[21,22,23],f:c=>+c.types.includes('duan')},
  mix:{name:'合帐',text:'{混一色}',n:6,tiles:[1,2,3,27],f:c=>+c.types.includes('hun')},
  pure:{name:'斋醮',text:'{清一色}',n:8,tiles:[1,2,3],f:c=>+c.types.includes('qing')},
  sidui:{name:'嫁娶',text:'{四对}',n:3,tiles:[2,2,13,13],f:c=>+c.types.includes('sidui')},
  xi:{name:'订盟',text:'{喜相逢}',n:4,tiles:[3,4,5,21,22,23],f:c=>+c.types.includes('xi')},
  yao:{name:'入宅',text:'{全带幺}',n:7,tiles:[0,1,2],f:c=>+c.types.includes('yao')},
  peng:{name:'上梁',text:'{碰碰胡}',n:8,tiles:[6,6,6],f:c=>+c.types.includes('peng')},
  bath:{name:'沐浴',text:'换牌次数 +2',tiles:[],swaps:2,f:()=>0},
  market:{name:'开市',text:'过关时 +4 铜钱',tiles:[],coins:4,f:()=>0},
  kin:{name:'会亲友',text:'每位道友',n:1,flat:1,tiles:[],f:c=>c.friends}};
// 忌。bad(组, 整把) 为真就是犯忌；没有 bad、有 say 的是改打法的，只在凶日出现：swaps、plays 是多给或少给几次，cap 是一次最多换几张，rest 是歇一位道友，dark 是点不亮新的灯
const JI={
  wan:{name:'交易',text:'{万字}',tiles:[0],bad:g=>setSuit(g)===0},
  tiao:{name:'伐木',text:'{条子}',tiles:[10],bad:g=>setSuit(g)===1},
  tong:{name:'纳财',text:'{筒子}',tiles:[18],bad:g=>setSuit(g)===2},
  same:{name:'竖柱',text:'{刻子}',tiles:[19,19,19],bad:g=>g.k==='same'},
  small:{name:'开仓',text:'不足 8 张',tiles:[],bad:(g,c)=>c.size<8},
  run:{name:'造桥',text:'{顺子}',tiles:[2,3,4],bad:g=>g.k==='run'},
  zi:{name:'祈福',text:'{字牌}',tiles:[27,28,29,30,31,32,33],bad:g=>g.t>26},
  edge:{name:'安门',text:'含{一、九}',tiles:[0,8],bad:g=>tilesOf(g).some(isTerm)},
  move:{name:'搬家',text:'',tiles:[],swaps:-3,say:'换牌次数 -3'},
  trip:{name:'出行',text:'',tiles:[],cap:3,say:'每次最多换 3 张'},
  drink:{name:'贪杯',text:'',tiles:[],plays:-2,swaps:2,say:'胡牌 -2，换牌 +2'},
  visit:{name:'会友',text:'',tiles:[],rest:1,say:'一位道友当天无效'},
  lamp:{name:'点灯',text:'',tiles:[],dark:1,say:'不能点亮新灯'}};
const ONLY={
  onlyWan:{name:'余事勿取',text:'非{万字}',tiles:[0],bad:g=>setSuit(g)!==0},
  onlyTiao:{name:'余事勿取',text:'非{条子}',tiles:[10],bad:g=>setSuit(g)!==1},
  onlyTong:{name:'余事勿取',text:'非{筒子}',tiles:[18],bad:g=>setSuit(g)!==2},
  onlyPing:{name:'余事勿取',text:'非{平胡}',tiles:[2,3,4],type:1,bad:(g,c)=>!c.types.includes('ping')},
  onlyDuan:{name:'余事勿取',text:'非{断幺九}',tiles:[21,22,23],type:1,bad:(g,c)=>!c.types.includes('duan')},
  onlySidui:{name:'余事勿取',text:'非{四对}',tiles:[2,2,13,13],type:1,bad:(g,c)=>!c.types.includes('sidui')}};
const TABOO={...JI,...ONLY};
// 忌的说明：按组算的写哪一类牌，改打法的写限制什么
const tabooSay=k=>TABOO[k].say||TABOO[k].text;
const DAYS=['平日','忙日','凶日'],DAY_X=[1,1,2,2,3,3],FINE=[2,2,2,4,4,4]; // 各关里宜的加番放大几倍、忙日每犯一组扣几番

// 牌型。胡 8 张以上才算，七星只要 7 张；four 是四对也能叠的；番数按难做的程度定（types.js 量出来的：盯着做能成的比例越低，番越高），能叠加；no 是已经包含在里面、不重复算的；key 是牌型表里要点亮的组或牌
const isRun=g=>g.k==='run',GREEN=[10,11,12,14,16,32];
const numsOf=g=>tilesOf(g).map(t=>t%9).join();
const offOne=c=>c.sets.some((a,i)=>c.sets.some((b,j)=>j>i&&isRun(a)&&isRun(b)&&!a.mix&&!b.mix&&suitOf(a.t)!==suitOf(b.t)&&nearRun(a,b)));
const nearRun=(a,b)=>{const [x,y]=[a,b].map(g=>tilesOf(g).map(t=>t%9).sort((p,q)=>p-q));return [1,-1].some(d=>x.every((v,i)=>v+d===y[i]))};
const pairs=(c,f)=>c.sets.some((a,i)=>c.sets.some((b,j)=>j>i&&isRun(a)&&isRun(b)&&!a.mix&&!b.mix&&numsOf(a)===numsOf(b)&&f(suitOf(a.t),suitOf(b.t))));
const kinds=(c,a,b)=>new Set(c.groups.map(g=>g.t).filter(t=>t>=a&&t<=b)).size; // 三元、四喜要几种齐全，重复的不算
const TYPES={
  ping:{name:'平胡',fan:2,note:'各组均为顺子',eg:[[1,2,3],[22,23,24],[14,14]],key:[0,1],ok:c=>c.sets.every(isRun)},
  duan:{name:'断幺九',fan:2,four:1,note:'不含一、九和字牌',eg:[[2,3,4],[23,23,23],[15,15]],ok:c=>c.tiles.every(t=>t<27&&!isTerm(t))},
  sidui:{name:'四对',fan:2,four:1,note:'四个不同的对子',eg:[[1,1],[13,13],[23,23],[31,31]],ok:c=>c.four},
  xi:{name:'喜相逢',fan:3,note:'两种花色中，数字相同的顺子',eg:[[3,4,5],[21,22,23],[31,31]],key:[0,1],ok:c=>pairs(c,(a,b)=>a!==b)||c.step&&offOne(c)},
  hun:{name:'混一色',fan:3,four:1,note:'一种花色加字牌',eg:[[10,11,12],[27,27,27],[15,15]],ok:c=>c.suits.size===2&&c.suits.has(3)},
  qing:{name:'清一色',fan:4,four:1,note:'仅一种花色，不含字牌',eg:[[0,1,2],[4,5,6],[7,7]],ok:c=>c.suits.size===1&&!c.suits.has(3)},
  yao:{name:'全带幺',fan:4,four:1,note:'每组和对子均含一、九或字牌',eg:[[0,1,2],[24,25,26],[30,30]],key:t=>t>26||isTerm(t),ok:c=>c.groups.every(g=>tilesOf(g).some(t=>t>26||isTerm(t)))},
  peng:{name:'碰碰胡',fan:6,note:'各组均为刻子',eg:[[6,6,6],[19,19,19],[28,28]],key:[0,1],ok:c=>!c.sets.some(isRun)},
  gao:{name:'一般高',fan:8,note:'两组相同的顺子',eg:[[20,21,22],[20,21,22],[5,5]],key:[0,1],ok:c=>pairs(c,(a,b)=>a===b)},
  zhi:{name:'小龙',fan:12,small:1,note:'八张数字相连，最多两种花色',eg:[[0,1,2],[21,22,23],[6,7]],ok:c=>c.gap},
  xing:{name:'七星',fan:16,note:'七种字牌各一张',eg:[[27,28,29,30,31,32,33]],ok:c=>c.star},
  ziyi:{name:'字一色',fan:16,four:1,note:'仅由字牌组成',eg:[[27,27,27],[33,33,33],[29,29]],ok:c=>c.tiles.every(t=>t>26),no:['peng','yao']},
  lv:{name:'绿一色',fan:20,four:1,note:'仅含二三四六八条和发',eg:[[10,11,12],[14,14,14],[32,32]],ok:c=>c.tiles.every(t=>GREEN.includes(t)),no:['hun','duan']},
  yaojiu:{name:'清幺九',fan:24,four:1,note:'仅由一、九组成',eg:[[0,0,0],[17,17,17],[18,18]],ok:c=>c.tiles.every(isTerm),no:['peng','yao']},
  xiaosan:{name:'小三元',fan:40,note:'中发白，两组刻子加一对',eg:[[31,31,31],[32,32,32],[33,33]],ok:c=>c.pair>30&&c.sets.filter(g=>g.t>30).length===2&&kinds(c,31,33)===3,no:c=>c.sets.length===2?['ziyi','peng','yao']:[]},
  tong:{name:'三色同顺',fan:20,big:1,note:'三种花色中，数字相同的顺子',eg:[[1,2,3],[10,11,12],[19,20,21],[31,31]],key:[0,1,2],ok:c=>c.sets.length===3&&c.sets.every(isRun)&&new Set(c.sets.map(setSuit)).size===3&&!c.sets.some(g=>g.mix)&&new Set(c.sets.map(numsOf)).size===1,no:['xi']},
  long:{name:'一条龙',fan:24,big:1,note:'一种花色，一至九各一张',eg:[[9,10,11],[12,13,14],[15,16,17],[3,3]],key:[0,1,2],ok:c=>!c.gap&&c.sets.length===3&&c.sets.every(isRun)&&new Set(c.sets.flatMap(tilesOf).map(suitOf)).size===1&&new Set(c.sets.flatMap(tilesOf).map(t=>t%9)).size===9},
  dasan:{name:'大三元',fan:88,big:1,note:'中发白，三组刻子',eg:[[31,31,31],[32,32,32],[33,33,33],[4,4]],key:[0,1,2],ok:c=>c.sets.length===3&&c.sets.every(g=>g.t>30)&&new Set(c.sets.map(g=>g.t)).size===3,no:['peng','hun']},
  xiaosi:{name:'小四喜',fan:88,big:1,note:'东南西北，三组刻子加一对',eg:[[27,27,27],[28,28,28],[29,29,29],[30,30]],ok:c=>c.sets.filter(g=>g.t>26&&g.t<31).length===3&&c.pair>26&&c.pair<31&&kinds(c,27,30)===4,no:['ziyi','peng','yao']}};
const typeOn=(S,k)=>!TYPES[k].small||rule(S,'gap')||has(S,'web'),noteOf=(S,k)=>k==='zhi'&&rule(S,'gap')?'一种花色，一至九缺一张':k==='xi'&&has(S,'step')?'两种花色的顺子，数字相同或差一格':TYPES[k].note; // 小龙：张果老那场里、有蜘蛛时才有
function typesOf(c,min=8){
  if(c.star)return ['xing'];
  if(c.size<min)return [];
  const hit=Object.keys(TYPES).filter(k=>(!c.four||TYPES[k].four)&&TYPES[k].ok(c)),no=hit.flatMap(k=>{const n=TYPES[k].no;return typeof n==='function'?n(c):n||[]});
  return hit.filter(k=>!no.includes(k));
}

// 八卦：过关挑一卦升一级，这一卦管的牌型每级加 20 底分，再乘一点。八卦刚好分完全部牌型
const GUA={
  qian:{name:'乾',line:'111',types:['qing','yaojiu','lv']},
  kun:{name:'坤',line:'000',types:['hun','ziyi','xing']},
  zhen:{name:'震',line:'100',types:['ping','long','zhi']},
  xun:{name:'巽',line:'011',types:['duan']},
  kan:{name:'坎',line:'010',types:['xi','tong']},
  li:{name:'离',line:'101',types:['gao','sidui']},
  gen:{name:'艮',line:'001',types:['peng','xiaosi']},
  dui:{name:'兑',line:'110',types:['yao','xiaosan','dasan']}};
const GUA_BASE=20,guaOf=(k,n)=>[GUA_BASE*n,0,1+(['zhen','xun','li'].includes(k)?.25:.5)*n], // 这一卦升到 n 级：加多少底分、乘几倍
  typeBase=k=>Math.min(100,5*TYPES[k].fan); // 牌型也给底分：一番带 5 分，最多 100

// 新东西一样一样出来：第几个回合（0 起）开始有
const OPEN={friends:1,cal:2,lamp:3,shop:3,sign:6};
const stepOf=S=>S.guan*3+S.round,opened=(S,k,ahead=0)=>stepOf(S)+ahead>=OPEN[k];
const FIRST=['bear','crane','calico','worm','mayfly','sloth']; // 第一位道友从最好懂的里挑
const useful=(S,f)=>!(f==='calico'&&rule(S,'cut')||f==='roo'&&rule(S,'two')); // 吕洞宾天天斩掉一门，三花猫凑不齐万筒条；曹国舅本来就两张当三张，用不上布袋鼠。都不摆出来
const LAMP_FRIENDS=['firefly','moth','angler','bee','qilin','phoenix','hopper','hamster','candle','rooster','sheep','turtle'];
const pickOne=(a,r)=>a[Math.floor(r()*a.length)];
// 五个座位对五盏灯：坐的那盏亮着，他的加成就放大这么多倍
const SEAT=(typeof process!=='undefined'&&process.env.SEAT||'1.5,1.5,1.5,2,3').split(',').map(Number),SEAT_FAN=+(typeof process!=="undefined"&&process.env.SF||2);
const has=(S,k)=>S.friends.some(x=>x.id!==S.rest&&FRIENDS[x.id][k]);
const goalsOf=S=>S.guest?GUESTS[S.guest].goals:GOALS;
// 凶日各种搭配难度不同，黄历里的 k 是这一种的目标分打几折；旧存档没有 k，按原来的分
const goalOf=S=>{const g=goalsOf(S)[S.guan][S.round],k=(S.cal[S.round]||{}).k||1,u=g*k<1000?50:100;return k===1?g:Math.max(Math.round(g*k/u)*u,goalsOf(S)[S.guan][1]+u)}; // 打完折也要比当关忙日高
// 一天的忌：凶日可以有两条；only 是旧存档里“只认”的写法
const jiOf=d=>[d.only,d.ji,d.ji2].filter(Boolean);
// 今天真正管用的忌：镇宅符贴着就一条也没有
const activeJi=S=>S.fu==='zhai'?[]:jiOf(S.cal[S.round]).filter(k=>TABOO[k].bad||!has(S,'iron')); // 刺猬不怕改打法的那几条
const bans=(S,k)=>!opened(S,'cal')?0:activeJi(S).reduce((n,j)=>n+(TABOO[j][k]||0),0)+(k==='swaps'&&(YI[S.cal[S.round].yi]||{}).swaps||0);
// 今天的“宜”每做到一份加几番、忙日每犯一组扣几番。后面的关番数大，跟着放大，不然没感觉
const yiOf=(S,round=S.round)=>(y=>(y.n||0)*(y.flat?1:DAY_X[S.guan]))(YI[S.cal[round].yi]),fineOf=S=>FINE[S.guan];
// 道友坐着这盏灯，灯亮时多给什么：n 是加的放大几倍，会乘的多 .5 倍，没有数字的加 f 番
const seatOf=k=>({n:SEAT[k],m:.5,f:SEAT_FAN});
const nextLamp=S=>S.lit.indexOf(false);
const deckTiles=S=>[...S.deck.flatMap((n,t)=>Array(n).fill(t)),...(S.extra||[])];
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// 黄历从这些里抽。平日、忙日的宜都是顺手能做到的；忙日的忌只扣番，忌顺子太重，不放
const CALM=['wan','tiao','tong','edge','run','mid','same','sidui','bath','market','kin'],BUSY=['wan','tiao','tong','edge','run','mid','same','zi','sidui','xi','mix','bath','kin'],LIGHT=['wan','tiao','tong','same','small','zi','edge'];
// 宜和忌放在一天会打架的
const CLASH={wan:['wan'],tiao:['tiao'],tong:['tong'],zi:['zi'],same:['same'],edge:['edge'],mid:['edge','zi'],mix:['zi'],sidui:['same','small']};
// 凶日只有忌。各关能抽到的搭配和目标分打几折，是 boss.js 把每种搭配单独打出来的；太难、太松、两条打架的都不在里面。折完也不低于当关忙日
const BOSS=[
  {same:1,small:1.2,zi:1.2,edge:1},
  {wan:1,tiao:1,tong:0.95,same:1.1,small:1.05,zi:1.2,edge:1.1},
  {wan:1.05,tiao:0.95,tong:1.05,same:1,small:1,zi:1.05,edge:1.05,visit:1,'wan|same':0.95,'wan|small':1,'wan|zi':0.95,'wan|edge':1,'wan|visit':0.95,'tiao|same':0.9,'tiao|small':0.9,'tiao|edge':0.95,'tong|same':0.95,'tong|small':1,'tong|zi':0.95,'tong|edge':1,'same|small':0.95,'same|zi':1,'same|edge':1,'same|visit':0.9,'small|zi':1,'small|edge':0.95,'small|visit':0.95,'zi|edge':1.05,'zi|visit':0.95},
  {wan:1.15,tiao:1.05,tong:1.1,same:1.15,small:1.2,zi:1.2,edge:1.2,trip:1.05,visit:1,lamp:0.9,onlyWan:0.95,onlyTiao:1.05,onlyTong:1,onlyPing:0.95,onlyDuan:1,'wan|same':1.05,'wan|small':1.1,'wan|zi':1.1,'wan|edge':1.05,'wan|visit':0.9,'wan|onlyPing':0.9,'wan|onlyDuan':1,'tiao|same':1,'tiao|small':1.05,'tiao|zi':1.1,'tiao|edge':1.05,'tiao|onlyPing':0.9,'tiao|onlyDuan':0.95,'tong|same':1.05,'tong|small':1.1,'tong|zi':1.1,'tong|edge':1.15,'tong|visit':0.9,'tong|onlyPing':0.9,'tong|onlyDuan':0.9,'same|small':1.1,'same|zi':1.1,'same|edge':1.15,'same|trip':1,'same|visit':0.9,'same|onlyWan':0.95,'same|onlyTiao':1,'same|onlyTong':0.95,'same|onlyDuan':1,'small|zi':1.15,'small|edge':1.2,'small|trip':1,'small|visit':0.95,'small|onlyWan':0.95,'small|onlyTiao':1,'small|onlyTong':0.95,'zi|edge':1.2,'zi|trip':0.95,'zi|visit':1,'zi|onlyPing':0.95,'edge|visit':1,'edge|onlyWan':0.95,'edge|onlyTiao':1,'edge|onlyTong':0.9,'edge|onlyPing':1},
  {wan:1.05,tiao:1.1,tong:1.15,same:1.1,small:1.2,zi:1.2,edge:1.1,move:0.9,trip:1,drink:0.9,onlyWan:1.05,onlyTiao:1.1,onlyTong:1,onlyPing:0.95,onlyDuan:1,'wan|same':1.05,'wan|small':1.1,'wan|zi':1.05,'wan|edge':1.1,'wan|trip':0.9,'wan|onlyPing':1,'wan|onlyDuan':0.95,'tiao|same':1,'tiao|small':1.1,'tiao|zi':1.05,'tiao|edge':1.05,'tiao|trip':0.9,'tiao|onlyPing':0.9,'tiao|onlyDuan':0.95,'tong|same':1.05,'tong|small':1.05,'tong|zi':1.1,'tong|edge':1.1,'tong|trip':0.9,'tong|onlyPing':0.95,'tong|onlyDuan':0.95,'same|small':1.1,'same|zi':1.05,'same|edge':1.1,'same|trip':0.95,'same|onlyWan':1.05,'same|onlyTiao':1.05,'same|onlyTong':0.95,'same|onlyDuan':0.95,'small|zi':1.1,'small|edge':1.1,'small|trip':0.95,'small|onlyWan':1.05,'small|onlyTiao':1.05,'small|onlyTong':0.95,'zi|edge':1.1,'zi|trip':0.95,'zi|onlyPing':0.95,'edge|trip':0.95,'edge|visit':0.9,'edge|onlyWan':1.05,'edge|onlyTiao':1.05,'edge|onlyTong':1,'edge|onlyPing':0.95},
  {onlyWan:1.1,onlyTiao:1.1,onlyTong:1.1,onlyPing:1.15,onlyDuan:1,'wan|same':1.15,'wan|small':1.15,'wan|zi':1.15,'wan|move':0.85,'wan|onlyPing':1.05,'wan|onlyDuan':0.95,'tiao|same':1.1,'tiao|small':1.15,'tiao|zi':1.15,'tiao|edge':1.15,'tiao|move':0.85,'tiao|trip':0.9,'tiao|onlyPing':1.05,'tiao|onlyDuan':1,'tong|same':1.15,'tong|small':1.2,'tong|zi':1.15,'tong|edge':1.2,'tong|visit':0.9,'tong|onlyPing':1.05,'tong|onlyDuan':0.95,'same|small':1.2,'same|zi':1.2,'same|edge':1.15,'same|move':0.85,'same|trip':0.95,'same|lamp':0.85,'same|onlyWan':1.05,'same|onlyTiao':1.1,'same|onlyTong':1.05,'same|onlyDuan':1,'small|zi':1.2,'small|move':0.85,'small|trip':0.95,'small|visit':0.95,'small|lamp':0.85,'small|onlyWan':1.05,'small|onlyTiao':1.1,'small|onlyTong':1.1,'zi|edge':1.2,'zi|move':0.9,'zi|trip':0.95,'zi|onlyPing':1.05,'edge|move':0.85,'edge|trip':0.9,'edge|drink':0.9,'edge|visit':0.9,'edge|lamp':0.85,'edge|onlyWan':1.05,'edge|onlyTiao':1.1,'edge|onlyTong':1.1,'edge|onlyPing':1.05,'move|onlyTong':0.85}];
// 一关开始时把三天的黄历都翻好，进这一关就看得到。past 是这场凶日出过的忌，尽量不重样
function newCalendar(guan,r,past=[],guest=null){
  const skip=c=>guest&&(c.includes('drink')||GUESTS[guest].skip&&GUESTS[guest].skip(c));
  const yi=pickOne(CALM,r),busyYi=pickOne(BUSY.filter(y=>y!==yi),r),busy=pickOne(LIGHT.filter(j=>!(CLASH[busyYi]||[]).includes(j)),r);
  const all=Object.keys(BOSS[guan]).map(k=>k.split('|')).filter(c=>!skip(c)),old=c=>c.filter(j=>past.includes(j)).length,least=Math.min(...all.map(old)),left=all.filter(c=>old(c)===least);
  const main=pickOne([...new Set(left.flat())].filter(j=>!past.includes(j)||least===all[0].length),r)||left[0][0],[ji,ji2]=pickOne(left.filter(c=>c.includes(main)),r); // 先抽一条忌，再抽带着它的搭配，每条忌出来的机会才差不多
  past.push(ji,...(ji2?[ji2]:[]));
  return dayHues([{yi,ji:null},{yi:busyYi,ji:busy},{yi:null,ji,...(ji2?{ji2}:{}),k:BOSS[guan][ji2?ji+'|'+ji2:ji]}],r);
}
const HUES=['wan','tiao','tong'],ONLY_HUE=['onlyWan','onlyTiao','onlyTong'];
function dayHues(cal,r){
  const used=[];
  for(const day of [cal[2],cal[1],cal[0]]){const bad=jiOf(day),only=ONLY_HUE.findIndex(k=>bad.includes(k)),can=only>=0?[only]:[0,1,2].filter(s=>!bad.includes(HUES[s])),fresh=can.filter(s=>!used.includes(s));day.hue=pickOne(fresh.length?fresh:can,r);used.push(day.hue)}
  return cal;
}
// 签号：同一个签号，开局、黄历、小卖部都一样。每件事按“第几关、第几天、当天第几次”各抽各的，多用一支签、多换一批，不会打乱后面的日子
const SEED_LEN=6,newSeed=()=>String(Math.floor(Math.random()*10**SEED_LEN)).padStart(SEED_LEN,'0');
function luck(S,what){
  if(!S.seed)return Math.random; // 加签号以前的存档，照旧随便抽
  const n=S.nth||(S.nth={}),key=[S.guan,S.round,what].join();n[key]=(n[key]||0)+1;
  let h=2166136261;for(const c of S.seed+'|'+key+'|'+n[key])h=Math.imul(h^c.charCodeAt(0),16777619);
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
}
// r 只给试打的电脑和测试用；不传就按签号抽
function newGame(r,guest=null,seed=newSeed()){
  const past=[],S={v:1,shopV:2,extra:[],guest,past,guan:0,round:0,lit:[false,false,false,false,false],coins:6,friends:[],signs:[],gua:{},deck:Array.from({length:34},(_,t)=>4+((guest&&GUESTS[guest].more||{})[t]||0)),cal:null};
  if(!r)S.seed=seed;
  S.cal=newCalendar(0,r||luck(S,'cal'),past,guest);
  return startRound(S,r);
}
// 萤火虫：天亮先点一盏
function dawnLamp(S){if(opened(S,'lamp')&&has(S,'start')&&!bans(S,'dark')&&S.lit.filter(Boolean).length<4)S.lit[nextLamp(S)]=true}
function startRound(S,r){sit(S);
  if(stepOf(S)===OPEN.sign&&!S.gotSign){S.gotSign=true;S.signs.push(drawSign(r||luck(S,'first')))}
  if(rule(S,'wild')&&S.wildGuan!==S.guan){S.wild=Math.floor((r||luck(S,'wild'))()*34);S.wildGuan=S.guan} // 整关同一种，没过重来也不换。34 种里随便抽，删过、加过的牌抽到了就按现在的张数算
  if(rule(S,'fan')&&S.fanGuan!==S.guan){S.fanGuan=S.guan;S.fans=S.fans||[];S.fanOffer=shuffle([...Array(27).keys()].filter(t=>S.deck[t]&&!S.fans.includes(t)),r||luck(S,'fan')).slice(0,3)} // 每关翻三种挑一种，挑过的留到这场结束
  if(bans(S,'rest')&&!S.rest&&S.friends.length)S.rest=pickOne(S.friends,r||luck(S,'rest')).id; // 歇着的那位，重来也不换人
  if(S.lit.every(Boolean)&&!has(S,'stay'))S.lit.fill(false); // 烛龙走了或歇着，点满的灯就灭
  S.snap=null;S.snap=JSON.stringify(S); // 没过就从这里重来
  const deal=r||luck(S,'deal'+(S.tries||0)); // 重来的牌和上一次不一样
  S.wall=shuffle(deckTiles(S),deal);S.hand=S.wall.splice(0,HAND);
  Object.assign(S,{mode:'play',began:false,done:0,said:[],got:0,plays:PLAYS+(has(S,'play')?1:0)+bans(S,'plays'),swaps:SWAPS+bans(S,'swaps')+(S.fu==='xing'?4:0),thunder:S.fu==='lei',used:0,found:0,foxUsed:false,toss:0,next:{mul:1,fan:0},shop:null});
  dawnLamp(S);
  if(rule(S,'cut')){S.cut=null;S.mode='cut'}
  if(rule(S,'basket')){S.basket=[];S.picked=false}
  if(S.fanOffer)S.mode='fan';
  if(rule(S,'keep')&&S.offer){const all=deckTiles(S);S.offer=S.offer.filter(a=>a.every(t=>a.filter(x=>x===t).length<=all.filter(x=>x===t).length));if(S.offer.length){S.wall.push(...S.hand.splice(0));S.mode='keep'}else S.offer=null} // 上一天最后胡的那把，也能留一组带过来
  if(stepOf(S)===0&&!S.guest)while(best(S)?.size!==5){S.wall=shuffle(deckTiles(S),deal);S.hand=S.wall.splice(0,HAND)} // 头一手先发得能胡一组加一对
  return S;
}
// 斩掉一种花色：手里的换掉，牌堆里的拿走，这回合不再来
function cutSuit(S,s){
  S.cut=s;S.wall=S.wall.filter(t=>suitOf(t)!==s);S.hand=S.hand.filter(t=>suitOf(t)!==s);S.hand.push(...S.wall.splice(0,HAND-S.hand.length));S.mode='play';
}
// 汉钟离：三种里扇一种。没过重来不用再扇，所以也记进重来的那份
function pickFan(S,t){S.fans.push(t);S.fanOffer=null;S.mode='play';S.snap=JSON.stringify({...JSON.parse(S.snap),fans:S.fans,fanOffer:null})}
// 韩湘子：刚胡的几组里留一组，k 是 null 就都不留。隔天带过来的那组要先从牌堆里拿走，总张数才对
function keepGroup(S,k){
  const a=k===null?[]:S.offer[k];if(!S.began)for(const t of a)S.wall.splice(S.wall.indexOf(t),1);
  S.hand.push(...a);const kept=S.hand.length;S.hand.push(...S.wall.splice(0,HAND-kept));S.offer=null;S.mode='play';return kept;
}
// 蓝采和：手里第 i 张和篮子里的一张对换，每把一次。篮子里是这回合换掉和打出去的
function takeBack(S,i,t){const j=S.basket.indexOf(t);if(S.picked||j<0)return false;S.basket[j]=S.hand[i];S.hand[i]=t;S.picked=S.began=true;return true}
// 旧存档：以前一种牌四张都开光，记在 S.marks。现在改成多出一张开光的，正在打的这天先换进手里或牌堆里
function migrate(S){
  const old=S.marks||{};delete S.marks;S.extra=S.extra||[];
  for(const k in old){const t=+k,x=marked(t,old[k]);S.extra.push(x);for(const L of [S.hand,S.wall]){const i=L?L.indexOf(t):-1;if(i>=0){L[i]=x;break}}}
  // 以前小卖部记的是还剩几回，改记买过几回
  const L=S.shop;if(L&&!S.shopV){if(L.cut===undefined)L.cut=1;L.bags=L.bag===0?1:0;delete L.bag;delete L.lots}
  if((S.shopV||0)<2&&S.guest)for(const [t,n] of Object.entries(GUESTS[S.guest].more||{}))S.deck[t]+=n; // 三位仙人的牌堆后来多了几张
  S.shopV=2;
  if(S.cal&&S.cal[0].hue===undefined)dayHues(S.cal,luck(S,'hue')); // 旧存档的黄历还没有花色
  if(S.snap)S.snap=JSON.stringify(migrate(JSON.parse(S.snap)));return S;
}
const retry=(S,r)=>startRound({...JSON.parse(S.snap),tries:(S.tries||0)+1},r);

const maxSetsOf=S=>has(S,'belly')?3:2;
// 算道友要用到的牌局现状，不看胡的是哪副牌。lights 是这一把新点的灯
function stateOf(S,lights=[]){
  const lamp=opened(S,'lamp');
  return {done:S.done||0,fresh:lights.length,swaps:S.swaps,used:S.used,toss:S.toss,coins:S.coins,friends:S.friends.length,lit:S.lit.filter(Boolean).length+lights.length,step:has(S,'step'),hue:opened(S,'cal')?hueOf(S)??-1:-1,said:(S.said||[]).reduce((a,k)=>a+TYPES[k].fan,0),
    near:me=>lamp?S.friends.filter(x=>Math.abs(x.seat-me.seat)===1&&(S.lit[x.seat]||lights.includes(x.seat))).length:0};
}
// 一位道友加多少，on 是他座位的灯亮不亮。算分和“当前加成”都用这一个
function friendAdd(x,c,on){
  const F=FRIENDS[x.id],k=on?SEAT[x.seat]:1;if(!F.f)return on&&k>1?[0,SEAT_FAN,1]:[0,0,1];
  const [b=0,f=0,m=1]=F.f(c,x);return [Math.round(b*k),Math.round(f*k),m>1&&on?m+seatOf(x.seat).m:m];
}
// 道友 x 现在加多少。live 是现状就能定的；per 是胡一组、两组……各加多少；eg 是做到了加多少；都不是的只有座位那份。up 是座位灯亮时的数
function nowOf(S,x){
  const F=FRIENDS[x.id],lamp=opened(S,'lamp'),on=lamp&&!!S.lit[x.seat],c=stateOf(S),t={...c,hue:Math.max(0,c.hue)};
  const at=lit=>F.eg?Array.from({length:F.per?rule(S,'gap')||has(S,'web')?3:maxSetsOf(S):1},(_,i)=>{const e={...t,...F.eg(i+1,t)};return friendAdd(x,e,lit||lamp&&e.lit===5)}):[friendAdd(x,c,lit)]; // 五灯全亮时，自己的灯也亮着
  return {unit:F.live,kind:F.live?'live':F.per?'per':F.eg?'eg':'seat',on,c,now:x.id===S.rest?[[0,0,1]]:at(on),up:at(true)};
}
// 这副牌里道友 id 加了多少：[底分, 番, 倍, 铜钱]
const handAdd=(S,h,id)=>{const o=h.chips.filter(c=>c.who===id).reduce((a,c)=>[a[0]+c.b,a[1]+c.f,a[2]*c.m],[0,0,1]),F=FRIENDS[id];return [...o,id===S.rest?0:F.coins?F.coins(h.c):F.lampCoin?h.lights.length:0]};
// 小卖部里看的是下一天开头的样子：当天累计的归零，灯按规矩灭或点。下一关的黄历还没翻，不知道花色和忌
function dawnOf(S){
  const end=S.round>1,T={...S,guan:S.guan+end,round:end?0:S.round+1,cal:end?[{}]:S.cal,lit:S.lit.slice(),rest:null,done:0,said:[],used:0,toss:0};
  if(T.lit.every(Boolean)&&(end||!has(T,'stay')))T.lit.fill(false);
  dawnLamp(T);return T;
}
// 当天的忌，分改打法的（soft）和按组算的
const jiToday=(S,soft)=>opened(S,'cal')?jiOf(S.cal[S.round]).filter(k=>!TABOO[k].bad===soft):[];
// 算一手牌：groups 是若干组加一对，或四对，或只有一组，或空的（散牌，只算底分 1 和已有的番）。chips 是每一项加了什么，给页面直接显示
function score(S,groups){
  const star=groups.length===7&&groups[0].k==='one',sets=star?[]:groups.filter(g=>g.k!=='pair'),n=sets.length;
  const four=!n&&groups.length===4&&new Set(groups.map(g=>g.t)).size===4;
  const pair=groups.length===n+1;
  const gap=(rule(S,'gap')||groups.length===3&&groups.every(g=>g.web))&&n===3&&!pair&&groups.flatMap(usedOf).length===8;
  if(!four&&!star&&!gap&&!(pair&&n<=maxSetsOf(S))&&!(groups.length===n&&n<2))return null;
  const els=[...new Set(groups.flatMap(g=>g.lamp||tilesOf(g)).map(rowOf))],nx=nextLamp(S);
  const lamp=opened(S,'lamp'),lights=!lamp||bans(S,'dark')?[]:has(S,'any')?els.filter(e=>!S.lit[e]):els.includes(nx)?[nx]:[];
  const real=groups.flatMap(usedOf),mk=groups.flatMap(g=>usedOf(g).filter(x=>x>33).map(x=>({x,g,M:MARKS[markAt(x)]})));if(lamp&&!bans(S,'dark')&&mk.some(o=>o.M.lamp)){const x=S.lit.findIndex((on,i)=>!on&&!lights.includes(i));if(x>=0)lights.push(x)}
  const c={groups,sets,four,star,gap,size:star?7:four||gap?8:3*n+(pair?2:0),tiles:groups.flatMap(tilesOf),suits:new Set(groups.flatMap(tilesOf).map(suitOf)),...stateOf(S,lights)};
  c.pair=pair?groups.find(g=>g.k==='pair').t:-1;c.types=typesOf(c,rule(S,'small')?5:8);
  const day=opened(S,'cal')?S.cal[S.round]:{},chips=[];
  let base=0,fan=1,mul=1;
  const add=(name,b=0,f=0,m=1,who)=>{if(!b&&!f&&m===1)return;base+=b;fan+=f;mul*=m;chips.push({name,b,f,m,who})};
  const limits=(opened(S,'cal')?activeJi(S):[]).map(k=>TABOO[k]).filter(x=>x.bad),sins=(four||star?groups:sets).filter(g=>limits.some(x=>x.bad(g,c))),bad=has(S,'guard')?star?[]:sins.slice(1):sins; // 石狮子挡掉第一组
  const faults=star?Math.min(1,bad.length):bad.length,lost=S.round===2?faults:0,worth=m=>pair?BASE[m]:m?ONE_SET:LOOSE,raw=four||star||gap?BASE[2]:worth(n),counted=star&&lost?5:four||star||gap?Math.max(5,raw-10*lost):worth(n-lost); // 四对里一对算 10 分；七星整副算一组，犯忌就只剩最低的 5
  base=counted;c.faults=faults;
  for(const k of c.types)add(TYPES[k].name,typeBase(k),TYPES[k].fan,1,'type');
  for(const k in S.gua)if(GUA[k].types.some(t=>c.types.includes(t)))add(GUA[k].name+'卦',...guaOf(k,S.gua[k]),'gua');
  add('灯',0,c.lit);
  c.yi=day.yi?YI[day.yi].f(c)*yiOf(S):0;add('宜',0,c.yi,1,'yi');
  if(S.round===1&&faults)add('忌',0,-fineOf(S)*faults,1,'ji');
  for(const x of S.friends){
    if(x.id===S.rest)continue;
    add(FRIENDS[x.id].name,...friendAdd(x,c,lamp&&(S.lit[x.seat]||lights.includes(x.seat))),x.id);
  }
  let gain=0;for(const {x,g,M} of mk){if(M.f){const [b=0,f=0,m=1]=M.f(c,g,mk.length),n=chips.length;add('开光'+M.name,b,f,m,'mark');if(chips.length>n)chips[n].tile=x}gain+=M.coins||0}
  if(S.next.fan)add('签',0,S.next.fan);
  if(c.lit===5&&(lights.length||!has(S,'stay')))add('五灯全亮',0,0,2);
  if(S.next.mul>1)add('签',0,0,S.next.mul);
  if(S.thunder)add(FU.lei.name,0,0,3,'fu');
  fan=Math.max(1,fan);
  return {c,groups,size:c.size,types:c.types,raw,counted,base,fan,mul,total:Math.round(base*fan*mul),chips,lights,bad:S.round===2?bad:[],coins:gain+(has(S,'lampCoin')?lights.length:0)+S.friends.reduce((a,x)=>a+(x.id!==S.rest&&FRIENDS[x.id].coins?FRIENDS[x.id].coins(c):0),0)};
}
// 有几组不是手里原样凑成的：怪顺子、少一张的、拿别的牌顶的
const bent=G=>G.filter(g=>g.odd||g.web||g.q||g.use&&g.use.map(plain).join()!==tilesOf(g).join()).length;
// 分最高的胡法；分数、张数都一样，就摆正常凑成的那副。exact 时必须正好用完这些牌
function best(S,hand=S.hand,exact=false){
  let b=null;
  for(const g of waysOf(S,hand)){const s=score(S,g);if(!s||(exact&&s.size!==hand.length))continue;if(!b||s.total>b.total||s.total===b.total&&(s.size<b.size||s.size===b.size&&bent(s.groups)<bent(b.groups)))b=s}
  return b;
}
// 挑的牌里有更大的一副，却因为犯忌分更低：返回那一副，好让页面说一声；没有就是 null
function tabooed(S,hand,h){
  let b=null;
  for(const g of waysOf(S,hand)){const s=score(S,g);if(s&&s.size>h.size&&(s.bad.length||s.chips.some(c=>c.who==='ji'))&&(!b||s.size>b.size||(s.size===b.size&&s.total>b.total)))b=s}
  return b;
}
const swapMax=S=>bans(S,'cap')||MAX_SWAP;
const canSwap=(S,n)=>n>0&&n<=Math.min(swapMax(S),S.wall.length)&&(S.swaps>0||(has(S,'free')&&!S.used));
// 换掉手里这些位置的牌，返回换了哪些位置
function swap(S,idx){
  if(!canSwap(S,idx.length))return false;
  if(!(has(S,'free')&&!S.used))S.swaps--;
  S.used++;S.began=true;
  for(const i of idx){if(plain(S.hand[i])>26)S.toss++;if(S.basket)S.basket.push(S.hand[i]);S.hand[i]=S.wall.pop()}
  return true;
}
// 一次最多打出几张
const maxPlay=S=>has(S,'belly')?11:MAX_SWAP;
// 打出一手。idx 是打出去的全部手牌位置，只有 h（score 的结果）里的牌算分，其余当换掉
function play(S,h,idx){
  S.plays--;S.began=true;
  if(h){
    S.done=(S.done||0)+1;S.said=[...new Set([...(S.said||[]),...h.types])];S.got+=h.total;S.coins+=h.coins;S.found=(S.found||0)+h.coins;
    for(const e of h.lights)S.lit[e]=true;
    if(h.lights.length&&S.lit.every(Boolean)){if(!has(S,'stay'))S.lit.fill(false);for(const x of S.friends)if(x.id==='bee'||x.id==='phoenix')x.n++}
    S.next={mul:1,fan:0};S.thunder=false;
  }
  const gone=new Set(idx);if(S.basket)S.basket.push(...idx.map(i=>S.hand[i]));S.hand=S.hand.filter((_,i)=>!gone.has(i));
  const n={};for(const x of S.hand)n[plain(x)]=(n[plain(x)]||0)+1;S.pairs=Object.values(n).reduce((a,k)=>a+(k>>1),0); // 松鼠数的是还没补牌时手里剩的
  S.used=0;S.foxUsed=S.picked=false;
  if(S.got>=goalOf(S))S.mode='won';else if(S.plays<=0){if(has(S,'tail')&&S.tail!==S.guan){S.tail=S.guan;S.plays=1}else S.mode='miss'} // 壁虎断尾
  if(rule(S,'keep')&&h){const G=h.groups.filter(g=>g.k!=='one'),sets=G.filter(g=>g.k!=='pair');S.offer=(sets.length?sets:G).map(usedOf).filter((x,i,A)=>A.findIndex(y=>y.join()===x.join())===i);if(!S.offer.length)S.offer=null;else if(S.mode==='play'){S.mode='keep';return S.hand.length}} // 先挑留哪组，再补牌
  const kept=S.hand.length;S.hand.push(...S.wall.splice(0,HAND-kept));
  return kept;
}
// 过了这一回合：发铜钱，道友长大，进小卖部或结束
function finishRound(S,r){
  S.rest=null;
  const bill=[],yi=opened(S,'cal')&&YI[S.cal[S.round].yi],signs=S.signs.length; // bill 是这一天铜钱的来路，结算页照着念
  if(opened(S,'shop',1)){bill.push(['达到目标分',4]);if(S.plays)bill.push([`剩余 ${S.plays} 次胡牌`,S.plays]);if(S.round===2)bill.push(['凶日',2])} // 小卖部出现前没有铜钱
  if(yi&&yi.coins)bill.push([yi.name,yi.coins]);
  if(S.fu==='cai'&&S.plays)bill.push([FU.cai.name,2*S.plays]);
  if(S.round===2)S.fu=null;
  if(has(S,'saver')&&S.pairs&&opened(S,'shop',1))bill.push([FRIENDS.squirrel.name,Math.min(3,S.pairs)]);
  S.coins+=bill.reduce((a,[,n])=>a+n,0);
  if(S.found)bill.push(['胡牌时',S.found]); // 招财蟾和“财”牌给的，胡牌时已经进了口袋，只列出来
  for(const x of S.friends)if(x.id==='koi')x.n++;
  if(S.round===2&&has(S,'lot')&&S.signs.length<MAX_SIGNS)S.signs.push(drawSign(r||luck(S,'monkey')));
  S.tally={guan:S.guan,round:S.round,got:S.got,goal:goalOf(S),bill,coins:S.coins,sign:S.signs.length>signs}; // 界面看完就删
  if(S.guan===GUANS-1&&S.round===2){S.mode='end';return S}
  if(stepOf(S)+1===OPEN.friends){S.mode='gift';S.giftOffer=shuffle(FIRST.filter(f=>useful(S,f)),r||luck(S,'gift')).slice(0,3);return S}
  if(!opened(S,'shop',1)){S.mode='next';return S}
  if(S.round===2&&S.guan<GUA_FREE){S.mode='gua';S.guaOffer=shuffle(Object.keys(GUA),r||luck(S,'gua')).slice(0,3)}
  else openShop(S,r);
  return S;
}
function sit(S){for(const x of S.friends)if(x.seat===undefined)x.seat=[0,1,2,3,4].find(k=>!S.friends.some(y=>y.seat===k))}
function pickGift(S,id,r){S.friends.push({id,n:0});sit(S);return nextRound(S,r)}
function openShop(S,r=luck(S,'shop')){S.mode='shop';S.shop={fu:offerFu(S,S.seed?luck(S,'fu'):r),offers:rollOffers(S,r),edits:0,cut:1} /* bags、rolls、guas 记这次进店各买了几回，越买越贵 */;if(stepOf(S)+1===OPEN.sign&&!S.hadFrog){const k=S.shop.offers.indexOf('frog');if(k<0)S.shop.offers[0]='frog'}} // 第 3 关前一定见得到大肚蛙，没请过才保证
// 前两关过关各送一卦，以后在小卖部花钱问：翻三卦，挑一卦升级
const GUA_FREE=2,GUA_PRICE=6,guaPrice=S=>GUA_PRICE+1*(S.shop.guas||0),canAsk=S=>S.guan>=GUA_FREE;
function askGua(S,r=luck(S,'gua')){if(!canAsk(S)||!pay(S,guaPrice(S)))return null;S.shop.guas=(S.shop.guas||0)+1;return (S.shop.open={gua:shuffle(Object.keys(GUA),r).slice(0,3)}).gua}
function takeGua(S,k){S.shop.open=null;if(k)S.gua[k]=(S.gua[k]||0)+1}
function offerFu(S,r){return S.round===2&&S.guan>=FU_FROM&&r()<FU_ODDS?pickOne(Object.keys(FU),r):null}
function buyFu(S){const id=S.shop.fu;if(!id||!pay(S,FU_PRICE))return false;S.fu=id;S.shop.fu=null;return true}
function pickGua(S,k,r){S.gua[k]=(S.gua[k]||0)+1;openShop(S,r)}
function nextRound(S,r){
  S.tries=0;S.nth={};
  if(++S.round>2){S.round=0;S.guan++;if(S.lit.every(Boolean))S.lit.fill(false);S.cal=newCalendar(S.guan,r||luck(S,'cal'),S.past||(S.past=[]),S.guest);}
  return startRound(S,r);
}
const drawSign=r=>pickOne(Object.keys(SIGNS),r);
function rollOffers(S,r){
  const out=[];
  while(out.length<2){
    let k=r()*100,rare=0;while(k>=ODDS[rare]){k-=ODDS[rare];rare++}
    if(S.guan===0&&rare===3)rare=2;
    const pool=Object.keys(FRIENDS).filter(f=>FRIENDS[f].rare===rare&&useful(S,f)&&!out.includes(f)&&!(LAMP_FRIENDS.includes(f)&&!opened(S,'lamp'))&&!(f==='monkey'&&!opened(S,'sign',1))&&!S.friends.some(x=>x.id===f));
    if(pool.length)out.push(pickOne(pool,r));
  }
  return out;
}
const LOT_PRICE=3,EDIT_PRICE=1,ROLL_PRICE=2;
const pay=(S,n)=>{if(S.coins<n)return false;S.coins-=n;for(const x of S.friends)if(x.id==='taotie')x.n+=n;return true};
function buyFriend(S,k){const id=S.shop.offers[k];if(!id||S.friends.length>=MAX_FRIENDS||!pay(S,PRICE[FRIENDS[id].rare]))return false;S.shop.offers[k]=null;S.friends.push({id,n:0});sit(S);if(id==='frog')S.hadFrog=true;return true}
const sellPrice=id=>PRICE[FRIENDS[id].rare]/2;
function sellFriend(S,k){const [x]=S.friends.splice(k,1);S.coins+=sellPrice(x.id);return true}
function buyLot(S,r=luck(S,'lot')){if(!opened(S,'sign',1)||S.signs.length>=MAX_SIGNS||!pay(S,LOT_PRICE))return null;const s=drawSign(r);S.signs.push(s);return s}
// 每次进店从 2 个铜钱算起，换一批贵 1 个
const rollPrice=S=>ROLL_PRICE+(S.shop.rolls||0);
// 不想要的签：退 1 个铜钱，比买价低，来回倒卖不赚
const LOT_BACK=1;
function sellLot(S,k){if(S.mode!=='shop'||!S.signs[k])return false;S.signs.splice(k,1);S.coins+=LOT_BACK;return true}
const reroll=(S,r=luck(S,'shop'))=>pay(S,rollPrice(S))&&(S.shop.rolls=(S.shop.rolls||0)+1,S.shop.offers=rollOffers(S,r),true);
// 福袋：翻 5 张，挑 1 张。每张有三成是开光牌（那种牌四张都开光），其余是普通牌（加一张进牌堆）
const BAG=5,BAG_PRICE=3,CUT_PRICE=2,LIGHTED=.3;
const drawMark=r=>{const k=Object.keys(MARKS),T=k.reduce((a,x)=>a+MARKS[x].w,0);let x=r()*T;for(const m of k)if((x-=MARKS[m].w)<0)return m;return k[0]};
// 付了钱翻开的那几张记在 S.shop.open 里，关掉页面再回来还能接着挑；挑完或不要了就清空
const bagPrice=S=>BAG_PRICE+(S.shop.bags||0);
function openBag(S,r=luck(S,'bag')){if(!pay(S,bagPrice(S)))return null;for(const x of S.friends)if(x.id==='snake')x.n++;S.shop.bags=(S.shop.bags||0)+1;const pick=shuffle([...Array(34).keys()],r).slice(0,BAG);S.shop.open={};S.shop.open.bag=pick.map(t=>{let m=r()<LIGHTED?drawMark(r):null;if(m==='cai'&&t>26)m='fu';return {t,m}});return S.shop.open.bag}
function takeBag(S,x){S.shop.open=null;if(!x)return;if(x.m)(S.extra=S.extra||[]).push(marked(x.t,x.m));else S.deck[x.t]++}
// 舍牌：从自己的牌堆里翻 5 张，最多拿走 2 张
function openCut(S,r=luck(S,'cut')){if(!S.shop.cut||!pay(S,CUT_PRICE))return null;S.shop.cut--;return (S.shop.open={cut:shuffle(deckTiles(S),r).slice(0,5)}).cut}
function takeCut(S,ts){S.shop.open=null;for(const x of ts.slice(0,2))if(x>33)S.extra.splice(S.extra.indexOf(x),1);else S.deck[x]--}
function editDeck(S,t,d){if(!S.shop.edits||(d<0&&!S.deck[t])||!pay(S,EDIT_PRICE))return false;S.deck[t]+=d;S.shop.edits--;return true}
// 用第 k 支签。sel 是按先后挑的手牌位置，to 是心想事成要变的牌；返回变了的位置
// 这支签现在为什么用不了；能用就是空的
const oneLeft=S=>S.lit.filter(Boolean).length>=4;
const signOff=(S,id)=>id==='lamp'&&oneLeft(S)?'仅剩最后一盏灯':id==='lose'&&S.swaps<2?'换牌次数不足 2 次':id==='lamp'&&bans(S,'dark')?'当天不能点灯':id==='redo'&&S.wall.length<HAND?'牌堆不足':'';
function useSign(S,k,sel=[],to=null,r=luck(S,'sign'+(S.tries||0))){
  const id=S.signs[k],need=SIGNS[id].pick||0;if(signOff(S,id)||sel.length!==need||(SIGNS[id].any&&to===null))return null;
  let changed=sel.slice();const put=t=>sel.forEach(i=>S.hand[i]=t);
  if(id==='wish')put(to);
  if(id==='wind')put(27);
  if(id==='fire')put(31);
  if(id==='twin'){S.hand[sel[1]]=S.hand[sel[0]];changed=[sel[1]]}
  if(id==='dye'){if(sel.some(i=>plain(S.hand[i])>26))return null;const n=[0,1,2].map(s=>S.hand.filter(t=>suitOf(t)===s).length),s=n.indexOf(Math.max(...n));sel.forEach(i=>S.hand[i]+=s*9+plain(S.hand[i])%9-plain(S.hand[i]))}
  if(id==='triple')S.next.mul*=2;
  if(id==='lamp')for(let i=0;i<2&&!oneLeft(S);i++)S.lit[nextLamp(S)]=true; // 最后一盏留给牌来点
  if(id==='tea')S.swaps+=2;
  if(id==='redo'){S.hand=S.wall.splice(0,HAND);changed=S.hand.map((_,i)=>i);S.swaps++}
  if(id==='lose'){S.swaps-=2;S.next.fan+=20}
  if(id==='worst'){changed=shuffle(S.hand.map((_,i)=>i),r).slice(0,3);changed.forEach(i=>S.hand[i]=S.wall.pop());S.next.mul*=2}
  S.signs.splice(k,1);S.began=true;return changed;
}
// 换座、换学谁：小卖部里，或者当天还没动手之前
// 随时能换座，胡的那一刻坐哪算哪；只有没过、打完时不行
const canSeat=S=>!['miss','end'].includes(S.mode);
function moveSeat(S,a,b){if(!canSeat(S)||a===b)return false;for(const x of S.friends)x.seat=x.seat===a?b:x.seat===b?a:x.seat;return true}
function foxTurn(S,i,t){if(!has(S,'fox')||S.foxUsed)return false;S.hand[i]=t;S.foxUsed=S.began=true;return true}
// 牌堆里每种还剩几张（不含手里的）
const leftCounts=S=>{const n=Array(34).fill(0);S.wall.forEach(x=>n[plain(x)]++);return n};
if(typeof module!=='undefined')module.exports={bare,stateOf,friendAdd,nowOf,handAdd,dawnOf,jiToday,bent,EDGE,nearRun,hueOf,noteOf,oddsOf,setSuit,numsOf,typeOn,FU,FU_PRICE,buyFu,activeJi,sellLot,LOT_BACK,guaPrice,canAsk,askGua,takeGua,bagPrice,plain,markAt,marked,migrate,RULES,rollPrice,pickFan,keepGroup,takeBack,runOf,guaOf,typeBase,seatOf,canSeat,moveSeat,tabooSay,SEED_LEN,newSeed,luck,signOff,sit,SEAT,MARKS,openBag,takeBag,openCut,takeCut,BAG_PRICE,CUT_PRICE,bans,jiOf,swapMax,foxTurn,sellPrice,HAND,MAX_FRIENDS,MAX_SIGNS,LOT_PRICE,EDIT_PRICE,usedOf,GUESTS,rule,cutSuit,looseSplits,waysOf,fourPairs,goalsOf,DAYS,yiOf,fineOf,DAY_X,CALM,BUSY,LIGHT,CLASH,BOSS,newCalendar,FINE,tabooed,LOOSE,ONE_SET,maxPlay,ROWS,rowOf,RARE,PRICE,BASE,OPEN,PLAYS,SWAPS,MAX_SWAP,JI,ONLY,isTerm,suitOf,splits,tilesOf,FRIENDS,SIGNS,TYPES,typesOf,YI,TABOO,GOALS,GUANS,newGame,startRound,retry,score,best,swap,canSwap,play,finishRound,nextRound,buyFriend,sellFriend,buyLot,pickGua,pickGift,GUA,opened,stepOf,reroll,editDeck,useSign,leftCounts,nextLamp,goalOf,has,newCalendar};
