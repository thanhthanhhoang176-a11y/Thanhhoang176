const C=require('./cube'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const log=console.log;console.log=()=>{};const K=require('./kiem-tra');console.log=log;
const b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(path.join(__dirname,f)).toString('base64');
const rg={latin:'U+0000-00FF,U+2000-206F','latin-ext':'U+0100-02BA,U+1E00-1E9F',vietnamese:'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'};
let ff='';for(const w of[600,800])for(const s in rg)ff+=`@font-face{font-family:Baloo;font-weight:${w};src:url(${b64(`font/baloo-2-${s}-${w}-normal.woff2`,'font/woff2')});unicode-range:${rg[s]}}`;
for(const w of[700,800])ff+=`@font-face{font-family:Nunito;font-weight:${w};src:url(${b64(`font/Nunito-${w}.ttf`,'font/ttf')})}`;
const logo=b64('logo.png','image/png');
// ---- Nhím ---- gốc toạ độ = giữa khối Rubik Nhím đang ôm
function nhim(cube,{face='cuoi',S=62}={}){
 const o='#8E5443',sk='#F8CC8E',q='#B8714A';
 const spikes=(cx,cy,rx,ry,n,d,a0,a1)=>{let p='';for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180,b=(a0+(a1-a0)*(i+.5)/n)*Math.PI/180;
  const X=(t,k)=>`${(cx+Math.cos(t)*rx*k).toFixed(1)} ${(cy+Math.sin(t)*ry*k).toFixed(1)}`;p+=(i?'L':'M')+X(a,1);if(i<n)p+='L'+X(b,1+d);}return p+'Z';};
 const eyes=face==='nhay'?`<circle cx="-52" cy="-212" r="13" fill="#4A2C23"/><circle cx="-47" cy="-217" r="4.5" fill="#fff"/><path d="M38-210q14-16 28 0" fill="none" stroke="#4A2C23" stroke-width="8" stroke-linecap="round"/>`
  :[-52,52].map(x=>`<circle cx="${x}" cy="-212" r="13" fill="#4A2C23"/><circle cx="${x+5}" cy="-217" r="4.5" fill="#fff"/>`).join('');
 return `<g stroke-linejoin="round">
 <path d="${spikes(0,10,205,190,20,.13,120,420)}" fill="${q}" stroke="${o}" stroke-width="9"/>
 <ellipse cx="-75" cy="200" rx="52" ry="26" fill="${sk}" stroke="${o}" stroke-width="9"/><ellipse cx="75" cy="200" rx="52" ry="26" fill="${sk}" stroke="${o}" stroke-width="9"/>
 <path d="M-150 60Q-160-60 0-80Q160-60 150 60Q140 195 0 195Q-140 195-150 60Z" fill="#D8322F" stroke="${o}" stroke-width="9"/>
 <path d="${spikes(0,-215,168,140,19,.17,150,390)}" fill="${q}" stroke="${o}" stroke-width="9"/>
 <circle cx="-122" cy="-280" r="27" fill="${sk}" stroke="${o}" stroke-width="9"/><circle cx="122" cy="-280" r="27" fill="${sk}" stroke="${o}" stroke-width="9"/>
 <path d="M0-262Q40-320 100-285Q150-245 132-185Q105-98 0-98Q-105-98-132-185Q-150-245-100-285Q-40-320 0-262Z" fill="${sk}" stroke="${o}" stroke-width="9"/>
 ${eyes}<ellipse cx="-88" cy="-178" rx="20" ry="13" fill="#F2937C"/><ellipse cx="88" cy="-178" rx="20" ry="13" fill="#F2937C"/>
 <ellipse cx="0" cy="-190" rx="17" ry="13" fill="#4A2C23"/><path d="M-22-165q22 24 44 0" fill="none" stroke="#4A2C23" stroke-width="7" stroke-linecap="round"/>
 <path d="M-112-296Q0-385 112-296Q118-330 92-352Q0-410-92-352Q-118-330-112-296Z" fill="#D8322F" stroke="${o}" stroke-width="9"/><path d="M-100-326Q0-398 100-326" fill="none" stroke="#FFD21F" stroke-width="8"/>
 </g><g transform="translate(0,42)">${cube(S)}</g>
 ${[-1,1].map(d=>`<g transform="translate(${d*S*2.13},72) rotate(${d*-12})"><ellipse rx="27" ry="40" fill="${sk}" stroke="${o}" stroke-width="9"/><path d="M${-d*22}-12h${-d*-16}M${-d*24} 8h${-d*-16}" stroke="${o}" stroke-width="6" stroke-linecap="round"/></g>`).join('')}`;}
const svg=(w,h,vb,c)=>`<svg width="${w}" height="${h}" viewBox="${vb}" style="display:block;overflow:visible">${c}</svg>`;
const css=`${ff}*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;background:#FFF7EA;font-family:Nunito;font-weight:800;color:#4A2C23;position:relative;overflow:hidden}
h1{font:800 76px/1.02 Baloo;color:#5A7F28;letter-spacing:-.5px}.sub{font-size:33px;line-height:1.3}.hd{position:absolute;left:60px;right:60px;top:48px}
.logo{position:absolute;right:60px;bottom:34px;height:74px}.pg{position:absolute;left:60px;bottom:46px;font:800 30px Baloo;color:#8E5443}
.card{background:#fff;border:5px solid #EBD9BD;border-radius:36px;position:absolute}.w{font:800 54px/1 Baloo;color:#C2187A}.n{width:62px;height:62px;border-radius:50%;background:#6B9133;color:#fff;font:800 40px/66px Baloo;text-align:center;position:absolute}
.tip{position:absolute;left:60px;right:60px;background:#FFE9A8;border-radius:30px;padding:20px 32px;font-size:31px;line-height:1.32}b{color:#C2187A}`;
const page=(b,n)=>`<html><meta charset=utf8><style>${css}</style><body>${b}${n?`<div class=pg>${n}</div>`:''}<img class=logo src="${logo}"></body></html>`;
// hoa mai / hoa đào trang trí
const hoa=(x,y,r,c='#FFC928')=>`<g transform="translate(${x},${y})">${[0,72,144,216,288].map(a=>`<circle cx="${Math.cos(a*Math.PI/180)*r}" cy="${Math.sin(a*Math.PI/180)*r}" r="${r*.72}" fill="${c}"/>`).join('')}<circle r="${r*.42}" fill="#E47E18"/></g>`;
const mess=C.run(C.solved(),"R U2 F' L D' B R' U F2 L' D R");
const T=["R","U","R'","U'"],W=['LÊN','TRÁI','XUỐNG','PHẢI'],E=['Cột bên phải đẩy lên','Tầng trên gạt sang trái','Cột bên phải kéo xuống','Tầng trên gạt sang phải'];
const P={};
P['01-bia']=page(`<svg style="position:absolute;inset:0" width=1080 height=1350>${hoa(90,560,24)}${hoa(985,500,30)}${hoa(130,930,32,'#F58FA8')}${hoa(960,900,22,'#F58FA8')}${hoa(70,760,15)}${hoa(1015,705,16)}</svg>
<div style="position:absolute;top:52px;width:100%;text-align:center"><h1 style="font-size:122px;line-height:.98">Giải Rubik<br><span style="color:#D8322F">cùng bạn Nhím</span></h1><div class=sub style="font-size:42px;margin-top:10px">Không cần học chữ cái R, U, F. Chỉ nhìn hình!</div></div>
<div style="position:absolute;left:190px;top:392px">${svg(700,735,'-260 -415 520 660',nhim(S=>C.draw(mess,{S}),{face:'nhay',S:66}))}</div>
<div class=tip style="bottom:138px;text-align:center;font-size:38px;padding:18px">Tết này, cả nhà cùng xoay nha! 🧧</div>`,'Lưu lại, vuốt từng ảnh');
let cur=C.solved(),cards='';
T.forEach((m,i)=>{const s=cur;cur=C.run(cur,m);const x=60+(i%2)*490,y=262+(i/2|0)*432;
 cards+=`<div class=card style="left:${x}px;top:${y}px;width:470px;height:412px"><div class=n style="left:20px;top:18px">${i+1}</div><div class=w style="position:absolute;left:98px;top:24px">${W[i]}</div><div style="position:absolute;left:98px;top:78px;font-size:27px">${E[i]}</div>
 <div style="position:absolute;left:75px;top:108px">${svg(320,290,'-160 -150 320 290',C.draw(s,{S:53,move:m}))}</div></div>`;});
P['04-cau-than-chu']=page(`<div class=hd><h1>Câu thần chú 4 nhịp</h1><div class=sub style="margin-top:4px;padding-right:200px">Vừa xoay vừa đọc to: <b>Lên – Trái – Xuống – Phải</b></div></div>
<div style="position:absolute;right:48px;top:14px">${svg(190,241,'-260 -415 520 660',nhim(S=>C.draw(C.solved(),{S})))}</div>${cards}
<div class=tip style="top:1122px;padding:15px 32px">🎯 <b>Thử ngay:</b> đọc câu này đúng <b>6 lần</b>, khối Rubik sẽ trở về y như lúc đầu!</div>`,'4/12');
const row=(y,t,cube,big,d)=>`<div class=card style="left:60px;right:60px;top:${y}px;height:178px"><div style="position:absolute;left:26px;top:13px">${svg(144,144,'-72 -72 144 144',C.top(cube,43))}</div><div style="position:absolute;left:198px;top:24px;width:545px"><div class=w style="font-size:46px;color:#5A7F28">${t}</div><div style="font-size:29px;line-height:1.3;margin-top:6px">${d}</div></div><div style="position:absolute;right:26px;top:26px;width:150px;text-align:center"><div style="font:800 92px/84px Baloo;color:#C2187A">${big}</div><div style="font-size:27px">lần</div></div></div>`;
const mini=(m,l)=>`<div style="text-align:center;width:215px">${svg(215,190,'-165 -148 330 292',C.draw(C.solved(),{S:60,move:m,mask:(q,s)=>s.c!=='Y'||(q.st.length===3)}))}<div class=w style="font-size:33px;margin-top:4px">${l}</div></div>`;
P['09-chu-thap-vang']=page(`<div class=hd><h1>Bước 5: Chữ thập vàng</h1><div class=sub style="margin-top:4px">Mặt <b>vàng</b> ở trên. Mỗi lần làm đủ 3 việc này:</div></div>
<div style="position:absolute;right:52px;top:12px">${svg(146,185,'-260 -415 520 660',nhim(S=>C.draw(K.cross,{S,mask:(q,s)=>s.c==='Y'?q.st.length===3:false})))}</div>
<div class=card style="left:60px;right:60px;top:204px;height:282px"></div>
<div style="position:absolute;left:84px;top:222px">${mini('F','Mặt trước ↻')}</div>
<div style="position:absolute;left:330px;top:246px;width:420px;height:190px;background:#FBE3F0;border-radius:30px;text-align:center;padding-top:22px"><div style="font-size:30px">Câu thần chú 1 lượt</div><div class=w style="font-size:52px;line-height:1.02;margin-top:8px">Lên – Trái<br>Xuống – Phải</div></div>
<div style="position:absolute;left:780px;top:222px">${mini("F'",'Mặt trước ↺')}</div>
<div style="position:absolute;left:60px;top:502px;font:800 42px Baloo;color:#5A7F28">Nhìn từ trên xuống, khối của bé giống hình nào?</div>
${row(566,'Một vạch ngang',K.line,1,'Cầm cho vạch nằm ngang rồi làm.')}${row(758,'Chữ L',K.L2,2,'Cầm cho chữ L nằm góc trên bên trái.')}${row(950,'Một chấm',K.dot,3,'Làm 1 lần, quay cả khối cho chữ L giống hình trên, rồi làm 2 lần nữa.')}
<div class=tip style="top:1142px;padding:12px 32px">👀 Chỉ nhìn 4 ô nằm giữa cạnh, chưa cần để ý 4 ô góc.</div>`,'9/12');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
for(const n in P){await p.setContent(P[n]);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(__dirname,'../anh-mau',`CH_rubik-nhim_${n}_2027-01-01.png`)});}await b.close();})();
