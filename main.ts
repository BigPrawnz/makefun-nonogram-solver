import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
function solve(rows,cols){
 const H=rows.length,W=cols.length,L=H+W;
 function autom(g){
  const z=[],o=[],gap=[];let s=0;
  for(let k=0;k<g.length;k++){gap.push(s);z[s]=s;o[s]=s+1;for(let j=1;j<=g[k];j++){let t=s+j;z[t]=-1;o[t]=j<g[k]?t+1:-1;}z[s+g[k]]=s+g[k]+1;s+=g[k]+1;}
  z[s]=s;o[s]=-1;
  return {z,o,n:s+1,accept:g.length?[s,s-1]:[s]};
 }
 const aa=[...rows,...cols].map(autom), positions=aa.map((a,i)=>Array.from({length:i<H?W:H},(_,j)=>i<H?i*W+j:j*W+i-H)); 
 const weights=Array.from({length:L},(_,i)=>new Float64Array(positions[i].length));
 const F=new Float64Array((Math.max(H,W)+1)*Math.max(...aa.map(a=>a.n))), B=new Float64Array(F.length);
 let nodes=0, timed=false;
 function visit(g,initial){
  if(nodes>=12000){timed=true;return null;}nodes++;
  const q=initial.slice(),inQ=new Uint8Array(L);for(const i of q)inQ[i]=1;
  for(let head=0;head<q.length;head++){
   const i=q[head];inQ[i]=0;const p=positions[i],a=aa[i],n=a.n,l=p.length,end=l*n,ws=weights[i];F.fill(0,0,end+n);B.fill(0,0,end+n);F[0]=1;
   for(let j=0;j<l;j++){const m=g[p[j]],x=j*n,y=x+n;for(let s=0;s<n;s++){const f=F[x+s];if(!f)continue;if((m&1)&&a.z[s]>=0)F[y+a.z[s]]+=f;if((m&2)&&a.o[s]>=0)F[y+a.o[s]]+=f;}}
   let total=0;for(const t of a.accept){total+=F[end+t];B[end+t]=1;}if(!total)return null;
   for(let j=l-1;j>=0;j--){const m=g[p[j]],x=j*n,y=x+n;let v=0,w=0;for(let s=0;s<n;s++){const b0=(m&1)&&a.z[s]>=0?B[y+a.z[s]]:0,b1=(m&2)&&a.o[s]>=0?B[y+a.o[s]]:0;B[x+s]=b0+b1;v+=F[x+s]*b0;w+=F[x+s]*b1;}
    ws[j]=w/total;
    if(m===3&&(!v||!w)){g[p[j]]=w?2:1;const other=i<H?H+j:j;if(!inQ[other]){inQ[other]=1;q.push(other);}}
   }
  }
  let pos=-1,best=Infinity,first=0;
  for(let k=0;k<g.length;k++)if(g[k]===3){const r=(k/W)|0,c=k%W,x=weights[r][c],y=weights[H+c][r],v=x*y,w=(1-x)*(1-y),score=Math.min(x,1-x,y,1-y);if(score<best){best=score;pos=k;first=v>=w?2:1;}}
  if(pos<0)return g;
  let next=g.slice();const init=[(pos/W)|0,H+pos%W];next[pos]=first;const x=visit(next,init);if(x||timed)return x;
  next=g.slice();next[pos]=3-first;return visit(next,init);
 }
 const g=new Uint8Array(H*W).fill(3),result=visit(g,Array.from({length:L},(_,i)=>i));
 return {grid:result?Array.from({length:H},(_,i)=>Array.from(result.slice(i*W,(i+1)*W),x=>x-1)):null,nodes,timed};
}
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const ids=readdirSync(I).sort();
for(const id of ids){
 const lines=readFileSync(join(I,id,'puzzle.txt'),'utf8').trim().split(/\r?\n/),[w,h]=lines[0].trim().split(/\s+/).map(Number);
 const clue=s=>s.trim()==='0'?[]:s.trim().split(/\s+/).map(Number);
 const r=solve(lines.slice(1,h+1).map(clue),lines.slice(h+1,h+w+1).map(clue));
 const grid=r.grid?r.grid.map(row=>row.map(c=>c?'#':'.').join('')):Array(h).fill('.'.repeat(w));
 mkdirSync(join(O,id),{recursive:true});writeFileSync(join(O,id,'solution.txt'),grid.join('\n')+'\n');
 console.log(id,r.grid?'solved':'not solved',r.nodes);
}
