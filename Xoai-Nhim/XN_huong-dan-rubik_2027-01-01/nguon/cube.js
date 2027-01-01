// Khối Rubik mô phỏng thật: x = phải, y = trên, z = trước mặt
const COL={Y:'#FFD21F',W:'#FFFFFF',G:'#22A550',B:'#1F6FD6',R:'#E0302D',O:'#FF8A1C',N:'#C9C3BA'};
const V=[-1,0,1];
const FACES={U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1],R:[1,0,0],L:[-1,0,0]};
// vàng ở trên, xanh lá trước mặt -> cam bên phải (cách tô màu chuẩn)
const YTOP={U:'Y',D:'W',F:'G',B:'B',R:'O',L:'R'};
const WTOP={U:'W',D:'Y',F:'G',B:'B',R:'R',L:'O'};
function solved(s=YTOP){const c=[];for(const x of V)for(const y of V)for(const z of V){const st=[];
 for(const f in FACES){const n=FACES[f];if(n[0]*x+n[1]*y+n[2]*z===1)st.push({n:[...n],c:s[f]});}
 c.push({p:[x,y,z],home:[x,y,z].join(),st});}return c;}
const MV={R:[0,1,-1],L:[0,-1,1],U:[1,1,-1],D:[1,-1,1],F:[2,1,-1],B:[2,-1,1]};
function rot(v,ax,a){const c=Math.cos(a),s=Math.sin(a),[x,y,z]=v;
 return ax===0?[x,y*c-z*s,y*s+z*c]:ax===1?[x*c+z*s,y,-x*s+z*c]:[x*c-y*s,x*s+y*c,z];}
function turn(cube,m){let[ax,l,d]=MV[m[0]];let k=m[1]==="'"?-1:m[1]==='2'?2:1;const r=v=>rot(v,ax,d*k*Math.PI/2).map(Math.round).map(t=>t+0);
 return cube.map(q=>q.p[ax]===l?{...q,p:r(q.p),st:q.st.map(s=>({n:r(s.n),c:s.c}))}:q);}
const run=(c,a)=>a.trim().split(/\s+/).filter(Boolean).reduce(turn,c);
const inv=a=>a.trim().split(/\s+/).reverse().map(m=>m[1]==="'"?m[0]:m[1]==='2'?m:m+"'").join(' ');
const key=c=>c.map(q=>q.home+'@'+q.p+':'+q.st.map(s=>s.c+s.n.map(t=>t+0)).sort()).sort().join('|');
const at=(c,p)=>c.find(q=>q.p.join()===p.join());
const col=(c,p,n)=>at(c,p).st.find(s=>s.n.join()===n.join()).c;
// ---- vẽ ----
const YAW=-0.56,PIT=0.5;
function proj(v,S){const a=rot(rot(v,1,YAW),0,PIT);return[a[0]*S,-a[1]*S,a[2]];}
const P=(pts,S)=>pts.map(p=>proj(p,S).slice(0,2).map(t=>t.toFixed(1)).join()).join(' ');
function quad(c,n,h,off){const ax=n.findIndex(t=>t!==0),[a,b]=[0,1,2].filter(t=>t!==ax);
 return[[-h,-h],[h,-h],[h,h],[-h,h]].map(([i,j])=>{const v=[...c];v[ax]+=n[ax]*off;v[a]+=i;v[b]+=j;return v;});}
// opt: move (đang xoay dở), ang, S, mask(q)->true để tô xám
function draw(cube,{move,ang=.42,S=60,mask,arrow}={}){
 let o='';const m=move&&MV[move[0]],sg=move&&move[1]==="'"?-1:1,th=m?m[2]*sg*ang:0;
 const depth=q=>proj(q.p,1)[2];let list=[...cube];
 const sl=m?(q=>q.p[m[0]]*(proj([0,1,2].map(i=>i===m[0]?1:0),1)[2]>0?1:-1)):()=>0;
 const mov=q=>m&&q.p[m[0]]===m[1];
 const rp=(v,q)=>mov(q)?rot(v,m[0],th):v;
 list.sort((a,b)=>sl(a)-sl(b)||proj(rp(a.p,a),1)[2]-proj(rp(b.p,b),1)[2]);
 for(const q of list){
  const fs=Object.values(FACES).filter(n=>proj(rp(n,q),1)[2]>0.001);
  for(const n of fs)o+=`<polygon points="${P(quad(q.p,n,.5,.5).map(v=>rp(v,q)),S)}" fill="#2B2422" stroke="#2B2422" stroke-width="${S*.05}" stroke-linejoin="round"/>`;
  for(const s of q.st)if(proj(rp(s.n,q),1)[2]>0.001){const c=mask&&mask(q,s)?COL.N:COL[s.c];
   o+=`<polygon points="${P(quad(q.p,s.n,.365,.505).map(v=>rp(v,q)),S)}" fill="${c}" stroke="${c}" stroke-width="${S*.1}" stroke-linejoin="round"/>`;}
 }
 if(move&&arrow!==false)o+=arrowFor(move,S);return o;}
function arrowFor(move,S){ // mũi tên bám trên mặt khối
 const pts=[];const b=move[1]==="'";
 if(move[0]==='R')for(let i=0;i<=20;i++){pts.push([1,-1.35+2.7*i/20,1.95]);}
 if(move[0]==='U')for(let i=0;i<=20;i++){pts.push([1.35-2.7*i/20,1,1.95]);}
 if(move[0]==='F')for(let i=0;i<=30;i++){const t=(215-250*i/30)*Math.PI/180;pts.push([1.05*Math.cos(t),1.05*Math.sin(t),1.75]);}
 if(b)pts.reverse();
 const q=pts.map(p=>proj(p,S));const e=q[q.length-1],f=q[q.length-4];const a=Math.atan2(e[1]-f[1],e[0]-f[0]),h=S*.62;
 const base=q[q.length-1-(move[0]==='F'?4:3)];
 const line=q.slice(0,q.length-(move[0]==='F'?4:3)).map(p=>p.slice(0,2).map(t=>t.toFixed(1)).join()).join(' ');
 const tip=[e[0]+Math.cos(a)*S*.2,e[1]+Math.sin(a)*S*.2],B=[tip[0]-Math.cos(a)*h*1.15,tip[1]-Math.sin(a)*h*1.15];
 const tri=[tip,[B[0]-Math.sin(a)*h*.72,B[1]+Math.cos(a)*h*.72],[B[0]+Math.sin(a)*h*.72,B[1]-Math.cos(a)*h*.72]].map(p=>p.map(t=>t.toFixed(1)).join()).join(' ');
 const L=(c,w,t)=>`<polyline points="${line}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><polygon points="${tri}" fill="${c}" stroke="${c}" stroke-width="${t}" stroke-linejoin="round"/>`;
 return L('#fff',S*.56,S*.34)+L('#C2187A',S*.32,S*.1);}
// nhìn thẳng từ trên xuống: chỉ tô vàng / xám
function top(cube,S=44){let o=`<rect x="${-1.6*S}" y="${-1.6*S}" width="${3.2*S}" height="${3.2*S}" rx="${S*.22}" fill="#2B2422"/>`;
 for(const q of cube)if(q.p[1]===1){const y=q.st.find(s=>s.n[1]===1).c==='Y',edge=q.p[0]===0||q.p[2]===0;
  o+=`<rect x="${(q.p[0]-.43)*S}" y="${(q.p[2]-.43)*S}" width="${.86*S}" height="${.86*S}" rx="${S*.14}" fill="${y&&edge?COL.Y:COL.N}"/>`;}return o;}
module.exports={COL,solved,run,inv,key,at,col,turn,draw,top,YTOP,WTOP,proj};
