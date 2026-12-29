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
  function mlU(v,d){ return uv(v, T('ml','مل'), d==null?0:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?1:d); }
  function kU(v,d){ return uv(v, T('L','لتر'), d==null?1:d); }
  function minU(v,d){ return uv(v, T('min','دقيقة'), d==null?0:d); }
  function wU(v,d){ return uv(v, T('W','وات'), d==null?1:d); }
  function kjU(v,d){ return uv(v, T('kJ','كيلوجول'), d==null?0:d); }
  function cU(v,d){ return ISOc+fixed(v,d==null?0:d)+' '+T('piasters','قرش')+ISOE; }
  function cels(v){ return ISOc+fmt(v,0)+' °'+T('C','م')+ISOE; }
  function dur(minutes){
    if(minutes==null||!isFinite(minutes)) return '—';
    if(minutes<60) return T(fmt(minutes,0)+' min', fmt(minutes,0)+' د');
    var h=Math.floor(minutes/60), m=Math.round(minutes-h*60);
    if(m===60){h++;m=0;}
    return T(fmt(h,0)+' h '+m+' min', fmt(h,0)+' س '+m+' د');
  }

  /*MATH-START*/
  var CW=4186, LAT=334000, AREA500=0.038;
  var MED={fridge:{t:4,h:10,cop:2.0}, freezer:{t:-18,h:12,cop:1.3}, ice:{t:0,h:200,cop:1.2}};
  var MEDL={fridge:{en:'the fridge',ar:'التلاجة'}, freezer:{en:'the freezer',ar:'الفريزر'}, ice:{en:'an ice bath',ar:'حمام تلج'}};
  var COPL={fridge:{en:'the fridge',ar:'التلاجة'}, freezer:{en:'the freezer',ar:'الفريزر'}, ice:{en:'an ice maker',ar:'ماكينة التلج'}};
  var UAB={cheap:1.4, basic:0.9, good:0.45};

  function areaFor(ml){ return AREA500*Math.pow(ml/500, 2/3); }
  function tauS(ml,h){ return (ml/1000)*CW/(h*areaFor(ml)); }
  function chillMin(ml,t0,tt,med){
    var M=MED[med], m=ml/1000;
    if(t0<=M.t||tt<=M.t) return Infinity;
    return tauS(ml,M.h)*Math.log((t0-M.t)/(tt-M.t))/60;
  }
  function heatJ(ml,t0,tt){ return (ml/1000)*CW*(t0-tt); }
  function uaFor(boxL,ins){ return UAB[ins]*Math.pow(boxL/30, 2/3); }
  function leakJ(ua,amb,hours){ return ua*(amb-0)*hours*3600; }
  function drinkJ(n,ml,t0,target){ return n*(ml/1000)*CW*(t0-target); }
  function iceFor(joules){ return joules/LAT; }
  function kwhFor(joules,cop){ return joules/(cop*3600000); }
  /*MATH-END*/

  var elVol=document.getElementById('vol'), elT0=document.getElementById('t0'), elTt=document.getElementById('tt');
  var elMed=document.getElementById('medium'), elBox=document.getElementById('boxL'), elIns=document.getElementById('insul');
  var elAmb=document.getElementById('amb'), elHours=document.getElementById('hours'), elDrinks=document.getElementById('drinks');
  var elEP=document.getElementById('eprice'), elIP=document.getElementById('iceprice');
  var outC=document.getElementById('out-chill'), noteC=document.getElementById('note-chill'), wrapC=document.getElementById('wrap-chill');
  var outI=document.getElementById('out-ice'), noteI=document.getElementById('note-ice'), wrapI=document.getElementById('wrap-ice');
  var outK=document.getElementById('out-cost'), noteK=document.getElementById('note-cost'), wrapK=document.getElementById('wrap-cost');
  var state={tab:'chill'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {vol:n(elVol,500,200,2000), t0:n(elT0,25,2,40), tt:n(elTt,6,1,20),
      med:elMed.value||'fridge', boxL:n(elBox,30,5,200), ins:elIns.value||'basic',
      amb:n(elAmb,35,10,50), hours:n(elHours,24,1,72), drinks:n(elDrinks,12,1,60),
      eprice:n(elEP,2.2,0.5,20), iceprice:n(elIP,8,1,60)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var M=MED[s.med];
    var area=areaFor(s.vol), mc=(s.vol/1000)*CW, hA=M.h*area, tau=tauS(s.vol,M.h);
    var mins=chillMin(s.vol,s.t0,s.tt,s.med);
    var Q=heatJ(s.vol,s.t0,s.tt);
    var pStart=hA*(s.t0-M.t);
    var ua=uaFor(s.boxL,s.ins);
    var leak=leakJ(ua,s.amb,s.hours);
    var dj=drinkJ(s.drinks,s.vol,s.t0,4);
    var iceKg=iceFor(leak+dj);
    var leakKg=iceFor(leak), drinkKg=iceFor(dj);
    var leakW=ua*s.amb;
    var cop=M.cop;
    var kwh=kwhFor(Q,cop);
    var cost=kwh*s.eprice;
    var kwhN=kwh*s.drinks, costN=cost*s.drinks;
    var qN=Q*s.drinks, iceN=iceFor(qN), iceCost=iceN*s.iceprice;
    return {area:area, mc:mc, hA:hA, tau:tau, mins:mins, Q:Q, pStart:pStart, ua:ua, leak:leak, dj:dj,
      iceKg:iceKg, leakKg:leakKg, drinkKg:drinkKg, leakW:leakW, cop:cop, kwh:kwh, cost:cost,
      kwhN:kwhN, costN:costN, iceN:iceN, iceCost:iceCost};
  }

  function renderChill(s,c){
    var M=MED[s.med], ml=MEDL[s.med], ok=isFinite(c.mins);
    outC.innerHTML = verdict(ok?'v-ok':'v-warn', T('Chill','تبريد'),
        T(mlU(s.vol,0)+' from '+cels(s.t0)+' to '+cels(s.tt)+' takes about '+dur(c.mins)+' in '+ml.en+'.',
          mlU(s.vol,0)+' من '+cels(s.t0)+' لـ'+cels(s.tt)+' بياخدوا حوالي '+dur(c.mins)+' في '+ml.ar+'.'),
        T('The drink holds '+kjU(c.mc/1000,1)+' for every kelvin, its skin is '+uv(c.area,T('m²','م²'),3)+', and '+ml.en+' hands heat over at '+wU(c.hA,2)+' per kelvin, so it loses heat on a '+minU(c.tau/60,0)+' clock. The logarithm is what makes the last degrees the slow ones.',
          'المشروب بيشيل '+kjU(c.mc/1000,1)+' لكل كلفن، وجسمه '+uv(c.area,T('م²','م²'),3)+'، و'+ml.ar+' بتسلّم الحرارة بـ'+wU(c.hA,2)+' لكل كلفن، فبيخسر الحرارة على ساعة '+minU(c.tau/60,0)+'. واللوغاريتم هو اللي بيخلي آخر درجات هي البطيئة.'))
      + kpis([
        [T('Time to chill','وقت التبريد'), dur(c.mins), T('to '+fmt(s.tt,0)+' °C','لـ'+fmt(s.tt,0)+' °م')],
        [T('Time constant','ثابت الوقت'), minU(c.tau/60,0), T('63% of the way','63% من الطريق')],
        [T('Heat to pull','حرارة تتشال'), kjU(c.Q/1000,1), T('out of the drink','من المشروب')],
        [T('Pull at the start','الشد في الأول'), wU(c.pStart,1), T('fastest moment','أسرع لحظة')]
      ]);
    noteC.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الوقت = '+FX(dur(c.mins))+'، والحرارة المسحوبة = '+FX(fixed(c.Q/1000,1))+' كيلوجول، والشد في الأول = '+FX(fixed(c.pStart,1))+' وات.',
          'tau '+fixed(s.vol/1000,2)+' × 4186 ÷ ('+fixed(M.h,0)+' × '+fixed(c.area,3)+') = '+fixed(c.tau,0)+' s · t '+fixed(c.tau,0)+' × ln('+fixed(s.t0-M.t,0)+' ÷ '+fixed(s.tt-M.t,0)+') = '+fixed(c.mins*60,0)+' s = '+fixed(c.mins,0)+' min · Q '+fixed(s.vol/1000,2)+' × 4186 × '+fixed(s.t0-s.tt,0)+' = '+fixed(c.Q,0)+' J')
      : 'With your numbers: tau = '+LTR(fixed(s.vol/1000,2))+' × 4186 ÷ ('+LTR(fixed(M.h,0))+' × '+LTR(fixed(c.area,3))+') = '+LTR(fixed(c.tau,0))+' s. Time = '+LTR(fixed(c.tau,0))+' × ln('+LTR(fixed(s.t0-M.t,0))+' ÷ '+LTR(fixed(s.tt-M.t,0))+') = '+LTR(fixed(c.mins,0))+' min. Heat = '+LTR(fixed(s.vol/1000,2))+' × 4186 × '+LTR(fixed(s.t0-s.tt,0))+' = '+LTR(fixed(c.Q,0))+' J.';
    var list=[2,4,6,8,10,12].filter(function(tt){ return tt>M.t+0.5; }), tr=[];
    list.forEach(function(tt){
      tr.push([{t:cels(tt),hl:Math.abs(tt-s.tt)<0.01},{t:dur(chillMin(s.vol,s.t0,tt,s.med)),n:1},
        {t:kjU(heatJ(s.vol,s.t0,tt)/1000,1),n:1}]);
    });
    wrapC.innerHTML = table([T('Cool it to','برّده لـ'),T('Time','الوقت'),T('Heat out','حرارة تتشال')],tr);
  }

  function renderIce(s,c){
    outI.innerHTML = verdict('v-ok', T('The box','الصندوق'),
        T('A '+kU(s.boxL,0)+' box, '+cels(s.amb)+' outside, '+uv(s.hours,T('hours','ساعة'),0)+', '+uv(s.drinks,T('drinks','مشروب'),0)+': about '+kgU(c.iceKg,1)+' of ice.',
          'صندوق '+kU(s.boxL,0)+'، '+cels(s.amb)+' برة، '+uv(s.hours,T('ساعة','ساعة'),0)+'، '+uv(s.drinks,T('مشروب','مشروب'),0)+': حوالي '+kgU(c.iceKg,1)+' تلج.'),
        T('The walls leak '+wU(c.leakW,1)+', which over '+uv(s.hours,T('hours','ساعة'),0)+' is '+kjU(c.leak/1000,0)+' and eats '+kgU(c.leakKg,1)+' of ice on its own. The drinks give up '+kjU(c.dj/1000,0)+' on the way down, another '+kgU(c.drinkKg,1)+'. Melt a kilo of ice and you get a kilo of water back.',
          'الحوائط بتسرّب '+wU(c.leakW,1)+'، وده على '+uv(s.hours,T('ساعة','ساعة'),0)+' يبقى '+kjU(c.leak/1000,0)+' وبياكل '+kgU(c.leakKg,1)+' تلج لوحده. والمشروبات بتسيب '+kjU(c.dj/1000,0)+' وهي نازلة، يعني '+kgU(c.drinkKg,1)+' كمان. وكيلو التلج اللي بيسيح بيرجع كيلو مية.'))
      + kpis([
        [T('Ice needed','تلج محتاج'), kgU(c.iceKg,1), T('for the whole trip','للرحلة كلها')],
        [T('Meltwater','مية هتسيح'), kU(c.iceKg,1), T('at the end','في الآخر')],
        [T('Ice a drink','تلج للمشروب'), kgU(c.iceKg/s.drinks,2), T('per bottle','للزجاجة')],
        [T('Box leak','تسريب الصندوق'), wU(c.leakW,1), T('at '+fmt(s.amb,0)+' °C','على '+fmt(s.amb,0)+' °م')]
      ]);
    noteI.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: التلج = '+FX(fixed(c.iceKg,1))+' كجم، والمية اللي هتسيح = '+FX(fixed(c.iceKg,1))+' لتر، ولكل مشروب = '+FX(fixed(c.iceKg/s.drinks,2))+' كجم.',
          'UA '+fixed(UAB[s.ins],2)+' × ('+fixed(s.boxL,0)+' ÷ 30)^(2/3) = '+fixed(c.ua,2)+' W/K · leak '+fixed(c.ua,2)+' × '+fixed(s.amb,0)+' × '+fixed(s.hours,0)+' × 3600 = '+fixed(c.leak,0)+' J · drinks '+fixed(s.drinks,0)+' × '+fixed(s.vol/1000,2)+' × 4186 × '+fixed(s.t0-4,0)+' = '+fixed(c.dj,0)+' J · ice ('+fixed(c.leak,0)+' + '+fixed(c.dj,0)+') ÷ 334000 = '+fixed(c.iceKg,1)+' kg')
      : 'With your numbers: UA = '+LTR(fixed(UAB[s.ins],2))+' × ('+LTR(fixed(s.boxL,0))+' ÷ 30)^(2/3) = '+LTR(fixed(c.ua,2))+' W/K. Leak = '+LTR(fixed(c.ua,2))+' × '+LTR(fixed(s.amb,0))+' × '+LTR(fixed(s.hours,0))+' × 3600 = '+LTR(fixed(c.leak,0))+' J. Drinks = '+LTR(fixed(s.drinks,0))+' × '+LTR(fixed(s.vol/1000,2))+' × 4186 × '+LTR(fixed(s.t0-4,0))+' = '+LTR(fixed(c.dj,0))+' J. Ice = ('+LTR(fixed(c.leak,0))+' + '+LTR(fixed(c.dj,0))+') ÷ 334,000 = '+LTR(fixed(c.iceKg,1))+' kg.';
    var list=[6,12,18,24,36,48], tr=[];
    list.forEach(function(h){
      var l=leakJ(c.ua,s.amb,h), d=drinkJ(s.drinks,s.vol,s.t0,4);
      tr.push([{t:uv(h,T('hours','ساعة'),0),hl:Math.abs(h-s.hours)<0.01},{t:kgU(iceFor(l+d),1),n:1},{t:kgU(iceFor(l),1),n:1}]);
    });
    wrapI.innerHTML = table([T('Hours','الساعات'),T('Ice needed','تلج محتاج'),T('Of it, the leak','منه للتسريب')],tr);
  }

  function renderCost(s,c){
    var cl=COPL[s.med];
    outK.innerHTML = verdict('v-ok', T('Cost','تكلفة'),
        T('One '+mlU(s.vol,0)+' bottle is '+cU(c.cost*100,1)+' of electricity in '+cl.en+'.',
          'زجاجة '+mlU(s.vol,0)+' بـ'+cU(c.cost*100,1)+' كهربا في '+cl.ar+'.'),
        T(uv(s.drinks,T('drinks','مشروب'),0)+' cost '+money(c.costN,2)+' and '+LTR(fixed(c.kwhN,3))+' kWh, because '+kjU(c.Q/1000,1)+' of heat divided by a coefficient of '+fixed(c.cop,1)+' is '+LTR(fixed(c.kwh,4))+' kWh. The '+kgU(c.iceN,2)+' of bought ice that would do the same job costs '+money(c.iceCost,1)+'.',
          uv(s.drinks,T('مشروب','مشروب'),0)+' بيكلفوا '+money(c.costN,2)+' و'+LTR(fixed(c.kwhN,3))+' ك.و.س، لأن '+kjU(c.Q/1000,1)+' حرارة على معامل '+fixed(c.cop,1)+' يبقوا '+LTR(fixed(c.kwh,4))+' ك.و.س. و'+kgU(c.iceN,2)+' تلج بشتريه بيعملوا نفس الشغل بـ'+money(c.iceCost,1)+'.'))
      + kpis([
        [T('Electricity a bottle','كهربا الزجاجة'), ISOc+fixed(c.kwh,4)+' '+T('kWh','ك.و.س')+ISOE, T('moved heat','حرارة متنقلة')],
        [T('A bottle costs','الزجاجة بـ'), cU(c.cost*100,1), T('at '+fmt(s.eprice,2)+' a unit','على '+fmt(s.eprice,2)+' للوحدة')],
        [T('All '+fmt(s.drinks,0),'الـ'+fmt(s.drinks,0)+' كلهم'), money(c.costN,2), T('electricity','كهربا')],
        [T('Bought ice instead','تلج بشتريه بدالها'), money(c.iceCost,1), kgU(c.iceN,2)]
      ]);
    noteK.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الكهربا = '+FX(fixed(c.kwh,4))+' ك.و.س للزجاجة، يعني '+FX(fixed(c.cost*100,1))+' قرش، والـ'+FX(fixed(s.drinks,0))+' كلهم '+FX(fixed(c.costN,2))+' جنيه، والتلج اللي بيعمل نفس الشغل '+FX(fixed(c.iceCost,1))+' جنيه.',
          'Q '+fixed(s.vol/1000,2)+' × 4186 × '+fixed(s.t0-s.tt,0)+' = '+fixed(c.Q,0)+' J · kWh '+fixed(c.Q,0)+' ÷ ('+fixed(c.cop,1)+' × 3600000) = '+fixed(c.kwh,4)+' · cost '+fixed(c.kwh,4)+' × '+fixed(s.eprice,2)+' = '+fixed(c.cost,4)+' EGP · ice '+fixed(c.iceN,2)+' kg × '+fixed(s.iceprice,0)+' = '+fixed(c.iceCost,1)+' EGP')
      : 'With your numbers: heat = '+LTR(fixed(s.vol/1000,2))+' × 4186 × '+LTR(fixed(s.t0-s.tt,0))+' = '+LTR(fixed(c.Q,0))+' J. kWh = '+LTR(fixed(c.Q,0))+' ÷ ('+LTR(fixed(c.cop,1))+' × 3,600,000) = '+LTR(fixed(c.kwh,4))+'. Cost = '+LTR(fixed(c.kwh,4))+' × '+LTR(fixed(s.eprice,2))+' = '+LTR(fixed(c.cost,4))+' EGP a bottle. Ice for the same job = '+LTR(fixed(c.iceN,2))+' kg × '+LTR(fixed(s.iceprice,0))+' = '+LTR(fixed(c.iceCost,1))+' EGP.';
    var list=[0.33,0.5,0.75,1,1.5,2], tr=[];
    list.forEach(function(v){
      var q=heatJ(v*1000,s.t0,s.tt), k=kwhFor(q,c.cop);
      tr.push([{t:kU(v,2),hl:Math.abs(v*1000-s.vol)<1},{t:ISOc+fixed(k,4)+ISOE,n:1},{t:cU(k*s.eprice*100,1),n:1},
        {t:money(iceFor(q*s.drinks)*s.iceprice,1),n:1}]);
    });
    wrapK.innerHTML = table([T('Bottle','الزجاجة'),T('Electricity','كهربا'),T('Cost','تكلفة'),T('Ice for all '+fmt(s.drinks,0),'تلج للـ'+fmt(s.drinks,0))],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderChill(s,c); renderIce(s,c); renderCost(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['chill','ice','cost'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elVol,elT0,elTt,elMed,elBox,elIns,elAmb,elHours,elDrinks,elEP,elIP].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['chill','ice','cost'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
