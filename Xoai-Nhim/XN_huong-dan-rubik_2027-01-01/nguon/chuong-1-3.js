// Một lượt giải thật, liền mạch từ bước 5 đến bước 8; kiểm tra rồi xuất trạng thái khối cho phần dựng ảnh
const C=require('./cube'),k=C.key,T="R U R' U'",S=C.solved(),SU="R U R' U R U2 R'",NI="U R U' L' U R' U' L",X=`F ${T} F'`;
// lật khối quanh trục trước-sau: vàng xuống đáy
const f=([x,y,z])=>[-x+0,-y+0,z];const flip=c=>c.map(q=>({...q,p:f(q.p),st:q.st.map(s=>({n:f(s.n),c:s.c}))}));
const fin=`${T} ${T} D ${T} ${T} ${T} ${T} D D D`;
const s8=C.run(flip(S),C.inv(fin));                 // vàng ở đáy
const s7=C.run(flip(s8),C.inv(NI));
const s6b=C.run(s7,"U'"),s6=C.run(s6b,C.inv(SU));
const s5=C.run(s6,C.inv(X));
const E={trước:[0,1,1],phải:[1,1,0],sau:[0,1,-1],trái:[-1,1,0]};
const good=c=>Object.keys(E).filter(e=>{const p=E[e],n=[p[0],0,p[2]];return C.col(c,p,n)===C.col(c,[p[0],0,p[2]],n);});
const yel=c=>Object.keys(E).filter(e=>C.col(c,E[e],[0,1,0])==='Y');
const cols=q=>q.st.map(s=>s.c).sort().join('');
const cg=c=>[[1,1,1],[1,1,-1],[-1,1,-1],[-1,1,1]].filter(p=>{const w=['Y',C.col(c,[1,0,0].map(t=>t*p[0]),[p[0],0,0]),C.col(c,[0,0,p[2]],[0,0,p[2]])].sort().join('');return cols(C.at(c,p))===w;}).map(String);
const ok=(n,b)=>{console.log((b?'OK  ':'SAI ')+n);if(!b)process.exitCode=1;};
console.log('B5 đầu: cạnh vàng',yel(s5),'-> sau',yel(C.run(s5,X)).length);
console.log('B6 đầu khớp:',good(s6),'| sau công thức + trên sang trái:',good(C.run(s6,SU+' U')));
ok('B6 xong đủ 4 cạnh',good(C.run(s6,SU+' U')).length===4);
console.log('B7 góc đúng chỗ: đầu',cg(s7),'| sau',cg(C.run(s7,NI)));
ok('B7 xong đủ 4 góc',cg(C.run(s7,NI)).length===4);
ok('B8 giải xong',k(C.run(s8,fin))===k(flip(S)));
// mọi trường hợp B6 và B7 (bắt đầu từ khối đã xong rồi làm rối ngược lại)
const rotY=c=>{const r=([x,y,z])=>[-z+0,y,x];return c.map(q=>({...q,p:r(q.p),st:q.st.map(s=>({n:r(s.n),c:s.c}))}));};
const best=c=>{let b=null;for(let u=0;u<4;u++){const d=C.run(c,Array(u).fill('U').join(' '));if(!b||good(d).length>good(b).length)b=d;}return b;};
let max6=0,bad6=0,seen=new Map(),q=[S];while(q.length){const s=q.shift();for(const a of [SU,NI])for(let r=0;r<4;r++){let c=s;for(let i=0;i<r;i++)c=rotY(c);c=C.run(c,a);for(let u=0;u<4;u++){const d=C.run(c,Array(u).fill('U').join(' '));const kk=JSON.stringify(d.map(q=>q.p.join()+q.st.map(s=>s.n.map(t=>t+0)+s.c).sort()).sort());if(!seen.has(kk)&&seen.size<3000){seen.set(kk,d);q.push(d);}}}}
for(const c0 of seen.values()){let c=best(c0),n=0;while(good(c).length<4&&n<5){let i=0;while(i<4&&!(good(c).includes('sau')&&good(c).includes('phải'))){c=rotY(c);i++;}c=best(C.run(c,SU));n++;}if(good(c).length<4)bad6++;max6=Math.max(max6,n);}
ok(`B6 theo cách cầm trên ảnh: ${seen.size} thế, nhiều nhất ${max6} lượt`,!bad6);
let max7=0,bad7=0,n7=0;for(const c0 of seen.values()){let c=best(c0);if(good(c).length<4)continue;n7++;let n=0;while(cg(c).length<4&&n<5){let i=0;while(i<4&&cg(c).length&&!cg(c).includes('1,1,1')){c=rotY(c);i++;}c=C.run(c,NI);n++;}if(cg(c).length<4)bad7++;max7=Math.max(max7,n);}
ok(`B7: ${n7} thế, nhiều nhất ${max7} lượt`,!bad7&&n7>0);
// ---- lùi về chương 2 và chương 1 ----
const MR="U R U' R' U' F' U F",ML="U' L' U L U F U' F'";
const s22=C.run(s5,C.inv(ML)),s21=C.run(s22,C.inv(MR)),s13=C.run(s21,C.inv(T));
const c12=C.run(s13,"L' U L U' B' U2 B L U L' U B U' B' R' U R");   // chữ thập trắng xong, góc còn rối
const s12=C.run(c12,'L2 B2 R2 F2'),daisy=C.run(s12,"U'"),mess=C.run(daisy,"R' F U2 L B' D R2 U' F L'");
const sol=(c,ps)=>ps.every(p=>{const q=C.at(c,p);return q.home===p.join()&&q.st.every(s=>s.c===C.col(S,p,s.n));});
const all=y=>[-1,0,1].flatMap(x=>[-1,0,1].map(z=>[x,y,z]));
const mid=[[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1]],crossD=[[0,-1,1],[0,-1,-1],[1,-1,0],[-1,-1,0]];
ok('1.1 bông cúc: 4 cạnh trắng quanh ô vàng',Object.values(E).every(p=>C.col(daisy,p,[0,1,0])==='W'));
ok('1.1 khối rối chưa có bông cúc',Object.values(E).filter(p=>C.col(mess,p,[0,1,0])==='W').length<3);
ok('1.2 cả 4 cánh khớp màu, xoay mỗi mặt 2 lần ra chữ thập trắng',good(s12).length===4&&sol(C.run(s12,'F2 R2 B2 L2'),crossD));
ok('1.3 góc trắng nằm trên đúng chỗ, làm xong tầng 1 đủ',C.at(s13,[1,1,1]).home==='1,-1,1'&&!sol(s13,all(-1))&&sol(C.run(s13,T),all(-1)));
const tee=(c,d)=>C.col(c,[0,1,1],[0,0,1])==='G'&&C.col(c,[0,1,1],[0,1,0])===C.col(c,[d,0,0],[d,0,0]);
ok('2.1 chữ T ngược, miếng đi sang phải',tee(s21,1)&&sol(s21,all(-1))&&sol(C.run(s21,MR),[[1,0,1]]));
ok('2.2 chữ T ngược, miếng đi sang trái',tee(s22,-1)&&sol(s22,all(-1))&&sol(C.run(s22,ML),[...mid,...all(-1)]));
const out=[];const seq=(id,s,a)=>a.split(' ').forEach((m,i)=>{out.push({id:`${id}_${i+1}`,move:m,cube:s});s=C.run(s,m);});
const hero=(id,c,o={})=>out.push({id:'h'+id,cube:c,hero:true,...o});
const TT=[[-1.5,-1.5],[1.5,-1.5],[1.5,-.5],[.5,-.5],[.5,1.5],[-.5,1.5],[-.5,-.5],[-1.5,-.5]].map(([x,y])=>[x,y,1.53]);
hero('00',mess);hero('11',daisy);hero('12',s12);hero('13',s13,{mark:[[1,1,1]]});hero('21',s21,{mark:TT});hero('22',s22,{mark:TT});
hero('31',s5);hero('32',s6);hero('33',s7,{mark:[[1,1,1]]});hero('34',s8,{mark:[[1,-1,1]],below:true});hero('99',S);
out.push({id:'11_1',wide:true,cube:mess},{id:'11_2',wide:true,cube:daisy},{id:'12_1',move:'U',cube:daisy},{id:'12_2',move:'F2',cube:s12},{id:'12_3',cube:c12,below:true},{id:'34_5',cube:flip(S)});
seq('13',s13,T);seq('21',s21,MR);seq('22',s22,ML);seq('31',s5,X);seq('32',s6,SU);seq('33',s7,NI);seq('34',s8,T);
if(require.main===module&&process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify(out));
module.exports={s6};
