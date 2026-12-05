/* 逻辑真题：每日 15 题（每题计时）、整卷 30 题 55 分钟、错题本。题目数据在 logic.js（window.K199L） */
(function(){
"use strict";
var K=window.K199, L=window.K199L; if(!K||!L) return;
var st=K.st; st.lg=st.lg||{}; var G=st.lg; G.r=G.r||{}; G.d=G.d||{}; G.p=G.p||{};
var DAILY=15, TARGET=110, PAPER_MIN=55, AB="ABCDE";
var Q={}, YEARS=[];
L.forEach(function(r){var id=r[0]+"-"+r[1];Q[id]=r;if(YEARS.indexOf(r[0])<0)YEARS.push(r[0])});
YEARS.sort(function(a,b){return b-a});
function yearIds(y){return L.filter(function(r){return r[0]===y}).map(function(r){return r[0]+"-"+r[1]})}
function today(){return K.ymd(new Date())}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function wrongIds(){return Object.keys(G.r).filter(function(id){return Q[id]&&G.r[id].w})}
function save(){K.save()}

var cur=null, tick=null; // cur: {mode:"daily"|"wrong"|"paper", ids, pos, y}

// ---------- 每日 15 题 ----------
function freshIds(n){
  var exY=K.exam().getFullYear();
  var fresh=Object.keys(Q).filter(function(id){return !G.r[id]});
  // 最近 4 年留给整套模拟，先做更早的年份
  var early=shuffle(fresh.filter(function(id){return Q[id][0]<exY-3}));
  var late=shuffle(fresh.filter(function(id){return Q[id][0]>=exY-3}));
  var ids=early.concat(late).slice(0,n);
  // 全部做过一遍以后：先出错过的，再出用时最长的
  if(ids.length<n)ids=ids.concat(Object.keys(Q).filter(function(id){return ids.indexOf(id)<0}).sort(function(a,b){var x=G.r[a]||{},y=G.r[b]||{};return (y.w||0)-(x.w||0)||(y.t||0)-(x.t||0)}).slice(0,n-ids.length));
  return ids;
}
function dailySet(){
  var d=G.d[today()];if(d)return d;
  d=G.d[today()]={ids:freshIds(DAILY),pos:0,ok:0,sec:0};save();return d;
}

// ---------- 渲染 ----------
function box(){return document.getElementById("lqbox")}
function stopTick(){if(tick){clearInterval(tick);tick=null}}
function fmt(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}

function home(){
  stopTick();cur=null;
  var done=Object.keys(G.r).filter(function(id){return Q[id]}).length;
  var ok=Object.keys(G.r).filter(function(id){return Q[id]&&G.r[id].ok}).length;
  var d=G.d[today()], dp=d?d.pos:0, w=wrongIds().length;
  var h='<div class="note"><b>怎么用：</b>每天做 <b>15 题</b>，每题目标 <b>1 分 50 秒</b>（考场 55 分钟 30 题的速度）。做完马上看解析。错的进错题本，再做对一次就移出。<br>'
   +'整卷模式和考场一样：55 分钟、交卷前不给答案。最近 4 年的卷子建议留到整套模拟那几天再做。</div>';
  h+='<div class="card"><div class="row"><h3>今天 15 题</h3><span class="small">已做 '+Math.min(dp,DAILY)+' / '+DAILY+'</span></div>'
   +'<span class="qzbar"><span style="width:'+(Math.min(dp,DAILY)/DAILY*100)+'%"></span></span>'
   +(d&&dp>=d.ids.length?'<p>今天做完了：对 <b>'+d.ok+'</b> / '+d.ids.length+' 题，平均每题 '+fmt(d.sec/d.ids.length)+'。</p><div class="acts"><button data-lq="more">再来 15 题</button></div>'
     :'<div class="acts"><button class="pri" data-lq="daily">'+(dp?"继续":"开始")+'今天的 15 题</button></div>')+'</div>';
  h+='<div class="card"><div class="row"><h3>错题本</h3><span class="small">'+w+' 题</span></div>'
   +(w?'<div class="acts"><button data-lq="wrong">重做错题（'+w+'）</button></div>':'<p class="small">还没有错题。</p>')+'</div>';
  h+='<div class="card"><div class="row"><h3>整卷：一年 30 题，55 分钟</h3><span class="small">总进度：做过 '+done+' / '+L.length+' 题，正确率 '+(done?Math.round(ok/done*100):0)+'%</span></div><div class="lqyears">';
  YEARS.forEach(function(y){var p=G.p[y],t;
    if(p&&p.done)t='上次 '+p.score+' / '+p.n+' 题';else if(p)t='做到一半，点继续';else t='没做过';
    h+='<button data-lq="paper" data-y="'+y+'"><b>'+y+' 年</b><br><span class="small">'+t+'</span></button>'});
  h+='</div></div>';
  box().innerHTML=h;
}

function optsHtml(q,picked,reveal,sel){
  return '<div class="opts">'+q[3].map(function(o,i){var c="";
    if(reveal){if(i===q[4])c="right";else if(i===picked)c="wrong"}else if(i===sel)c="sel";
    return '<button data-lo="'+i+'" class="'+c+'"'+(reveal?" disabled":"")+'><b>'+AB[i]+'</b><span>'+o+'</span></button>'}).join("")+'</div>';
}
function title(id){var q=Q[id];return q[0]+' 年第 '+q[1]+' 题'}

function practice(){
  var id=cur.ids[cur.pos],q=Q[id];
  if(!id){return finish()}
  var rev=cur.picked!=null;
  var h='<div class="card"><div class="row"><h3>'+({wrong:"错题本",extra:"加练",daily:"今天 15 题"}[cur.mode])+' · 第 '+(cur.pos+1)+' / '+cur.ids.length+' 题</h3>'
   +'<span class="small">用时 <span class="lqtime" id="lqt">'+fmt(rev?cur.used:0)+'</span>（目标 '+fmt(TARGET)+'）</span></div>'
   +'<span class="small">'+title(id)+'</span><div class="lqstem">'+q[2]+'</div>'+optsHtml(q,cur.picked,rev);
  if(rev){var ok=cur.picked===q[4];
    h+='<p><b>'+(ok?"✓ 对了":"✗ 错了，正确答案 "+AB[q[4]])+'</b>'+(cur.used>TARGET?'<span class="small">　超时 '+fmt(cur.used-TARGET)+'，考场上这题该先跳过</span>':"")+'</p>'
     +'<div class="lqex"><b>解析</b>'+q[5]+'</div>';
  }
  h+='<div class="qnav"><button class="wbtn" data-lq="home">← 返回</button>'+(rev?'<button class="wbtn pri" data-lq="next">'+(cur.pos+1<cur.ids.length?"下一题（Enter）":"看结果（Enter）")+'</button>':'<span class="small">按 1–5 或 A–E 也能选</span>')+'</div></div>';
  box().innerHTML=h;
  stopTick();
  if(!rev){cur.t0=Date.now();tick=setInterval(function(){var el=document.getElementById("lqt");if(!el)return stopTick();
    var s=(Date.now()-cur.t0)/1000;el.textContent=fmt(s);el.classList.toggle("over",s>TARGET)},1000)}
}
function pick(i){
  var id=cur.ids[cur.pos],q=Q[id];if(cur.picked!=null)return;
  cur.picked=i;cur.used=Math.round((Date.now()-cur.t0)/1000);stopTick();
  var ok=i===q[4],r=G.r[id]||{n:0};
  r.n++;r.ok=ok?1:0;r.t=cur.used;r.w=ok?0:1;G.r[id]=r;
  if(cur.mode==="daily"){var d=G.d[today()];d.pos=cur.pos+1;d.ok+=ok?1:0;d.sec+=cur.used}
  cur.ok+=ok?1:0;save();practice();
}
function next(){cur.pos++;cur.picked=null;if(cur.pos>=cur.ids.length)return finish();practice();window.scrollTo(0,box().offsetTop-80)}
function finish(){
  if(cur.mode==="daily"){home();return}
  box().innerHTML='<div class="card"><h3>'+(cur.mode==="wrong"?"错题本做完一轮":"加练做完")+'</h3><p>这一组对了 <b>'+cur.ok+'</b> / '+cur.ids.length+' 题，还剩 '+wrongIds().length+' 道错题。</p><div class="acts"><button data-lq="home">返回</button></div></div>';
  cur=null;
}
function start(mode){
  if(mode==="daily"||mode==="more"){
    if(mode==="more"){cur={mode:"extra",ids:freshIds(DAILY),pos:0,ok:0,picked:null};return practice()}
    var d=dailySet();if(d.pos>=d.ids.length)return home();
    cur={mode:"daily",ids:d.ids,pos:d.pos,ok:0,picked:null};return practice();
  }
  if(mode==="wrong"){var w=shuffle(wrongIds());if(!w.length)return home();cur={mode:"wrong",ids:w,pos:0,ok:0,picked:null};return practice()}
}

// ---------- 整卷 ----------
function paper(y){
  if(!G.p[y])G.p[y]={ans:{},start:Date.now(),done:0};
  cur={mode:"paper",y:y,ids:yearIds(y),pos:0};
  save();paperView();
}
function left(p){return PAPER_MIN*60-(Date.now()-p.start)/1000}
function paperView(){
  var y=cur.y,p=G.p[y],ids=cur.ids,id=ids[cur.pos],q=Q[id],sel=p.ans[id];
  var n=Object.keys(p.ans).length;
  var h='<div class="card"><div class="row"><h3>'+y+' 年逻辑整卷'+(p.done?'（已交卷：对 '+p.score+' / '+p.n+' 题）':'')+'</h3>'
   +(p.done?'':'<span class="small">剩余 <span class="lqtime" id="lqt">'+fmt(left(p))+'</span>　已答 '+n+' / '+ids.length+'</span>')+'</div>'
   +'<div class="lqgrid">'+ids.map(function(x,i){var c="";
      if(p.done)c=p.ans[x]===Q[x][4]?"ok":"no";else if(p.ans[x]!=null)c="has";
      return '<button data-lg="'+i+'" class="'+c+(i===cur.pos?" cur":"")+'">'+Q[x][1]+'</button>'}).join("")+'</div>'
   +'<span class="small">'+title(id)+'</span><div class="lqstem">'+q[2]+'</div>'
   +optsHtml(q,sel,!!p.done,sel);
  if(p.done)h+='<p><b>'+(sel===q[4]?"✓ 对了":sel==null?"没答，正确答案 "+AB[q[4]]:"✗ 选了 "+AB[sel]+"，正确答案 "+AB[q[4]])+'</b></p><div class="lqex"><b>解析</b>'+q[5]+'</div>';
  h+='<div class="qnav"><button class="wbtn" data-lq="home">← 返回（计时不停）</button><span>'
   +(cur.pos>0?'<button class="wbtn" data-lq="prev">上一题</button> ':'')
   +(cur.pos<ids.length-1?'<button class="wbtn'+(p.done||sel!=null?" pri":"")+'" data-lq="pnext">下一题</button> ':'')
   +(p.done?'<button class="wbtn" data-lq="again">重新做这一卷</button>':'<button class="wbtn pri" data-lq="submit">交卷</button>')+'</span></div></div>';
  box().innerHTML=h;
  stopTick();
  if(!p.done)tick=setInterval(function(){var el=document.getElementById("lqt");if(!el)return stopTick();
    var s=left(p);el.textContent=fmt(s);el.classList.toggle("over",s<300);if(s<=0){stopTick();submit(true)}},1000);
}
function submit(auto){
  var p=G.p[cur.y];if(p.done)return;
  var n=Object.keys(p.ans).length;
  if(!auto&&n<cur.ids.length&&!confirm("还有 "+(cur.ids.length-n)+" 题没答。考场上最后要按统计全部涂满。确定交卷？"))return;
  var ok=0;cur.ids.forEach(function(id){var a=p.ans[id];if(a==null)return;
    var r=G.r[id]||{n:0},good=a===Q[id][4];r.n++;r.ok=good?1:0;r.w=good?0:1;G.r[id]=r;if(good)ok++});
  p.done=1;p.score=ok;p.n=cur.ids.length;p.used=Math.min(PAPER_MIN*60,Math.round((Date.now()-p.start)/1000));save();
  if(auto)alert("55 分钟到了，已自动交卷。");
  cur.pos=0;paperView();
}

// ---------- 事件 ----------
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-lq],[data-lo],[data-lg]");if(!b)return;
  var a=b.dataset.lq;
  if(b.dataset.lo!=null){if(!cur)return;var i=+b.dataset.lo;
    if(cur.mode==="paper"){var p=G.p[cur.y];if(p.done)return;p.ans[cur.ids[cur.pos]]=i;save();paperView()}else pick(i);return}
  if(b.dataset.lg!=null){cur.pos=+b.dataset.lg;paperView();return}
  if(!document.getElementById("lq").classList.contains("show")){K.show("lq")}
  if(a==="home")home();
  else if(a==="daily"||a==="more"||a==="wrong")start(a);
  else if(a==="paper"){var y=+b.dataset.y;if(G.p[y]&&!G.p[y].done&&left(G.p[y])<=0){cur={mode:"paper",y:y,ids:yearIds(y),pos:0};submit(true);return}paper(y)}
  else if(a==="next")next();
  else if(a==="prev"){cur.pos--;paperView()}
  else if(a==="pnext"){cur.pos++;paperView()}
  else if(a==="submit")submit(false);
  else if(a==="again"){if(!confirm("清掉这一卷上次的答案，重新计时 55 分钟？"))return;G.p[cur.y]={ans:{},start:Date.now(),done:0};cur.pos=0;save();paperView()}
});
document.addEventListener("keydown",function(e){
  var sec=document.getElementById("lq");if(!sec||!sec.classList.contains("show")||!cur||e.ctrlKey||e.metaKey||e.altKey||(e.target.closest&&e.target.closest("input,textarea,select")))return;
  var k=e.key.toUpperCase(),i="12345".indexOf(k);if(i<0)i=AB.indexOf(k);
  if(i>=0&&k.length===1){
    if(cur.mode==="paper"){var p=G.p[cur.y];if(!p.done){p.ans[cur.ids[cur.pos]]=i;save();paperView()}}
    else if(cur.picked==null)pick(i);
  }else if(e.key==="Enter"&&cur.mode!=="paper"&&cur.picked!=null){e.preventDefault();next()}
});
home();
window.K199LQ={home:home,count:L.length};
})();
