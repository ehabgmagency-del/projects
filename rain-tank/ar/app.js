(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';

  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fmt(v,d){
    if(v==null||!isFinite(v)) return '—';
    if(d==null) d=Math.abs(v)>=100?0:1;
    var s=Number(v).toFixed(d);
    var neg=s.charAt(0)==='-'; if(neg) s=s.slice(1);
    var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); s=trim(p.join('.'));
    return (neg?'-':'')+s;
  }
  function q(v,d){ var s=fmt(v,d); return L()==='ar'?ISOc+s+ISOE:s; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function money(v,d){ return uv(v, L()==='ar'?CUR_AR:CUR_EN, d==null?0:d); }
  function lt(v,d){ return uv(v, L()==='ar'?'لتر':'litres', d==null?0:d); }
  function m3(v,d){ return uv(v, L()==='ar'?'م³':'m³', d==null?2:d); }
  function daysU(v,d){ return uv(v, L()==='ar'?'يوم':'days', d==null?1:d); }
  function yearsU(v,d){ return uv(v, L()==='ar'?'سنة':'years', d==null?1:d); }
  function mmU(v,d){ return uv(v, L()==='ar'?'مم':'mm', d==null?0:d); }
  function area(v,d){ return uv(v, L()==='ar'?'م²':'m²', d==null?0:d); }

  /*MATH-START*/
  function catchL(areaM2, rainMm, coef){ return areaM2*rainMm*coef; }
  function catchM3(areaM2, rainMm, coef){ return catchL(areaM2,rainMm,coef)/1000; }
  function daysOfUse(areaM2, rainMm, coef, useL){ return useL>0 ? catchL(areaM2,rainMm,coef)/useL : 0; }
  function billSaved(areaM2, rainMm, coef, priceM3){ return catchM3(areaM2,rainMm,coef)*priceM3; }
  function storageDays(tankL, useL){ return useL>0 ? tankL/useL : 0; }
  function fills(areaM2, rainMm, coef, tankL){ return tankL>0 ? catchL(areaM2,rainMm,coef)/tankL : 0; }
  function paybackYears(tankCost, areaM2, rainMm, coef, priceM3){
    var s=billSaved(areaM2,rainMm,coef,priceM3);
    return s>0 ? tankCost/s : Infinity;
  }
  /*MATH-END*/

  var elArea=document.getElementById('area'), elRain=document.getElementById('rain'), elCoef=document.getElementById('coef');
  var elUse=document.getElementById('use'), elTank=document.getElementById('tank'), elPrice=document.getElementById('price'), elCost=document.getElementById('cost');
  var outR=document.getElementById('out-roof'), noteR=document.getElementById('note-roof'), wrapR=document.getElementById('wrap-roof');
  var outT=document.getElementById('out-tank'), noteT=document.getElementById('note-tank'), wrapT=document.getElementById('wrap-tank');
  var outY=document.getElementById('out-year'), noteY=document.getElementById('note-year'), wrapY=document.getElementById('wrap-year');
  var state={tab:'roof'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      area:n(elArea,120,10,5000), rain:n(elRain,25,0,3000), coef:n(elCoef,0.8,0.2,1),
      use:n(elUse,400,10,20000), tank:n(elTank,2000,50,100000), price:n(elPrice,8,0.5,100), cost:n(elCost,6000,100,500000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderRoof(s){
    var L1=catchL(s.area,s.rain,s.coef), M3=catchM3(s.area,s.rain,s.coef);
    var d=daysOfUse(s.area,s.rain,s.coef,s.use), saved=billSaved(s.area,s.rain,s.coef,s.price);
    var weak = d<30;
    outR.innerHTML = verdict(weak?'v-warn':'v-ok', T('The roof','السطح'),
        T('The roof catches '+lt(L1)+' a year, which is '+m3(M3)+' and '+daysU(d)+' of your water.',
          'السطح بيلم '+lt(L1)+' في السنة، يعني '+m3(M3)+' و'+daysU(d)+' من استهلاكك.'),
        T('One millimetre of rain on one square metre is one litre, so the sum is only the area, the rainfall and what runs off.','ملليمتر مطر على متر مربع = لتر واحد، فالحسبة كلها المساحة والمطر واللي بيجري على الأرض.'))
      + kpis([
        [T('Rain a year','المطر في السنة'), mmU(s.rain), T('on the roof','على السطح')],
        [T('Caught a year','بيتلم في السنة'), lt(L1), m3(M3)],
        [T('That is','يعني'), daysU(d), T('of '+lt(s.use)+' a day','من '+lt(s.use)+' في اليوم')],
        [T('Off the bill','من الفاتورة'), money(saved,1), T('at '+money(s.price,2)+' a m³','على '+money(s.price,2)+' للمتر')]
      ]);
    noteR.textContent = T('With your numbers: '+area(s.area)+' × '+q(s.rain,0)+' mm × '+q(s.coef,2)+' = '+lt(L1)+', which is '+q(M3,2)+' m³. At '+lt(s.use)+' a day that is '+daysU(d)+', and '+q(M3,2)+' × '+money(s.price,2)+' = '+money(saved,1)+'.',
      'بأرقامك: '+area(s.area)+' × '+q(s.rain,0)+' مم × '+q(s.coef,2)+' = '+lt(L1)+'، يعني '+q(M3,2)+' م³. وعلى '+lt(s.use)+' في اليوم ده '+daysU(d)+'، و'+q(M3,2)+' × '+money(s.price,2)+' = '+money(saved,1)+'.');
    var rains=[25,50,100,200,400], rows=[];
    rains.forEach(function(r){
      var l2=catchL(s.area,r,s.coef), isCur=Math.abs(r-s.rain)<0.001;
      rows.push([{t:mmU(r),hl:isCur},{t:lt(l2),n:1},{t:m3(catchM3(s.area,r,s.coef)),n:1},{t:daysU(daysOfUse(s.area,r,s.coef,s.use)),n:1},{t:money(billSaved(s.area,r,s.coef,s.price),0),n:1}]);
    });
    wrapR.innerHTML = table([T('Rain a year','المطر في السنة'),T('Caught','بيتلم'),T('In cubic metres','بالمتر المكعب'),T('Days of use','أيام استخدام'),T('Off the bill','من الفاتورة')],rows);
  }

  function renderTank(s){
    var sd=storageDays(s.tank,s.use), fl=fills(s.area,s.rain,s.coef,s.tank);
    var pb=paybackYears(s.cost,s.area,s.rain,s.coef,s.price);
    var over = catchL(s.area,s.rain,s.coef) < s.tank;
    outT.innerHTML = verdict((over||pb>20)?'v-warn':'v-ok', T('The tank','التانك'),
        T('A '+lt(s.tank)+' tank holds '+daysU(sd)+' of your water, and the roof fills it '+q(fl,2)+' times a year.',
          'تانك '+lt(s.tank)+' بيشيل '+daysU(sd)+' من استهلاكك، والسطح بيملاه '+q(fl,2)+' مرة في السنة.'),
        over
          ? T('The roof never catches enough to fill it once, so anything above '+lt(catchL(s.area,s.rain,s.coef))+' is paid for and never used.','السطح عمره ما بيلم كفاية يملاه مرة، فأي حاجة فوق '+lt(catchL(s.area,s.rain,s.coef))+' بتتدفع ومبتتستخدمش.')
          : T('At '+money(s.cost,0)+' for the tank and '+money(billSaved(s.area,s.rain,s.coef,s.price),1)+' of water a year, it pays back in '+yearsU(pb)+'.','التانك بـ '+money(s.cost,0)+' والمية اللي بيوفرها '+money(billSaved(s.area,s.rain,s.coef,s.price),1)+' في السنة، فبيرجّع تمنه في '+yearsU(pb)+'.'))
      + kpis([
        [T('The tank holds','التانك بيشيل'), lt(s.tank), T('of rain','مطر')],
        [T('That is','يعني'), daysU(sd), T('of '+lt(s.use)+' a day','من '+lt(s.use)+' في اليوم')],
        [T('Full tanks a year','مرات الامتلاء في السنة'), q(fl,2), T('from this roof','من السطح ده')],
        [T('Pays back in','بيرجّع تمنه في'), isFinite(pb)?yearsU(pb):'—', T('at '+money(s.cost,0),'على '+money(s.cost,0))]
      ]);
    noteT.textContent = T('With your numbers: '+lt(s.tank)+' ÷ '+lt(s.use)+' = '+daysU(sd)+' of storage. '+lt(catchL(s.area,s.rain,s.coef))+' ÷ '+lt(s.tank)+' = '+q(fl,2)+' fills a year. '+money(s.cost,0)+' ÷ '+money(billSaved(s.area,s.rain,s.coef,s.price),1)+' = '+(isFinite(pb)?yearsU(pb):'—')+'.',
      'بأرقامك: '+lt(s.tank)+' ÷ '+lt(s.use)+' = '+daysU(sd)+' تخزين. و'+lt(catchL(s.area,s.rain,s.coef))+' ÷ '+lt(s.tank)+' = '+q(fl,2)+' مرة امتلاء في السنة. و'+money(s.cost,0)+' ÷ '+money(billSaved(s.area,s.rain,s.coef,s.price),1)+' = '+(isFinite(pb)?yearsU(pb):'—')+'.');
    wrapT.innerHTML = table([T('Tank','التانك'),T('Days of storage','أيام تخزين'),T('Fills a year','امتلاءات في السنة'),T('Pays back in','بيرجّع تمنه في')],[
      [{t:lt(500),hl:false},{t:daysU(storageDays(500,s.use)),n:1},{t:q(fills(s.area,s.rain,s.coef,500),2),n:1},{t:isFinite(paybackYears(s.cost/4,s.area,s.rain,s.coef,s.price))?yearsU(paybackYears(s.cost/4,s.area,s.rain,s.coef,s.price)):'—',n:1}],
      [{t:lt(1000),hl:false},{t:daysU(storageDays(1000,s.use)),n:1},{t:q(fills(s.area,s.rain,s.coef,1000),2),n:1},{t:isFinite(paybackYears(s.cost/2,s.area,s.rain,s.coef,s.price))?yearsU(paybackYears(s.cost/2,s.area,s.rain,s.coef,s.price)):'—',n:1}],
      [{t:lt(s.tank),hl:true},{t:daysU(storageDays(s.tank,s.use)),n:1},{t:q(fills(s.area,s.rain,s.coef,s.tank),2),n:1},{t:isFinite(pb)?yearsU(pb):'—',n:1}],
      [{t:lt(5000),hl:false},{t:daysU(storageDays(5000,s.use)),n:1},{t:q(fills(s.area,s.rain,s.coef,5000),2),n:1},{t:isFinite(paybackYears(s.cost*2.5,s.area,s.rain,s.coef,s.price))?yearsU(paybackYears(s.cost*2.5,s.area,s.rain,s.coef,s.price)):'—',n:1}]
    ]);
  }

  function renderYear(s){
    var d=daysOfUse(s.area,s.rain,s.coef,s.use), saved=billSaved(s.area,s.rain,s.coef,s.price);
    var useYear=s.use*365;
    var share=useYear>0? catchL(s.area,s.rain,s.coef)/useYear*100 : 0;
    var enough = share>=50;
    outY.innerHTML = verdict(enough?'v-ok':'v-warn', T('The year','السنة'),
        T('The roof covers '+q(share,1)+'% of what the house uses in a year.',
          'السطح بيغطي '+q(share,1)+'% من اللي البيت بيستهلكه في السنة.'),
        T('That is '+lt(catchL(s.area,s.rain,s.coef))+' of '+lt(useYear)+', and the rest still comes from the mains.','ده '+lt(catchL(s.area,s.rain,s.coef))+' من '+lt(useYear)+'، والباقي لسه جاي من الشبكة.'))
      + kpis([
        [T('The house uses','البيت بيستهلك'), lt(useYear), T('a year','في السنة')],
        [T('The roof gives','السطح بيدي'), lt(catchL(s.area,s.rain,s.coef)), T('a year','في السنة')],
        [T('Covered','المتغطي'), uv(share,'%',1), T('of the year','من السنة')],
        [T('Saved a year','التوفير في السنة'), money(saved,0), T('on the water bill','على فاتورة المية')]
      ]);
    noteY.textContent = T('With your numbers: '+lt(s.use)+' × 365 = '+lt(useYear)+' a year, and the roof gives '+lt(catchL(s.area,s.rain,s.coef))+', so '+q(share,1)+'%. At '+money(s.price,2)+' a cubic metre that is '+money(saved,0)+' a year.',
      'بأرقامك: '+lt(s.use)+' × 365 = '+lt(useYear)+' في السنة، والسطح بيدي '+lt(catchL(s.area,s.rain,s.coef))+'، يعني '+q(share,1)+'%. وعلى '+money(s.price,2)+' للمتر المكعب ده '+money(saved,0)+' في السنة.');
    var roofs=[50,80,120,200,400], rows=[];
    roofs.forEach(function(a){
      var l2=catchL(a,s.rain,s.coef), sh=useYear>0? l2/useYear*100:0;
      var isCur=Math.abs(a-s.area)<0.001;
      rows.push([{t:area(a),hl:isCur},{t:lt(l2),n:1},{t:uv(sh,'%',1),n:1},{t:money(billSaved(a,s.rain,s.coef,s.price),0),n:1}]);
    });
    wrapY.innerHTML = table([T('Roof area','مساحة السطح'),T('Caught a year','بيتلم في السنة'),T('Covered','المتغطي'),T('Saved a year','التوفير في السنة')],rows);
  }

  function render(){
    var s=read();
    renderRoof(s); renderTank(s); renderYear(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['roof','tank','year'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elArea,elRain,elCoef,elUse,elTank,elPrice,elCost].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['roof','tank','year'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
