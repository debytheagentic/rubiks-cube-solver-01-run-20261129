import{mkdirSync as M,readdirSync as R,readFileSync as A,writeFileSync as W}from'node:fs';import{join as J}from'node:path';
const F='URFDLB',IN=process.env.MAKEFUN_INPUT_DIR||'/input',OU=process.env.MAKEFUN_OUTPUT_DIR||'/output',
CF=[[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]],
EF=[[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]],
CC=['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'],EC=['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'],
B=[
[[3,0,1,2,4,5,6,7],[0,0,0,0,0,0,0,0],[3,0,1,2,4,5,6,7,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
[[4,1,2,0,7,5,6,3],[2,0,0,1,1,0,0,2],[8,1,2,3,11,5,6,7,4,9,10,0],[0,0,0,0,0,0,0,0,0,0,0,0]],
[[1,5,2,3,0,4,6,7],[1,2,0,0,2,1,0,0],[0,9,2,3,4,8,6,7,1,5,10,11],[0,1,0,0,0,1,0,0,1,1,0,0]],
[[0,1,2,3,5,6,7,4],[0,0,0,0,0,0,0,0],[0,1,2,3,5,6,7,4,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
[[0,2,6,3,4,1,5,7],[0,1,2,0,0,2,1,0],[0,1,10,3,4,5,9,7,8,2,6,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
[[0,1,3,7,4,5,2,6],[0,0,1,2,0,0,2,1],[0,1,2,11,4,5,6,10,8,9,3,7],[0,0,0,1,0,0,0,1,0,0,1,1]]];
const CP=(c,b)=>{let p=[],q=[];for(let t=0;t<8;t++){let f=b[0][t];p[t]=c.cp[f];q[t]=(c.co[f]+b[1][t])%3}c.cp=p;c.co=q},
EP=(c,b)=>{let p=[],q=[];for(let t=0;t<12;t++){let f=b[2][t];p[t]=c.ep[f];q[t]=(c.eo[f]+b[3][t])%2}c.ep=p;c.eo=q},
TR=(c,m)=>{let b=B[m/3|0];for(let k=0;k<=m%3;k++){CP(c,b);EP(c,b)}},
CPY=c=>({cp:c.cp.slice(),co:c.co.slice(),ep:c.ep.slice(),eo:c.eo.slice()}),
OK=c=>{for(let i=0;i<8;i++)if(c.cp[i]!=i||c.co[i])return 0;for(let i=0;i<12;i++)if(c.ep[i]!=i||c.eo[i])return 0;return 1};
function PA(s){
if(typeof s!='string'||s.length!=54)return null;
for(let i=0;i<6;i++)if(s[9*i+4]!=F[i])return null;
let c={cp:[],co:[],ep:[],eo:[]},u=new Set,v=new Set,i,o,k,a,b;
for(i=0;i<8;i++){o=0;while(o<3&&s[CF[i][o]]!='U'&&s[CF[i][o]]!='D')o++;if(o>2)return null;
k=CC.findIndex(z=>z[0]==s[CF[i][o]]&&z[1]==s[CF[i][(o+1)%3]]&&z[2]==s[CF[i][(o+2)%3]]);
if(k<0||u.has(k))return null;u.add(k);c.cp[i]=k;c.co[i]=o}
for(i=0;i<12;i++){a=s[EF[i][0]];b=s[EF[i][1]];k=EC.findIndex(z=>z[0]==a&&z[1]==b);o=0;
if(k<0){k=EC.findIndex(z=>z[0]==b&&z[1]==a);o=1}if(k<0||v.has(k))return null;v.add(k);c.ep[i]=k;c.eo[i]=o}
return c}
const NK=(n,k)=>{if(n<k)return 0;if(k>n/2)k=n-k;let s=1;for(let i=n,j=1;i!=n-k;i--,j++){s*=i;s/=j}return s},
FA=n=>{let r=1;for(let i=2;i<=n;i++)r*=i;return r},
RL=(a,l,r)=>{let t=a[l];for(let i=l;i<r;i++)a[i]=a[i+1];a[r]=t},
RR=(a,l,r)=>{let t=a[r];for(let i=r;i>l;i--)a[i]=a[i-1];a[l]=t};
function PI(co,s,e,fe){
let mo=e-s,mb=FA(mo+1),ma=co?7:11,nm=co?'cp':'ep',our=new Array(mo+1).fill(0);
return{set(c,x){let i;for(i=0;i<=mo;i++)our[i]=i+s;let b=x%mb,a=x/mb|0,p=c[nm];
for(i=0;i<=ma;i++)p[i]=-1;
for(let j=1;j<=mo;j++){let k=b%(j+1);b=b/(j+1)|0;while(k>0){RR(our,0,j);k--}}
let y=mo;
if(fe){for(let j=0;j<=ma;j++){let v=NK(ma-j,y+1);if(a-v>=0){p[j]=our[mo-y];a-=v;y--}}}
else{for(let j=ma;j>=0;j--){let v=NK(j,y+1);if(a-v>=0){p[j]=our[y];a-=v;y--}}}},
get(c){let p=c[nm],i;for(i=0;i<=mo;i++)our[i]=-1;let a=0,b=0,y=0;
if(fe){for(let j=ma;j>=0;j--)if(s<=p[j]&&p[j]<=e){a+=NK(ma-j,y+1);our[mo-y]=p[j];y++}}
else{for(let j=0;j<=ma;j++)if(s<=p[j]&&p[j]<=e){a+=NK(j,y+1);our[y]=p[j];y++}}
for(let j=mo;j>=0;j--){let k=0;while(our[j]!=s+j){RL(our,0,j);k++}b=(j+1)*b+k}
return a*mb+b}}}
const C={
tw:{set(c,t){let p=0;for(let i=6;i>=0;i--){let o=t%3;t=t/3|0;c.co[i]=o;p+=o}c.co[7]=(3-p%3)%3},get(c){let v=0;for(let i=0;i<=6;i++)v=3*v+c.co[i];return v}},
fl:{set(c,f){let p=0;for(let i=10;i>=0;i--){let o=f%2;f=f/2|0;c.eo[i]=o;p+=o}c.eo[11]=(2-p%2)%2},get(c){let v=0;for(let i=0;i<=10;i++)v=2*v+c.eo[i];return v}},
uf:PI(1,0,5,0),uu:PI(0,0,2,0),ub:PI(0,3,5,0),ud:PI(0,0,5,0),fr:PI(0,8,11,1)},
PTY=c=>{let s=0;for(let i=7;i>=1;i--)for(let j=i-1;j>=0;j--)if(c.cp[j]>c.cp[i])s++;return s%2},
NS1=495,NS2=24,NUF=20160,NUD=20160,M2=[0,1,2,4,7,9,10,11,13,16],
IN2=new Uint8Array(18),PM=new Uint8Array(36);
for(const m of M2)IN2[m]=1;
{const q=[1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1];for(let m=0;m<18;m++){PM[m]=q[m];PM[18+m]=1-q[m]}}
const N1=[],N2A=[];
for(let l=0;l<7;l++){const a=[];for(let f=0;f<6;f++)if(l==6||(f!=l&&f!=l-3))for(let p=0;p<3;p++)a.push(f*3+p);N1.push(Int8Array.from(a));
N2A.push(Int8Array.from(M2.filter(m=>l==6||((m/3|0)!=l&&(m/3|0)!=l-3))))}
const T={};
function MT(cn,co,sz){const tb=new Int32Array(sz*18),c={cp:[0,1,2,3,4,5,6,7],co:[0,0,0,0,0,0,0,0],ep:[0,1,2,3,4,5,6,7,8,9,10,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0]};
for(let i=0;i<sz;i++){co.set(c,i);
for(let j=0;j<6;j++){for(let k=0;k<3;k++){(cn?CP:EP)(c,B[j]);tb[i*18+j*3+k]=co.get(c)}(cn?CP:EP)(c,B[j])}}
return tb}
function PT(sz,mv,nx){const tb=new Uint8Array(sz).fill(255);tb[0]=0;
for(let d=0,n=1;n<sz;d++)for(let i=0;i<sz;i++)if(tb[i]==d)for(let k=0;k<mv.length;k++){const j=nx(i,mv[k]);if(tb[j]==255){tb[j]=d+1;n++}}
return tb}
function INI(){
T.fl=MT(0,C.fl,2048);T.tw=MT(1,C.tw,2187);T.fr=MT(0,C.fr,11880);T.uf=MT(1,C.uf,NUF);T.ud=MT(0,C.ud,NUD);T.uu=MT(0,C.uu,1320);T.ub=MT(0,C.ub,1320);
T.mg=new Int32Array(336*336);
const a={cp:[0,1,2,3,4,5,6,7],co:[0,0,0,0,0,0,0,0],ep:[],eo:[]},b={cp:[0,1,2,3,4,5,6,7],co:[0,0,0,0,0,0,0,0],ep:[],eo:[]};
for(let x=0;x<336;x++)for(let y=0;y<336;y++){C.uu.set(a,x);C.ub.set(b,y);let v=0;
for(let i=0;i<8;i++)if(a.ep[i]!=-1){if(b.ep[i]!=-1){v=-1;break}b.ep[i]=a.ep[i]}
T.mg[x*336+y]=v==-1?-1:C.ud.get(b)}
T.sl=new Int16Array(NS1*18);
for(let s=0;s<NS1;s++)for(let m=0;m<18;m++)T.sl[s*18+m]=T.fr[s*24*18+m]/24|0;
const al=[];for(let m=0;m<18;m++)al.push(m);
T.sf=PT(NS1*2048,al,(i,m)=>T.fl[(i/NS1|0)*18+m]*NS1+(T.fr[(i%NS1)*24*18+m]/24|0));
T.st=PT(NS1*2187,al,(i,m)=>T.tw[(i/NS1|0)*18+m]*NS1+(T.fr[(i%NS1)*24*18+m]/24|0));
T.sd=PT(NS2*NUD*2,M2,(i,m)=>(T.ud[(i/2/NS2|0)*18+m]*NS2+T.fr[(i/2|0)%NS2*18+m])*2+PM[(i%2)*18+m]);
T.su=PT(NS2*NUF*2,M2,(i,m)=>(T.uf[(i/2/NS2|0)*18+m]*NS2+T.fr[(i/2|0)%NS2*18+m])*2+PM[(i%2)*18+m]);
}
function SR(cb,ml,nd,ft,stp){
const f0=C.fl.get(cb),t0=C.tw.get(cb),r0=C.fr.get(cb),s0=r0/24|0,p0=PTY(cb),y0=C.uf.get(cb),a0=C.uu.get(cb),b0=C.ub.get(cb),
P=new Int8Array(64),{sf:Sf,st:St,fl:Fl,tw:Tw,fr:Fr,uf:Uf,ud:Ud,uu:Uu,ub:Ub,sd:Sd,su:Su}=T;
let best=null,bl=ml+1,sp=0,stop=0;
function p2(dp,tg,x,y,z,p,ls){
if(++sp>nd){stop=1;return 0}
const a=Sd[(NS2*x+z)*2+p],b=Su[(NS2*y+z)*2+p],h=a>b?a:b;
if(tg==0)return h==0;
if(h>tg||dp+h>=bl)return 0;
const nx=N2A[ls];
for(let k=0;k<nx.length;k++){const m=nx[k];P[dp]=m;
if(p2(dp+1,tg-1,Ud[x*18+m],Uf[y*18+m],Fr[z*18+m],PM[p*18+m],m/3|0))return 1;
if(stop)return 0}
return 0}
function S1(l){
let y=y0,z=r0,p=p0,a=a0,b=b0;
for(let i=0;i<l;i++){const m=P[i];y=Uf[y*18+m];z=Fr[z*18+m];p=PM[p*18+m];a=Uu[a*18+m];b=Ub[b*18+m]}
const x=T.mg[a*336+b],ls=l==0?6:P[l-1]/3|0,u=Sd[(NS2*x+z)*2+p],v=Su[(NS2*y+z)*2+p],mn=u>v?u:v;
for(let d=mn;l+d<bl;d++){if(p2(l,d,x,y,z,p,ls)){best=Array.from(P.subarray(0,l+d));bl=l+d;if(ft||bl<=stp)stop=1;return}
if(stop)return}}
function p1(dp,tg,f,t,s,ls){
if(++sp>nd){stop=1;return}
const a=Sf[NS1*f+s],b=St[NS1*t+s],h=a>b?a:b;
if(tg==0){if(h==0&&(dp==0||!IN2[P[dp-1]]))S1(dp);return}
if(h>tg||dp+h>=bl)return;
const nx=N1[ls];
for(let k=0;k<nx.length;k++){const m=nx[k];P[dp]=m;
p1(dp+1,tg-1,Fl[f*18+m],Tw[t*18+m],T.sl[s*18+m],m/3|0);
if(stop)return}}
for(let l=0;l<bl&&!stop;l++)p1(0,l,f0,t0,s0,6);
return{moves:best,nodes:sp<nd?sp:nd}}
const XP=[53,52,51,50,49,48,47,46,45,11,14,17,10,13,16,9,12,15,0,1,2,3,4,5,6,7,8,18,19,20,21,22,23,24,25,26,42,39,36,43,40,37,44,41,38,35,34,33,32,31,30,29,28,27],
XR=[5,1,0,2,4,3],XM=[2,1,3,5,4,0],
ZP=[42,39,36,43,40,37,44,41,38,6,3,0,7,4,1,8,5,2,24,21,18,25,22,19,26,23,20,15,12,9,16,13,10,17,14,11,33,30,27,34,31,28,35,32,29,47,50,53,46,49,52,45,48,51],
ZR=[4,0,2,1,3,5],ZM=[1,3,2,4,0,5],
VW=[{p:0},{v:1},{p:XP,r:XR,m:XM},{p:ZP,r:ZR,m:ZM,ab:19}],
RT=(s,p,r)=>{const o=[];for(let i=0;i<54;i++)o[p[i]]=F[r[F.indexOf(s[i])]];return o.join('')},
IV=c=>{const d={cp:[],co:[],ep:[],eo:[]};for(let i=0;i<8;i++){d.cp[c.cp[i]]=i;d.co[c.cp[i]]=(3-c.co[i])%3}for(let i=0;i<12;i++){d.ep[c.ep[i]]=i;d.eo[c.ep[i]]=c.eo[i]}return d},
IM=m=>m-m%3+(2-m%3)%3,
RS=5e6,PL=3e8;
let pool=PL;
function AN(tx,bg,sp0,lim){
const c=PA(tx);if(!c)return[];
let best=null,us=0;
for(let v=0;v<VW.length;v++){
if(best&&best.length<=sp0)break;
const w=VW[v];
if(best&&w.ab!==undefined&&best.length<=w.ab)continue;
let rc,cd;
if(w.v)rc=IV(c);else if(!w.p)rc=c;else{rc=PA(RT(tx,w.p,w.r));if(!rc)continue}
const r=SR(rc,22,Math.max(0,Math.min(bg[v],lim-us)),0,sp0);
us+=r.nodes;pool-=r.nodes;
if(!r.moves)continue;
if(w.v){const n=r.moves.length;cd=[];for(let i=0;i<n;i++)cd[i]=IM(r.moves[n-1-i])}
else if(!w.p)cd=r.moves;
else{cd=[];for(let i=0;i<r.moves.length;i++)cd[i]=w.m[r.moves[i]/3|0]*3+r.moves[i]%3}
if(best&&cd.length>=best.length)continue;
const ck=CPY(c);for(const m of cd)TR(ck,m);
if(OK(ck))best=cd}
return best||[]}
INI();
const ids=R(IN,{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name).sort();
for(let k=0;k<ids.length;k++){
const id=ids[k],tx=A(J(IN,id,'cube.txt'),'utf8').trim(),fu=RS*(ids.length-1-k);
let mv=AN(tx,[11e6,6e6,7e6,21e6],16,pool-fu-RS);
if(!mv.length){const c=PA(tx);if(c){const r=SR(c,30,Math.min(4e7,Math.max(RS,pool-fu)),1,0);pool-=r.nodes;mv=r.moves||[]}}
M(J(OU,id),{recursive:true});
W(J(OU,id,'solution.txt'),mv.map(m=>F[m/3|0]+['','2',"'"][m%3]).join(' ')+'\n')}
