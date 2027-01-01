// Chạy thử mọi công thức trên khối mô phỏng trước khi in lên ảnh
const C=require('./cube'),A=require('assert');const S=C.solved(),k=C.key,T="R U R' U'";
const ok=(n,b)=>{console.log((b?'OK  ':'SAI ')+n);if(!b)process.exitCode=1;};
const rep=(a,n)=>Array(n).fill(a).join(' ');
ok('thần chú x6 về như cũ',k(C.run(S,rep(T,6)))===k(S)&&[1,2,3,4,5].every(n=>k(C.run(S,rep(T,n)))!==k(S)));
const low=(c,ys)=>c.filter(q=>ys.includes(+q.home.split(',')[1])).every(q=>k([q])===k([S.find(s=>s.home===q.home)]));
const low2=(c,ys,except)=>c.filter(q=>ys.includes(+q.home.split(',')[1])&&!except.includes(q.home)).every(q=>k([q])===k([S.find(s=>s.home===q.home)]));
// góc trắng: góc nằm ngay trên ô cần đặt, 3 hướng xoay -> tối đa 5 lần
for(const n of [1,3,5]){const c=C.run(S,C.inv(rep(T,n)));const q=c.find(q=>q.home==='1,-1,1');
 ok(`góc trắng cần ${n} lần: góc ở ${q.p}, mặt trắng hướng ${q.st.find(s=>s.c==='W').n}`,q.p.join()==='1,1,1'&&low2(c,[-1],['1,-1,1']));}
const MR="U R U' R' U' F' U F",ML="U' L' U L U F U' F'";
for(const[n,a,h]of[['phải',MR,'1,0,1'],['trái',ML,'-1,0,1']]){const c=C.run(S,C.inv(a)),q=c.find(q=>q.home===h);
 ok(`tầng 2 chèn ${n}: cạnh ở ${q.p} ${JSON.stringify(q.st)}`,low2(c,[-1,0],[h])&&q.p[1]===1);}
const X=`F ${T} F'`;const es=[[0,1,-1],[-1,1,0],[1,1,0],[0,1,1]],nm=['sau','trái','phải','trước'];
const pat=c=>nm.filter((_,i)=>C.col(c,es[i],[0,1,0])==='Y').join('+')||'chấm';
const line=C.run(S,C.inv(X)),L2=C.run(line,C.inv(X)),dot=C.run(L2,C.inv(X));
console.log('chữ thập vàng, lùi dần:',pat(line),'|',pat(L2),'|',pat(dot));
ok('chữ thập không phá 2 tầng dưới',low(C.run(S,X),[-1,0]));
const SU="R U R' U R U2 R'",c=C.run(S,SU);ok('bước 6 giữ 2 tầng + chữ thập',low(c,[-1,0])&&pat(c)==='sau+trái+phải+trước');
console.log('bước 6 dời cạnh:',c.filter(q=>q.p[1]===1&&q.st.length===2).map(q=>q.home+'->'+q.p).join('  '));
for(const t of ['U','U2',"U'",'']){const d=C.run(c,t);console.log(' +'+t,'cạnh đúng:',d.filter(q=>q.p[1]===1&&q.st.length===2&&q.home===q.p.join()).map(q=>q.p).join(' ; '));}
const N="U R U' L' U R' U' L",d=C.run(S,N);ok('bước 7 giữ 2 tầng và 4 cạnh',low(d,[-1,0])&&d.filter(q=>q.p[1]===1&&q.st.length===2).every(q=>k([q])===k([S.find(s=>s.home===q.home)])));
console.log('bước 7 góc đứng yên:',d.filter(q=>q.p[1]===1&&q.st.length===3&&q.home===q.p.join()).map(q=>q.p).join(' ; '));
// bước 8: lật ngược (trắng ở trên), vàng ở đáy. thử mọi kiểu góc hợp lệ
const W=C.solved(C.WTOP),cor=[[1,-1,1],[1,-1,-1],[-1,-1,-1],[-1,-1,1]];let all=true,cnt=0;
for(let i=0;i<81;i++){const o=[i%3,(i/3|0)%3,(i/9|0)%3,(i/27|0)%3];if((o[0]+o[1]+o[2]+o[3])%3)continue;cnt++;
 let s=W;for(const t of o)s=C.run(s,rep(T,2*t)+" D");       // tạo thế
 for(let j=0;j<4;j++){let n=0;while(C.col(s,[1,-1,1],[0,-1,0])!=='Y'){s=C.run(s,rep(T,2));if(++n>2)break;}s=C.run(s,'D');}
 if(k(s)!==k(W))all=false;}
ok(`bước 8: thần chú 2 hoặc 4 lần mỗi góc, xoay đáy (${cnt} thế)`,all);
// thế "chấm": làm 1 lần ra chữ L NGƯỢC (trước+phải), phải xoay cả khối nửa vòng mới khớp hình
const flip="R U R' U R U2 R'";let found=null;
(function(){const g=[X,'U','U2',"U'"];let fr=[S],seen=new Set();for(let d=0;d<6&&!found;d++){const nx=[];for(const s of fr)for(const a of g){const t=C.run(s,a),p=k(t);if(seen.has(p))continue;seen.add(p);if(pat(t)==='chấm'){found=t;return;}nx.push(t);}fr=nx;}})();
const a1=C.run(found,X);console.log('từ chấm, làm 1 lần ->',pat(a1),'| làm liền lần 2 ->',pat(C.run(a1,X)));
const a2=C.run(a1,'U2');ok('chấm: làm 1, quay nửa vòng, làm 2 lần nữa -> chữ thập',pat(a1)==='phải+trước'&&pat(a2)==='sau+trái'&&pat(C.run(a2,X+' '+X))==='sau+trái+phải+trước');
module.exports={dot:found,L2,line,cross:C.run(line,X),afterDot:a1};
