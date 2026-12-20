(()=>{
const $=q=>document.querySelector(q), many=q=>[...document.querySelectorAll(q)]
const storage={get(k){try{return localStorage.getItem(k)}catch{}},put(k,v){try{localStorage.setItem(k,v)}catch{}}}
function theme(dark){
 document.documentElement.dataset.theme=dark?'dark':'light'
 $('#theme').textContent=dark?'☀':'☾'
}
theme(storage.get('theme')==='dark')
$('#theme').onclick=()=>{theme(document.documentElement.dataset.theme!=='dark');storage.put('theme',document.documentElement.dataset.theme)}
const menu=$('#menu'),cv=$('#cv'),burger=$('#burger')
function navOpen(on){menu.classList.toggle('open',on);burger.setAttribute('aria-expanded',on)}
burger.onclick=()=>navOpen(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(!burger.contains(e.target))navOpen(false);if(!cv.contains(e.target))cv.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){navOpen(false);cv.open=false}})
const up=document.createElement('a')
const archive=document.body.classList.contains('archive')
up.id='up';up.href='#';up.setAttribute('aria-label','返回顶部');up.innerHTML='<img alt="" src="'+(archive?'../':'')+'assets/favicon.svg">';document.body.append(up)
const navigation=many('#menu a')
function scrollState(){
 up.hidden=scrollY<550
 const current=archive?3:navigation.reduce((n,a,i)=>$(a.hash).getBoundingClientRect().top<innerHeight*.36?i:n,0)
 navigation.forEach((a,i)=>a.classList.toggle('active',i===(!archive&&innerHeight+scrollY>=document.documentElement.scrollHeight-5?5:current)))
}
scrollState();addEventListener('scroll',scrollState,{passive:true});addEventListener('resize',scrollState)
if(archive)return
const aliases={about:'about',orgs:'experience',lessons:'life',ideas:'life','monetary-finance-rates':'work'}
function legacy(){
 const id=location.hash.slice(1),old={'career-planner':'zhiyin','metabolic-guardian':'khb',rainproof:'rainproof',xuanjige:'xuanji'}
 if(Object.hasOwn(old,id))location.replace('portfolio/index.html#'+old[id])
 else if(Object.hasOwn(aliases,id))document.getElementById(aliases[id]).scrollIntoView()
}
legacy();addEventListener('hashchange',legacy)
let fact=0
$('#cat').onclick=()=>{
 const o=$('output')
 const lines=['我想做一只会记会议纪要的猫。','《守灯须知》的老宅，有冬天和夏天。','拍第一部 AI 短片时，我先用五秒镜头试了试成本。']
 const i=fact++%3
 o.textContent=lines[i]+(i===2?' 想知道更多？点「问小猫 ✦」问我。':'')
 o.hidden=false;clearTimeout(o.timer);o.timer=setTimeout(()=>o.hidden=true,4800)
}
const tiles=many('.tile'),filters=many('.filters button')
const moreBtn=$('#toggle-more-work')
const FEATURED_IDS=[0,1,2,4] // 职引、雨证、未映先知、正信杯
let expandedAll=false
function applyWorkFilter(filterIdx){
 filters.forEach((x,idx)=>x.setAttribute('aria-pressed',idx===filterIdx))
 const g=$('.gallery')
 if(filterIdx===0){
  // 精选 4：展示当前顺序前 4 张（无透镜时默认 FEATURED_IDS）
  const visibleSet=lensActive?new Set(many('.tile').slice(0,4)):new Set(FEATURED_IDS.map(id=>g.querySelector(`.tile[data-i="${id}"]`)))
  many('.tile').forEach(t=>{t.hidden=!visibleSet.has(t)})
  g.classList.add('filtered')
  if(moreBtn){moreBtn.hidden=false;moreBtn.textContent='展开其余 8 个探索项目 ＋'}
  expandedAll=false
 }else if(filterIdx===1){
  many('.tile').forEach(t=>{t.hidden=false})
  g.classList.remove('filtered')
  if(moreBtn){moreBtn.hidden=false;moreBtn.textContent='收起回精选 4 个项目 －'}
  expandedAll=true
 }else{
  const targetGroup=filterIdx-2
  many('.tile').forEach(t=>{t.hidden=Number(t.dataset.group)!==targetGroup})
  g.classList.add('filtered')
  if(moreBtn)moreBtn.hidden=true
  expandedAll=false
 }
}
filters.forEach((b,i)=>b.onclick=()=>applyWorkFilter(i))
if(moreBtn)moreBtn.onclick=()=>applyWorkFilter(expandedAll?0:1)
const dialog=$('#preview'),pane=$('#pane'),photos=many('[data-photo]')
let list=[],at=0,album=false
function show(offset=0){
 at=(at+offset+list.length)%list.length
 const row=list[at]
 $('#counter').textContent=(album?'相册':'作品')+'　'+(at+1)+' / '+list.length
 $('#quick').replaceChildren()
 pane.classList.toggle('photo',album)
 if(album){
  const img=row.querySelector('img')
  pane.innerHTML='<img src="'+img.src+'" alt="'+img.alt+'"><p>'+img.alt+'</p>'
 }else{
  const p=projects[row.dataset.i]
  pane.innerHTML='<div class="pic">'+(p.images.length?'<a target="_blank" rel="noopener"><img alt="'+p.name+'截图">查看原图 ↗</a>':p.chart)+'</div><div><h2>'+p.name+'</h2><div class="kind">'+p.title+'</div><p>'+p.lead+'</p><p>'+p.how+'</p><p class="personal">'+p.contribution+'</p><b>'+p.result+'</b><div class="poplinks"><a href="portfolio/index.html#'+p.id+'">作品详情 ↗</a>'+p.links.map(([t,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+t+'</a>').join('')+'</div></div>'
  $('#quick').append($('.poplinks'))
  const box=$('.pic')
  p.images.forEach((file,i)=>{
   const b=document.createElement('button')
   b.textContent=i+1;b.hidden=p.images.length<2;b.setAttribute('aria-label','截图 '+(i+1))
   b.onclick=()=>{many('.pic button').forEach(t=>t.classList.toggle('active',t===b));$('.pic img').src=$('.pic a').href='portfolio/'+file}
   box.append(b);if(!i)b.click()
  })
 }
 pane.scrollTop=0;dialog.scrollTop=0
 if(!dialog.open)dialog.showModal()
 pane.scrollTop=0
}
for(const row of [...photos,...tiles])row.onclick=e=>{
 if(e.ctrlKey||e.metaKey)return
 e.preventDefault();album=photos.includes(row);list=album?photos:tiles.filter(t=>!t.hidden);at=list.indexOf(row);show()
}
$('.close').onclick=()=>dialog.close();$('#prev').onclick=()=>show(-1);$('#next').onclick=()=>show(1)
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onkeydown=e=>{if(e.key==='ArrowRight')show(1);if(e.key==='ArrowLeft')show(-1)}
let gesture
dialog.addEventListener('touchstart',e=>{
 const t=e.touches[0]
 gesture=e.touches.length===1?{x:t.clientX,y:t.clientY,top:pane.scrollTop,photo:!!e.target.closest('.pic')}:null
},{passive:true})
dialog.addEventListener('touchcancel',()=>{gesture=null})
dialog.addEventListener('touchend',e=>{
 if(!gesture||e.touches.length)return
 const t=e.changedTouches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6){
  const images=many('.pic button')
  const step=dx<0?1:-1
  if(gesture.photo&&images.length>1)images[(images.indexOf($('.pic .active'))+step+images.length)%images.length].click()
  else show(step)
 }else if(gesture.top<2&&dy>95&&dy>Math.abs(dx)*1.6)dialog.close()
 gesture=null
},{passive:true})
const deck=[
['需求访谈','志愿者离开现场后很难补拍。我把首版重点从自动剪辑移到拍摄前，让志愿者出发时就带上一页拍摄单。','warm'],
['流程设计','同一篇活动回顾要发七个平台。我把它们排成七栏，缺英文稿的三栏先停下，最后由运营人员确认发送。','zhuowei'],
['产品取舍','比直接取中位数还不准的预测，能帮制片人做决定吗？我建议暂停预测，把精力花在能回查的诊断上。','manju'],
['独立开发','同专业不同年级，必修课可能不一样。我给职引保留了每一届的培养方案。','zhiyin'],
['模型评测','200 条用例检查计算，6 项标准评估解读。','xuanji'],
['数据整理','一份公告里藏着多个岗位。我把公告按职位拆开，再把每条岗位链接回原文。','jinyuan'],
['风险管理','共享资金池仿真里，40% 总仓方案收益更高。我选了 35%，给节前保证金上调留出空间。','zhengxin'],
['保险产品','雨量达标但三路读数差异很大，该怎么办？我设计了异常判断规则，让复核人能查到每笔赔付的依据。','rainproof'],
['模拟验证','9 条模拟路径，把一年的随访放进几分钟的路演。','khb'],
['窗边的小猫','首页的蓝色，取自这只猫窗外的天空。','top'],
['短片创作','粗剪时，两个人一路走着，却看不出这段路为什么重要。后来我让妻子在结尾接过了旁白。','film'],
['游戏与校园','我参与组织了中南财大站的造岛活动，也做了一座自己的小岛。冬夜过去，院子里就到了夏天。','shoudeng']];
const series=['PRODUCT','TECHNOLOGY','FINANCE','LIFE'],colors=['#a4dfd7','#add2f8','#c6c5f8','#ffcf98'],icons=['✧','⌘','◈','♡']
const card=$('#card')
let seen=[]
try{seen=Array.from(new Set(JSON.parse(storage.get('juice-deck')||'[]').filter(i=>deck[i])))}catch{}
function route(k){return k==='top'?'#top':'portfolio/index.html#'+k}
function render(i){
 const [name,body,id]=deck[i],g=Math.floor(i/3)
 card.style.setProperty('--tint',colors[g]);card.classList.remove('flipped');card.setAttribute('aria-pressed','false');card.setAttribute('aria-label',name+'，点击翻面。'+body)
 card.innerHTML='<span><small>'+series[g]+' / '+String(i+1).padStart(2,'0')+'</small><img alt="" src="assets/img/card-'+i+'.svg"><strong>'+name+'</strong>点击翻面 ↻</span><span><strong>'+name+'</strong>'+body+'<small>返回正面 ↻</small></span>'
 $('#story').href=route(id);$('#story').textContent=id==='top'?'回到窗边 ↑':'读完整案例 ↗'
 $('#found').textContent=seen.length===12?'🐾 集齐啦！小猫在窗边等你。':'已发现 '+seen.length+' / 12'
 $('#draw').textContent=seen.length===12?'重新洗牌 ↻':'随机抽一张 ✦'
}
const drawn=$('#drawn'),tray=$('#tray'),game=$('.game')
drawn.addEventListener('close',()=>game.append(tray))
$('.dismiss').onclick=()=>drawn.close()
drawn.onclick=e=>{if(e.target===drawn)drawn.close()}
function draw(){
 if(seen.length===12)seen=[]
 const left=deck.map((_,i)=>i).filter(i=>!seen.includes(i))
 seen.push(left[Math.floor(Math.random()*left.length)])
 storage.put('juice-deck',JSON.stringify(seen));render(seen.at(-1))
}
function deal(){
 draw()
 if(matchMedia('(max-width:720px)').matches&&!drawn.open){
  $('#slot').append(tray)
  drawn.showModal()
 }
 $('#again').textContent=seen.length===12?'🐾 集齐啦，重新洗牌 ↻':'再抽一张　'+seen.length+' / 12'
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  card.animate([{transform:'translate(-25px,16px) rotate(-10deg) scale(.87)',opacity:.35},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'})
}
$('#stack').onclick=$('#draw').onclick=$('#again').onclick=deal
card.onclick=()=>card.setAttribute('aria-pressed',card.classList.toggle('flipped'))
if(!seen.length&&matchMedia('(max-width:720px)').matches)render(0)
else if(!seen.length)draw()
else render(seen.at(-1))
$('#collection div').innerHTML=deck.map(([n,p,k],i)=>'<section><img width="88" loading="lazy" alt="" src="assets/img/card-'+i+'.svg"><h3>'+n+'</h3><p>'+p+'</p><a href="'+route(k)+'">去看看 ↗</a></section>').join('')

/* === 身份透镜（?for=hr|pm|tech|peer + localStorage 持久化 + 动词+数字极简总结） === */
let lensActive=false
const LENS={
 hr:{
  tag:'招聘 / HR 视角',
  text:'2025 级金融×计算机双学位，校级三等奖学金，FMA 中南大分会会长。带队拿下 ETH Wuhan 季军、BOT Chain 第三名、AI 向善最佳落地奖、长江证券三等奖；右上角常驻 AI 产品 / 金融科技两份 PDF 简历。',
  order:[0,1,2,4,3,5,6,7,8,9,10,11],
  cv:'ai'
 },
 pm:{
  tag:'产品负责人视角',
  text:'暖阳公益砍掉首版自动剪辑，前置为手机拍摄单；未映先知核查 118 部作品，发现预测误差（39.9%）高于中位数（15.7%），叫停预测改做可回查诊断；卓蔚宝贝把 7 平台发布收进一屏工作台。',
  order:[2,3,0,7,1,4,5,6,8,9,10,11],
  cv:'ai'
 },
 tech:{
  tag:'技术面试官视角',
  text:'独立交付职引（19 学院 89 条培养方案）；雨证部署 BOT Chain 主网合约，写出 R1–R5 确定性判定与 17 项检查；未映先知搭建剧本解析与抽帧服务（246 项测试）；天机阁完成 200 条用例评测。',
  order:[1,0,2,4,9,5,6,3,7,11,8,10],
  cv:'fintech'
 },
 peer:{
  tag:'同学 / 合作视角',
  text:'拍 4K AI 短片《五公里的糯米球》与仙侠科普《长小牛》；参与组织中南财大站百校造岛活动（200+ 人），开发规则解谜游戏《守灯须知》。有新点子直接发邮件或点「问小猫」。',
  order:[11,10,8,1,0,3,2,9,7,6,5,4],
  cv:'ai'
 }
}
const lensBtns=many('[data-lens]')
const lensNote=$('#lens-note')
const gallery=$('.gallery')
function applyLens(key,syncUrl=true){
 if(!LENS[key]){
  lensActive=false
  lensBtns.forEach(b=>b.setAttribute('aria-pressed','false'))
  if(lensNote)lensNote.hidden=true
  many('#cv a').forEach(a=>a.classList.remove('lens-hi'))
  applyWorkFilter(0)
  return
 }
 lensActive=true
 const cfg=LENS[key]
 lensBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.lens===key))
 if(lensNote){
  lensNote.hidden=false
  lensNote.innerHTML=`<b>${cfg.tag}</b><p>${cfg.text}</p><a href="assets/resume-${cfg.cv}.pdf" target="_blank" rel="noopener">推荐先看：${cfg.cv==='ai'?'AI 产品经理简历':'金融科技产品简历'} ↗</a>`
 }
 if(gallery){
  cfg.order.forEach(idx=>{
   const t=gallery.querySelector(`.tile[data-i="${idx}"]`)
   if(t)gallery.append(t)
  })
 }
 many('#cv a').forEach(a=>{
  a.classList.toggle('lens-hi',a.getAttribute('href').includes(`resume-${cfg.cv}.pdf`))
 })
 storage.put('juice-lens',key)
 if(syncUrl){
  const u=new URL(location.href)
  u.searchParams.set('for',key)
  history.replaceState(null,'',u)
 }
 applyWorkFilter(0)
}
lensBtns.forEach(b=>b.onclick=()=>{
 const active=b.getAttribute('aria-pressed')==='true'
 if(active){
  storage.put('juice-lens','')
  const u=new URL(location.href);u.searchParams.delete('for');history.replaceState(null,'',u)
  if(gallery){for(let i=0;i<12;i++){const t=gallery.querySelector(`.tile[data-i="${i}"]`);if(t)gallery.append(t)}}
  applyLens('',false)
 }else{
  applyLens(b.dataset.lens,true)
 }
})
const urlLens=new URLSearchParams(location.search).get('for')
const initLens=LENS[urlLens]?urlLens:storage.get('juice-lens')
if(initLens&&LENS[initLens])applyLens(initLens,false)
else applyWorkFilter(0)

/* === Edge-Clamped 2.5D Multi-Plane Parallax Engine === */
const reducedMotionQuery=matchMedia('(prefers-reduced-motion: reduce)')
const reducedParam=new URLSearchParams(location.search).get('reducedMotion')==='1'
const stages=many('[data-parallax-stage]')
if(stages.length&&!reducedMotionQuery.matches&&!reducedParam){
 const finePointer=matchMedia('(hover: hover) and (pointer: fine)').matches
 const isMobile=()=>matchMedia('(max-width: 720px)').matches
 const stageData=stages.map(el=>({
  el,
  visible:true,
  layers:[...el.querySelectorAll('.p-layer')].map(layer=>({
   el:layer,
   scrollDepth:Number(layer.dataset.depthScroll||0),
   mouseDepth:Number(layer.dataset.depthMouse||0),
   x:0,y:0
  }))
 }))
 let pointerX=0,pointerY=0,smoothX=0,smoothY=0,rafId=0
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{
   entries.forEach(en=>{
    const hit=stageData.find(s=>s.el===en.target)
    if(hit)hit.visible=en.isIntersecting
   })
   schedule()
  },{rootMargin:'120px 0px'})
  stageData.forEach(s=>io.observe(s.el))
 }
 function update(){
  rafId=0
  smoothX+=(pointerX-smoothX)*.08
  smoothY+=(pointerY-smoothY)*.08
  let needsMore=Math.abs(pointerX-smoothX)>.001||Math.abs(pointerY-smoothY)>.001
  const mobScale=isMobile()?.42:1
  stageData.forEach(s=>{
   if(!s.visible)return
   const rect=s.el.getBoundingClientRect()
   const span=Math.max(1,innerHeight+rect.height)
   const progress=clamp((innerHeight-rect.top)/span*2-1,-1,1)
   const maxY=Math.min(rect.height*.048,46)
   const maxX=Math.min(rect.width*.035,34)
   s.layers.forEach(l=>{
    const ty=clamp(progress*l.scrollDepth*115*mobScale+smoothY*(l.mouseDepth*.45),-maxY,maxY)
    const tx=finePointer?clamp(smoothX*l.mouseDepth,-maxX,maxX):0
    l.el.style.transform=`translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0)`
   })
  })
  if(needsMore)schedule()
 }
 function schedule(){if(!rafId)rafId=requestAnimationFrame(update)}
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule,{passive:true})
 if(finePointer){
  addEventListener('pointermove',e=>{
   pointerX=clamp((e.clientX/Math.max(1,innerWidth))*2-1,-1,1)
   pointerY=clamp((e.clientY/Math.max(1,innerHeight))*2-1,-1,1)
   schedule()
  },{passive:true})
  addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;schedule()},{passive:true})
 }
 schedule()
}
})()
