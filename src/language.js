/* Screen text only. Game rules, IDs, seed, saves and the musical score
 * always use the same source values. No external service is needed. */
const Language=(()=>{
 'use strict'
 const key='chordsaga.language'
 const variants=['zh-Hant','zh-Hans']
 let simple=false
 try{simple=localStorage.getItem(key)===variants[1]}catch{}
 const traditional='並佔併來俱個們側備傳傷傾優儲內兩冊凱刪則劃劇劍動勝勢勵匯區協參叢啟喚單嗎嘆圓圖團場塊壇夢奪學實寫將專尋對層屬峽嵐巒師帶幣幫廳張強彈後徑從復愛態憶應戰戲換揮搖撥撲擇擊擋據攔敗敵數斷於時暫曉會條梟棄極構槳樂樓標樣機檔歸殘氣決沒況減測湊湧準滅滿漲漸濤瀉瀏瀾為烏無煙熱熾燈營燭燻燼爭獎獨獲獸現環當疊發盡盤確礎礙礦禮種稱積竅競筍節籃籟紀紅紋純紙級細終組結給維網綻線編練縫總績織繪繼續習聖聲聽臺與華萬葉著蒼蓮蕭薔薦藍處號衛補裝裡製複襲見規視覺覽觸計訊記訣訪設詠試詳認語說誰調請謎譜議護讀變讓豎貝貨買費貼資賦購贏較載輪轉轟農迴這連進遊運過達遠適選遺還邊釋鈴銀銅銜鋼錄錢鍛鍵鎖鎮鏡鐘鐵鑑長門閉開間關陽階隕際隨險隻雙雜離難電霧靈靜響頁頂項順預領頭題額願顫顯風飛飲飾養餘饋體髮鬆鬥鱗鳥鳴麼點齊龍龜腦輸'
 const simplified='并占并来具个们侧备传伤倾优储内两册凯删则划剧剑动胜势励汇区协参丛启唤单吗叹圆图团场块坛梦夺学实写将专寻对层属峡岚峦师带币帮厅张强弹后径从复爱态忆应战戏换挥摇拨扑择击挡据拦败敌数断于时暂晓会条枭弃极构桨乐楼标样机档归残气决没况减测凑涌准灭满涨渐涛泻浏澜为乌无烟热炽灯营烛熏烬争奖独获兽现环当叠发尽盘确础碍矿礼种称积窍竞笋节篮籁纪红纹纯纸级细终组结给维网绽线编练缝总绩织绘继续习圣声听台与华万叶着苍莲萧蔷荐蓝处号卫补装里制复袭见规视觉览触计讯记诀访设咏试详认语说谁调请谜谱议护读变让竖贝货买费贴资赋购赢较载轮转轰农回这连进游运过达远适选遗还边释铃银铜衔钢录钱锻键锁镇镜钟铁鉴长门闭开间关阳阶陨际随险只双杂离难电雾灵静响页顶项顺预领头题额愿颤显风飞饮饰养余馈体发松斗鳞鸟鸣么点齐龙龟脑输'
 const letters=new Map(Array.from(traditional,(ch,i)=>[ch,simplified[i]]))
 const phrases={
   '德布西':'德彪西','蕭邦':'肖邦','揹著':'背着','設定':'设置','匯入':'导入','匯出':'导出',
   '連結':'链接','資訊':'信息','紀錄':'记录','觸覺回饋':'触觉反馈','點選':'点击','複製':'复制',
   '網路':'网络','預設':'默认','載入':'加载','儲存':'保存','滑鼠':'鼠标','螢幕':'屏幕',
   '原聲廳':'原声厅','資料夾':'文件夹','音訊':'音频','重新整理':'刷新','裝置':'设备',
   '搖桿':'摇杆','手動':'手动','套用':'应用','樂譜碎片':'乐谱碎片','傳送':'发送','試玩檔':'试玩文件','解開 ZIP':'解压 ZIP','這台':'这台','計畫':'计划'
 }
 const words=new RegExp(Object.keys(phrases).join('|'),'gu')
 function hans(str){
   return str.replace(words,w=>phrases[w]).replace(/[一-鿿]/gu,ch=>letters.get(ch)||ch)
 }
 const text=str=>simple?hans(str):str
 const attributes=['title','aria-label','alt','aria-description','aria-valuetext','placeholder']
 const original=new WeakMap()
 // Keep the original string for each changed node. Some simplified characters
 // have several traditional equivalents. Never guess on the way back.
 function patch(node,attr=''){
   const now=attr?node.getAttribute(attr):node.data
   if(!now)return
   let values=original.get(node),prior=values?.[attr]
   const source=prior?.rendered===now?prior.source:now
   const rendered=text(source)
   if(rendered===now)return
   if(!values){values=Object.create(null);original.set(node,values)}
   values[attr]={source,rendered}
   if(attr)node.setAttribute(attr,rendered)
   else node.data=rendered
 }
 const name=()=>simple?'切換到繁體中文':'切换到简体中文'
 function toggle(compact=false){
   return `<button type="button" class="language-switch${compact?' concise':''}" data-do="language" title="${name()}" aria-label="${name()}" translate="no"><span lang="zh-Hant">繁</span><i></i><span lang="zh-Hans">简</span></button>`
 }
 function paint(node){
   if(node.nodeType===3){if(!node.parentElement?.closest('script,style,[translate="no"]'))patch(node);return}
   if(node.nodeType!==1||node.tagName==='SCRIPT'||node.tagName==='STYLE')return
   if(node.hasAttribute('translate')&&node.getAttribute('translate')==='no'){
     if(node.dataset.do==='language'){
       node.title=name()
       node.setAttribute('aria-label',name())
     }
     return
   }
   for(const attr of attributes)if(node.hasAttribute(attr))patch(node,attr)
   for(let child=node.firstChild;child;child=child.nextSibling)paint(child)
 }
 const observer=new MutationObserver(list=>{
   for(const record of list){
     if(!record.target.isConnected||record.target.nodeName==='SCRIPT'||record.target.nodeName==='STYLE')continue
     if(record.type==='childList'){
       for(const node of record.addedNodes)if(node.isConnected)paint(node)
     }else if(record.type==='characterData')paint(record.target)
     else if(!record.target.closest('[translate="no"]'))patch(record.target,record.attributeName)
   }
 })
 const title=document.title,description=document.querySelector('meta[name="description"]')
 const summary=description?.content
 function apply(){
   observer.disconnect()
   document.documentElement.lang=variants[+simple]
   document.title=text(title)
   if(description)description.content=text(summary)
   paint(document.body)
   if(simple)observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:attributes})
 }
 function change(){
   simple=!simple
   try{localStorage.setItem(key,variants[+simple])}catch{}
   apply()
 }
 apply()
 return {text,toggle,change}
})()
