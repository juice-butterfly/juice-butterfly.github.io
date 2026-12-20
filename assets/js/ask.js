/* 问问窗边的猫 · 本地混合检索问答（BM25 + 可选 bge-small-zh 语义向量）+ ⌘K 命令面板 */
(()=>{
const FALLBACK_MSG='这个我没记在小本本上呀～你可以直接发邮件问 Juice：juice7butterfly@163.com，或者去他的 GitHub 看看。'
const PRESETS=[
 '30 秒介绍一下他',
 '金融科技项目有哪些',
 '他在团队里通常负责什么',
 '怎么联系他'
]

/* 简易中文二元组 + 英文单词分词（过滤虚词/疑问词避免误命中） */
const STOP_BIGRAMS=new Set(['你的','你是','我的','他的','什么','多少','怎么','怎样','如何','可以','有没有','是不是','会不会','今天','明天','现在','那里','哪里','这里','关于','以及','一个','一下','那些','哪些','为什么','因为'])
const STOP_CHARS=new Set(['的','了','是','你','我','他','她','它','在','有','吗','呢','啊','吧','么','这','那','些','个','和','与','或','对','把','被','给','让','去','来','做','写','说','看','到','上','下','中','不','没','会','能','要','想','就','都','也','很','太'])
function tokenize(s){
 const clean=String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const tokens=[]
 const parts=clean.split(/\s+/).filter(Boolean)
 for(const p of parts){
  if(/^[a-z0-9]+$/.test(p)){
   if(p.length>=2||/\d/.test(p))tokens.push(p)
  }else{
   for(let i=0;i<p.length-1;i++){
    const bg=p.slice(i,i+2)
    if(!STOP_BIGRAMS.has(bg))tokens.push(bg)
   }
   for(let i=0;i<p.length;i++){
    const ch=p[i]
    if(!STOP_CHARS.has(ch))tokens.push(ch)
   }
  }
 }
 return tokens
}

function bm25Index(chunks){
 const docs=chunks.map(c=>tokenize(`${c.title} ${c.keywords||''} ${c.title} ${c.text}`))
 const docSets=docs.map(d=>new Set(d))
 const df=new Map()
 docSets.forEach(s=>s.forEach(t=>df.set(t,(df.get(t)||0)+1)))
 const N=docs.length
 const avgdl=docs.reduce((s,d)=>s+d.length,0)/Math.max(1,N)
 const k1=1.4,b=0.72
 return function score(query){
  const qtoks=Array.from(new Set(tokenize(query)))
  if(!qtoks.length)return chunks.map(()=>({bm:0,strongHits:0}))
  return docs.map(d=>{
   if(!d.length)return{bm:0,strongHits:0}
   const tf=new Map()
   d.forEach(t=>tf.set(t,(tf.get(t)||0)+1))
   let sum=0,strongHits=0
   for(const qt of qtoks){
    const f=tf.get(qt)||0
    if(!f)continue
    const n=df.get(qt)||0
    const idf=Math.log(1+(N-n+0.5)/(n+0.5))
    const isStrong=qt.length>=2
    if(isStrong)strongHits++
    const weight=isStrong?1.8:0.25
    sum+=weight*idf*(f*(k1+1))/(f+k1*(1-b+b*d.length/avgdl))
   }
   return{bm:sum,strongHits}
  })
 }
}

/* 构建 dialog DOM */
const dlg=document.createElement('dialog')
dlg.id='ask-dialog'
dlg.setAttribute('aria-label','问问窗边的猫')
dlg.innerHTML=`
<div class="ask-head">
 <div class="ask-brand"><img src="assets/img/cat-sticker.webp" alt=""><div><strong>问问窗边的猫</strong><small id="ask-mode">本地 BM25 检索 · 56 条结构化档案 · 零数据上传</small></div></div>
 <button type="button" class="ask-close" aria-label="关闭">×</button>
</div>
<form class="ask-form" id="ask-form">
 <input id="ask-input" type="search" autocomplete="off" placeholder="问我关于 Juice 的项目、经历、技能…（Enter 提问）">
 <button type="submit">提问</button>
</form>
<div class="ask-presets" id="ask-presets">${PRESETS.map(q=>`<button type="button" data-q="${q}">${q}</button>`).join('')}</div>
<div class="ask-body" id="ask-body" aria-live="polite"></div>
<div class="ask-foot"><span>你的问题不会离开这台设备 · 语义模型按需 Opt-in</span><span>快捷键 <kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>⌘K</kbd></span></div>`
document.body.append(dlg)

const input=dlg.querySelector('#ask-input')
const body=dlg.querySelector('#ask-body')
const modeEl=dlg.querySelector('#ask-mode')
const form=dlg.querySelector('#ask-form')

let kb=null,vecs=null,vecDim=0,bm25Fn=null
let semState='idle' // idle | loading | ready | fallback
let extractor=null
let lastFocus=null

async function ensureKB(){
 if(kb)return kb
 const res=await fetch('assets/data/kb.json')
 kb=await res.json()
 bm25Fn=bm25Index(kb.chunks)
 // Try preload float16 vectors in background
 if(kb.dim>0){
  fetch('assets/data/kb-vec.bin').then(r=>r.ok?r.arrayBuffer():null).then(buf=>{
   if(!buf)return
   vecDim=kb.dim
   vecs=new Uint16Array(buf)
  }).catch(()=>{})
 }
 return kb
}

function f16ToF32(h){
 const s=(h&0x8000)>>15,e=(h&0x7c00)>>10,f=h&0x03ff
 if(e===0)return(s?-1:1)*Math.pow(2,-14)*(f/1024)
 if(e===31)return f?NaN:((s?-1:1)*Infinity)
 return(s?-1:1)*Math.pow(2,e-15)*(1+f/1024)
}

function cosineAll(qvec){
 if(!vecs||!vecDim||qvec.length!==vecDim)return null
 const n=kb.chunks.length
 const out=new Array(n)
 for(let i=0;i<n;i++){
  let dot=0,off=i*vecDim
  for(let j=0;j<vecDim;j++)dot+=qvec[j]*f16ToF32(vecs[off+j])
  out[i]=dot
 }
 return out
}

/* 若已部署 assets/js/vendor/transformers.min.js 则设为 true 自动启用浏览器端 ONNX 语义向量 */
const ENABLE_ONNX_RUNTIME=false
async function maybeLoadSemantic(){
 if(!ENABLE_ONNX_RUNTIME){semState='fallback';modeEl.textContent='本地 BM25 检索 · 56 条结构化档案 · 零数据上传';return}
 if(semState!=='idle')return
 if(navigator.connection&&navigator.connection.saveData){semState='fallback';return}
 semState='loading'
 try{
  const mod=await import('./vendor/transformers.min.js')
  mod.env.allowRemoteModels=false
  mod.env.localModelPath='assets/models/'
  if(mod.env.backends&&mod.env.backends.onnx&&mod.env.backends.onnx.wasm){
   mod.env.backends.onnx.wasm.wasmPaths='assets/js/vendor/'
  }
  extractor=await mod.pipeline('feature-extraction','bge-small-zh',{quantized:true})
  semState='ready'
  modeEl.textContent='本地语义向量 + 关键词混合检索 · 零数据上传'
 }catch{
  semState='fallback'
  modeEl.textContent='本地关键词检索（零数据上传）'
 }
}

function rankRRF(bmRes,sem){
 const N=bmRes.length
 const bm=bmRes.map(x=>x.bm)
 const bmOrder=bm.map((s,i)=>[s,i]).sort((a,b)=>b[0]-a[0])
 const scores=new Float32Array(N)
 bmOrder.forEach(([s,i],r)=>{if(s>0)scores[i]+=1/(40+r)})
 if(sem){
  const semOrder=sem.map((s,i)=>[s,i]).sort((a,b)=>b[0]-a[0])
  semOrder.forEach(([s,i],r)=>{if(s>0.32)scores[i]+=1.15/(40+r)})
 }
 return bmRes.map((x,i)=>({i,bm:x.bm,strongHits:x.strongHits,sem:sem?sem[i]:0,rrf:scores[i]})).sort((a,b)=>b.rrf-a.rrf)
}

function openSource(chunk){
 dlg.close()
 if(typeof chunk.projectIndex==='number'){
  const tile=document.querySelector(`.tile[data-i="${chunk.projectIndex}"]`)
  if(tile){tile.click();return}
 }
 if(chunk.href){
  if(chunk.href.startsWith('#')){
   const target=document.querySelector(chunk.href)
   if(target)target.scrollIntoView({behavior:'smooth'})
  }else{
   location.href=chunk.href
  }
 }
}

function renderDirectory(){
 if(!kb)return
 const quick=[
  {title:'浏览 12 个作品集',desc:'筛查金融科技、产品与公益、AI 与创作',href:'#work'},
  {title:'下载 AI 产品经理简历',desc:'PDF · 新窗口打开',href:'assets/resume-ai.pdf',ext:true},
  {title:'下载 金融科技产品简历',desc:'PDF · 新窗口打开',href:'assets/resume-fintech.pdf',ext:true},
  {title:'课堂之外的足迹',desc:'暖阳公益、WOWLand、ETH Wuhan、FMA',href:'#experience'},
  {title:'联系 Juice',desc:'juice7butterfly@163.com · GitHub',href:'#contact'}
 ]
 body.innerHTML=`<p class="ask-hint">输入任何问题直接问小猫，或者快速直达：</p><div class="ask-dir">${quick.map(item=>`<a href="${item.href}"${item.ext?' target="_blank" rel="noopener"':''}><strong>${item.title}</strong><span>${item.desc}</span></a>`).join('')}</div>`
 body.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=()=>{dlg.close()})
}

async function runQuery(q){
 q=q.trim()
 if(!q){renderDirectory();return}
 await ensureKB()
 const bm=bm25Fn(q)
 let sem=null
 if(semState==='ready'&&extractor&&vecs){
  try{
   const out=await extractor(q,{pooling:'cls',normalize:true})
   sem=cosineAll(out.data)
  }catch{}
 }
 const ranked=rankRRF(bm,sem)
 const best=ranked[0]
 // 严格防编造阈值：必须至少命中一个实词二元组且 BM25 分数达标，或语义相似度 ≥ 0.48
 const hitOk=(best&&best.strongHits>=1&&best.bm>=4.2)||(best&&sem&&best.sem>=0.48)
 if(!hitOk){
  body.innerHTML=`<div class="ask-answer miss"><p><strong>小猫摇了摇头：</strong>${FALLBACK_MSG}</p><a class="ask-mail" href="mailto:juice7butterfly@163.com">发邮件给 Juice ↗</a></div>`
  return
 }
 const picks=ranked.filter(x=>(x.strongHits>=1&&x.bm>=2.8)||(sem&&x.sem>=0.44)).slice(0,3)
 // 按小猫转述口吻拼装，并附上可点击出处卡片
 const lead=picks[0]
 const leadChunk=kb.chunks[lead.i]
 const cleanLead=leadChunk.text.replace(/^我/,'Juice ').replace(/。我/g,'。他').replace(/，我/g,'，他')
 body.innerHTML=`
 <div class="ask-answer">
  <p class="ask-lead"><strong>小猫翻了翻笔记：</strong>${cleanLead}</p>
  <small class="ask-src-label">相关出处（点击查看详情）</small>
  <div class="ask-cards">${picks.map((pk,idx)=>{
   const c=kb.chunks[pk.i]
   return `<button type="button" class="ask-card" data-idx="${pk.i}"><span><b>${c.title}</b>${c.badge?`<em>${c.badge}</em>`:''}</span><p>${c.text}</p></button>`
  }).join('')}</div>
 </div>`
 body.querySelectorAll('.ask-card').forEach(btn=>btn.onclick=()=>openSource(kb.chunks[Number(btn.dataset.idx)]))
 // 首次提问后异步尝试加载本地语义模型，不阻塞当前回答
 if(semState==='idle')maybeLoadSemantic()
}

function openAsk(preset){
 lastFocus=document.activeElement
 if(!dlg.open)dlg.showModal()
 ensureKB().then(()=>{
  if(preset){input.value=preset;runQuery(preset)}
  else if(!input.value.trim())renderDirectory()
  input.focus()
 })
}

dlg.querySelector('.ask-close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
dlg.addEventListener('close',()=>{if(lastFocus&&lastFocus.focus)lastFocus.focus()})
form.onsubmit=e=>{e.preventDefault();runQuery(input.value)}
dlg.querySelectorAll('#ask-presets button').forEach(b=>b.onclick=()=>{input.value=b.dataset.q;runQuery(b.dataset.q)})
let typingTimer
input.addEventListener('input',()=>{
 clearTimeout(typingTimer)
 typingTimer=setTimeout(()=>runQuery(input.value),160)
})

document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
  e.preventDefault()
  if(dlg.open)dlg.close()
  else openAsk()
 }
})

document.querySelectorAll('[data-open-ask]').forEach(el=>el.addEventListener('click',()=>openAsk()))
window.__openAskCat=openAsk
})()
