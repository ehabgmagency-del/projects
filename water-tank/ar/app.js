(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var STANDARD=[250,500,750,1000,1500,2000,3000,5000];
  var PUMPS=[[0.5,370],[0.75,550],[1,750],[1.5,1100],[2,1500],[3,2200]];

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
  function litres(v,d){ return uv(v, L()==='ar'?'لتر':'L', d==null?0:d); }
  function kwh(v,d){ return uv(v, L()==='ar'?'ك.و.س':'kWh', d==null?2:d); }

  /*MATH-START*/
  function dailyUse(people,lpp){ return people*lpp; }
  function needed(daily,days){ return daily*days; }
  function standardTank(need){
    for(var i=0;i<STANDARD.length;i++){ if(STANDARD[i]>=need-1e-9) return STANDARD[i]; }
    return Math.ceil(need/500)*500;
  }
  function fillMinutes(tank,flow){ return flow>0?tank/flow:Infinity; }
  function fillsPerWeek(daily,tank){ return tank>0?7*daily/tank:0; }
  function head(lift){ return lift*1.2; }
  function hydPower(flow,headM){ return 1000*9.81*(flow/60000)*headM; }
  function shaftPower(flow,headM,eff){ return hydPower(flow,headM)/(eff/100); }
  function pickPump(shaft){
    for(var i=0;i<PUMPS.length;i++){ if(PUMPS[i][1]>=shaft) return PUMPS[i]; }
    return [Math.ceil(shaft/746*2)/2, Math.ceil(shaft/50)*50];
  }
  function energyPerFill(motorW,tank,flow){ return motorW/1000*(tank/flow/60); }
  /*MATH-END*/

  var peopleEl=document.getElementById('people'), lppEl=document.getElementById('lpp'), daysEl=document.getElementById('days');
  var flowEl=document.getElementById('flow'), liftEl=document.getElementById('lift'), effEl=document.getElementById('eff'), tariffEl=document.getElementById('tariff');
  var outS=document.getElementById('out-size'), noteS=document.getElementById('note-size'), wrapS=document.getElementById('wrap-size');
  var outF=document.getElementById('out-fill'), noteF=document.getElementById('note-fill'), wrapF=document.getElementById('wrap-fill');
  var outP=document.getElementById('out-pump'), noteP=document.getElementById('note-pump'), wrapP=document.getElementById('wrap-pump');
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
      people:n(peopleEl,4,1,20), lpp:n(lppEl,120,20,500), days:n(daysEl,2,0.5,7),
      flow:n(flowEl,15,2,60), lift:n(liftEl,12,2,40), eff:n(effEl,45,20,80), tariff:n(tariffEl,2.5,0.1,50)
    };
  }

  function renderSize(){
    var d=read();
    var day=dailyUse(d.people,d.lpp);
    var need=needed(day,d.days);
    var tank=standardTank(need);
    var cover=tank/day;
    outS.innerHTML=verdict('v-ok',T('TANK','الخزان'),
      T('You need '+litres(need,0)+' with the reserve, and the standard tank that covers it is '+litres(tank,0)+'.',
        'محتاج '+litres(need,0)+' مع الاحتياطي، وأقرب خزان قياسي يغطيها '+litres(tank,0)+'.'),
      T('Your household uses '+litres(day,0)+' a day, so a full tank lasts '+uv(cover, T('days','يوم'),1)+', and you fill it '+uv(fillsPerWeek(day,tank), T('times a week','مرة في الأسبوع'),1)+'.',
        'بيتك بيستهلك '+litres(day,0)+' في اليوم، فالخزان المليان بيكفي '+uv(cover, T('days','يوم'),1)+'، وبيتملا '+uv(fillsPerWeek(day,tank), T('times a week','مرة في الأسبوع'),1)+'.'))+
      kpis([
        [T('Tank','الخزان'), litres(tank,0)],
        [T('A day','في اليوم'), litres(day,0)],
        [T('Days it covers','يكفي كام يوم'), uv(cover,'',1)],
        [T('Fills a week','ملء في الأسبوع'), uv(fillsPerWeek(day,tank),'',1)]
      ]);
    noteS.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.people,0)+' people × '+fmt(d.lpp,0)+' litres = '+fmt(day,0)+' litres a day. The reserve adds '+fmt(d.days,1)+' days, which is '+fmt(need,0)+' litres, and the next standard size up is '+fmt(tank,0)+' litres.',
        q(d.people,0)+' فرد × '+q(d.lpp,0)+' لتر = '+q(day,0)+' لتر في اليوم. والاحتياطي '+q(d.days,1)+' يوم بيوصل الإجمالي لـ'+q(need,0)+' لتر، وأقرب مقاس قياسي فوقه '+q(tank,0)+' لتر.');
    var rows=[2,3,4,5,6,8].map(function(p){
      var dd=dailyUse(p,d.lpp), nn=needed(dd,d.days), tt=standardTank(nn);
      var mark=Math.abs(p-d.people)<0.1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(p,0)+'</td><td class="n">'+q(dd,0)+'</td><td class="n">'+q(nn,0)+'</td><td class="n">'+q(tt,0)+'</td></tr>';
    }).join('');
    wrapS.innerHTML='<table class="tbl"><thead><tr><th>'+T('People','الأفراد')+'</th><th>'+T('A day (L)','في اليوم (لتر)')+'</th><th>'+T('With reserve (L)','مع الاحتياطي (لتر)')+'</th><th>'+T('Tank (L)','الخزان (لتر)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same litres a person and the same reserve days, from two people to eight. A full tank weighs a kilogram a litre: the thousand litre tank above is a tonne of water sitting on the roof, before the tank itself, and a roof that holds it needs to be a roof built for it.','نفس اللترات للفرد ونفس أيام الاحتياطي، من فردين لتمانية. الخزان المليان وزنه كيلو لكل لتر: الخزان ألف لتر اللي فوق ده طن مية قاعد على السطح، قبل الخزان نفسه، والسطح اللي يشيله لازم يكون سطح متصمم ليه.')+'</p>';
  }

  function renderFill(){
    var d=read();
    var day=dailyUse(d.people,d.lpp);
    var tank=standardTank(needed(day,d.days));
    var mins=fillMinutes(tank,d.flow);
    var fw=fillsPerWeek(day,tank);
    var weekAtTap=fw*mins/60;
    var cls = mins<=120?'v-ok':(mins<=240?'v-warn':'v-bad');
    outF.innerHTML=verdict(cls,T('FILL','الملء'),
      T('A full tank takes '+uv(mins, T('minutes','دقيقة'),0)+' at a tap of '+uv(d.flow, T('litres a minute','لتر في الدقيقة'),0)+'.',
        'الخزان الكامل بياخد '+uv(mins, T('minutes','دقيقة'),0)+' بتدفق '+uv(d.flow, T('litres a minute','لتر في الدقيقة'),0)+'.'),
      T('That is '+uv(weekAtTap, T('hours at the tap a week','ساعة على الحنفية في الأسبوع'),1)+', spread over '+uv(fw, T('fills','مرة ملء'),1)+'.',
        'يعني '+uv(weekAtTap, T('hours at the tap a week','ساعة على الحنفية في الأسبوع'),1)+'، موزعة على '+uv(fw, T('fills','مرة ملء'),1)+'.'))+
      kpis([
        [T('Fill time','وقت الملء'), uv(mins,T('min','دقيقة'),0)],
        [T('Fills a week','ملء في الأسبوع'), uv(fw,'',1)],
        [T('A day','في اليوم'), litres(day,0)],
        [T('At the tap a week','على الحنفية أسبوعيًا'), uv(weekAtTap,T('h','ساعة'),1)]
      ]);
    noteF.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(tank,0)+' litres ÷ '+fmt(d.flow,0)+' litres a minute = '+fmt(mins,0)+' minutes. '+fmt(day,0)+' litres a day means '+fmt(fw,2)+' full tanks a week.',
        q(tank,0)+' لتر ÷ '+q(d.flow,0)+' لتر في الدقيقة = '+q(mins,0)+' دقيقة. '+q(day,0)+' لتر في اليوم يعني '+q(fw,2)+' خزان كامل في الأسبوع.');
    var rows=[8,10,12,15,20,25,30].map(function(f){
      var m=fillMinutes(tank,f);
      var mark=Math.abs(f-d.flow)<0.1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(f,0)+'</td><td class="n">'+q(m,0)+'</td><td class="n">'+q(fw,1)+'</td><td class="n">'+q(fw*m/60,1)+'</td></tr>';
    }).join('');
    wrapF.innerHTML='<table class="tbl"><thead><tr><th>'+T('Tap (L/min)','الحنفية (لتر/دقيقة)')+'</th><th>'+T('Fill (min)','الملء (دقيقة)')+'</th><th>'+T('Fills a week','ملء أسبوعيًا')+'</th><th>'+T('At the tap (h/wk)','على الحنفية (س/أسبوع)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('Seven taps, from a slow one to a strong one. Measure yours before you buy: fill a ten litre bucket, time it, and multiply the seconds by six to get litres a minute. A tap that gives eight litres a minute cannot fill a thousand litre tank inside a two hour window, and no tank size fixes that.','سبع حنفيات، من الضعيف للقوي. قيس حنفيتك قبل ما تشتري: املا برميل عشرة لتر، احسب الوقت، واضرب الثواني في ستة تطلع لك اللتر في الدقيقة. حنفية بتدي تمانية لتر في الدقيقة مش هتملا ألف لتر في ساعتين، ومفيش مقاس خزان بيحل ده.')+'</p>';
  }

  function renderPump(){
    var d=read();
    var day=dailyUse(d.people,d.lpp);
    var tank=standardTank(needed(day,d.days));
    var hd=head(d.lift);
    var hyd=hydPower(d.flow,hd);
    var shaft=shaftPower(d.flow,hd,d.eff);
    var pump=pickPump(shaft);
    var motorW=pump[1];
    var eFill=energyPerFill(motorW,tank,d.flow);
    var cFill=eFill*d.tariff;
    var fMonth=30*day/tank;
    var cMonth=cFill*fMonth;
    outP.innerHTML=verdict('v-ok',T('PUMP','الطلمبة'),
      T('The lift asks for '+uv(shaft,T('W','وات'),0)+' of shaft power, so a '+uv(pump[0],T('hp','حصان'),2)+' pump of '+uv(motorW,T('W','وات'),0)+' covers it.',
        'الرفع بيطلب '+uv(shaft,T('W','وات'),0)+' قدرة على العمود، فطلمبة '+uv(pump[0],T('hp','حصان'),2)+' بقدرة '+uv(motorW,T('W','وات'),0)+' بتغطيها.'),
      T('A fill costs '+money(cFill,2)+' of electricity, and the month comes to about '+money(cMonth,0)+'.',
        'الملء الواحد بيكلف '+money(cFill,2)+' كهربا، والشهر يطلع حوالي '+money(cMonth,0)+'.'))+
      kpis([
        [T('Shaft power','القدرة المطلوبة'), uv(shaft,'W',0)],
        [T('Pump','الطلمبة'), uv(pump[0],T('hp','حصان'),2)],
        [T('Per fill','في الملء'), kwh(eFill,2)],
        [T('A month','في الشهر'), money(cMonth,0)]
      ]);
    noteP.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.flow,0)+' litres a minute is '+fmt(d.flow/60000,6)+' m³ a second, the lift plus friction is '+fmt(hd,1)+' m, so 1000 × 9.81 × '+fmt(d.flow/60000,6)+' × '+fmt(hd,1)+' = '+fmt(hyd,0)+' W of water power, ÷ '+fmt(d.eff,0)+'% = '+fmt(shaft,0)+' W at the shaft. '+fmt(motorW,0)+' W × '+fmt(tank/d.flow/60,2)+' hours = '+fmt(eFill,2)+' kWh a fill.',
        q(d.flow,0)+' لتر في الدقيقة = '+q(d.flow/60000,6)+' متر مكعب في الثانية، والرفع مع الاحتكاك '+q(hd,1)+' متر، فـ1000 × 9.81 × '+q(d.flow/60000,6)+' × '+q(hd,1)+' = '+q(hyd,0)+' وات قدرة مية، ÷ '+q(d.eff,0)+'% = '+q(shaft,0)+' وات على العمود. '+q(motorW,0)+' وات × '+q(tank/d.flow/60,2)+' ساعة = '+q(eFill,2)+' ك.و.س في الملء.');
    var rows=[6,9,12,15,20,25,30,40].map(function(l){
      var h2=head(l), sh=shaftPower(d.flow,h2,d.eff), pu=pickPump(sh);
      var mark=Math.abs(l-d.lift)<0.1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(l,0)+'</td><td class="n">'+q(h2,1)+'</td><td class="n">'+q(sh,0)+'</td><td class="n">'+q(sh/746,2)+'</td><td class="n">'+q(pu[0],2)+'</td></tr>';
    }).join('');
    wrapP.innerHTML='<table class="tbl"><thead><tr><th>'+T('Lift (m)','الرفع (م)')+'</th><th>'+T('Head (m)','الارتفاع الفعلي (م)')+'</th><th>'+T('Shaft (W)','القدرة (وات)')+'</th><th>'+T('Needed (hp)','المطلوب (حصان)')+'</th><th>'+T('Smallest pump (hp)','أصغر طلمبة (حصان)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('Head is the lift plus twenty percent for the pipe, the bends and the valve. Doubling the height doubles the power the water needs, and the last column is the surprise: at this flow every lift up to forty metres still fits the smallest pump on the shelf, because a pump is bought for the pressure and the flow you want, not for the lift alone. That is also why the electricity a fill uses barely moves when the roof gets higher.','الارتفاع الفعلي = الرفع + 20% للماسورة والكواعات والمحبس. لو ضاعفت الارتفاع ضاعفت القدرة اللي المية محتاجاها، والعمود الأخير هو المفاجأة: بالتدفق ده كل ارتفاع لحد 40 متر لسه بيدخل في أصغر طلمبة على الرف، لأن الطلمبة بتتشتري للضغط والتدفق اللي عايزه، مش للارتفاع لوحده. وعشان كده كمان كهربا الملء بالعافية بتتغير لما السطح يعلى.')+'</p>';
  }

  function render(){
    if(state.tab==='size') renderSize();
    if(state.tab==='fill') renderFill();
    if(state.tab==='pump') renderPump();
  }
  function show(tab){
    state.tab=tab;
    ['size','fill','pump'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [peopleEl,lppEl,daysEl,flowEl,liftEl,effEl,tariffEl].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',function(){ render(); });

  var p=new URLSearchParams(location.search);
  var tab=p.get('tab'); show(tab==='fill'||tab==='pump'?tab:'size');
})();
