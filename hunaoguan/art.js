// 30 位道友的像素头像：24×24，用椭圆 e、方块 r、多边形 p 叠出来；带 * 的左右各画一份；描边自动加
const INK='#3b2413';
const P={k:'#2b2b33',w:'#fffaf0',c:'#fbe9c6',g:'#8a8f99',G:'#b9bfc9',r:'#e2482a',R:'#a92c1c',p:'#ff9eb5',P:'#e2638a',o:'#f08c2e',O:'#c2601a',y:'#f7c948',Y:'#d99a1c',n:'#5fa84a',N:'#3b7a34',b:'#4a8fc9',B:'#2f5f92',l:'#9fd4f0',t:'#a8703c',T:'#74481f',s:'#e0b483',v:'#9a6be0',V:'#6f43b5',i:INK,q:'#4fb8a5',Q:'#2c8576'};
const EYE=(x,y)=>`r* i ${x} ${y} 2 3;r* w ${x} ${y} 1 1;`;
const DOT=(x,y)=>`r* i ${x} ${y} 2 2;`;
const BLUSH=(x,y)=>`r* p ${x} ${y} 2 1;`;
const PIX={
 bear:`e* k 5.5 5.5 3 3;e w 11.5 12 9 8;e* k 7.5 12 2.6 3;r* w 7 11 2 2;r* i 8 11 1 2;e i 11.5 14.6 1.5 1;r i 10 17 3 1;${BLUSH(3,15)}r n 2 20 20 3;r N 8 20 1 3;r N 15 20 1 3;p n 18 19 22 14 21 20`,
 mouse:`e* g 4.5 6.5 4 4;e* p 4.5 6.5 2.4 2.4;e G 11.5 12.5 7.5 6.5;${EYE(7,11)}r P 11 14 2 1;${BLUSH(5,15)}r t 3 18 18 5;r c 4 19 16 3;r r 6 19 2 1;r r 10 19 2 1;r r 15 19 2 1;r r 5 21 2 1;r r 12 21 2 1;r r 17 21 2 1`,
 parrot:`p r 9 5 12 0 15 5;e n 11.5 11 8 8;e* c 7.5 10.5 3 3.4;${EYE(7,9)}e y 11.5 13 2.6 2.6;r Y 9 14 5 1;p w 3 18 11 20 11 23 3 22;p w 20 18 12 20 12 23 20 22;r G 5 20 5 1;r G 14 20 5 1`,
 crane:`e w 9 9 6.5 6;e r 9 4 4 2;e k 5 16 4 4;e w 8 18 5 6;${'r i 9 8 2 3;r w 9 8 1 1;'}p y 15 8 23 11 15 12;r p 11 12 3 1;e o 18 17 2.4 2;e o 18 21 3.4 2.6;r r 17 18 3 1`,
 horse:`p* t 4 7 6 1 9 6;e t 11.5 9.5 6.5 6;e s 11.5 17.5 5.5 5;p T 8 2 15 2 13 10 11 12 10 9;r T 9 1 5 3;${EYE(6,9)}r* i 9 17 1 2;r i 10 20 4 1;${BLUSH(6,14)}`,
 calico:`p* w 3 10 3 2 9 5;p o 20 10 20 2 14 5;e w 11.5 12.5 9 7.5;p k 3 10 3 3 9 5 9 9 4 13;p o 20 11 20 3 14 5 14 8;r* p 5 5 1 2;${EYE(6,12)}r P 11 15 2 1;r i 10 16 1 1;r i 13 16 1 1;r i 11 17 2 1;${BLUSH(4,16)}`,
 rabbits:`e* w 4 11 1.4 3.4;e* w 7.6 11 1.4 3.4;e w 10 3.6 1.5 3.6;e w 13.5 3.6 1.5 3.6;r p 10 2 1 4;r p 13 2 1 4;e w 11.5 10 4.6 4;${'r i 9 9 1 2;r i 14 9 1 2;r P 11 11 2 1;'}e* c 5.6 18 4.8 4.4;r* i 3 17 1 2;r* i 8 17 1 2;r* P 5 19 2 1;r* p 5 9 1 1`,
 worm:`r* o 1 9 3 1;r* o 1 13 3 1;r* o 1 17 3 1;r* o 1 21 3 1;e R 11.5 21 7 3;e r 11.5 17.5 8 3;e R 11.5 14 8 3;e r 11.5 8 8 6.5;r* o 6 0 1 4;r* o 5 0 1 1;${EYE(6,7)}r i 10 11 4 1;${BLUSH(4,10)}`,
 ducks:`e o 7 10 5.5 5.5;p b 2 7 7 2 12 7;e w 6 10 3 3;r i 6 9 2 3;p r 0 11 4 10 4 13;e v 7 19 6 4;r y 4 18 6 1;e t 17 11 5 5;e s 18 11 3 3;r i 16 10 2 3;p g 23 12 20 10 20 13;e t 17 19 5.5 4;r s 14 18 6 1;r p 11 6 2 1;r p 10 4 4 2;r p 11 5 2 2`,
 crab:`e* r 3.5 6 3.5 3.5;r* i 2 2 2 3;p* r 4 10 7 13 4 14;r* R 1 18 4 1;r* R 2 21 4 1;e r 11.5 15 8.5 6;r* r 8 6 1 4;e* w 8.5 7 1.6 1.6;r* i 8 7 1 1;r i 9 16 6 1;r i 10 17 4 1;r* o 5 12 2 1;${BLUSH(5,16)}`,
 frog:`e* n 6 5.5 3.5 3.5;e* w 6 5.5 2.2 2.2;r* i 6 5 2 2;e n 11.5 10 9 6;r i 6 12 12 1;r* i 5 11 1 1;e n 11.5 18 11 6;e c 11.5 18.5 7 5;r* N 1 20 3 1;r G 11 17 2 2;${BLUSH(4,10)}`,
 firefly:`r* i 7 1 1 4;r* i 6 0 1 1;e k 11.5 7.5 6 5;${'r* w 7 6 3 3;r* i 8 7 2 2;'}r p 11 10 2 1;p* l 9 11 1 9 1 15 8 16;e T 11.5 13.5 4 3;e y 11.5 19 5 4.6;e w 11.5 19 2.6 2.4`,
 moth:`p* v 11 9 5 2 0 1 0 9 3 13 10 14;p* V 10 13 3 13 2 20 6 22 10 18;e* y 4.5 6.5 2 2;e* i 4.5 6.5 .8 .8;e* y 5.8 17 1.2 1.2;r* i 8 0 1 4;r* i 7 0 1 1;e s 11.5 16 2.6 6;r T 9 15 6 1;r T 9 18 6 1;e c 11.5 8.5 4.6 4.6;${'r* i 8 8 2 2;'}r P 11 10 2 1`,
 angler:`p i 11 6 12 2 18 1 18 2 13 3 12 7;e y 19 4 3.4 3.4;e w 19 4 1.6 1.6;p B 20 13 23 9 23 19;e B 11 14 9.5 7.6;e b 11 16.5 7 4.4;${'r w 5 10 4 4;r i 6 11 2 3;r w 13 10 4 4;r i 14 11 2 3;'}r i 5 17 13 2;r w 6 17 1 1;r w 9 17 1 1;r w 12 17 1 1;r w 15 17 1 1`,
 toad:`e* Y 6 5.5 3.4 3.4;e* w 6 5.5 2 2;r* i 6 5 2 2;e Y 11.5 12 10 7;e y 11.5 15 7 5;r* T 3 11 2 1;r* T 5 9 1 1;r i 5 13 14 1;e y 11.5 17 5 5;e Y 11.5 17 3.6 3.6;r i 10 16 3 3;r y 11 17 1 1`,
 pixiu:`p y 10 5 11 0 14 5;e* Q 4 9 3 4;e q 11.5 12 8.5 8;p* y 5 7 10 9 5 10;${EYE(6,10)}e w 11.5 16 5.5 3.4;e Q 11.5 14 2 1.2;r i 7 17 9 1;r* w 8 18 1 2;e* y 3 16 2.4 2.4;e* y 4 20 2.4 2.4;e y 11.5 21.5 3 2`,
 koi:`p r 15 12 23 5 21 12 23 20;p r 8 6 13 1 15 7;e w 10 12.5 9 6.5;e r 6 8.5 4 3;e r 14 11 3 3.4;r i 4 11 2 3;r w 4 11 1 1;r P 1 14 2 1;p o 9 17 13 22 14 17;r p 6 15 2 1`,
 // 小锦鲤加满番以后的样子：还是红白花，长出金角、金鬃和长须，抱着一颗珠子
 dragon:`p y 15 6 21 5 18 9 23 11 19 13 23 17 18 17;e r 14 12 4.4 4.6;e r 15 17 5.4 4;e r 10 20.8 6 2.6;e c 14.5 15.5 1.8 2.4;e c 10.5 21.4 4 1.2;p r 6 23 1 22 0 19 6 19;p y 0 21 0 15 3 19;p y 11 3 18 0 15 5 19 7 14 11;r Y 7 0 1 4;r Y 5 0 1 2;r Y 6 2 1 1;r Y 12 0 1 4;r Y 14 0 1 2;r Y 13 2 1 1;e w 9.5 8.5 6.6 5.2;e w 6 11.4 5 3.2;e r 9.6 4.4 2.4 1.7;e r 14 9.6 1.8 2;r i 6 7 2 3;r w 6 7 1 1;r i 11 7 2 3;r w 11 7 1 1;r p 10 11 2 1;r i 3 10 1 1;r i 5 10 1 1;r i 4 13 4 1;r i 8 12 1 1;r o 1 13 1 3;e l 3.5 18 2.2 2.2;r w 3 17 1 1`,
 bee:`e* l 4 6 4 4.6;e* w 4 6 2 2.6;r* i 8 0 1 4;r* i 7 0 1 1;e y 11.5 12.5 8 8;r i 4 15 16 2;r i 6 19 12 1;${EYE(7,9)}r i 11 12 2 1;${BLUSH(5,12)}p n 17 22 22 16 22 22`,
 sloth:`e t 11.5 12 10 9;e s 11.5 12.5 7.6 6.6;p* T 5 11 10 11 6 15 4 14;r* i 6 12 3 1;e i 11.5 14.4 1.6 1.2;r i 9 17 6 1;r i 8 16 1 1;r i 15 16 1 1;p T 6 4 11 0 16 4;${BLUSH(4,15)}`,
 turtle:`e N 11.5 14 10.5 7.6;p n 11 8 15 11 15 15 11 18 8 15 8 11;r* n 2 13 3 3;r* n 4 18 3 2;e q 11.5 8 6.4 5.6;${EYE(7,6)}r i 10 11 4 1;${BLUSH(6,10)}e* q 4 21.5 2.6 1.6;r Y 1 20 22 1`,
 elephant:`e* b 4 11 4.4 6;e* p 4 11 2.4 4;e l 11.5 10 7 7;${EYE(7,8)}r l 9 13 5 8;r l 9 20 8 3;r b 9 15 5 1;r b 9 18 5 1;r p 16 20 1 2;${BLUSH(6,12)}r* w 7 15 1 3`,
 tanuki:`e* T 4.5 5 3 3;e* s 4.5 5.4 1.4 1.4;e t 11.5 12.5 9.5 7.6;e* k 7 12 3.4 2.6;r* w 6 11 2 2;r* i 7 11 1 2;e c 11.5 16 4.4 3;e i 11.5 14.5 1.5 1;r i 10 17 3 1;e n 12 3.5 4 2.4;r N 9 3 7 1;r N 15 1 1 2`,
 owl:`p* T 2 8 3 1 9 5;e T 11.5 13 9.5 9.5;e* c 7.4 10 4.4 4.4;e* y 7.4 10 3 3;r* i 7 9 2 3;r* w 7 9 1 1;p y 10 12 14 12 12 16;e s 11.5 19 5 3.4;r T 9 18 1 1;r T 13 18 1 1;r T 11 20 1 1`,
 myna:`p k 8 5 9 0 14 5;e k 11.5 12 8.5 8.5;p* y 3 10 8 7 9 9 6 13;r* w 7 10 2 3;r* i 8 11 1 2;p o 9 14 15 14 12 19;r O 9 15 6 1;p r 18 17 23 14 23 21;r w 2 18 4 3;r w 7 21 3 2`,
 sheep:`e* w 5 7 4 4;e w 11.5 5 5 4;e* w 3.6 13 3.6 4;e* w 6 18.6 4 3.6;e w 11.5 20 4 3;e s 11.5 13 6 6;p* Y 1 9 4 6 6 10 3 12;${EYE(8,11)}r P 11 15 2 1;r i 10 17 4 1;${BLUSH(6,15)}`,
 shiba:`p* o 3 10 3 2 9 5;p* c 5 7 5 5 7 6;e o 11.5 12.5 9 8;e* c 6.4 15.5 4 3.6;e c 11.5 16 4 3.6;r* c 7 8 2 1;${EYE(7,10)}e i 11.5 14 1.5 1;r i 9 17 6 1;r P 11 18 2 2;r r 5 21 14 2;e y 11.5 21.5 1.8 1.6`,
 monkey:`e* t 3 11 3 3.4;e* s 3 11 1.6 2;e t 11.5 10.5 8.5 8;e* s 8.4 9.5 3 3.4;e s 11.5 14 6 4;${EYE(7,8)}r* i 10 12 1 1;r i 8 15 8 1;r i 9 16 6 1;p r 2 23 3 17 9 17 10 23;r c 4 14 1 4;r c 6 13 1 5;r c 8 14 1 4;r r 6 13 1 1`,
 fox:`p* w 2 18 0 10 6 14;p* c 5 7 1 1 9 5;p* o 4 9 3 2 10 6;e o 11.5 12 8.5 7;p* w 3 13 10 13 11 19 7 17;r* r 6 7 1 2;r r 11 5 2 3;p* i 6 12 9 11 10 13 7 13;e i 11.5 17.4 1.4 1;p* w 4 23 1 18 6 18 10 23;r* o 8 21 3 2`,
 qilin:`p* y 7 7 3 0 5 0 7 3 9 1 10 7;e* b 3 11 2.4 3;e b 11.5 12 8 7.6;p* r 3 15 0 20 5 22 7 18;p r 8 7 12 3 15 7 12 10;${EYE(6,10)}e l 11.5 16.5 5 3.6;r* B 10 15 1 1;r i 9 18 6 1;r* y 5 8 3 1;e y 11.5 21.5 4 2;r* l 5 14 1 1`,
 // 第二批 18 位
 pangolin:`e T 13 13 9.5 7;e t 13 11.5 8.5 5.5;r T 8 9 2 2;r T 12 8 2 2;r T 16 9 2 2;r T 10 12 2 2;r T 14 12 2 2;r T 18 12 2 2;p t 20 12 23 21 15 20;e s 5.5 15 5 4;r i 5 13 2 3;r w 5 13 1 1;r i 0 16 2 1;r p 4 17 2 1;r T 8 20 3 3;r T 15 20 3 3`,
 rooster:`p r 7 5 8 0 11 3 13 0 14 3 17 1 16 6;e w 11.5 11 7 7;e w 11.5 18 8.5 5;${EYE(7,9)}p y 9 12 14 12 12 16;e r 11.5 17 1.6 2;p* R 1 12 5 17 4 21;${BLUSH(5,13)}r* y 8 22 2 2`,
 deer:`r* s 6 0 1 6;r* s 4 1 1 3;r* s 5 3 1 1;r* s 8 2 1 2;r* s 7 3 1 1;e* w 3.6 9 3 1.8;e* p 3.6 9 1.6 .8;e w 11.5 11.5 7 6.5;e w 11.5 17 4.6 4.6;${EYE(6,10)}e i 11.5 18 1.6 1;r* c 7 7 1 1;r c 11 6 2 1;${BLUSH(6,15)}`,
 mayfly:`p* l 10 10 2 1 0 7 4 13 10 13;p* w 9 10 4 4 2 7 5 11;e q 11.5 7 4 3.6;r* i 9 6 2 2;r* i 9 0 1 4;e q 11.5 14 2.6 5;r Q 9 13 6 1;r Q 9 16 6 1;r i 11 19 1 5;r* i 9 19 1 4;r p 11 9 2 1`,
 hamster:`e* o 5 5.5 3 3;e* p 5 5.5 1.5 1.5;e o 11.5 13 9.5 9;e w 11.5 16 7.5 6;e* w 5.5 14.5 4 4;${EYE(7,9)}r P 11 13 2 1;${BLUSH(3,15)}e y 11.5 20 3.4 3.2;r i 11 19 2 2`,
 squirrel:`e O 18 8 5 7.5;e o 18 7.5 3 5;p* o 3 7 4 1 8 5;e o 9.5 10.5 7 6;e o 9.5 18 6.5 5;e c 9.5 18.5 4 4;r i 6 9 2 3;r w 6 9 1 1;r i 11 9 2 3;r w 11 9 1 1;r P 9 12 1 1;r p 4 12 2 1;r p 13 12 2 1;e T 9.5 18 2.6 2.6;r t 7 16 6 1`,
 lion:`e* Q 4.5 7 4 4;e* Q 3.5 13 4 4;e* Q 5 18.5 4 4;e Q 11.5 4.5 5 4;e q 11.5 12.5 7 6.5;${EYE(6,10)}e Q 11.5 13.5 2.4 1.5;r i 7 17 10 2;r* w 8 17 1 2;r w 11 17 2 1;e r 11.5 21.5 3 2;r y 11 21 2 2;r* q 4 6 1 1;r* q 3 13 1 1`,
 hedgehog:`p T 1 16 0 11 3 11 2 6 6 7 7 2 10 5 12 1 14 5 17 2 18 7 22 6 21 11 23 12 22 17;e s 11.5 15 8 6;${EYE(6,12)}e i 11.5 16 1.5 1;r i 10 18 4 1;${BLUSH(4,16)}r* s 6 21 3 2;r t 6 7 1 2;r t 11 6 1 2;r t 16 7 1 2`,
 tapir:`e* k 4 6 2.4 2.6;e k 11.5 11 8.5 7;e w 11.5 19 8.5 4;${'r* w 6 9 3 3;r* i 7 10 2 2;'}p k 9 13 14 13 14 21 10 21;r g 10 19 4 2;r* p 5 14 2 1;e v 19 3 3 2.2;e w 19 3 1.4 1;r* k 5 21 3 3`,
 gecko:`e* n 5.5 6 3.4 3.4;e* w 5.5 6 2 2;r* i 5 5 2 2;e n 11.5 10 8 5.6;r i 7 12 10 1;e n 11.5 17 4.6 5;r* n 3 15 5 2;r* n 2 14 2 2;r N 10 15 1 1;r N 13 17 1 1;r* n 5 20 4 2;r o 10 22 4 2;${BLUSH(5,11)}`,
 snake:`e w 11.5 19 10 4.4;e c 11.5 19 6 2.2;e w 11.5 15 7 3.6;r w 9 8 6 7;e w 11.5 7 6.6 5.4;${'r* r 7 6 2 3;r* w 7 6 1 1;'}r r 11 12 1 3;r r 10 15 1 1;r r 12 15 1 1;r* p 5 9 2 1;r l 10 3 3 1;r l 11 2 1 1`,
 taotie:`p* y 6 6 1 5 2 0 5 4 9 4;e V 11.5 13 10.5 9.5;e v 11.5 11 8 6;${'r* y 6 7 3 3;r* i 7 8 2 2;'}p i 3 13 20 13 17 21 6 21;p* w 5 13 8 13 7 16;p w 10 13 13 13 12 16;p* w 8 21 11 21 9 18;e y 11.5 18 1.8 1.8;r* y 3 11 2 1`,
 phoenix:`p r 10 4 7 0 11 1 12 -1 14 1 17 0 14 5;p* r 9 12 0 5 1 13 4 20 10 18;p* o 9 13 3 9 4 15 8 18;e o 11.5 9 5.6 5;e y 11.5 17 4.4 5;${EYE(8,7)}p y 10 10 13 10 12 13;p* r 8 21 4 24 10 23;r r 11 21 2 3;r* p 7 10 1 1`,
 hopper:`r* N 7 0 1 4;r* N 5 0 2 1;e n 11.5 9 7 6;e n 11.5 17 5 5;${'e* w 7.5 8 2.4 2.6;r* i 7 7 2 3;'}r i 9 12 5 1;p* N 6 18 1 8 0 9 3 22 5 22;r c 9 16 5 1;r c 9 19 5 1;${BLUSH(5,12)}`,
 chameleon:`e n 11 11 8 7;p q 11 4 20 8 20 15 11 18;e y 16 9 4 4;e w 16 9 2.4 2.4;r i 16 8 2 2;e w 7 9 3 3;r i 6 8 2 2;r i 6 14 9 1;p n 5 4 9 1 13 5;e q 20 18 3.4 3.4;e l 20 18 1.4 1.4;r N 2 20 17 2;r* n 6 18 2 3`,
 butterfly:`p* o 11 11 5 1 0 2 1 10 10 13;p* l 10 13 2 13 3 21 7 22 11 17;e* r 4.5 6 2 2;e* y 6 17 1.8 1.8;r* i 8 0 1 4;r* i 7 0 1 1;e k 11.5 14 2.4 7;e k 11.5 7.5 4 3.6;r* w 9 6 2 2;r* i 10 7 1 1;r p 11 9 2 1`,
 candle:`p* y 7 6 4 0 6 0 9 4;e R 11.5 18 10 4.6;e r 11.5 17 7 3;e r 11.5 9.5 7.6 6.4;p* R 4 9 0 12 5 14;${'e* y 7.4 9 2.2 2.2;r* i 7 8 1 3;'}e c 11.5 13 4 2.4;r* i 10 12 1 1;p y 9 23 11 15 14 23;p w 11 23 12 18 13 23;r* o 4 17 2 1`,
 spider:`r* i 1 7 1 6;r* i 2 6 3 1;r* i 0 12 1 7;r* i 1 12 4 1;r* i 2 17 1 5;r* i 3 17 3 1;e V 11.5 15 8 7.5;e v 11.5 14 6 5;${EYE(7,11)}r* i 6 9 1 1;r* i 9 9 1 1;r i 10 16 4 1;${BLUSH(5,15)}r w 11 0 1 7;r c 10 19 4 1;r c 11 20 2 1`};
const pixCache={};
function pixels(id){
  const N=24,g=Array(N*N).fill(null);
  for(const line of PIX[id].split(';')){
    const [t,col,...v]=line.trim().split(' ');if(!t)continue;const n=v.map(Number),color=P[col];
    const inside=(x,y)=>{
      if(t[0]==='e')return((x-n[0])/n[2])**2+((y-n[1])/n[3])**2<=1;
      if(t[0]==='r')return x>=n[0]&&x<n[0]+n[2]&&y>=n[1]&&y<n[1]+n[3];
      let c=false;for(let i=0,j=n.length-2;i<n.length;j=i,i+=2)if((n[i+1]>y+.01)!==(n[j+1]>y+.01)&&x<(n[j]-n[i])*(y+.01-n[i+1])/(n[j+1]-n[i+1])+n[i]+.5)c=!c;return c};
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(inside(x,y)||(t[1]==='*'&&inside(N-1-x,y)))g[y*N+x]=color;
  }
  return g;
}
// 画成 26×26（四周多一圈给描边），缩放时保持像素块
// shade：还没见过的道友给真的剪影，图里没有原来的颜色
function portrait(id,shade=false){
  const key=shade?id+'-shade':id;if(id==='cat')return `art/${key}.png`;if(pixCache[key])return pixCache[key];
  const g=pixels(id);let n=24;const M=26;let a=Array(M*M).fill(null);const at=(x,y)=>x>=0&&y>=0&&x<24&&y<24?g[y*24+x]:null;
  for(let y=-1;y<25;y++)for(let x=-1;x<25;x++)a[(y+1)*M+x+1]=at(x,y)||(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)?INK:null);
  n=M;for(let k=0;k<2;k++){const m=n*2,o=Array(m*m),p=(x,y)=>x<0||y<0||x>=n||y>=n?null:a[y*n+x];
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const e=p(x,y),b=p(x,y-1),d=p(x-1,y),f=p(x+1,y),h=p(x,y+1);const c=b!==h&&d!==f;
      o[2*y*m+2*x]=c&&d===b?d:e;o[2*y*m+2*x+1]=c&&b===f?f:e;o[(2*y+1)*m+2*x]=c&&d===h?d:e;o[(2*y+1)*m+2*x+1]=c&&h===f?f:e}a=o;n=m}
  const c=document.createElement('canvas');c.width=c.height=n;const d=c.getContext('2d'),z=(x,y)=>x<0||y<0||x>=n||y>=n?null:a[y*n+x];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=z(x,y);if(!v)continue;d.fillStyle=v;d.fillRect(x,y,1,1);if(v===INK)continue;
    const dn=z(x+1,y+3)===INK||z(x+3,y+1)===INK||z(x,y+2)===INK,up=z(x-1,y-2)===INK||z(x-2,y-1)===INK;if(dn){d.fillStyle='#3b241338';d.fillRect(x,y,1,1)}else if(up){d.fillStyle='#ffffff48';d.fillRect(x,y,1,1)}}
  if(shade){d.globalCompositeOperation='source-in';d.fillStyle='#000';d.fillRect(0,0,n,n)}
  return pixCache[key]=c.toDataURL()}
// 像素小画：先叠形状，再自动描一圈深色边
const INK2="#2b1a0c";
function px(N,M,ops,{outline=true}={}){
 const g=Array.from({length:M},()=>Array(N).fill(null));
 const set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<N&&y<M)g[y][x]=c};
 for(const [t,c,a,b,d,e] of ops){
  if(t==='e'||t==='c'){const rx=d,ry=t==='c'?d:e;for(let y=0;y<M;y++)for(let x=0;x<N;x++)if(((x-a)/rx)**2+((y-b)/ry)**2<=1)set(x,y,c)}
  else if(t==='r'){for(let y=b;y<b+e;y++)for(let x=a;x<a+d;x++)set(x,y,c)}
  else if(t==='l'){const n=Math.max(Math.abs(d-a),Math.abs(e-b))||1;for(let i=0;i<=n;i++)set(a+(d-a)*i/n,b+(e-b)*i/n,c)}
  else if(t==='m'){const s=c;s.rows.forEach((r,j)=>[...r].forEach((ch,i)=>ch!=='.'&&set(a+i,b+j,s.pal[ch])))}
 }
 let s='';for(let y=0;y<M;y++)for(let x=0;x<N;x++){let c=g[y][x];if(!c&&outline&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>g[y+j]&&g[y+j][x+i]))c=INK2;if(c)s+=`<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="${c}"/>`}
 return `<svg viewBox="0 0 ${N} ${M}" shape-rendering="crispEdges">${s}</svg>`}
