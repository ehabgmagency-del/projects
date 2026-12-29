(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fixed(v,d){ var s=Number(v).toFixed(d); var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return p.join('.'); }
  function fmt(v,d){ if(v==null||!isFinite(v)) return '—'; if(d==null) d=Math.abs(v)>=100?0:1; return trim(fixed(v,d)); }
  function LTR(x){ return '\u2066'+x+'\u2069'; }
  function FX(expr){ return '<span class="fx">'+expr+'</span>'; }
  function twoLines(prose,formula){ return '<span class="ar">'+prose+'</span><span class="fxl" dir="ltr">'+formula+'</span>'; }
  var PL={grams:'gram',days:'day',kilos:'kilo',meals:'meal',birds:'bird'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function gU(v,d){ return uv(v, T('g','جم'), d==null?0:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?2:d); }
  function kcU(v,d){ return uv(v, T('kcal','كيلو كالوري'), d==null?0:d); }
  function dayU(v,d){ return uv(v, T('days','يوم'), d==null?0:d); }

  /*MATH-START*/
  function bmrKcal(kg){ return 78.3*Math.pow(kg,0.734); }
  function maintKcal(kg,af){ return bmrKcal(kg)*af; }
  function rationG(weightG,pct){ return weightG*pct/100; }
  function balanceKcal(food,e,maint){ return food*e-maint; }
  function changeG(bal,tissue){ return tissue>0?bal/tissue:0; }
  function maintRationG(kg,af,e){ return e>0?maintKcal(kg,af)/e:0; }
  function simulate(weightG,targetG,pct,e,af,tissue){
    var w=weightG, days=0, food=0, guard=0, dir=targetG<weightG?-1:1;
    while(guard++<730){
      if(dir<0 ? w<=targetG : w>=targetG) break;
      var m=maintKcal(w/1000,af), r=rationG(w,pct), ch=changeG(balanceKcal(r,e,m),tissue);
      if(dir<0 && ch>=0) return {days:Infinity,food:food,stuck:true};
      if(dir>0 && ch<=0) return {days:Infinity,food:food,stuck:true};
      w+=ch; food+=r; days++;
    }
    return {days:days,food:food,stuck:guard>=730};
  }
  /*MATH-END*/

  var elW=document.getElementById('weight'), elT=document.getElementById('target'), elR=document.getElementById('ration');
  var elE=document.getElementById('kcal'), elAF=document.getElementById('act'), elTis=document.getElementById('tissue'), elP=document.getElementById('price');
  var outR=document.getElementById('out-ration'), noteR=document.getElementById('note-ration'), wrapR=document.getElementById('wrap-ration');
  var outF=document.getElementById('out-flying'), noteF=document.getElementById('note-flying'), wrapF=document.getElementById('wrap-flying');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'ration'};

  function kpis(rows){ return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>'; }
  function verdict(cls,badge,h,p){ return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>'; }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {w:n(elW,800,300,2000), t:n(elT,730,250,2000), r:n(elR,10,3,30),
      e:n(elE,1.6,0.8,2.5), af:n(elAF,2.5,1.2,3.5), tis:n(elTis,5,3,9), price:n(elP,180,20,900)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var kg=s.w/1000;
    var bmr=bmrKcal(kg), maint=maintKcal(kg,s.af);
    var hold=maintRationG(kg,s.af,s.e);
    var ration=rationG(s.w,s.r);
    var bal=balanceKcal(ration,s.e,maint);
    var ch=changeG(bal,s.tis);
    var sim=simulate(s.w,s.t,s.r,s.e,s.af,s.tis);
    var toLose=Math.abs(s.w-s.t);
    var kgToTarget=sim.food/1000;
    var dayCost=ration/1000*s.price;
    var monthKg=ration*30/1000;
    return {bmr:bmr, maint:maint, hold:hold, holdPct:hold/s.w*100, ration:ration, rationKcal:ration*s.e, bal:bal, ch:ch,
      sim:sim, toLose:toLose, kgToTarget:kgToTarget, costTarget:kgToTarget*s.price, dayCost:dayCost,
      monthKg:monthKg, monthCost:monthKg*s.price, yearCost:monthKg*s.price*12};
  }

  function renderRation(s,c){
    var gain=c.ch>=0;
    outR.innerHTML = verdict(gain?'v-warn':'v-ok', T('The ration','الغذاء اليومي'),
        T((/^(8|11|18|8\d)/.test(fixed(s.w,0))?'An ':'A ')+gU(s.w)+' bird burns about '+kcU(c.maint)+' a day, which is '+gU(c.hold)+' of food to hold its weight. You are feeding '+gU(c.ration)+', so the bird '+(gain?'gains':'loses')+' about '+gU(Math.abs(c.ch),1)+' a day.',
          'صقر '+gU(s.w)+' بيحرق حوالي '+kcU(c.maint)+' في اليوم، يعني '+gU(c.hold)+' أكل عشان وزنه يثبت. وانت بتطعمه '+gU(c.ration)+'، يعني الطير '+(gain?'بيزيد':'بيخس')+' حوالي '+gU(Math.abs(c.ch),1)+' في اليوم.'),
        T('Holding weight takes '+gU(c.hold)+', which is '+pc(c.holdPct)+' of the bird. Your '+pc(s.r,0)+' ration is '+gU(c.ration)+' and carries '+kcU(c.rationKcal)+', against a bill of '+kcU(c.maint)+' a day.',
          'تثبيت الوزن بياخد '+gU(c.hold)+'، يعني '+pc(c.holdPct)+' من وزن الطير. وحصة '+pc(s.r,0)+' عندك هي '+gU(c.ration)+' وفيها '+kcU(c.rationKcal)+'، مقابل '+kcU(c.maint)+' احتياج في اليوم.'))
      + kpis([
        [T('Burns a day','بيحرق في اليوم'), kcU(c.maint), T('at this activity','على النشاط ده')],
        [T('Holding ration','حصة التثبيت'), gU(c.hold), pc(c.holdPct)+T(' of the bird',' من وزن الطير')],
        [T('Your ration','حصة الطعم'), gU(c.ration), pc(s.r,0)+T(' of body weight',' من الوزن')],
        [T('Change a day','التغيير في اليوم'), LTR((gain?'+':'−')+fmt(Math.abs(c.ch),1))+' '+T('g','جم'), T('on the scales','على الميزان')]
      ]);
    noteR.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الاحتياج '+FX(fixed(c.maint,0))+' كيلو كالوري في اليوم، وحصة التثبيت '+FX(fixed(c.hold,0))+' جم، وحصتك '+FX(fixed(c.ration,0))+' جم، والفرق '+FX(fixed(c.bal,0))+' كيلو كالوري، يعني '+FX(fixed(c.ch,1))+' جم في اليوم.',
          'BMR 78.3 × '+fixed(s.w/1000,3)+'^0.734 = '+fixed(c.bmr,1)+' kcal · × '+fixed(s.af,1)+' = '+fixed(c.maint,1)+' kcal/day · holding '+fixed(c.maint,1)+' ÷ '+fixed(s.e,1)+' = '+fixed(c.hold,1)+' g · your ration '+fixed(s.w,0)+' × '+fixed(s.r,0)+'% = '+fixed(c.ration,1)+' g = '+fixed(c.rationKcal,1)+' kcal · balance '+fixed(c.bal,1)+' ÷ '+fixed(s.tis,1)+' = '+fixed(c.ch,2)+' g/day')
      : 'With your numbers: BMR = 78.3 × '+LTR(fixed(s.w/1000,3))+'^0.734 = '+LTR(fixed(c.bmr,1))+' kcal. Maintenance = '+LTR(fixed(c.bmr,1))+' × '+LTR(fixed(s.af,1))+' = '+LTR(fixed(c.maint,1))+' kcal. Holding ration = '+LTR(fixed(c.maint,1))+' ÷ '+LTR(fixed(s.e,1))+' = '+LTR(fixed(c.hold,1))+' g. Your ration = '+LTR(fixed(c.ration,1))+' g, which is '+LTR(fixed(c.rationKcal,1))+' kcal, so the balance is '+LTR(fixed(c.bal,1).replace('-','−'))+' kcal and the bird moves '+LTR(fixed(c.ch,2))+' g a day.';
    var list=[6,8,10,12,14], tr=[];
    list.forEach(function(p){
      var r=rationG(s.w,p), b=balanceKcal(r,s.e,c.maint), ch=changeG(b,s.tis);
      tr.push([{t:pc(p,0),hl:Math.abs(p-s.r)<0.01},{t:gU(r),n:1},{t:kcU(r*s.e),n:1},{t:kcU(b),n:1},{t:LTR((ch>=0?'+':'−')+fmt(Math.abs(ch),1))+' '+T('g','جم'),n:1}]);
    });
    wrapR.innerHTML = table([T('Ration','الحصة'),T('Grams a day','جم في اليوم'),T('Energy','طاقة'),T('Balance','الفرق'),T('Weight a day','الوزن في اليوم')],tr);
  }

  function renderFlying(s,c){
    var sim=c.sim, same=Math.abs(s.w-s.t)<0.5;
    if(same){
      outF.innerHTML = verdict('v-ok', T('Flying weight','وزن الطيران'),
        T('The bird is already at the weight you named.','الطير أصلاً على الوزن اللي كتبته.'), '');
      noteF.innerHTML=''; wrapF.innerHTML=''; return;
    }
    if(sim.stuck){
      outF.innerHTML = verdict('v-warn', T('Flying weight','وزن الطيران'),
        T('At '+pc(s.r,0)+' the bird holds its weight or gains, so it never gets down to '+gU(s.t)+'. Cut the ration below the holding ration of '+gU(c.hold)+'.',
          'على '+pc(s.r,0)+' الطير بيثبت وزنه أو بيزيد، فمش هيوصل لـ'+gU(s.t)+' أبداً. قلّل الحصة تحت حصة التثبيت اللي هي '+gU(c.hold)+'.'),
        T('That is the trap in weight control: a ration that looks small is still above what the bird burns, so it sits there.','ده الفخ في وزن الطير: حصة شكلها قليلة لكنها لسه فوق اللي الطير بيحرقه، فالطير بيقف مكانه.'))
        + kpis([[T('Holding ration','حصة التثبيت'), gU(c.hold), pc(c.holdPct)+T(' of the bird',' من وزن الطير')],
                [T('Your ration','حصة الطعم'), gU(c.ration), T('a day','في اليوم')],
                [T('To go','الباقي'), gU(Math.abs(s.w-s.t)), T('to the target','للوزن المطلوب')]]);
      noteF.innerHTML=''; wrapF.innerHTML=''; return;
    }
    var down=s.t<s.w;
    outF.innerHTML = verdict('v-ok', T('Flying weight','وزن الطيران'),
        T('From '+gU(s.w)+' to '+gU(s.t)+' at '+pc(s.r,0)+' takes '+dayU(sim.days)+' and '+gU(sim.food)+' of food.',
          'من '+gU(s.w)+' لـ'+gU(s.t)+' على '+pc(s.r,0)+' بياخدوا '+dayU(sim.days)+' و'+gU(sim.food)+' أكل.'),
        T('The bird '+(down?'drops':'gains')+' about '+gU(Math.abs(c.ch),1)+' a day at the start, and a little less each day after, because a lighter bird burns less and gets a smaller ration.',
          'الطير '+(down?'بينزل':'بيزيد')+' حوالي '+gU(Math.abs(c.ch),1)+' في اليوم في الأول، وبعدها أقل شوية كل يوم، لأن الطير الأخف بيحرق أقل وحصته بتبقى أصغر.'))
      + kpis([
        [T('Days','الأيام'), dayU(sim.days), T('at this ration','على الحصة دي')],
        [T('Food to get there','الأكل لحد هناك'), gU(sim.food), kgU(c.kgToTarget)+T(' of food',' أكل')],
        [T('To move','المسافة'), gU(c.toLose), T('on the scales','على الميزان')],
        [T('Food a day','أكل في اليوم'), gU(c.ration), T('at the start','في الأول')]
      ]);
    noteF.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: '+FX(fixed(c.toLose,0))+' جم على '+FX(fixed(Math.abs(c.ch),1))+' جم في اليوم في أول يوم، والأيام اتحسبت يوم بيوم لأن الحصة والاحتياج بينزلوا مع الوزن.',
          'start '+fixed(s.w,0)+' g · target '+fixed(s.t,0)+' g · day-1 change '+fixed(c.ch,2)+' g · simulated '+fixed(sim.days,0)+' days · food '+fixed(sim.food,0)+' g')
      : 'With your numbers: '+LTR(fixed(c.toLose,0))+' g to move at about '+LTR(fixed(Math.abs(c.ch),1))+' g a day at the start. The days are counted one at a time, because as the bird gets lighter its ration and its needs both fall, so the last days are slower than the first.';
    var list=[7,8,9,10,11,12], tr=[];
    list.forEach(function(p){
      var sm=simulate(s.w,s.t,p,s.e,s.af,s.tis);
      tr.push([{t:pc(p,0),hl:Math.abs(p-s.r)<0.01},{t:gU(rationG(s.w,p)),n:1},
        {t:sm.stuck?T('never','مش بيوصل'):dayU(sm.days),n:1},
        {t:sm.stuck?'—':gU(sm.food),n:1},
        {t:sm.stuck?'—':kgU(sm.food/1000),n:1}]);
    });
    wrapF.innerHTML = table([T('Ration','الحصة'),T('Grams a day','جم في اليوم'),T('Days','أيام'),T('Food','أكل'),T('Kilos','كيلو')],tr);
  }

  function renderMoney(s,c){
    var canReach=!c.sim.stuck && Math.abs(s.w-s.t)>=0.5;
    outM.innerHTML = verdict('v-ok', T('The money','الحساب'),
        T('At '+money(s.price)+' a kilo the bird costs '+money(c.dayCost,2)+' a day to feed, which is '+money(c.monthCost)+' a month.',
          'على '+money(s.price)+' للكيلو، أكل الطير بيكلف '+money(c.dayCost,2)+' في اليوم، يعني '+money(c.monthCost)+' في الشهر.'),
        T(canReach
            ? 'Getting it down to flying weight takes '+kgU(c.kgToTarget)+' of food, which is '+money(c.costTarget)+'. After that it is the '+kgU(c.monthKg)+' a month that holding a bird at weight costs.'
            : 'Holding a bird at this weight costs '+kgU(c.monthKg)+' a month. Set a target below the current weight to see what the drop costs.',
          canReach
            ? 'تنزيله لوزن الطيران بياخد '+kgU(c.kgToTarget)+' أكل، يعني '+money(c.costTarget)+'. وبعد كده الباقي هو '+kgU(c.monthKg)+' في الشهر تثبيت وزن الطير.'
            : 'تثبيت الطير على الوزن ده بيكلف '+kgU(c.monthKg)+' في الشهر. حدّد وزن هدف أقل من الوزن الحالي عشان تشوف التنزيل بيكلف كام.'))
      + kpis([
        [T('A day','في اليوم'), money(c.dayCost,2), gU(c.ration)],
        [T('A month','في الشهر'), money(c.monthCost), kgU(c.monthKg)],
        [T('A year','في السنة'), money(c.yearCost), T('at this weight','على الوزن ده')],
        [T('Down to flying weight','لحد وزن الطيران'), canReach?money(c.costTarget):'—', canReach?kgU(c.kgToTarget):'—']
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: اليوم '+FX(fixed(c.dayCost,2))+' جنيه، والشهر '+FX(fixed(c.monthCost,0))+' جنيه، وطريق وزن الطيران '+FX(fixed(c.costTarget,0))+' جنيه.',
          'ration '+fixed(c.ration,0)+' g × '+fixed(s.price,0)+' EGP/kg ÷ 1000 = '+fixed(c.dayCost,2)+' EGP/day · month '+fixed(c.monthKg,2)+' kg × '+fixed(s.price,0)+' = '+fixed(c.monthCost,0)+' EGP · to flying weight '+fixed(c.kgToTarget,2)+' kg × '+fixed(s.price,0)+' = '+fixed(c.costTarget,0)+' EGP')
      : 'With your numbers: a day = '+LTR(fixed(c.ration,0))+' g × '+LTR(fixed(s.price,0))+' ÷ 1000 = '+LTR(fixed(c.dayCost,2))+' EGP. A month = '+LTR(fixed(c.monthKg,2))+' kg, which is '+LTR(fixed(c.monthCost,0))+' EGP. Down to flying weight = '+LTR(fixed(c.kgToTarget,2))+' kg, which is '+LTR(fixed(c.costTarget,0))+' EGP.';
    var list=[120,150,180,220,260], tr=[];
    list.forEach(function(pr){
      var d=rationG(s.w,s.r)/1000*pr, m=rationG(s.w,s.r)*30/1000*pr, tg=canReach?c.kgToTarget*pr:NaN;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.price)<0.5},{t:money(d,2),n:1},{t:money(m),n:1},{t:isFinite(tg)?money(tg):'—',n:1}]);
    });
    wrapM.innerHTML = table([T('A kilo','الكيلو'),T('A day','في اليوم'),T('A month','في الشهر'),T('To flying weight','لحد وزن الطيران')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderRation(s,c); renderFlying(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['ration','flying','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elW,elT,elR,elE,elAF,elTis,elP].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['ration','flying','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
