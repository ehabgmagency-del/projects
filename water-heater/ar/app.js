(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';

  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fixed(v,d){ var s=Number(v).toFixed(d); var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return p.join('.'); }
  function fmt(v,d){
    if(v==null||!isFinite(v)) return '—';
    if(d==null) d=Math.abs(v)>=100?0:1;
    return trim(fixed(v,d));
  }
  function LTR(x){ return '\u2066'+x+'\u2069'; }
  function FX(expr){ return '<span class="fx">'+expr+'</span>'; }
  function twoLines(prose,formula){ return '<span class="ar">'+prose+'</span><span class="fxl" dir="ltr">'+formula+'</span>'; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function lU(v,d){ return uv(v, T('L','لتر'), d==null?0:d); }
  function kwhU(v,d){ return uv(v, T('kWh','ك.و.س'), d==null?2:d); }
  function kjU(v,d){ return uv(v, T('kJ','كيلوجول'), d==null?0:d); }
  function minU(v,d){ return uv(v, T('min','دقيقة'), d==null?0:d); }
  function kwU(v,d){ return uv(v, T('kW','كيلووات'), d==null?1:d); }
  function dur(minutes){
    if(minutes==null||!isFinite(minutes)) return '—';
    if(minutes<60) return T(fmt(minutes,0)+' min', fmt(minutes,0)+' د');
    var h=Math.floor(minutes/60), m=Math.round(minutes-h*60);
    if(m===60){h++;m=0;}
    return T(fmt(h,0)+' h '+m+' min', fmt(h,0)+' س '+m+' د');
  }

  /*MATH-START*/
  var C=4.186;
  function heatKj(litres,from,to){ return litres*C*(to-from); }
  function secsFor(kj,kw,eff){ return kj/(kw*(eff/100)); }
  function kwhFor(kj,eff){ return (kj/3600)/(eff/100); }
  function hotFraction(tuse,tin,tset){ var f=(tuse-tin)/(tset-tin); return Math.max(0,Math.min(1,f)); }
  /*MATH-END*/

  var elTank=document.getElementById('tank'), elKw=document.getElementById('kw'), elTin=document.getElementById('tin');
  var elTset=document.getElementById('tset'), elPrice=document.getElementById('price'), elPeople=document.getElementById('people');
  var elShower=document.getElementById('shower'), elTuse=document.getElementById('tuse'), elEff=document.getElementById('eff');
  var outT=document.getElementById('out-tank'), noteT=document.getElementById('note-tank'), wrapT=document.getElementById('wrap-tank');
  var outS=document.getElementById('out-shower'), noteS=document.getElementById('note-shower'), wrapS=document.getElementById('wrap-shower');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'tank'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {tank:n(elTank,50,10,300), kw:n(elKw,2,0.5,6), tin:n(elTin,20,5,35), tset:n(elTset,60,35,85),
      price:n(elPrice,2.2,0.3,20), people:n(elPeople,4,1,12), shower:n(elShower,60,10,200),
      tuse:n(elTuse,40,30,45), eff:n(elEff,98,80,100)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var rise=s.tset-s.tin;
    var kj=heatKj(s.tank,s.tin,s.tset);
    var secs=secsFor(kj,s.kw,s.eff);
    var kwh=kwhFor(kj,s.eff);
    var tankCost=kwh*s.price;
    var frac=hotFraction(s.tuse,s.tin,s.tset);
    var hot=s.shower*frac;
    var kjS=heatKj(hot,s.tin,s.tset);
    var kwhS=kwhFor(kjS,s.eff);
    var costS=kwhS*s.price;
    var perTank=hot>0?s.tank/hot:0;
    return {rise:rise, kj:kj, secs:secs, mins:secs/60, kwh:kwh, tankCost:tankCost, frac:frac, hot:hot,
      kjS:kjS, kwhS:kwhS, costS:costS, perTank:perTank,
      dayKwh:kwhS*s.people, dayCost:costS*s.people, monthCost:costS*s.people*30, monthKwh:kwhS*s.people*30};
  }

  function renderTank(s,c){
    outT.innerHTML = verdict('v-ok', T('The tank','الخزان'),
        T(lU(s.tank,0)+' from '+uv(s.tin,T('°C','°م'),0)+' to '+uv(s.tset,T('°C','°م'),0)+' takes '+dur(c.mins)+' on '+kwU(s.kw,1)+', and '+kwhU(c.kwh)+' of electricity.',
          lU(s.tank,0)+' من '+uv(s.tin,T('°C','°م'),0)+' لـ'+uv(s.tset,T('°C','°م'),0)+' بياخدوا '+dur(c.mins)+' على '+kwU(s.kw,1)+'، و'+kwhU(c.kwh)+' كهربا.'),
        T('The heat is '+kjU(c.kj,0)+', which is '+LTR(fixed(s.tank,0))+' litres times 4.186 times '+LTR(fixed(c.rise,0))+' degrees. At '+kwU(s.kw,1)+' and '+pc(s.eff,0)+' the element puts '+kwU(s.kw*s.eff/100,2)+' into the water, so the tank is '+minU(c.mins,0)+' of waiting, and a full tank costs '+money(c.tankCost,2)+'.',
          'الحرارة '+kjU(c.kj,0)+'، وهي '+LTR(fixed(s.tank,0))+' لتر × 4.186 × '+LTR(fixed(c.rise,0))+' درجة. وعلى '+kwU(s.kw,1)+' وكفاءة '+pc(s.eff,0)+' الهيتر بيحط '+kwU(s.kw*s.eff/100,2)+' في المية، والانتظار '+minU(c.mins,0)+'، والخزان الكامل بـ'+money(c.tankCost,2)+'.'))
      + kpis([
        [T('Heat','الحرارة'), kjU(c.kj,0), T('into the water','داخل المية')],
        [T('Takes','بياخد'), dur(c.mins), T('from cold','من البارد')],
        [T('Electricity','الكهربا'), kwhU(c.kwh), T('at the meter','على العداد')],
        [T('A full tank','خزان كامل'), money(c.tankCost,2), T('at this tariff','على التعريفة دي')]
      ]);
    noteT.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الحرارة = '+FX(fixed(c.kj,0))+' كيلوجول، والوقت = '+FX(fixed(c.mins,0))+' دقيقة، والكهربا = '+FX(fixed(c.kwh,2))+' ك.و.س، والخزان بـ'+FX(fixed(c.tankCost,2))+' جنيه.',
          'Q '+fixed(s.tank,0)+' × 4.186 × '+fixed(c.rise,0)+' = '+fixed(c.kj,0)+' kJ · t '+fixed(c.kj,0)+' ÷ ('+fixed(s.kw,1)+' × '+fixed(s.eff/100,2)+') = '+fixed(c.secs,0)+' s = '+fixed(c.mins,0)+' min · kWh '+fixed(c.kj,0)+' ÷ 3600 ÷ '+fixed(s.eff/100,2)+' = '+fixed(c.kwh,2)+' · cost '+fixed(c.kwh,2)+' × '+fixed(s.price,2)+' = '+fixed(c.tankCost,2)+' EGP')
      : 'With your numbers: heat = '+LTR(fixed(s.tank,0))+' × 4.186 × '+LTR(fixed(c.rise,0))+' = '+LTR(fixed(c.kj,0))+' kJ. Time = '+LTR(fixed(c.kj,0))+' ÷ ('+LTR(fixed(s.kw,1))+' × '+LTR(fixed(s.eff/100,2))+') = '+LTR(fixed(c.secs,0))+' s, which is '+LTR(fixed(c.mins,0))+' minutes. Electricity = '+LTR(fixed(c.kwh,2))+' kWh, so '+LTR(fixed(c.tankCost,2))+' EGP.';
    var list=[30,50,80,100,120,150], tr=[];
    list.forEach(function(v){
      var kj=heatKj(v,s.tin,s.tset), k=kwhFor(kj,s.eff), m=secsFor(kj,s.kw,s.eff)/60;
      tr.push([{t:lU(v,0),hl:Math.abs(v-s.tank)<0.5},{t:minU(m,0),n:1},{t:kwhU(k),n:1},{t:money(k*s.price,2),n:1}]);
    });
    wrapT.innerHTML = table([T('Tank','الخزان'),T('Heat-up','التسخين'),T('Electricity','الكهربا'),T('A tank','الخزان')],tr);
  }

  function renderShower(s,c){
    outS.innerHTML = verdict('v-ok', T('The shower','الدش'),
        T('A '+lU(s.shower,0)+' shower at '+uv(s.tuse,T('°C','°م'),0)+' draws '+lU(c.hot,0)+' out of the tank, so one tank gives '+LTR(fixed(c.perTank,1))+' showers.',
          'دش '+lU(s.shower,0)+' على '+uv(s.tuse,T('°C','°م'),0)+' بيسحب '+lU(c.hot,0)+' من الخزان، فالخزان بيدي '+LTR(fixed(c.perTank,1))+' دش.'),
        T('The mix is '+pc(c.frac*100,0)+' hot, because '+LTR(fixed(s.tuse,0))+' minus '+LTR(fixed(s.tin,0))+' over '+LTR(fixed(s.tset,0))+' minus '+LTR(fixed(s.tin,0))+' is that fraction. Heating those '+lU(c.hot,0)+' takes '+kjU(c.kjS,0)+' and '+kwhU(c.kwhS)+', so a shower is '+money(c.costS,2)+'.',
          'الخلط '+pc(c.frac*100,0)+' سخن، لأن '+LTR(fixed(s.tuse,0))+' ناقص '+LTR(fixed(s.tin,0))+' على '+LTR(fixed(s.tset,0))+' ناقص '+LTR(fixed(s.tin,0))+' هو الكسر ده. وتسخين الـ'+lU(c.hot,0)+' دول بياخد '+kjU(c.kjS,0)+' و'+kwhU(c.kwhS)+'، فالدش بـ'+money(c.costS,2)+'.'))
      + kpis([
        [T('Hot water','مية سخنة'), lU(c.hot,0), T('out of the tank','من الخزان')],
        [T('Electricity','كهربا'), kwhU(c.kwhS), T('a shower','للدش')],
        [T('A shower','الدش'), money(c.costS,2), T('at this tariff','على التعريفة')],
        [T('One tank gives','الخزان بيدي'), uv(c.perTank,'showers',1), T('at this mix','على الخلط ده')]
      ]);
    noteS.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: السخن في الدش = '+FX(fixed(c.hot,0))+' لتر، والكهربا = '+FX(fixed(c.kwhS,2))+' ك.و.س، والدش بـ'+FX(fixed(c.costS,2))+' جنيه.',
          'hot '+fixed(s.shower,0)+' × ('+fixed(s.tuse,0)+' − '+fixed(s.tin,0)+') ÷ ('+fixed(s.tset,0)+' − '+fixed(s.tin,0)+') = '+fixed(c.hot,0)+' L · Q '+fixed(c.hot,0)+' × 4.186 × '+fixed(c.rise,0)+' = '+fixed(c.kjS,0)+' kJ · kWh '+fixed(c.kjS,0)+' ÷ 3600 ÷ '+fixed(s.eff/100,2)+' = '+fixed(c.kwhS,2)+' · cost '+fixed(c.kwhS,2)+' × '+fixed(s.price,2)+' = '+fixed(c.costS,2)+' EGP')
      : 'With your numbers: hot = '+LTR(fixed(s.shower,0))+' × ('+LTR(fixed(s.tuse,0))+' − '+LTR(fixed(s.tin,0))+') ÷ ('+LTR(fixed(s.tset,0))+' − '+LTR(fixed(s.tin,0))+') = '+LTR(fixed(c.hot,0))+' L. Heat = '+LTR(fixed(c.kjS,0))+' kJ. Electricity = '+LTR(fixed(c.kwhS,2))+' kWh, so '+LTR(fixed(c.costS,2))+' EGP a shower.';
    var list=[34,36,38,40,42,44], tr=[];
    list.forEach(function(tu){
      var f=hotFraction(tu,s.tin,s.tset), h=s.shower*f, k=kwhFor(heatKj(h,s.tin,s.tset),s.eff);
      tr.push([{t:uv(tu,T('°C','°م'),0),hl:Math.abs(tu-s.tuse)<0.5},{t:lU(h,0),n:1},{t:kwhU(k),n:1},{t:money(k*s.price,2),n:1}]);
    });
    wrapS.innerHTML = table([T('Shower','الدش'),T('Hot water','مية سخنة'),T('Electricity','كهربا'),T('Cost','تكلفة')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict('v-ok', T('The money','الحساب'),
        T('The flat pays '+money(c.dayCost,2)+' a day for '+uv(s.people,T('people','أفراد'),0)+' and '+money(c.monthCost,0)+' a month.',
          'الشقة بتدفع '+money(c.dayCost,2)+' في اليوم لـ'+uv(s.people,T('people','أفراد'),0)+' و'+money(c.monthCost,0)+' في الشهر.'),
        T('That is '+kwhU(c.dayKwh)+' a day and '+kwhU(c.monthKwh,0)+' a month, on top of whatever the tank loses standing hot. Per person the month is '+money(c.monthCost/s.people,0)+', which is the number to compare with a gas heater or a solar one.',
          'ده '+kwhU(c.dayKwh)+' في اليوم و'+kwhU(c.monthKwh,0)+' في الشهر، فوق اللي الخزان بيفقده وهو سخن. وللفرد الشهر '+money(c.monthCost/s.people,0)+'، وده الرقم اللي تقارن بيه سخان غاز أو شمسي.'))
      + kpis([
        [T('A shower','الدش'), money(c.costS,2), T('per person','للفرد')],
        [T('A day','اليوم'), money(c.dayCost,2), kwhU(c.dayKwh)],
        [T('A month','الشهر'), money(c.monthCost,0), kwhU(c.monthKwh,0)],
        [T('A month a head','الشهر للفرد'), money(c.monthCost/s.people,0), T('to compare with','للمقارنة مع')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الدش '+FX(fixed(c.costS,2))+' جنيه، واليوم '+FX(fixed(c.dayCost,2))+'، والشهر '+FX(fixed(c.monthCost,0))+' جنيه.',
          'shower '+fixed(c.kwhS,2)+' kWh × '+fixed(s.price,2)+' = '+fixed(c.costS,2)+' EGP · day '+fixed(c.costS,2)+' × '+fixed(s.people,0)+' = '+fixed(c.dayCost,2)+' EGP · month '+fixed(c.dayCost,2)+' × 30 = '+fixed(c.monthCost,0)+' EGP · kWh/month '+fixed(c.monthKwh,1))
      : 'With your numbers: a shower is '+LTR(fixed(c.costS,2))+' EGP. A day is '+LTR(fixed(c.costS,2))+' × '+LTR(fixed(s.people,0))+' = '+LTR(fixed(c.dayCost,2))+' EGP. A month is '+LTR(fixed(c.monthCost,0))+' EGP, which is '+LTR(fixed(c.monthKwh,1))+' kWh.';
    var list=[1,2,3,4,5,6], tr=[];
    list.forEach(function(p){
      var d=c.costS*p;
      tr.push([{t:uv(p,T('people','أفراد'),0),hl:Math.abs(p-s.people)<0.01},{t:money(d,2),n:1},{t:money(d*30,0),n:1},
        {t:kwhU(c.kwhS*p*30,0),n:1}]);
    });
    wrapM.innerHTML = table([T('People','الأفراد'),T('A day','اليوم'),T('A month','الشهر'),T('kWh a month','ك.و.س شهريًا')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderTank(s,c); renderShower(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['tank','shower','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elTank,elKw,elTin,elTset,elPrice,elPeople,elShower,elTuse,elEff].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['tank','shower','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
