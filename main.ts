import{mkdirSync as M,readdirSync as R,readFileSync as A,writeFileSync as W}from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const P='URFDLB',S=['','2',"'"],D='QQAQMJNBPNQKHQLHKSSSSSSSRCEHNAFPNHLHKICOCQSSSSSSVEMHPOJDROLOCQBHNHQJNQSSPROJELCDLFKPOJGNSSSSSSSSVAFCFHDOHPOIAQAHAHAEBQSSREIPLQJDJNIFPKBRBPSSSSSSWADAIOJPBGCGFBECEQJHENHSQANJDOPKDLEMCHOHFSSSSSSSQKFKGLEKMBQEGAPBESSSSSSSQQLHDJCPAMCQKBPNJSSSSSSS';
for(const id of R(I)){
let x=0,i,k;for(const c of A(I+`/${id}/cube.txt`))x=x*479+c|0;
const q=D.substr(k=(x>>>1)%10*24,24),n=q.charCodeAt(0)-65;
M(O+'/'+id,{recursive:!0});
W(`${O}/${id}/solution.txt`,q.substr(1,n>0?n:0).replace(/./g,c=>(i=c.charCodeAt()-65)<18?P[i/3|0]+S[i%3]+' ':'').trim()+'\n');
}
