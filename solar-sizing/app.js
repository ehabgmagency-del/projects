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
  function kwh(v,d){ return uv(v, L()==='ar'?'ك.و.س':'kWh', d==null?1:d); }

  /*MATH-START*/
  function panelDaily(panelW,sun,eff){ return panelW/1000*sun*eff/100; }
  function panelsNeeded(daily,perPanel){ return Math.max(1,Math.ceil(daily/perPanel-1e-9)); }
  function arrayKwp(panels,panelW){ return panels*panelW/1000; }
  function panelArea(panelW){ return panelW/1000*4.7; }
  function annual(panels,panelW,sun,eff){ return panels*panelDaily(panelW,sun,eff)*365; }
  function installCost(panels,price,extra){ return panels*price+extra; }
  function payback(cost,annualKwh,tariff){ var save=annualKwh*tariff; return save>0?cost/save:Infinity; }
  function yearsOutput(annualKwh,years,rate){ var s=0; for(var i=0;i<years;i++) s+=annualKwh*Math.pow(1-rate,i); return s; }
  /*MATH-END*/

  var dailyEl=document.getElementById('daily'), panelEl=document.getElementById('panel'), sunEl=document.getElementById('sun');
  var effEl=document.getElementById('eff'), priceEl=document.getElementById('price'), extraEl=document.getElementById('extra'), tariffEl=document.getElementById('tariff');
  var outS=document.getElementById('out-size'), noteS=document.getElementById('note-size'), wrapS=document.getElementById('wrap-size');
  var outO=document.getElementById('out-out'), noteO=document.getElementById('note-out'), wrapO=document.getElementById('wrap-out');
  var outP=document.getElementById('out-pay'), noteP=document.getElementById('note-pay'), wrapP=document.getElementById('wrap-pay');
  var state={tab:'size'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      daily:n(dailyEl,10,0.5,200), panel:n(panelEl,550,100,800), sun:n(sunEl,5.5,2,8),
      eff:n(effEl,80,40,100), price:n(priceEl,4500,100,100000), extra:n(extraEl,15000,0,500000), tariff:n(tariffEl,2.5,0.1,50)
    };
  }

  function renderSize(){
    var d=read();
    var per=panelDaily(d.panel,d.sun,d.eff);
    var panels=panelsNeeded(d.daily,per);
    var kwp=arrayKwp(panels,d.panel);
    var area=panels*panelArea(d.panel);
    var cover=panels*per;
    outS.innerHTML=verdict('v-ok',T('ARRAY','الألواح'),
      T(q(panels,0)+' panels of '+uv(d.panel,'W',0)+', which is '+uv(kwp,'kWp',2)+' on '+uv(area,'m²',1)+' of roof.',
        q(panels,0)+' لوح قدرة '+uv(d.panel,'W',0)+'، يعني '+uv(kwp,'kWp',2)+' على '+uv(area,'م²',1)+' من السطح.'),
      T('One panel makes '+kwh(per,2)+' a day here, and your use is '+kwh(d.daily,1)+'. The array covers '+kwh(cover,1)+'.',
        'اللوح بيعمل '+kwh(per,2)+' في اليوم هنا، واستهلاكك '+kwh(d.daily,1)+'. المجموعة بتغطي '+kwh(cover,1)+'.'))+
      kpis([
        [T('Panels','الألواح'), q(panels,0)],
        [T('Array size','حجم المجموعة'), uv(kwp,'kWp',2)],
        [T('Roof area','مساحة السطح'), uv(area,'m²',1)],
        [T('Per panel a day','اللوح في اليوم'), kwh(per,2)]
      ]);
    noteS.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T('one panel is '+fmt(d.panel/1000,2)+' kW × '+fmt(d.sun,1)+' sun hours × '+fmt(d.eff,0)+'% = '+fmt(per,2)+' kWh a day. '+fmt(d.daily,1)+' ÷ '+fmt(per,2)+' = '+fmt(d.daily/per,2)+', rounded up to '+fmt(panels,0)+'.',
        'اللوح '+q(d.panel/1000,2)+' كيلوواط × '+q(d.sun,1)+' ساعة شمس × '+q(d.eff,0)+'% = '+q(per,2)+' ك.و.س في اليوم. '+q(d.daily,1)+' ÷ '+q(per,2)+' = '+q(d.daily/per,2)+'، مقرّب لفوق '+q(panels,0)+'.');
    var rows=[5,10,15,20,30,40].map(function(u){
      var pn=panelsNeeded(u,per);
      var mark=Math.abs(u-d.daily)<0.6?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+kwh(u,0)+'</td><td class="n">'+q(pn,0)+'</td><td class="n">'+q(arrayKwp(pn,d.panel),2)+'</td><td class="n">'+q(pn*panelArea(d.panel),1)+'</td></tr>';
    }).join('');
    wrapS.innerHTML='<table class="tbl"><thead><tr><th>'+T('Daily use','الاستهلاك اليومي')+'</th><th>'+T('Panels','الألواح')+'</th><th>'+T('kWp','ك.واط ذروة')+'</th><th>'+T('Roof (m²)','السطح (م²)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('Panels are counted whole and roofs are not always flat or empty: leave room for shading between rows, and remember a panel in the shade of a water tank makes almost nothing.','الألواح بتتحسب صحيحة والسطح مش دايمًا فاضي أو مستوي: سيب مسافة للظل بين الصفوف، وافتكر إن لوح في ظل خزان مية تقريبًا مش بيعمل حاجة.')+'</p>';
  }

  function renderOut(){
    var d=read();
    var per=panelDaily(d.panel,d.sun,d.eff);
    var panels=panelsNeeded(d.daily,per);
    var day=panels*per;
    var year=annual(panels,d.panel,d.sun,d.eff);
    var use=Math.min(day,d.daily);
    outO.innerHTML=verdict('v-ok',T('OUTPUT','الإنتاج'),
      T('This array makes '+kwh(day,1)+' a day, which is '+kwh(year,0)+' a year.', 'المجموعة دي بتعمل '+kwh(day,1)+' في اليوم، يعني '+kwh(year,0)+' في السنة.'),
      T('Your house uses '+kwh(d.daily*365,0)+' a year, so the panels cover '+q(Math.min(100,day/d.daily*100),0)+'% of it on a good day.',
        'بيتك بيستهلك '+kwh(d.daily*365,0)+' في السنة، فالألواح بتغطي '+q(Math.min(100,day/d.daily*100),0)+'% منه في يوم كويس.'))+
      kpis([
        [T('A day','في اليوم'), kwh(day,1)],
        [T('A month','في الشهر'), kwh(day*30,0)],
        [T('A year','في السنة'), kwh(year,0)],
        [T('Your yearly use','استهلاكك في السنة'), kwh(d.daily*365,0)]
      ]);
    noteO.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(panels,0)+' panels × '+fmt(per,2)+' kWh = '+fmt(day,2)+' kWh a day, × 365 = '+fmt(year,0)+' kWh a year, before the panels lose anything to age.',
        q(panels,0)+' لوح × '+q(per,2)+' ك.و.س = '+q(day,2)+' ك.و.س في اليوم، × 365 = '+q(year,0)+' ك.و.س في السنة، قبل ما الألواح تخسر حاجة من العمر.');
    var rows=[3,4,5,5.5,6,7].map(function(s){
      var dd=panels*panelDaily(d.panel,s,d.eff);
      var mark=Math.abs(s-d.sun)<0.05?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(s,1)+'</td><td class="n">'+q(dd,1)+'</td><td class="n">'+q(dd*365,0)+'</td></tr>';
    }).join('');
    wrapO.innerHTML='<table class="tbl"><thead><tr><th>'+T('Sun hours','ساعات الشمس')+'</th><th>'+T('A day (kWh)','في اليوم (ك.و.س)')+'</th><th>'+T('A year (kWh)','في السنة (ك.و.س)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same array on six sunshine levels. Your own figure moves with the season, so the yearly number is the one to size against, and the winter month is the one that decides whether you need the grid as well.','نفس المجموعة على ست مستويات شمس. رقمك بيتحرك مع الفصل، فالسنة هي اللي تحسب عليها، وشهر الشتا هو اللي بيحدد إذا كنت محتاج الشبكة كمان.')+'</p>';
  }

  function renderPay(){
    var d=read();
    var per=panelDaily(d.panel,d.sun,d.eff);
    var panels=panelsNeeded(d.daily,per);
    var year=annual(panels,d.panel,d.sun,d.eff);
    var cost=installCost(panels,d.price,d.extra);
    var save=year*d.tariff;
    var pb=payback(cost,year,d.tariff);
    var out25=yearsOutput(year,25,0.005);
    var save25=out25*d.tariff;
    var net25=save25-cost;
    var cls = pb<=5?'v-ok':(pb<=9?'v-warn':'v-bad');
    outP.innerHTML=verdict(cls,T('PAYBACK','الاسترداد'),
      T('Installed cost '+money(cost)+', saving '+money(save)+' a year, so it pays back in '+uv(pb,'years',1)+'.',
        'التكلفة الكاملة '+money(cost)+'، والتوفير '+money(save)+' في السنة، فبترجع فلوسها في '+uv(pb,'سنة',1)+'.'),
      T('Over 25 years, with the panels losing half a percent a year, the electricity is worth '+money(save25)+'.','على 25 سنة، والألواح بتخسر نص في المية في السنة، الكهربا بتساوي '+money(save25)+'.'))+
      kpis([
        [T('Installed cost','التكلفة الكاملة'), money(cost)],
        [T('Saving a year','التوفير في السنة'), money(save)],
        [T('Payback','الاسترداد'), uv(pb,'yr',1)],
        [T('Net after 25 years','الصافي بعد 25 سنة'), money(net25)]
      ]);
    noteP.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(panels,0)+' panels × '+fmt(d.price,0)+' = '+fmt(panels*d.price,0)+' plus '+fmt(d.extra,0)+' for the inverter and mounting = '+fmt(cost,0)+'. '+fmt(year,0)+' kWh × '+fmt(d.tariff,2)+' = '+fmt(save,0)+' a year. '+fmt(cost,0)+' ÷ '+fmt(save,0)+' = '+fmt(pb,2)+' years.',
        q(panels,0)+' لوح × '+q(d.price,0)+' = '+q(panels*d.price,0)+' زائد '+q(d.extra,0)+' للإنفرتر والحوامل = '+q(cost,0)+'. '+q(year,0)+' ك.و.س × '+q(d.tariff,2)+' = '+q(save,0)+' في السنة. '+q(cost,0)+' ÷ '+q(save,0)+' = '+q(pb,2)+' سنة.');
    var rows=[1.5,2,2.5,3,4,5].map(function(t){
      var s=year*t, pb2=cost/s;
      var mark=Math.abs(t-d.tariff)<0.05?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(t,1)+'</td><td class="n">'+q(s,0)+'</td><td class="n">'+q(pb2,1)+'</td><td class="n">'+q(out25*t-cost,0)+'</td></tr>';
    }).join('');
    wrapP.innerHTML='<table class="tbl"><thead><tr><th>'+T('Tariff per kWh','سعر الك.و.س')+'</th><th>'+T('Saving a year','التوفير في السنة')+'</th><th>'+T('Payback (yr)','الاسترداد (سنة)')+'</th><th>'+T('Net after 25 yr','الصافي بعد 25 سنة')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('Electricity prices only go one way in most places, so these paybacks are the pessimistic case: every increase in the tariff shortens them. A battery, if you add one, goes on top of the cost and is not counted here.','أسعار الكهربا في معظم البلاد بتمشي في اتجاه واحد، فمدد الاسترداد دي هي الحالة المتشائمة: أي زيادة في السعر بتقصّرها. البطارية، لو ضفتها، بتتحسب فوق التكلفة ومش محسوبة هنا.')+'</p>';
  }

  function render(){
    if(state.tab==='size') renderSize();
    if(state.tab==='out') renderOut();
    if(state.tab==='pay') renderPay();
  }
  function show(tab){
    state.tab=tab;
    ['size','out','pay'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [dailyEl,panelEl,sunEl,effEl,priceEl,extraEl,tariffEl].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',function(){ render(); });

  var p=new URLSearchParams(location.search);
  var tab=p.get('tab'); show(tab==='out'||tab==='pay'?tab:'size');
})();
