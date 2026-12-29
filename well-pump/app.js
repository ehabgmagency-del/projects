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
  function mU(v,d){ return uv(v, T('m','م'), d==null?1:d); }
  function kwU(v,d){ return uv(v, T('kW','كيلووات'), d==null?2:d); }
  function qU(v,d){ return uv(v, T('m³/h','م³/ساعة'), d==null?1:d); }
  function vU(v,d){ return uv(v, T('m/s','م/ث'), d==null?2:d); }
  function mmU(v,d){ return uv(v, T('mm','مم'), d==null?0:d); }
  function kwhU(v,d){ return uv(v, T('kWh','ك.و.س'), d==null?3:d); }
  function volU(v,d){ return uv(v, T('m³','م³'), d==null?1:d); }
  function dur(minutes){
    if(minutes==null||!isFinite(minutes)) return '—';
    if(minutes<60) return T(fmt(minutes,0)+' min', fmt(minutes,0)+' د');
    var h=Math.floor(minutes/60), m=Math.round(minutes-h*60);
    if(m===60){h++;m=0;}
    return T(fmt(h,0)+' h '+m+' min', fmt(h,0)+' س '+m+' د');
  }

  /*MATH-START*/
  var BAR=10.2, G=9.81, RHO=1000, ETA_P=0.55, ETA_M=0.85;
  var CMAT={pvc:140, hose:130, steel:120};
  var MOTORS=[0.37,0.55,0.75,1.1,1.5,2.2,3,4,5.5,7.5,11,15];
  var DIAS=[25,32,40,50,63,75,90,110];

  function qSec(m3h){ return m3h/3600; }
  function areaM(dmm){ var d=dmm/1000; return Math.PI*d*d/4; }
  function velocity(m3h,dmm){ return qSec(m3h)/areaM(dmm); }
  function friction(m3h,dmm,c,len){
    var q=qSec(m3h), d=dmm/1000;
    return 10.67*len*Math.pow(q,1.852)/(Math.pow(c,1.852)*Math.pow(d,4.87));
  }
  function headTotal(lift,hf,bar){ return lift + 1.1*hf + bar*BAR; }
  function pWater(m3h,h){ return RHO*G*qSec(m3h)*h; }
  function pElec(pw){ return pw/ETA_P/ETA_M; }
  function motorFor(pe){ for(var i=0;i<MOTORS.length;i++){ if(MOTORS[i]>=pe) return MOTORS[i]; } return MOTORS[MOTORS.length-1]; }
  function kwhPerM3(pe,m3h){ return (pe/1000)/m3h; }
  /*MATH-END*/

  var elFlow=document.getElementById('flow'), elLift=document.getElementById('lift'), elPress=document.getElementById('pressure');
  var elLen=document.getElementById('plen'), elDia=document.getElementById('pdia'), elMat=document.getElementById('mat');
  var elPrice=document.getElementById('price'), elTank=document.getElementById('tank'), elMonth=document.getElementById('monthly');
  var outH=document.getElementById('out-head'), noteH=document.getElementById('note-head'), wrapH=document.getElementById('wrap-head');
  var outP=document.getElementById('out-pipe'), noteP=document.getElementById('note-pipe'), wrapP=document.getElementById('wrap-pipe');
  var outC=document.getElementById('out-cost'), noteC=document.getElementById('note-cost'), wrapC=document.getElementById('wrap-cost');
  var state={tab:'head'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {flow:n(elFlow,3,0.5,20), lift:n(elLift,20,2,120), bar:n(elPress,1.5,0,6),
      len:n(elLen,40,2,500), dia:n(elDia,32,16,160), mat:elMat.value||'pvc',
      price:n(elPrice,2.2,0.5,20), tank:n(elTank,2,0.2,50), month:n(elMonth,60,1,2000)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var c=CMAT[s.mat];
    var v=velocity(s.flow,s.dia);
    var hf=friction(s.flow,s.dia,c,s.len);
    var h=headTotal(s.lift,hf,s.bar);
    var pw=pWater(s.flow,h);
    var pe=pElec(pw);
    var motor=motorFor(pe/1000);
    var kwh=kwhPerM3(pe,s.flow);
    var cost=kwh*s.price;
    var fillMin=s.tank/s.flow*60;
    var monthKwh=kwh*s.month;
    return {c:c, v:v, hf:hf, h:h, pw:pw, pe:pe, motor:motor, kwh:kwh, cost:cost,
      fillMin:fillMin, monthKwh:monthKwh, monthCost:monthKwh*s.price,
      pressHead:s.bar*BAR, fricShare:(1.1*hf)/h*100, liftShare:s.lift/h*100, pressShare:(s.bar*BAR)/h*100,
      hf100:hf/s.len*100};
  }

  function renderHead(s,c){
    var ok=c.v>=0.7&&c.v<=1.8;
    outH.innerHTML = verdict(ok?'v-ok':'v-warn', T('The head','الرفع'),
        T(qU(s.flow)+' from '+mU(s.lift,0)+' of lift, through '+mU(s.len,0)+' of '+mmU(s.dia,0)+' pipe, to '+uv(s.bar,T('bar','بار'),1)+' at the tap needs '+mU(c.h)+' of head and about '+kwU(c.pe/1000,2)+' at the meter.',
          qU(s.flow)+' من رفع '+mU(s.lift,0)+'، في '+mU(s.len,0)+' ماسورة '+mmU(s.dia,0)+'، لضغط '+uv(s.bar,T('بار','بار'),1)+' عند الحنفية محتاجين '+mU(c.h)+' رفع وحوالي '+kwU(c.pe/1000,2)+' على العداد.'),
        T('Of that head, '+mU(s.lift,0)+' is the lift itself ('+pc(c.liftShare,0)+'), '+mU(1.1*c.hf)+' is friction with elbows ('+pc(c.fricShare,0)+'), and '+mU(c.pressHead)+' is the pressure you asked for ('+pc(c.pressShare,0)+'). The water power is '+uv(c.pw,T('W','وات'),0)+', and the pump and motor turn '+kwU(c.pe/1000,2)+' into it, so the pump that fits is '+kwU(c.motor,2)+'.',
          'من الرفع ده، '+mU(s.lift,0)+' هو الرفع نفسه ('+pc(c.liftShare,0)+')، و'+mU(1.1*c.hf)+' احتكاك مع الكواعات ('+pc(c.fricShare,0)+')، و'+mU(c.pressHead)+' هو الضغط اللي طلبته ('+pc(c.pressShare,0)+'). وقدرة المية '+uv(c.pw,T('وات','وات'),0)+'، والطرمبة والموتور بيحولوا '+kwU(c.pe/1000,2)+' ليها، فالطرمبة اللي تنفع '+kwU(c.motor,2)+'.'))
      + kpis([
        [T('Total head','الرفع الكلي'), mU(c.h), T('lift plus friction plus pressure','رفع + احتكاك + ضغط')],
        [T('At the meter','على العداد'), kwU(c.pe/1000,2), T('to move the water','لتحريك المية')],
        [T('Pump to fit','الطرمبة اللي تنفع'), kwU(c.motor,2), T('next size up','أول مقاس فوق')],
        [T('Water power','قدرة المية'), uv(c.pw,T('W','وات'),0), T('before losses','قبل الفقد')]
      ]);
    noteH.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الاحتكاك = '+FX(fixed(c.hf,2))+' م، والرفع الكلي = '+FX(fixed(c.h,1))+' م، والعداد بيسحب '+FX(fixed(c.pe/1000,2))+' كيلووات.',
          'hf 10.67 × '+fixed(s.len,0)+' × '+fixed(qSec(s.flow),6)+'^1.852 ÷ ('+fixed(c.c,0)+'^1.852 × '+fixed(s.dia/1000,3)+'^4.87) = '+fixed(c.hf,2)+' m · H '+fixed(s.lift,0)+' + '+fixed(c.hf,2)+' × 1.1 + '+fixed(s.bar,1)+' × 10.2 = '+fixed(c.h,1)+' m · P 1000 × 9.81 × '+fixed(qSec(s.flow),6)+' × '+fixed(c.h,1)+' ÷ 0.55 ÷ 0.85 = '+fixed(c.pe,0)+' W')
      : 'With your numbers: friction = 10.67 × '+LTR(fixed(s.len,0))+' × '+LTR(fixed(qSec(s.flow),6))+'^1.852 ÷ ('+LTR(fixed(c.c,0))+'^1.852 × '+LTR(fixed(s.dia/1000,3))+'^4.87) = '+LTR(fixed(c.hf,2))+' m. Head = '+LTR(fixed(s.lift,0))+' + '+LTR(fixed(c.hf,2))+' × 1.1 + '+LTR(fixed(s.bar,1))+' × 10.2 = '+LTR(fixed(c.h,1))+' m. Power = 1000 × 9.81 × '+LTR(fixed(qSec(s.flow),6))+' × '+LTR(fixed(c.h,1))+' ÷ 0.55 ÷ 0.85 = '+LTR(fixed(c.pe,0))+' W.';
    var list=[10,15,20,30,40,50], tr=[];
    list.forEach(function(lf){
      var hh=headTotal(lf,c.hf,s.bar), pe=pElec(pWater(s.flow,hh));
      tr.push([{t:mU(lf,0),hl:Math.abs(lf-s.lift)<0.01},{t:mU(hh),n:1},{t:kwU(pe/1000,2),n:1},{t:kwU(motorFor(pe/1000),2),n:1}]);
    });
    wrapH.innerHTML = table([T('Static lift','الرفع الثابت'),T('Total head','الرفع الكلي'),T('At the meter','على العداد'),T('Pump','الطرمبة')],tr);
  }

  function renderPipe(s,c){
    var fast=c.v>1.8, slow=c.v<0.7;
    outP.innerHTML = verdict(fast?'v-warn':(slow?'v-warn':'v-ok'), T('The pipe','الماسورة'),
        T(mmU(s.dia,0)+' carries '+qU(s.flow)+' at '+vU(c.v)+', and loses '+mU(c.hf,2)+' over '+mU(s.len,0)+' of pipe.',
          mmU(s.dia,0)+' شايلة '+qU(s.flow)+' على '+vU(c.v)+'، وبتفقد '+mU(c.hf,2)+' في '+mU(s.len,0)+' ماسورة.'),
        T(fast?'That is fast for a small pipe: the loss climbs with the square of the speed, and a valve shut on it will hammer. One size up costs a little pipe and saves head.'
            :(slow?'That is slow enough that the pipe is bigger than the water needs, and you are paying for diameter instead of using it.'
                  :'That is the band where the loss stays small and the pipe is quiet. The loss per 100 metres is '+mU(c.hf100,2)+', which is the number to compare pipe sizes with.'),
          fast?'ده سريع على ماسورة صغيرة: الفقد بيطلع مع مربع السرعة، وأي حنفية تقفل عليها هتخبط. مقاس واحد فوق بيكلف شوية ماسورة ويوفر رفع.'
            :(slow?'ده بطيء كفاية إن الماسورة أكبر من احتياج المية، وانت بتدفع في القطر ومش مستخدمه.'
                  :'ده النطاق اللي الفقد فيه صغير والماسورة هادية. والفقد لكل 100 متر '+mU(c.hf100,2)+'، وده الرقم اللي تقارن بيه المقاسات.')))
      + kpis([
        [T('Speed','السرعة'), vU(c.v), T('in the pipe','جوه الماسورة')],
        [T('Friction','الاحتكاك'), mU(c.hf,2), T('over '+fmt(s.len,0)+' m','في '+fmt(s.len,0)+' م')],
        [T('Every 100 m','كل 100 م'), mU(c.hf100,2), T('the number to compare','الرقم اللي تقارن بيه')],
        [T('Total head','الرفع الكلي'), mU(c.h), T('with this pipe','بالماسورة دي')]
      ]);
    noteP.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: السرعة = '+FX(fixed(c.v,2))+' م/ث، والاحتكاك = '+FX(fixed(c.hf,2))+' م في '+FX(fixed(s.len,0))+' م، يعني '+FX(fixed(c.hf100,2))+' م كل 100 م.',
          'v '+fixed(qSec(s.flow),6)+' ÷ (π × '+fixed(s.dia/1000,3)+'² ÷ 4) = '+fixed(c.v,2)+' m/s · hf 10.67 × '+fixed(s.len,0)+' × '+fixed(qSec(s.flow),6)+'^1.852 ÷ ('+fixed(c.c,0)+'^1.852 × '+fixed(s.dia/1000,3)+'^4.87) = '+fixed(c.hf,2)+' m · per 100 m '+fixed(c.hf,2)+' ÷ '+fixed(s.len,0)+' × 100 = '+fixed(c.hf100,2)+' m')
      : 'With your numbers: speed = '+LTR(fixed(qSec(s.flow),6))+' ÷ (π × '+LTR(fixed(s.dia/1000,3))+'² ÷ 4) = '+LTR(fixed(c.v,2))+' m/s. Friction = 10.67 × '+LTR(fixed(s.len,0))+' × '+LTR(fixed(qSec(s.flow),6))+'^1.852 ÷ ('+LTR(fixed(c.c,0))+'^1.852 × '+LTR(fixed(s.dia/1000,3))+'^4.87) = '+LTR(fixed(c.hf,2))+' m. Per 100 m = '+LTR(fixed(c.hf100,2))+' m.';
    var tr=[];
    DIAS.forEach(function(d){
      var hf=friction(s.flow,d,c.c,s.len), vv=velocity(s.flow,d), hh=headTotal(s.lift,hf,s.bar), pe=pElec(pWater(s.flow,hh));
      tr.push([{t:mmU(d,0),hl:Math.abs(d-s.dia)<0.5},{t:vU(vv),n:1},{t:mU(hf,2),n:1},{t:kwU(pe/1000,2),n:1},{t:kwU(motorFor(pe/1000),2),n:1}]);
    });
    wrapP.innerHTML = table([T('Diameter','القطر'),T('Speed','السرعة'),T('Friction','الاحتكاك'),T('At the meter','على العداد'),T('Pump','الطرمبة')],tr);
  }

  function renderCost(s,c){
    outC.innerHTML = verdict('v-ok', T('The cost','التكلفة'),
        T('A cubic metre costs '+kwhU(c.kwh,3)+' of electricity, which is '+money(c.cost,2)+' at '+uv(s.price,T('EGP a unit','جنيه للوحدة'),2)+'.',
          'المتر المكعب بيكلف '+kwhU(c.kwh,3)+' كهربا، يعني '+money(c.cost,2)+' على '+uv(s.price,T('جنيه للوحدة','جنيه للوحدة'),2)+'.'),
        T(volU(s.month,0)+' a month is '+kwhU(c.monthKwh,1)+' and '+money(c.monthCost,1)+', and the '+volU(s.tank,1)+' tank fills in '+dur(c.fillMin)+'. The pump runs for that third of an hour every time the tank empties, which is what the monthly figure is made of.',
          volU(s.month,0)+' في الشهر يبقوا '+kwhU(c.monthKwh,1)+' و'+money(c.monthCost,1)+'، والخزان '+volU(s.tank,1)+' بيتملا في '+dur(c.fillMin)+'. والطرمبة بتشتغل التلت ساعة ده كل مرة الخزان يفضى، وده اللي الشهري متكون منه.'))
      + kpis([
        [T('A cubic metre','المتر المكعب'), kwhU(c.kwh,3), T('electricity','كهربا')],
        [T('Cost a cubic metre','تكلفة المتر'), money(c.cost,2), T('at this price','على السعر ده')],
        [T('Tank fills in','الخزان يتملا في'), dur(c.fillMin), volU(s.tank,1)],
        [T('A month','الشهر'), money(c.monthCost,1), kwhU(c.monthKwh,1)]
      ]);
    noteC.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الكهربا = '+FX(fixed(c.kwh,3))+' ك.و.س للمتر المكعب، يعني '+FX(fixed(c.cost,2))+' جنيه، والشهر = '+FX(fixed(c.monthKwh,1))+' ك.و.س و'+FX(fixed(c.monthCost,1))+' جنيه.',
          'P '+fixed(c.pe,0)+' W ÷ 1000 = '+fixed(c.pe/1000,3)+' kW · kWh/m³ '+fixed(c.pe/1000,3)+' ÷ '+fixed(s.flow,1)+' = '+fixed(c.kwh,3)+' · cost '+fixed(c.kwh,3)+' × '+fixed(s.price,2)+' = '+fixed(c.cost,2)+' EGP · month '+fixed(c.kwh,3)+' × '+fixed(s.month,0)+' = '+fixed(c.monthKwh,1)+' kWh')
      : 'With your numbers: power = '+LTR(fixed(c.pe,0))+' W ÷ 1000 = '+LTR(fixed(c.pe/1000,3))+' kW. Per cubic metre = '+LTR(fixed(c.pe/1000,3))+' ÷ '+LTR(fixed(s.flow,1))+' = '+LTR(fixed(c.kwh,3))+' kWh. Cost = '+LTR(fixed(c.kwh,3))+' × '+LTR(fixed(s.price,2))+' = '+LTR(fixed(c.cost,2))+' EGP. A month = '+LTR(fixed(c.kwh,3))+' × '+LTR(fixed(s.month,0))+' = '+LTR(fixed(c.monthKwh,1))+' kWh.';
    var list=[20,40,60,100,150,200], tr=[];
    list.forEach(function(v){
      var k=c.kwh*v;
      tr.push([{t:volU(v,0),hl:Math.abs(v-s.month)<0.01},{t:kwhU(k,1),n:1},{t:money(k*s.price,1),n:1},
        {t:dur(v/s.flow*60),n:1}]);
    });
    wrapC.innerHTML = table([T('Water a month','مية في الشهر'),T('Electricity','كهربا'),T('Cost','تكلفة'),T('Pump runs','الطرمبة تشتغل')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderHead(s,c); renderPipe(s,c); renderCost(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['head','pipe','cost'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elFlow,elLift,elPress,elLen,elDia,elMat,elPrice,elTank,elMonth].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['head','pipe','cost'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
