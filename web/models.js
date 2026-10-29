(function(root){
  'use strict';
  function schedule(mode,chunk=4){
    const reqs=[{id:'A',arrival:0,input:12,output:5},{id:'B',arrival:0,input:4,output:2},{id:'C',arrival:2,input:4,output:3}].map(x=>({...x,q:0,n:0,admitted:false,done:false,first:null,finish:null}));
    let t=0,last='',active=[],trace=[],events=[],guard=0;
    while(reqs.some(x=>!x.done)&&guard++<100){
      if(mode==='static'){if(active.length&&active.every(x=>x.done))active=[];}else active=active.filter(x=>!x.done);
      for(const x of reqs){if(active.length>=2)break;if(!x.admitted&&x.arrival<=t){x.admitted=true;active.push(x);}}
      if(!active.length){t++;continue;}
      const ps=active.filter(x=>!x.done&&x.q<x.input),ds=active.filter(x=>!x.done&&x.q===x.input);
      const isP=ps.length>0&&!(mode==='chunked'&&last==='p'&&ds.length);
      const chosen=[];let amount=0,dt=1;
      if(isP){let budget=mode==='chunked'?chunk:10000;for(const x of ps){let n=Math.min(x.input-x.q,budget);if(n){chosen.push({r:x,n});amount+=n;budget-=n;}if(!budget)break;}dt=Math.max(1,Math.ceil(amount/4));}
      else for(const x of ds)chosen.push({r:x,n:1});
      const typ=isP?'p':'d';
      for(let k=0;k<dt;k++){
        const row={time:t+k,type:typ,selected:chosen.map(x=>x.r.id),amount,states:{},outputs:{}};
        for(const x of reqs){row.states[x.id]=x.done?'done':x.arrival>t+k?'absent':chosen.some(y=>y.r===x)?typ:'w';row.outputs[x.id]=x.n;}
        trace.push(row);
      }
      for(const {r:x,n} of chosen){if(isP)x.q+=n;else{x.n++;if(x.first===null)x.first=t+dt;if(x.n>=x.output){x.done=true;x.finish=t+dt;}}}
      events.push({start:t,end:t+dt,type:typ,selected:chosen.map(x=>x.r.id),amount,text:isP?`处理 ${chosen.map(x=>x.r.id+'：'+x.n).join('、')} 个输入位置`:`${chosen.map(x=>x.r.id).join('、')} 各确认 1 个输出 token`,outputs:Object.fromEntries(reqs.map(x=>[x.id,x.n]))});
      t+=dt;last=typ;
    }
    if(guard>=100)throw Error('调度演示未能结束');
    return {reqs,trace,events,total:t,meanFirst:reqs.reduce((s,x)=>s+x.first-x.arrival,0)/reqs.length};
  }
  function memoryInitial(){return {size:4,slots:8,data:{0:4,1:2},maps:{A:[0,1],B:null},lengths:{A:6,B:0},message:'A 持有 2 块：前 4 个位置已满，尾块使用 2 个位置。'};}
  function refs(s,id){return Object.values(s.maps).filter(Boolean).reduce((a,m)=>a+m.filter(x=>x===id).length,0);}
  function memoryAction(state,action){
    const s=JSON.parse(JSON.stringify(state));const alloc=()=>{for(let i=0;i<s.slots;i++)if(!refs(s,i))return i;return -1;};
    if(action==='fork'){if(!s.maps.A||s.maps.B)return s;s.maps.B=[...s.maps.A];s.lengths.B=s.lengths.A;s.message='B 共享 A 的两块；每块引用数变为 2，尚未复制内容。';}
    else if(action==='release'){if(!s.maps.A)return s;s.maps.A=null;s.lengths.A=0;s.message='释放 A 的使用关系；仍被 B 引用的块保持存活。';}
    else if(action==='append'){
      if(!s.maps.B)return s;let map=s.maps.B,last=map[map.length-1],used=s.data[last];
      if(used===s.size){const i=alloc();if(i<0){s.message='没有空闲块：本次追加没有提交。';return s;}map.push(i);s.data[i]=1;s.message=`尾块已满，新分配物理块 ${i}，再写入 1 个位置。`;}
      else if(refs(s,last)>1){const i=alloc();if(i<0){s.message='写时复制需要新块，本次因容量不足而等待。';return s;}map[map.length-1]=i;s.data[i]=used+1;s.message=`共享尾块 ${last} 不可直接修改：复制到块 ${i} 后追加。公共满块继续共享。`;}
      else{s.data[last]=used+1;s.message=`B 独占尾块 ${last}，在原块内追加 1 个位置。`;}
      s.lengths.B++;
    }
    return s;
  }
  function roofline(batch,bits){const N=4096,K=4096,flops=2*batch*N*K,bytes=N*K*bits/8+batch*(N+K)*2;const intensity=flops/bytes;return {intensity,limit:Math.min(100,intensity),kind:intensity<100?'内存带宽上界':'算力上界',weightMiB:N*K*bits/8/1048576};}
  function experts(hot,replica){const e=Array.from({length:8},(_,i)=>i===0?hot:(100-hot)/7),loads=[0,0,0,0];e.forEach((n,i)=>{if(i===0&&replica){loads[0]+=n/2;loads[3]+=n/2;}else loads[Math.floor(i/2)]+=n;});return {counts:e,loads,ratio:Math.max(...loads)/25};}
  function budgets(a,b){const rates=[];[a,b].forEach((p,r)=>{for(let i=1;i<=4;i++)rates.push({r,pos:i,value:Math.pow(p,i)});});rates.sort((x,y)=>y.value-x.value||x.r-y.r||x.pos-y.pos);const curve=[[2,2],[4,2.5],[8,4],[12,6]],points=[];for(let q=2;q<=10;q++){const selected=rates.slice(0,q-2),graph=curve.find(x=>x[0]>=q),expected=2+selected.reduce((s,x)=>s+x.value,0),time=graph[1]+.8,alloc=[1,1];selected.forEach(x=>alloc[x.r]++);points.push({q,graph:graph[0],time,expected,score:expected/time,alloc,selected});}const best=points.reduce((x,y)=>y.score>x.score?y:x);return {points,best};}
  function acceptance(p,q){const acceptedA=Math.min(p,q),acceptedB=Math.min(1-p,1-q),rejected=1-acceptedA-acceptedB;return {acceptedA,acceptedB,rejected,residualTo:p>q?'A':'B',finalA:acceptedA+(p>q?rejected:0),finalB:acceptedB+(p<=q?rejected:0)};}
  root.InferenceModels={schedule,memoryInitial,memoryAction,refs,roofline,experts,budgets,acceptance};
  if(typeof module!=='undefined')module.exports=root.InferenceModels;
})(typeof window!=='undefined'?window:globalThis);
