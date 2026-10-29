import {atlasIllustrations} from './atlas-visuals.mjs';
import {extraIllustrations} from './extra-visuals.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=(x,y,s,extra='')=>`<text x="${x}" y="${y}" ${extra}>${esc(s)}</text>`;
const box=(x,y,w,h,s,cls='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" class="v-box ${cls}"/>${label(x+w/2,y+h/2+5,s,'text-anchor="middle"')}`;
const arrow=(x,y,x2,y2)=>`<path d="M${x} ${y} L${x2} ${y2}" class="v-arrow"/><circle cx="${x2}" cy="${y2}" r="3" class="v-end"/>`;
const svg=(w,h,body,alt)=>`<div class="visual-scroll"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">${body}</svg></div>`;
function figure(id,title,body,caption){return `<figure class="concept-visual" id="visual-${id}"><figcaption><span>图解</span><strong>${title}</strong></figcaption>${body}<p class="visual-takeaway">${caption}</p></figure>`;}
function rows(items){return `<div class="visual-rows">${items.map(([name,what,cost])=>`<div><b>${name}</b><span>${what}</span><small>${cost}</small></div>`).join('')}</div>`;}
export const illustrations={
 layers:()=>figure('layers','你发起的一次调用，穿过哪些层',
 `<div class="layer-stack">${[['Agent','整理消息、选择工具','决定要解决什么任务'],['在线服务','接请求、排队、路由、限流','决定送去哪里、能不能接'],['推理引擎','调度、缓存、模型执行、采样','决定这一轮怎么算'],['设备与算子','矩阵乘、数据搬运、通信','把计算真正做出来']].map((a,i)=>`<div style="--level:${i}"><span>0${i+1}</span><b>${a[0]}</b><p>${a[1]}</p><small>${a[2]}</small></div>`).join('')}</div>`,
 '一次 Agent 调用会让引擎循环很多轮；每一轮又由许多设备操作完成。DeepInfer 公开版主要覆盖引擎及设备执行这一段。'),
 scheduler:()=>{let o=label(20,25,'调度前：三种不同状态');for(const [i,s,d] of [[0,'A 正在生成','想继续输出'],[1,'B 长输入已就绪','等首次处理'],[2,'C 图片未就绪','暂时不能算']]){o+=box(20,45+i*64,190,48,s,i===2?'muted':'')+label(230,75+i*64,d);}
 o+=arrow(370,112,414,112)+box(423,58,217,111,'调度器');o+=label(531,93,'资源够吗？谁先做？','text-anchor="middle" class="v-small"');o+=arrow(532,173,532,210)+box(423,220,217,55,'工单：本轮让 A 生成');
 return figure('scheduler','调度器的输出是一份执行计划',svg(660,295,o,'A可生成，B可处理输入，C尚未就绪；调度器检查资源并产出本轮计划'), '图里选择 A 只是一种教学策略。换成输入优先，就可能先选 B；C 则要等图片准备好。调度器还要写清计算量和缓存映射，设备才知道具体做什么。');},
 'cache-work':()=>figure('cache-work','保存已算过的历史，只补新增位置',svg(660,220,
 label(20,30,'不保留历史：每轮都从头处理')+box(20,47,400,40,'原输入 + 已生成部分','muted')+box(430,47,200,40,'新增位置','hot')+
 label(20,130,'保留 KV：复用旧状态，继续计算')+box(20,147,400,40,'历史状态留在缓存里')+box(430,147,200,40,'新增位置','hot')+arrow(419,168,428,168),'有缓存时不必从头重算历史，但新增位置仍要访问必要历史'),
 '绿色部分减少重复计算，不代表后面再也不用读取。上下文越长，新位置可能仍要访问越多历史；具体访问量取决于模型的注意力机制。'),
 paging:()=>{let o=label(20,25,'A 的逻辑块表：顺序不变');[7,2,11].forEach((n,i)=>{o+=box(20+i*208,43,190,43,`第 ${i+1} 块 → 物理 ${n}`);});o+=label(20,129,'显存里的物理位置：可以分散');[2,4,7,9,11,12].forEach((n,i)=>{o+=box(20+i*104,146,86,52,String(n),[2,7,11].includes(n)?'':'muted');});o+=arrow(115,88,271,143)+arrow(323,88,63,143)+arrow(531,88,479,143);return figure('paging','上下文连续，显存可以不连续',svg(660,217,o,'A的逻辑块依次映射到物理块7、2、11，不要求连续地址'), '先查块表，再到对应物理块读数据。A 继续增长时，只要再借一个空闲块并更新表项；末尾块没填满的空位仍然会浪费。块大小会影响浪费与管理成本。');},
 quant:()=>{let o='';for(let i=0;i<7;i++){const x=52+i*89;o+=`<path d="M${x} 95v14" class="v-line"/>`+label(x,135,(.9+i*.1).toFixed(1),'text-anchor="middle"');}o+=`<path d="M52 101H586" class="v-line"/>`+label(346,34,'真实值 1.23','text-anchor="middle"')+arrow(346,43,319,92)+`<circle cx="319" cy="101" r="8" class="v-end"/>`+label(330,183,'按 0.1 刻度 → 保存整数 12 → 恢复 1.2','text-anchor="middle"');return figure('quant','量化把数值放到有限的刻度上',svg(660,211,o,'1.23按0.1刻度舍入到1.2，保存整数12和尺度0.1'), '少量误差换来更小的存储和搬运量。这是均匀整数刻度示意；FP8、FP4 的浮点刻度不同。实际还要保存尺度，并核对硬件能否高效执行这种格式。');},
 fusion:()=>figure('fusion','融合减少中间结果的显存往返',
 svg(660,260,label(20,25,'分开执行')+box(20,48,130,47,'算子 A')+arrow(151,72,198,72)+box(204,48,230,47,'写显存 → 再读出','hot')+arrow(435,72,482,72)+box(489,48,150,47,'算子 B')+
 label(20,153,'融合执行')+box(20,174,619,60,'同一个 Kernel：A → 片上中间值 → B'),'分开算子通过显存传递中间值，融合后留在片上继续使用'),
 '除了少一次启动，还少了一次中间数据写回与读出。但融合可能占用更多片上资源；若降低了并行度，省下的搬运也未必能抵掉新成本。'),
 parallel:()=>{const cells=[['DP · 拆请求','A / B','C / D','每卡有模型副本','跨请求扩吞吐'],['TP · 拆一层','层的一半','另一半','合起来算一层','每层常需通信'],['PP · 拆层','第 1～N 层','后续层','前后传中间结果','注意流水空泡'],['EP · 拆专家','专家 0 / 1','专家 2 / 3','按路由发送 token','注意热点等待'],['CP · 拆上下文','位置 1、4','位置 2、3','划分同一长序列的查询','交换必要历史并保持位置映射']];return figure('parallel','五种并行，拆开的对象不同',`<div class="parallel-tiles">${cells.map(([title,a,b,cap,cost])=>`<div><h4>${title}</h4>${svg(290,83,box(4,7,124,63,a)+(title.startsWith('PP')?arrow(132,39,155,39):label(145,45,title.startsWith('TP')?'+':title.startsWith('DP')?'∥':'⇄','text-anchor="middle"'))+box(161,7,124,63,b),title+'；'+a+'与'+b)}<p>${cap}</p><small>${cost}</small></div>`).join('')}</div>`, 'DP 让不同卡做不同请求；TP、PP 让卡合作完成模型；EP 按专家分工。它们可以组合。CP 拆同一上下文的查询工作，图中位置配对仅示意因果负载均衡。');},
 deployment:()=>figure('deployment','三种安排：留在一起、轮流做、分开做',rows([
 ['合并运行','同一设备组：处理输入 → 继续生成','状态不用跨实例交接；长输入可能打断输出'],
 ['分块交替','同一设备组：一块输入 → 一步生成 → 下一块输入','缩短一次占用时间；仍在竞争同一组资源'],
 ['P/D 分离','输入设备组 → 传状态 → 生成设备组','两侧各自扩容；多了传输与交接成本']
 ]),'三种安排解决的是阶段干扰。小负载不一定需要拆开；先看干扰有多大，再算传输代价。跨实例分离还需要目标接纳、状态格式兼容与失败恢复。'),
 tiers:()=>figure('tiers','缓存从“正在用”到“暂时留着”',`<div class="cache-tiers"><div><b>GPU 显存</b><span>正在计算时直接访问</span></div><i>换出 ↓　↑ 恢复</i><div><b>主机内存</b><span>腾出设备容量，回来要复制</span></div><i>持久保留 ↓　↑ 拉取</i><div><b>远端 / 共享存储</b><span>更多容量，可跨实例；受网络影响</span></div></div>`, '把状态留在低成本介质里，可以少重算，也会增加恢复过程。选择前要比较“拉回来”和“重新算”的总耗时。图表示通用方案，不代表 DeepInfer 公开了完整共享存储服务。'),
 grammar:()=>figure('grammar','已经生成的前缀，决定下一步能选什么',svg(660,210,
 box(20,50,220,57,'前缀：{"tool"')+arrow(244,80,330,80)+box(343,20,292,52,'允许：冒号 :')+box(343,93,292,52,'屏蔽：直接闭合 }','muted')+label(360,178,'屏蔽只管形式，工具权限仍需校验','class="v-small"'),'字段名tool后需要冒号，不能直接闭合对象'),
 '匹配器先根据已确认前缀给出合法集合，再让采样器在集合内选择。它随后推进到新状态；如果草稿被拒绝，也要退回同一个确认点，不能只截掉屏幕上的文字。'),
 'deep-map':()=>figure('deep-map','先记角色，再读类名',`<div class="deep-route">${[['LLM / LLMEngine','接收请求，驱动循环'],['Scheduler','选阶段、成员与预算'],['Worker / ModelRunner','打包输入，提交设备执行'],['Sampler','采样、验证、确认输出']].map(([n,d],i)=>`<div><i>${i+1}</i><b>${n}</b><span>${d}</span></div>`).join('')}<div class="route-return">↶ 更新请求进度，未结束就进入下一轮</div></div><div class="ownership-strip"><b>缓存 / 输出池贯穿各步</b><span>谁借用，谁还在读，谁确认可以回收</span></div>`, '调用链说明“谁先调谁”；资源管理还要说明“谁最后用完”。异步执行让两者不能按一条直线理解，当前计算时，CPU 可能正在处理上一轮输出。'),
 attention:()=>figure('attention','压缩、筛选和精算，省的是不同工作',`<div class="attention-scene"><div><div class="history-dots">${Array.from({length:24},()=>'<i></i>').join('')}</div><b>历史表示</b><span>压缩表示或历史，减少需要保存的数据</span></div><strong>→</strong><div><div class="history-dots filtered">${Array.from({length:24},(_,i)=>`<i class="${[2,5,9,16,20].includes(i)?'chosen':''}"></i>`).join('')}</div><b>索引器筛候选</b><span>用较便宜的步骤，选出本轮关注的部分</span></div><strong>→</strong><div><div class="selected-dots">${Array.from({length:5},()=>'<i></i>').join('')}</div><b>主注意力计算</b><span>依据选中集合，执行正式计算</span></div></div>`, '点数只表示“多与少”，不表示实际压缩比或 Top-k 数。近期窗口、压缩器边界和跨层共享还需要额外状态；漏掉它们，即使命中了历史块，也不一定能安全继续。'),
 principles:()=>figure('principles','DeepInfer 的主线：每轮多交付有效结果',`<div class="principle-map"><div class="principle-center">计算过的候选<br><b>↓ 验证与提交 ↓</b><br>能继续使用的状态与输出</div><div class="principle-branches">${[['模型结构','决定能压缩、共享、重放哪些数据'],['真实成本','决定草稿多验证一点是否划算'],['数据归属','决定谁能读取、修改和释放'],['流水执行','减少主机与设备相互等待']].map(([n,d])=>`<div><b>${n}</b><span>${d}</span></div>`).join('')}</div></div>`, '这些选择必须一起成立：算得快，却把拒绝草稿当输出，不正确；共享省空间，却提前回收，也不正确。公开核心把它们连在同一执行循环里，完整生产服务仍需要外部组件。')
};
export function renderIllustration(key){if(!illustrations[key])throw Error('Unknown illustration: '+key);return illustrations[key]();}
Object.assign(illustrations,extraIllustrations,atlasIllustrations);
illustrations.voting=()=>figure('voting','先统一阶段，再分别安排本地工作',
 `<div class="vote-scene"><div>${['rank 0：想处理新输入','rank 1：没有新输入','rank 2：想处理新输入'].map((s,i)=>`<span class="${i===1?'no':'yes'}">${s}</span>`).join('')}</div><div class="vote-results"><p><b>ALL：全员想做？</b><span>否 → 本次继续生成</span></p><p><b>ANY：有人想做？</b><span>是 → 尝试输入阶段</span></p></div></div><div class="vote-verify">第二次检查：真的分配到资源了吗？<br><b>所有人都没排出工作 → 回到生成，避免空转</b></div>`,
 'ALL 和 ANY 出现在配置决定的不同检查点，不是由各卡随意选择。全组进入输入阶段时，没有本地输入的卡仍要走兼容路径，保持后续专家通信顺序。这个示意描述 NORMAL 引擎，不说明它每轮混合两种工作。');
