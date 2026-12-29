(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var JUG_L=19, DAYS=30, YEAR=365;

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
  function piastres(v,d){ return uv(v*100, L()==='ar'?'قرش':'piastres', d==null?1:d); }
  function lt(v,d){ return uv(v, L()==='ar'?'لتر':'litres', d==null?0:d); }
  function m3(v,d){ return uv(v, L()==='ar'?'م³':'m³', d==null?2:d); }
  function mo(v,d){ return uv(v, L()==='ar'?'شهر':'months', d==null?1:d); }
  function daysT(v){ return uv(v, L()==='ar'?'يوم':'days', 0); }

  /*MATH-START*/
  function daysPer(cap,litres){ return litres>0 ? cap/litres : 0; }
  function cartsYear(cap,litres){ var d=daysPer(cap,litres); return d>0 ? YEAR/d : 0; }
  function drawn(litres,waste){ return litres*(1+waste); }
  function filterCostL(cap,price){ return cap>0 ? price/cap : 0; }
  function waterCostL(litres,waste,m3p){ return drawn(1,waste)/1000*m3p; }
  function totalCostL(cap,price,waste,m3p){ return filterCostL(cap,price) + waterCostL(0,waste,m3p); }
  function wasteMonth(litres,waste){ return litres*waste*DAYS/1000; }
  function bottleCostL(jug){ return jug/JUG_L; }
  /*MATH-END*/

  var litEl=document.getElementById('lit'), capEl=document.getElementById('cap'), priceEl=document.getElementById('price');
  var wasteEl=document.getElementById('waste'), m3El=document.getElementById('m3'), jugEl=document.getElementById('jug');
  var outA=document.getElementById('out-cart'), noteA=document.getElementById('note-cart'), wrapA=document.getElementById('wrap-cart');
  var outW=document.getElementById('out-waste'), noteW=document.getElementById('note-waste'), wrapW=document.getElementById('wrap-waste');
  var outB=document.getElementById('out-bottle'), noteB=document.getElementById('note-bottle'), wrapB=document.getElementById('wrap-bottle');
  var state={tab:'cart'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      lit:n(litEl,10,1,200), cap:n(capEl,6000,200,60000), price:n(priceEl,450,20,20000),
      waste:n(wasteEl,3,0,10), m3:n(m3El,8,0.5,100), jug:n(jugEl,25,2,500)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderCart(s){
    var d=daysPer(s.cap,s.lit), m=d/DAYS, cy=cartsYear(s.cap,s.lit);
    var per=totalCostL(s.cap,s.price,s.waste,s.m3);
    outA.innerHTML = verdict('v-ok', T('The cartridge','الشمعة'),
        T('At '+lt(s.lit)+' a day the cartridge lasts '+daysT(d)+', which is '+mo(m)+'.','على '+lt(s.lit)+' في اليوم الشمعة بتقعد '+daysT(d)+'، يعني '+mo(m)+'.'),
        T('A litre costs '+piastres(per)+' all in: '+piastres(filterCostL(s.cap,s.price))+' of cartridge and '+piastres(waterCostL(0,s.waste,s.m3))+' of water.','اللتر بيتكلف '+piastres(per)+' بالكامل: '+piastres(filterCostL(s.cap,s.price))+' شمعة و'+piastres(waterCostL(0,s.waste,s.m3))+' مية.'))
      + kpis([
        [T('A cartridge lasts','الشمعة بتقعد'), daysT(d), T('at '+lt(s.lit)+' a day','على '+lt(s.lit)+' في اليوم')],
        [T('That is','يعني'), mo(m), T('of use','استخدام')],
        [T('Cartridges a year','شمعات في السنة'), q(cy,2), T('at this rate','على المعدل ده')],
        [T('A litre','اللتر'), piastres(per), T('cartridge and water','شمعة ومية')]
      ]);
    noteA.textContent = T('With your numbers: '+q(s.cap,0)+' litres ÷ '+q(s.lit,0)+' a day = '+q(d,0)+' days, ÷ 30 = '+q(m,1)+' months. A year is '+q(cy,2)+' cartridges, and the litre is '+q(s.price,0)+' ÷ '+q(s.cap,0)+' = '+piastres(filterCostL(s.cap,s.price))+' plus '+piastres(waterCostL(0,s.waste,s.m3))+' of water.',
      'بأرقامك: '+q(s.cap,0)+' لتر ÷ '+q(s.lit,0)+' في اليوم = '+q(d,0)+' يوم، ÷ 30 = '+q(m,1)+' شهر. والسنة فيها '+q(cy,2)+' شمعة، واللتر = '+q(s.price,0)+' ÷ '+q(s.cap,0)+' = '+piastres(filterCostL(s.cap,s.price))+' زائد '+piastres(waterCostL(0,s.waste,s.m3))+' مية.');
    var lits=[5,10,15,20,30], rows=[];
    lits.forEach(function(l){
      var dd=daysPer(s.cap,l);
      var isCur=Math.abs(l-s.lit)<0.001;
      rows.push([{t:lt(l),hl:isCur},{t:daysT(dd),n:1},{t:mo(dd/DAYS),n:1},{t:q(cartsYear(s.cap,l),2),n:1}]);
    });
    wrapA.innerHTML = table([T('Litres a day','لتر في اليوم'),T('A cartridge','الشمعة'),T('Months','الشهور'),T('A year','السنة')],rows);
  }

  function renderWaste(s){
    var wd=s.lit*s.waste, wm=wasteMonth(s.lit,s.waste), wc=wm*s.m3;
    outW.innerHTML = verdict(s.waste>=3?'v-warn':'v-ok', T('The waste','الهدر'),
        T('The filter sends '+lt(wd)+' a day down the drain to make '+lt(s.lit)+' of drinking water.','الفلتر بيرمي '+lt(wd)+' في اليوم في الصرف عشان يعمل '+lt(s.lit)+' مية شرب.'),
        T('That is '+m3(wm)+' a month, and '+money(wc,1)+' a month on the water bill, for water nobody drinks.','ده '+m3(wm)+' في الشهر، و'+money(wc,1)+' في الشهر على فاتورة المية، لمية محدش بيشربها.'))
      + kpis([
        [T('Rejected a day','بيروح في اليوم'), lt(wd), q(s.waste,1)+':1'],
        [T('A month','الشهر'), m3(wm), T('down the drain','في الصرف')],
        [T('A month in money','الشهر بالفلوس'), money(wc,1), T('on the water bill','على فاتورة المية')],
        [T('Drawn a day','السحب في اليوم'), lt(drawn(s.lit,s.waste)), T('for '+lt(s.lit)+' delivered','عشان '+lt(s.lit)+' توصل')]
      ]);
    noteW.textContent = T('With your numbers: '+q(s.lit,0)+' litres × '+q(s.waste,1)+' rejected = '+q(wd,0)+' litres a day, × 30 days = '+q(wm,2)+' m³ a month, × '+q(s.m3,2)+' = '+q(wc,1)+' a month.',
      'بأرقامك: '+q(s.lit,0)+' لتر × '+q(s.waste,1)+' مرفوض = '+q(wd,0)+' لتر في اليوم، × 30 يوم = '+q(wm,2)+' م³ في الشهر، × '+q(s.m3,2)+' = '+q(wc,1)+' في الشهر.');
    var ratios=[1,2,3,4,5], rows=[];
    ratios.forEach(function(r){
      var w2=s.lit*r, mm=wasteMonth(s.lit,r);
      var isCur=Math.abs(r-s.waste)<0.001;
      rows.push([{t:q(r,1)+T(':1',':1'),hl:isCur},{t:lt(w2),n:1},{t:m3(mm),n:1},{t:money(mm*s.m3,1),n:1}]);
    });
    wrapW.innerHTML = table([T('Rejected a litre','المرفوض لكل لتر'),T('A day','في اليوم'),T('A month','الشهر'),T('A month in money','الشهر بالفلوس')],rows);
  }

  function renderBottle(s){
    var per=totalCostL(s.cap,s.price,s.waste,s.m3), btl=bottleCostL(s.jug);
    var yearL=s.lit*YEAR, fYear=yearL*per, bYear=yearL*btl, save=bYear-fYear;
    outB.innerHTML = verdict('v-ok', T('Against bottles','ضد المعبأة'),
        T('A litre through the filter is '+piastres(per)+', and a litre from a '+money(s.jug)+' jug is '+money(btl,2)+'.','اللتر من الفلتر '+piastres(per)+'، واللتر من زجاجة بـ '+money(s.jug)+' هو '+money(btl,2)+'.'),
        T('On '+lt(yearL)+' a year that is '+money(fYear)+' against '+money(bYear)+', a difference of '+money(save)+'.','على '+lt(yearL)+' في السنة ده '+money(fYear)+' مقابل '+money(bYear)+'، فرق '+money(save)+'.'))
      + kpis([
        [T('A litre, filtered','اللتر مفلتر'), piastres(per), T('cartridge and water','شمعة ومية')],
        [T('A litre, bottled','اللتر معبأ'), money(btl,2), T('a jug divided by 19','زجاجة ÷ 19')],
        [T('A year, bottled','السنة معبأة'), money(bYear), T('at '+lt(s.lit)+' a day','على '+lt(s.lit)+' في اليوم')],
        [T('A year, filtered','السنة مفلترة'), money(fYear), T('saving '+money(save),'بتوفر '+money(save))]
      ]);
    noteB.textContent = T('With your numbers: '+q(s.lit,0)+' litres × 365 = '+q(yearL,0)+' litres a year. Bottled at '+q(s.jug,0)+' ÷ 19 = '+money(btl,2)+' a litre is '+money(bYear)+', and filtered at '+piastres(per)+' a litre is '+money(fYear)+'.',
      'بأرقامك: '+q(s.lit,0)+' لتر × 365 = '+q(yearL,0)+' لتر في السنة. المعبأ على '+q(s.jug,0)+' ÷ 19 = '+money(btl,2)+' للتر يبقى '+money(bYear)+'، والمفلتر على '+piastres(per)+' للتر يبقى '+money(fYear)+'.');
    var jugs=[15,20,25,30,35,40], rows=[];
    jugs.forEach(function(j){
      var b2=bottleCostL(j), by=yearL*b2;
      var isCur=Math.abs(j-s.jug)<0.001;
      rows.push([{t:money(j),hl:isCur},{t:money(b2,2),n:1},{t:money(by),n:1},{t:money(by-fYear),n:1}]);
    });
    wrapB.innerHTML = table([T('A 19 L jug','زجاجة 19 لتر'),T('A litre','اللتر'),T('A year','السنة'),T('The filter saves','الفلتر بيوفر')],rows);
  }

  function render(){
    var s=read();
    renderCart(s); renderWaste(s); renderBottle(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['cart','waste','bottle'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [litEl,capEl,priceEl,wasteEl,m3El,jugEl].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['cart','waste','bottle'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
