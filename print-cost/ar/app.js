(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';

  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fmt(v,d){
    if(v==null||!isFinite(v)) return '—';
    if(d==null) d=Math.abs(v)>=100?0:2;
    var s=Number(v).toFixed(d);
    var neg=s.charAt(0)==='-'; if(neg) s=s.slice(1);
    var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); s=trim(p.join('.'));
    return (neg?'-':'')+s;
  }
  function q(v,d){ var s=fmt(v,d); return L()==='ar'?ISOc+s+ISOE:s; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function money(v,d){ return uv(v, L()==='ar'?CUR_AR:CUR_EN, d==null?0:d); }

  /*MATH-START*/
  function sheetsPerCopy(pages,pps){ return Math.ceil(pages/pps); }
  function sheetsTotal(copies,pages,pps,wastePct){ var base=copies*sheetsPerCopy(pages,pps); return Math.ceil(base*(1+wastePct/100)); }
  function reamsBuy(sheets){ return Math.ceil(sheets/500); }
  function paperCost(sheets,ream){ return reamsBuy(sheets)*ream; }
  function inkCost(sheets,ink){ return sheets*ink; }
  function labourCost(sheets,mins,rate){ return (sheets/100*mins)/60*rate; }
  function totalCost(copies,pages,pps,waste,ream,ink,mins,rate){
    var sh=sheetsTotal(copies,pages,pps,waste);
    var p=paperCost(sh,ream), i=inkCost(sh,ink), l=labourCost(sh,mins,rate);
    return {sheets:sh,paper:p,ink:i,labour:l,total:p+i+l};
  }
  function priceForMargin(total,marginPct){ return total/(1-marginPct/100); }
  function priceForMarkup(total,markupPct){ return total*(1+markupPct/100); }
  /*MATH-END*/

  var copiesEl=document.getElementById('copies'), pagesEl=document.getElementById('pages'), ppsEl=document.getElementById('pps');
  var reamEl=document.getElementById('ream'), inkEl=document.getElementById('ink'), wasteEl=document.getElementById('waste');
  var rateEl=document.getElementById('rate'), minsEl=document.getElementById('mins'), marginEl=document.getElementById('margin');
  var outP=document.getElementById('out-paper'), noteP=document.getElementById('note-paper'), wrapP=document.getElementById('wrap-paper');
  var outC=document.getElementById('out-cost'), noteC=document.getElementById('note-cost'), wrapC=document.getElementById('wrap-cost');
  var outR=document.getElementById('out-price'), noteR=document.getElementById('note-price'), wrapR=document.getElementById('wrap-price');
  var state={tab:'paper'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      copies:n(copiesEl,500,1,100000), pages:n(pagesEl,8,1,400), pps:parseInt(ppsEl.value,10)===1?1:2,
      ream:n(reamEl,180,1,5000), ink:n(inkEl,0.35,0,50), waste:n(wasteEl,5,0,40),
      rate:n(rateEl,60,0,2000), mins:n(minsEl,6,0,120), margin:n(marginEl,30,1,90)
    };
  }

  function renderPaper(){
    var d=read();
    var spc=sheetsPerCopy(d.pages,d.pps);
    var base=d.copies*spc;
    var sh=sheetsTotal(d.copies,d.pages,d.pps,d.waste);
    var wasteSheets=sh-base;
    var reams=reamsBuy(sh);
    var cost=paperCost(sh,d.ream);
    outP.innerHTML=verdict('v-ok',T('SHEETS','الفرايط'),
      T(q(sh,0)+' sheets for '+q(d.copies,0)+' copies of '+q(d.pages,0)+' pages.', q(sh,0)+' فرخ لـ'+q(d.copies,0)+' نسخة من '+q(d.pages,0)+' صفحة.'),
      T('That is '+uv(spc, L()==='ar'?'فرخ للنسخة':'sheets a copy',0)+', plus '+uv(wasteSheets,L()==='ar'?'فرخ':'sheets',0)+' of waste.',
        'يعني '+uv(spc,L()==='ar'?'فرخ للنسخة':'sheets a copy',0)+'، وزيهم '+uv(wasteSheets,L()==='ar'?'فرخ وَست':'sheets of waste',0)+'.'))+
      kpis([
        [T('Sheets','الفرايط'), q(sh,0)],
        [T('Before waste','قبل الوَست'), q(base,0)],
        [T('Reams to buy','الرزم اللي هتشتريها'), q(reams,0)],
        [T('Paper cost','تكلفة الورق'), money(cost)]
      ]);
    noteP.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.copies,0)+' copies × '+fmt(spc,0)+' sheets = '+fmt(base,0)+' sheets, plus '+fmt(d.waste,0)+'% = '+fmt(sh,0)+', which is '+fmt(reams,0)+' reams at '+fmt(d.ream,0)+', so the paper is '+fmt(cost,0)+'.',
        q(d.copies,0)+' نسخة × '+q(spc,0)+' فرخ = '+q(base,0)+' فرخ، زائد '+q(d.waste,0)+'% = '+q(sh,0)+'، يعني '+q(reams,0)+' رزمة على '+q(d.ream,0)+'، فالورق بـ'+q(cost,0)+'.');
    var rows=[100,250,500,1000,2500,5000].map(function(c){
      var s=sheetsTotal(c,d.pages,d.pps,d.waste);
      var mark=c===d.copies?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(c,0)+'</td><td class="n">'+q(s,0)+'</td><td class="n">'+q(reamsBuy(s),0)+'</td><td class="n">'+q(paperCost(s,d.ream),0)+'</td></tr>';
    }).join('');
    wrapP.innerHTML='<table class="tbl"><thead><tr><th>'+T('Copies','النسخ')+'</th><th>'+T('Sheets','الفرايط')+'</th><th>'+T('Reams','الرزم')+'</th><th>'+T('Paper cost','تكلفة الورق')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same job at six run lengths. Paper is nearly linear, which is why long runs are cheap and short runs are not: the waste percentage and the setup time do not shrink with the order.','نفس الشغل على ست أطوال. الورق شبه خط مستقيم، وعشان كده الشغل الطويل رخيص والقصير لأ: نسبة الوَست ووقت التجهيز مش بيقلّوا مع الأوردر.')+'</p>';
  }

  function renderCost(){
    var d=read();
    var t=totalCost(d.copies,d.pages,d.pps,d.waste,d.ream,d.ink,d.mins,d.rate);
    var perCopy=t.total/d.copies;
    var pct=function(x){ return Math.round(x/t.total*100); };
    outC.innerHTML=verdict('v-ok',T('COST','التكلفة'),
      T('The job costs '+money(t.total)+', which is '+money(perCopy,2)+' a copy.', 'الشغل بيكلف '+money(t.total)+'، يعني '+money(perCopy,2)+' للنسخة.'),
      T('Paper '+money(t.paper)+', ink '+money(t.ink)+', labour '+money(t.labour)+'.','ورق '+money(t.paper)+'، حبر '+money(t.ink)+'، مصنعية '+money(t.labour)+'.'))+
      kpis([
        [T('Total cost','إجمالي التكلفة'), money(t.total)],
        [T('Paper','الورق'), money(t.paper), q(pct(t.paper),0)+'%'],
        [T('Ink','الحبر'), money(t.ink), q(pct(t.ink),0)+'%'],
        [T('Labour','المصنعية'), money(t.labour), q(pct(t.labour),0)+'%']
      ]);
    noteC.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T('paper '+fmt(reamsBuy(t.sheets),0)+' reams × '+fmt(d.ream,0)+' = '+fmt(t.paper,0)+', ink '+fmt(t.sheets,0)+' × '+fmt(d.ink,2)+' = '+fmt(t.ink,0)+', labour '+fmt(t.sheets/100*d.mins,0)+' minutes at '+fmt(d.rate,0)+' an hour = '+fmt(t.labour,0)+'. Total '+fmt(t.total,0)+'.',
        'ورق '+q(reamsBuy(t.sheets),0)+' رزمة × '+q(d.ream,0)+' = '+q(t.paper,0)+'، حبر '+q(t.sheets,0)+' × '+q(d.ink,2)+' = '+q(t.ink,0)+'، مصنعية '+q(t.sheets/100*d.mins,0)+' دقيقة على '+q(d.rate,0)+' في الساعة = '+q(t.labour,0)+'. الإجمالي '+q(t.total,0)+'.');
    var rows=[0,2,5,10,20].map(function(w){
      var tt=totalCost(d.copies,d.pages,d.pps,w,d.ream,d.ink,d.mins,d.rate);
      var mark=Math.abs(w-d.waste)<0.5?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(w,0)+'%</td><td class="n">'+q(tt.sheets,0)+'</td><td class="n">'+q(tt.total,0)+'</td><td class="n">'+q(tt.total/d.copies,2)+'</td></tr>';
    }).join('');
    wrapC.innerHTML='<table class="tbl"><thead><tr><th>'+T('Waste','الوَست')+'</th><th>'+T('Sheets','الفرايط')+'</th><th>'+T('Total cost','إجمالي التكلفة')+'</th><th>'+T('Per copy','للنسخة')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('Waste is not a rounding error. One more point of it costs '+fmt((totalCost(d.copies,d.pages,d.pps,d.waste+1,d.ream,d.ink,d.mins,d.rate).total-t.total),1)+' on this job, and a shop quoting at zero waste is quoting at a loss it has not noticed yet.','الوَست مش تقريب. كل نقطة منه هنا بتكلف '+fmt((totalCost(d.copies,d.pages,d.pps,d.waste+1,d.ream,d.ink,d.mins,d.rate).total-t.total),1)+' على الشغل ده، ومطبعة بتسعّر بوَست صفر بتسعّر بخسارة لسه ما خدتش بالها.')+'</p>';
  }

  function renderPrice(){
    var d=read();
    var t=totalCost(d.copies,d.pages,d.pps,d.waste,d.ream,d.ink,d.mins,d.rate);
    var priceM=priceForMargin(t.total,d.margin);
    var priceK=priceForMarkup(t.total,d.margin);
    var gap=priceM-priceK;
    var realMarginOnMarkup=(priceK-t.total)/priceK*100;
    outR.innerHTML=verdict(gap>0?'v-warn':'v-ok',T('PRICE','السعر'),
      T('Charge '+money(priceM)+' to keep a '+q(d.margin,0)+'% margin, which is '+money(priceM/d.copies,2)+' a copy.', 'اطلب '+money(priceM)+' عشان تسيب هامش '+q(d.margin,0)+'%، يعني '+money(priceM/d.copies,2)+' للنسخة.'),
      T('A '+q(d.margin,0)+'% markup instead would be '+money(priceK)+', and its real margin is only '+q(realMarginOnMarkup,1)+'%.','الماركب '+q(d.margin,0)+'% بدلها يبقى '+money(priceK)+'، وهامشه الحقيقي '+q(realMarginOnMarkup,1)+'% بس.'))+
      kpis([
        [T('Price at your margin','السعر بالهامش'), money(priceM)],
        [T('Profit','الربح'), money(priceM-t.total)],
        [T('Per copy','للنسخة'), money(priceM/d.copies,2)],
        [T('Money left on the table','فلوس ضايعة'), money(gap)]
      ]);
    noteR.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T('cost '+fmt(t.total,0)+' ÷ (1 − '+fmt(d.margin,0)/100+' = '+fmt(1-d.margin/100,2)+') = '+fmt(priceM,0)+'. The markup way: '+fmt(t.total,0)+' × '+fmt(1+d.margin/100,2)+' = '+fmt(priceK,0)+', which is '+fmt(gap,0)+' less.',
        'التكلفة '+q(t.total,0)+' ÷ (1 − '+q(d.margin,0)/100+' = '+q(1-d.margin/100,2)+') = '+q(priceM,0)+'. بطريقة الماركب: '+q(t.total,0)+' × '+q(1+d.margin/100,2)+' = '+q(priceK,0)+'، يعني أقل بـ'+q(gap,0)+'.');
    var rows=[10,20,30,40,50].map(function(m){
      var pm=priceForMargin(t.total,m), pk=priceForMarkup(t.total,m);
      var mark=Math.abs(m-d.margin)<0.5?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(m,0)+'%</td><td class="n">'+q(pm,0)+'</td><td class="n">'+q(pk,0)+'</td><td class="n">'+q(pm-pk,0)+'</td><td class="n">'+q((pk-t.total)/pk*100,1)+'%</td></tr>';
    }).join('');
    wrapR.innerHTML='<table class="tbl"><thead><tr><th>'+T('You want','عايز')+'</th><th>'+T('Price at that margin','السعر بالهامش')+'</th><th>'+T('Price at that markup','السعر بالماركب')+'</th><th>'+T('Gap','الفرق')+'</th><th>'+T('Real margin of the markup','هامش الماركب الحقيقي')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('At 10 percent the two columns are almost the same, which is why nobody notices the problem until the percentages get serious. At 50 percent the markup price carries only a 33 percent margin.','على 10% العمودين شبه بعض، وعشان كده محدش بياخد باله من المشكلة لحد ما النسب تكبر. على 50% سعر الماركب شايل هامش 33% بس.')+'</p>';
  }

  function render(){
    if(state.tab==='paper') renderPaper();
    if(state.tab==='cost') renderCost();
    if(state.tab==='price') renderPrice();
  }
  function show(tab){
    state.tab=tab;
    ['paper','cost','price'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [copiesEl,pagesEl,ppsEl,reamEl,inkEl,wasteEl,rateEl,minsEl,marginEl].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',function(){ render(); });

  var p=new URLSearchParams(location.search);
  var tab=p.get('tab'); show(tab==='cost'||tab==='price'?tab:'paper');
})();
