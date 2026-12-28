// 首页背景：胡闹观的山门。1 格 = 2 个版面像素，和道友头像、牌的颗粒一样大。以画面底边和正中为准，屏幕高了就多露一点天。
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function paintGate(cv,w,h){
  cv.width=w;cv.height=h;const c=cv.getContext('2d'),cx=w>>1;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const r=(k,x,y,a,b)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};
  const dith=(x,y)=>(BAY[(y&3)*4+(x&3)]+.5)/16;
  const ramp=(cols,t,x,y)=>{const v=Math.max(0,Math.min(cols.length-1.001,t*(cols.length-1))),i=v|0;return cols[v-i>dith(x,y)?i+1:i]};
  const disc=(k,x,y,rx,ry=rx)=>{for(let j=-Math.ceil(ry);j<=ry;j++){const a=Math.sqrt(Math.max(0,1-(j/ry)**2))*rx;r(k,x-a,y+j,2*a+1,1)}};
  const SKY=['#27305e','#333f78','#4a4c8c','#6c5a9a','#9a6a9c','#cf8391','#f0a582','#f9cd93'];
  const wall=h-84; // 墙头
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){c.fillStyle=ramp(SKY,y/(wall+4),x,y);c.fillRect(x,y,1,1)}
  // 星星和月亮
  for(let i=0;i<w*h/1500;i++){const x=rnd()*w|0,y=rnd()*(wall*.45)|0;r(rnd()<.25?'#fff3cf':'#a9a6d8',x,y,1,1)}
  const mx=cx+Math.min(168,w*.36)|0,my=h-184;
  for(let y=-34;y<=34;y++)for(let x=-34;x<=34;x++){const d=Math.hypot(x,y);if(d<34&&(1-d/34)*.62>dith(mx+x,my+y))r('#8f7fb4',mx+x,my+y,1,1)}
  disc('#f7d795',mx,my,17);disc('#fff0c4',mx-1,my-1,15);disc('#f3dba0',mx+5,my+4,4,3);disc('#f3dba0',mx-6,my-5,3,2);disc('#f3dba0',mx-3,my+7,2,2);
  // 远山：一层比一层近，山脚化进雾里
  const range=(base,peaks,cols,fog)=>{for(let x=0;x<w;x++){let top=base;for(const [px,ph,pw] of peaks){const d=Math.abs(x-cx-px)/pw;if(d<1)top=Math.min(top,base-ph*Math.pow(1-d*d,.62)+Math.sin(x*.9+px)*1.1+Math.sin(x*.37)*1.6)}
    top=Math.round(top);for(let y=top;y<base+fog;y++){const t=(y-top)/(base+fog-top);c.fillStyle=y===top?cols[0]:ramp(cols.slice(1),t,x,y);c.fillRect(x,y,1,1)}}};
  range(wall,[[-215,56,34],[-172,88,24],[-140,60,26],[92,54,26],[128,40,30],[206,74,26],[236,50,30],[-262,70,30],[282,66,34]],['#7d6ea8','#6d64a2','#7f6ea6','#a67ba4','#d596a0'],8);
  range(wall+6,[[-240,58,40],[-196,42,34],[-118,46,30],[112,62,22],[150,34,34],[228,46,40],[290,64,40],[-296,60,40]],['#53568f','#454b85','#54558d','#77669a','#a87b9d'],8);
  // 云带
  const cloud=(x,y,n,k,k2)=>{const bits=[[0,0,n],[n*.18,-3,n*.5],[n*.3,-6,n*.24],[n*.55,3,n*.6],[-n*.2,3,n*.5]];for(const [a,b,l] of bits){r(k,x+a+1,y+b,l-2,4);r(k,x+a,y+b+1,l,2);r(k2,x+a+2,y+b,l-4,1)}};
  cloud(cx-232,h-128,60,'#d99bab','#f7c5b8');cloud(cx+176,h-122,64,'#d99bab','#f7c5b8');cloud(cx-150,h-106,44,'#eab4aa','#ffd9c0');cloud(cx+116,h-150,34,'#a57fb0','#cf9fbd');cloud(cx-206,h-186,40,'#5d5a9b','#7e70ab');
  // 墙后的竹子和松
  // 枝叶：一簇簇小椭圆叠起来，底下暗、上面亮
  const puff=(X,Y,L)=>{const n=Math.round(L/3.2),b=[];for(let i=-n;i<=n;i++){const t=i/n;b.push([X+t*L,Y+Math.abs(t)*2.4+(rnd()*1.6),4.6*(1-t*t*.55)])}
    for(const [x,y,q] of b)disc('#13291f',x,y+1,q+1.6,q*.8+1.2);for(const [x,y,q] of b)disc('#24543b',x,y,q+.4,q*.8);for(const [x,y,q] of b)disc('#387549',x-.6,y-1.2,q*.82,q*.5);for(const [x,y,q] of b)disc('#65a457',x-1,y-2.4,q*.5,q*.2)};
  const limb=(x0,y0,x1,y1)=>{for(let i=0;i<=24;i++){const t=i/24;r('#2b1a0c',x0+(x1-x0)*t-1,y0+(y1-y0)*Math.sqrt(t)-1,3,4)}for(let i=0;i<=24;i++){const t=i/24;r('#8a5a34',x0+(x1-x0)*t,y0+(y1-y0)*Math.sqrt(t),1,2)}};
  const pine=(x,y)=>{const sway=j=>x+Math.round(Math.sin((j-y)/17)*3.5);for(let j=y;j<wall+4;j++){const t=(j-y)/(wall-y),q=2+Math.round(t*3);r('#2b1a0c',sway(j)-q,j,2*q+1,1);r('#6b4326',sway(j)-q+1,j,2*q-1,1);r('#a06c40',sway(j)-q+1,j,Math.max(1,q-1),1);if(j%5===0)r('#4a2c18',sway(j),j,q,1)}
    const B=[[24,44,12],[-22,34,13],[20,22,13],[-14,12,12],[3,0,13]];for(const [a,d,l] of B){limb(sway(y+d+10),y+d+10,x+a,y+d+2)}for(const [a,d,l] of B)puff(x+a,y+d,l)};
  pine(cx-196,h-160);
  const leaf=(X,Y,d,n)=>{for(let i=0;i<n;i++){const yy=Y+Math.round(i*i/(n*1.1));r('#16301f',X+d*i,yy+1,1,2)}for(let i=0;i<n;i++){const yy=Y+Math.round(i*i/(n*1.1));r(i<n*.6?'#7dbb57':'#4c8f45',X+d*i,yy,1,i>0&&i<n-2?2:1)}};
  const bamboo=(x,top,lean)=>{const at=y=>x+Math.round(lean*Math.max(0,(wall-y)/60)**1.7);for(let y=wall+4;y>top;y--){const X=at(y);r('#16301f',X-1,y,5,1);r('#4b8d47',X,y,3,1);r('#9ed070',X,y,1,1);const k=(wall-y)%13;if(k===0)r('#16301f',X-1,y,5,1);if(k===1)r('#b9e08a',X,y,3,1)}
    for(let y=wall-22;y>=top;y-=13){const X=at(y),d=((wall-y)/13|0)%2?1:-1;leaf(X+(d>0?3:-1),y,d,9);leaf(X+(d>0?3:-1),y-2,d,6);leaf(X+(d>0?-1:3),y+5,-d,7)}for(const d of [-1,1]){leaf(at(top),top,d,10);leaf(at(top),top-2,d,7)}leaf(at(top)+1,top-1,1,4)};
  bamboo(cx+184,h-150,5);bamboo(cx+232,h-160,7);bamboo(cx+197,h-172,7);bamboo(cx+213,h-146,9);
  // 围墙
  const gx=92; // 门楼半宽
  r('#2b1a0c',0,wall+8,w,h);
  for(let y=wall+16;y<h-24;y++)for(let x=0;x<w;x++){const lit=Math.max(0,1-Math.abs(Math.abs(x-cx)-gx)/70)*.55;c.fillStyle=ramp(['#b1682f','#c98238','#dd9c48','#ecb75e'],.34+lit-(y<wall+22?.4:0)-(y-wall-16)/190,x,y);c.fillRect(x,y,1,1)}
  for(let i=0;i<w/9;i++){const x=rnd()*w|0,y=wall+24+rnd()*28|0;r('#b87234',x,y,3+rnd()*5,1)}
  r('#7a3b22',0,h-36,w,12);r('#93502c',0,h-36,w,1);r('#2b1a0c',0,h-37,w,1);for(let x=(cx%22)-22;x<w;x+=22){r('#5a2a18',x,h-35,1,11)}
  // 墙头的瓦
  r('#2b1a0c',0,wall,w,17);r('#6f9a86',0,wall+1,w,3);r('#a5cbb0',0,wall+1,w,1);
  for(let x=(cx%8)-8;x<w;x+=8){r('#2f5a55',x,wall+4,8,8);r('#4c8074',x+1,wall+4,5,8);r('#7fb09b',x+2,wall+4,2,8);r('#2b1a0c',x+7,wall+4,1,8);r('#2b1a0c',x,wall+11,8,4);r('#cfe0b8',x+2,wall+11,3,3);r('#5d9080',x+3,wall+12,1,1)}
  // 地面
  for(let y=h-24;y<h;y++)for(let x=0;x<w;x++){const lit=Math.max(0,1-Math.abs(x-cx)/150);c.fillStyle=ramp(['#3b3a55','#57506a','#7a6a74','#a58a78','#cfae80'],.18+lit*.75-(y-h+24)/90,x,y);c.fillRect(x,y,1,1)}
  r('#2b1a0c',0,h-25,w,1);
  for(let j=0,y=h-24;y<h;j++,y+=6+j*2){r('#33304a',0,y,w,1);for(let x=(j&1)*17-10;x<w;x+=34)r('#33304a',x+Math.round((x-cx)*j*.02),y,1,6+j*2)}
  for(let i=0;i<w/5;i++){const x=rnd()*w|0;if(Math.abs(x-cx)<100)continue;const y=h-25-rnd()*2;r('#17301f',x-1,y-3,5,4);r('#3b7a3a',x,y-3,1,4);r('#66a850',x+2,y-4,1,5)}
  // 门楼：台阶、墙身、柱子
  const fl=h-30;
  for(const [a,y,k] of [[88,0,'#8b8391'],[98,7,'#988d95'],[108,14,'#a59898'],[118,21,'#b5a69e']]){r('#2b1a0c',cx-a-1,fl+y-1,2*a+2,10);r(k,cx-a,fl+y,2*a,7);r('#ded0b8',cx-a,fl+y,2*a,2);for(let x=-a+14;x<a;x+=29)r('#6b6474',cx+x+y%5,fl+y+2,1,5)}
  const top=h-122;r('#2b1a0c',cx-gx,top,2*gx,fl-top);
  for(const s of [-1,1])for(let y=top;y<fl;y++)for(let x=61;x<gx-6;x++){const X=s<0?cx-x-1:cx+x;c.fillStyle=ramp(['#8d2a1f','#a93423','#c4452b'],.6-(y<top+16?.6:0)+(1-(x-61)/26)*.3,X,y);c.fillRect(X,y,1,1)}
  // 花窗
  for(const s of [-1,1]){const X=cx+s*74,Y=h-66;disc('#2b1a0c',X,Y,11);disc('#ffd98a',X,Y,9);disc('#fff0bd',X,Y,5);for(const d of [-5,0,5]){r('#6b2b18',X+d,Y-9,1,19);r('#6b2b18',X-9,Y+d,19,1)}}
  // 门洞里的光
  for(let y=top;y<fl;y++)for(let x=cx-52;x<cx+52;x++){const d=Math.hypot((x-cx)/62,(y-(h-62))/60);c.fillStyle=ramp(['#fff3bf','#ffe09a','#fbbf5e','#e58f3a','#b45a26','#6f3119'],d,x,y);c.fillRect(x,y,1,1)}
  // 门扇，往里开
  for(const s of [-1,1]){const L=s<0?cx-52:cx+36;r('#2b1a0c',L,top,16,fl-top);r('#a02d1e',L+1,top,14,fl-top);r('#bf4229',s<0?L+1:L+11,top,4,fl-top);for(let y=h-94;y<fl-4;y+=9)for(const d of [3,8]){r('#7a4210',L+d+1,y+1,3,3);r('#f6c24a',L+d,y,3,3);r('#fff0b0',L+d,y,1,1)}}
  // 柱子
  for(const s of [-1,1])for(const q of [56,gx-4]){const X=cx+s*q-4;r('#2b1a0c',X-1,top,10,fl-top);r('#8f241b',X,top,8,fl-top);r('#c23a26',X+1,top,5,fl-top);r('#e8694a',X+2,top,1,fl-top);r('#2b1a0c',X-3,fl-6,14,7);r('#a99f9c',X-2,fl-5,12,5);r('#ded0b8',X-2,fl-5,12,1)}
  // 彩画的梁
  r('#2b1a0c',cx-gx-5,top-2,2*gx+10,15);r('#1f5f63',cx-gx-4,top-1,2*gx+8,12);r('#34898a',cx-gx-4,top-1,2*gx+8,2);r('#f2c14a',cx-gx-4,top+10,2*gx+8,1);
  for(let x=-gx+6;x<gx-4;x+=17){r('#f2c14a',cx+x-1,top+2,9,7);r('#c93a24',cx+x,top+3,7,5);r('#ffe6a0',cx+x+2,top+4,3,3);r('#6db56b',cx+x+9,top+4,4,3)}
  // 屋顶：中间高、两角翘
  const ry=h-190,ey=h-136,rw=78,ew=132;
  const edge=x=>{const t=Math.abs(x)/ew;return Math.round(ey-Math.pow(t,5)*22)};
  r('#1a1220',cx-ew+20,ey,2*ew-40,14);for(let x=-ew+24;x<ew-24;x+=6){r('#7a2e1c',cx+x,ey+5,3,8);r('#c4562f',cx+x,ey+11,3,2)}
  for(let x=-ew;x<=ew;x++){const a=Math.abs(x),e=edge(x),t0=a<=rw?ry:Math.round(ry+Math.pow((a-rw)/(ew-rw),.62)*(edge(ew)-ry+0));
    r('#1b2b33',cx+x,t0-1,1,e-t0+8);for(let y=t0;y<e+2;y++){const t=(y-ry)/(ey-ry),u=x/(rw+(ew-rw)*Math.pow(Math.max(0,t),1.5))*13,f=((u%1)+1)%1;const row=((y+Math.round(Math.abs(f-.5)*2))%7)===0;
      c.fillStyle=row||f<.13?'#1f4348':f<.34?'#7fbfa6':f<.72?(t>.62?'#4a938a':'#3c7f7c'):'#2c6163';c.fillRect(cx+x,y,1,1)}
    r('#cfe6b8',cx+x,e+2,1,1);r('#5f9f83',cx+x,e+3,1,2)}
  for(let i=-15;i<=15;i++){const x=i*8.2,e=edge(x);disc('#1b2b33',cx+x,e+6,3.4);disc('#f2c14a',cx+x,e+6,2.4);r('#fff0b0',cx+x-1,e+5,1,1)}
  // 屋脊和两头的小兽角
  r('#1b2b33',cx-rw-6,ry-9,2*rw+12,12);r('#3f8a80',cx-rw-5,ry-8,2*rw+10,10);r('#a5d6b4',cx-rw-5,ry-8,2*rw+10,2);r('#f2c14a',cx-rw-5,ry-2,2*rw+10,1);
  const FISH=['....ooo...','..oogggo..','.oglgoogo.','.ogloo.oo.','.oglo.....','oglgo.....','oglggo....','oglgggoo..','oglggwggo.','oglgggggyo','oglggggoo.','.ogllggo..'];
  for(const s of [-1,1])FISH.forEach((q,j)=>[...q].forEach((ch,i)=>{if(ch!=='.')r({o:'#1b2b33',g:'#3f8a80',l:'#a5d6b4',w:'#fff0b0',y:'#f2c14a'}[ch],s<0?cx-rw-7+i:cx+rw+6-i,ry-20+j,1,1)}));
  // 垂脊
  for(const s of [-1,1])for(let i=0;i<=60;i++){const t=i/60,x=rw+(ew-rw)*t,y=ry+Math.pow(t,.62)*(edge(ew)-ry);r('#1b2b33',cx+s*x-2,y-3,5,5);}
  for(const s of [-1,1])for(let i=0;i<=60;i++){const t=i/60,x=rw+(ew-rw)*t,y=ry+Math.pow(t,.62)*(edge(ew)-ry);r('#4f9f90',cx+s*x-1,y-2,3,3);r('#a5d6b4',cx+s*x-1,y-2,2,1)}
  return {cx,ridge:ry-8,eave:ey,floor:fl,wall};
}
