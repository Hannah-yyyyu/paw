// 战绩码：把一场的战绩压成一段能贴进微信的字，读的时候不联网、不用数据库。
// 样子是 HN1. 加正文加 4 个字的校验。正文只有字母、数字、- 和 _，粘贴时多出的空格换行不影响。
// 两张表只能往后加，不能删也不能换次序，不然以前的码会读错。表里没有的名字照样能存，只是长一点。
const CODE_HEAD='HN1.',B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const CODE_FR='bear mouse parrot crane horse calico rabbits worm ducks crab frog firefly moth angler toad pixiu koi bee sloth turtle elephant tanuki owl myna sheep shiba monkey cat fox qilin lion hedgehog tapir gecko snake taotie phoenix hopper chameleon butterfly hamster squirrel candle spider mayfly pangolin rooster deer sparrow roo egret'.split(' ');
const CODE_ID='gourd sword board lotus basket donkey flute fan wan tiao tong zi same edge run mid mix pure sidui xi yao peng bath market kin small move trip drink visit lamp onlyWan onlyTiao onlyTong onlyPing onlyDuan onlySidui zhai lei xing cai'.split(' ');
const CAL_KEYS=['yi','only','ji','ji2'];

function bitsOut(){
  const b=[],o={b,
    n(v,w){for(let i=w-1;i>=0;i--)b.push(Math.floor(v/2**i)%2)},
    // 不定长的整数：k 是多数数字大概占几位
    u(v,k){if(!Number.isInteger(v)||v<0)throw Error('不是整数');const x=v+2**k,l=Math.floor(Math.log2(x));for(let i=k;i<l;i++)b.push(1);b.push(0);o.n(x-2**l,l)},
    s(t){if(!/^[\x20-\x7e]*$/.test(t))throw Error('不是英文数字');o.u(t.length,3);for(const c of t)o.n(c.charCodeAt(0),7)},
    id(t,list){const i=list.indexOf(t)+1;if(i>0&&i<128)o.n(i,7);else{o.n(0,7);o.s(t)}},
    // 能被 d 整除就除掉再存，省几位
    by(d,v,k){const y=v.every(x=>x%d===0);o.n(+y,1);v.forEach(x=>o.u(y?x/d:x,k))},
    // 和 was 同一位置一样就只记 1 位
    like(v,was,f){v.forEach((x,i)=>{o.n(+(x===was(i)),1);if(x!==was(i))f(x)})},
    opt(v,f){b.push(v==null?0:1);if(v!=null)f(v)}};
  return o;
}
function bitsIn(b){
  let p=0;const o={
    n(w){let v=0;if(p+w>b.length)throw Error('战绩码不完整');for(let i=0;i<w;i++)v=v*2+b[p++];return v},
    u(k){let l=k;while(o.n(1))l++;return o.n(l)+2**l-2**k},
    s(){let t='';for(let n=o.u(3);n>0;n--)t+=String.fromCharCode(o.n(7));return t},
    id(list){const i=o.n(7);if(!i)return o.s();if(!list[i-1])throw Error('战绩码里有不认识的编号，换新一点的解码脚本');return list[i-1]},
    by(d,n,k){const e=o.n(1)?d:1;return Array.from({length:n},()=>o.u(k)*e)},
    like(n,was,f){const v=[];for(let i=0;i<n;i++)v.push(o.n(1)?was(i,v):f());return v},
    more:()=>p<b.length,
    opt:f=>o.n(1)?f():null};
  return o;
}
const nextDay=(g,r)=>r<2?[g,r+1]:[g+1,0];

function packLog(m){
  const o=bitsOut();let at=[0,0],fr=[];
  o.opt(m.v,o.s);o.opt(m.guest,t=>o.id(t,CODE_ID));
  if(/^\d{6}$/.test(m.seed||'')){o.n(1,1);o.n(+m.seed,20)}else{o.n(0,1);o.opt(m.seed,o.s)}
  o.u(m.days.length,4);
  for(const d of m.days){
    const c=d.cal||{},same=d.g===at[0]&&d.r===at[1];
    o.n(+same,1);if(!same){o.u(d.g,3);o.n(d.r,2)}at=nextDay(d.g,d.r);
    o.opt(d.v,o.s);o.by(50,[d.goal],6);
    for(const k of CAL_KEYS)o.opt(c[k],t=>o.id(t,CODE_ID));
    o.opt(c.k,k=>o.u(Math.round(k*1000),9));
    o.u(d.fr.length,2);o.like(d.fr,i=>fr[i],t=>o.id(t,CODE_FR));fr=d.fr;
    o.u(d.tries.length-1,0);
    for(const t of d.tries){
      const sum=t.hu.reduce((a,x)=>a+x,0);
      o.n(+t.ok,1);o.u(t.hu.length,2);o.by(5,t.hu,7);o.n(+(t.got===sum),1);if(t.got!==sum)o.u(t.got,8);
      o.u(t.sw.length,2);o.like(t.sw,i=>i?t.sw[i-1]:6,x=>o.u(x,2));
    }
  }
  // 接在最后的是后来才有的：每天贴着的符，再是每天的花色。都没有就不写，和早先的码一样
  const fu=m.days.some(d=>d.fu),hue=m.days.some(d=>d.cal&&d.cal.hue!=null);
  if(fu||hue)o.n(+fu,1);if(fu)m.days.forEach(d=>o.opt(d.fu,t=>o.id(t,CODE_ID)));
  if(hue){o.n(1,1);m.days.forEach(d=>o.opt(d.cal&&d.cal.hue,h=>o.n(h,2)))}
  return o.b;
}
function unpackLog(b){
  const o=bitsIn(b),m={v:o.opt(o.s),guest:o.opt(()=>o.id(CODE_ID)),seed:o.n(1)?String(o.n(20)).padStart(6,'0'):o.opt(o.s),days:[]};let at=[0,0],fr=[];
  for(let n=o.u(4);n>0;n--){
    const [g,r]=o.n(1)?at:[o.u(3),o.n(2)],d={v:o.opt(o.s),g,r,goal:o.by(50,1,6)[0],cal:{},fr:[],tries:[]};at=nextDay(g,r);
    for(const k of CAL_KEYS)d.cal[k]=o.opt(()=>o.id(CODE_ID));
    d.cal.k=o.opt(()=>o.u(9)/1000);
    const was=fr;d.fr=fr=o.like(o.u(2),i=>was[i],()=>o.id(CODE_FR));
    for(let i=o.u(0)+1;i>0;i--){
      const ok=!!o.n(1),hu=o.by(5,o.u(2),7),got=o.n(1)?hu.reduce((a,x)=>a+x,0):o.u(8);
      const sw=o.like(o.u(2),(i,v)=>i?v[i-1]:6,()=>o.u(2));
      d.tries.push({ok,got,sw,hu});
    }
    m.days.push(d);
  }
  if(o.more()&&o.n(1))for(const d of m.days)d.fu=o.opt(()=>o.id(CODE_ID));
  if(o.more()&&o.n(1))for(const d of m.days)d.cal.hue=o.opt(()=>o.n(2));
  return m;
}
// 比对时不管字段次序，没有和 null 当一样
const tidy=x=>Array.isArray(x)?x.map(tidy):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!=null).map(k=>[k,tidy(x[k])])):x;
const sameLog=(a,b)=>JSON.stringify(tidy(a))===JSON.stringify(tidy(b));
const codeSum=s=>{let c=0xb704ce;for(const ch of s){c^=ch.charCodeAt(0)<<16;for(let i=0;i<8;i++){c<<=1;if(c&0x1000000)c^=0x1864cfb}}return [18,12,6,0].map(i=>B64[c>>i&63]).join('')};

function logCode(m){
  let b=null;try{const x=packLog(m);if(sameLog(unpackLog(x),m))b=[0,...x]}catch{}
  // 压不进去的（以后加了新字段）整份原样存，长一点但不丢东西
  if(!b){b=[1];for(const y of new TextEncoder().encode(JSON.stringify(m)))for(let i=7;i>=0;i--)b.push(y>>i&1)}
  while(b.length%6)b.push(0);
  let s=CODE_HEAD;for(let i=0;i<b.length;i+=6)s+=B64[parseInt(b.slice(i,i+6).join(''),2)];
  return s+codeSum(s);
}
function openCode(s){
  if(s.length<CODE_HEAD.length+5||codeSum(s.slice(0,-4))!==s.slice(-4))throw Error('战绩码坏了或者没贴全');
  const b=[...s.slice(CODE_HEAD.length,-4)].flatMap(c=>{const v=B64.indexOf(c);return [32,16,8,4,2,1].map(w=>v&w?1:0)});
  if(!b.shift())return unpackLog(b);
  const y=[];for(let i=0;i+8<=b.length;i+=8)y.push(parseInt(b.slice(i,i+8).join(''),2));
  return JSON.parse(new TextDecoder().decode(new Uint8Array(y)));
}
// 从一整段聊天记录里找出所有战绩码；中间被空格、换行断开的也接得回来
function findCodes(text){
  return text.replace(/[\u200b-\u200f\u2060\ufeff]/g,'').split(CODE_HEAD).slice(1).map(t=>{
    const parts=t.match(/^[\w\s-]*/)[0].split(/\s+/).filter(Boolean);let s=CODE_HEAD;
    for(const p of parts){s+=p;try{return {log:openCode(s)}}catch(e){if(codeSum(s.slice(0,-4))===s.slice(-4))return {error:e.message}}}
    return {error:'战绩码坏了或者没贴全'};
  });
}

// ---- 给人看的字 ----
const LOG_WINDS='东南西北中发白',nameIn=(o,k)=>o[k]?o[k].name:k;
const logEnd=m=>{const d=m.days[m.days.length-1],ok=d.tries.some(t=>t.ok);return ok&&d.g===5&&d.r===2?'六关打通':`${ok?'过了':'打到'}第 ${d.g+1} 关${DAYS[d.r]}`};
const logLine=m=>['胡闹观',m.guest&&nameIn(GUESTS,m.guest),logEnd(m),m.seed&&'签号 '+m.seed,`重来 ${m.days.reduce((n,d)=>n+d.tries.length-1,0)} 次`].filter(Boolean).join('，');
const logShare=m=>logLine(m)+'\n'+logCode(m);
const calText=c=>[c.hue!=null?'花色'+['万','条','筒'][c.hue]:'',c.yi?'宜'+(YI[c.yi]?YI[c.yi].text||LOG_WINDS:c.yi):'',...jiOf(c).map(k=>{const j=TABOO[k];return !j?'忌'+k:j.say?`忌${j.name}（${j.say}）`:k in ONLY?tabooSay(k):'忌'+(j.text||LOG_WINDS)})].filter(Boolean).join('，');
const logText=m=>[logLine(m)+(m.v?`，规则 ${m.v}`:''),...m.days.map(d=>[`第 ${d.g+1} 关${DAYS[d.r]}${d.v?`（规则 ${d.v}）`:''} 目标 ${d.goal}`,calText(d.cal),d.fr.length?'道友 '+d.fr.map(f=>nameIn(FRIENDS,f)).join('、'):'',d.fu?'贴'+nameIn(FU,d.fu):'',...d.tries.map((t,k)=>`${k?`重来 ${k}：`:''}${t.ok?'过':'没过'} ${t.got} 分，胡 ${t.hu.length} 次（${t.hu.join('、')||'无'}），换 ${t.sw.length} 次（${t.sw.join('、')||'无'}）`)].filter(Boolean).join('；'))].join('\n');
