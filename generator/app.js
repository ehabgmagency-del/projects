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
  var PL={hours:'hour',litres:'litre',days:'day'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function kvaU(v,d){ return uv(v, T('kVA','ك.ف.أ'), d==null?1:d); }
  function kwU(v,d){ return uv(v, T('kW','ك.و'), d==null?2:d); }
  function lU(v,d){ return uv(v, T('L','لتر'), d==null?1:d); }
  function hU(v,d){ return uv(v, T('hours','ساعة'), d==null?0:d); }

  /*MATH-START*/
  function kvaNeeded(watts,pf){ return pf>0?watts/(pf*1000):0; }
  function pickSize(kva,ladder){ for(var i=0;i<ladder.length;i++){ if(ladder[i]>=kva) return ladder[i]; } return ladder[ladder.length-1]; }
  function loadPct(watts,sizeKva,pf){ var cap=sizeKva*pf*1000; return cap>0?watts/cap*100:0; }
  function kwOut(sizeKva,pf,loadFrac){ return sizeKva*pf*loadFrac; }
  function litresHour(kw,lpkwh){ return kw*lpkwh; }
  /*MATH-END*/

  var elW=document.getElementById('watts'), elS=document.getElementById('surge'), elPF=document.getElementById('pf');
  var elLP=document.getElementById('lpkwh'), elFP=document.getElementById('fuelprice'), elMT=document.getElementById('maint');
  var elH=document.getElementById('hours'), elGRID=document.getElementById('grid');
  var outS=document.getElementById('out-size'), noteS=document.getElementById('note-size'), wrapS=document.getElementById('wrap-size');
  var outF=document.getElementById('out-fuel'), noteF=document.getElementById('note-fuel'), wrapF=document.getElementById('wrap-fuel');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var LADDER=[2.5,3.5,5,6.5,8,10,12.5,15,20,30,45,60];
  var state={tab:'size'};

  function kpis(rows){ return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>'; }
  function verdict(cls,badge,h,p){ return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>'; }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {w:n(elW,3500,200,60000), s:n(elS,9000,0,200000), pf:n(elPF,0.8,0.6,1),
      lp:n(elLP,0.4,0.2,0.8), fp:n(elFP,13,3,60), mt:n(elMT,2,0,50),
      h:n(elH,6,1,24), grid:n(elGRID,1.75,0.3,12)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var runKva=kvaNeeded(s.w,s.pf), surgeKva=kvaNeeded(Math.max(s.w,s.s),s.pf);
    var need=Math.max(runKva,surgeKva);
    var size=pickSize(need,LADDER);
    var load=loadPct(s.w,size,s.pf)/100;
    var kw=kwOut(size,s.pf,load);
    var lph=litresHour(kw,s.lp);
    var fuelMonth=lph*s.h*30, fuelCostMonth=fuelMonth*s.fp;
    var maintMonth=s.mt*s.h*30;
    var kwhMonth=kw*s.h*30;
    var costKwh=kwhMonth>0?(fuelCostMonth+maintMonth)/kwhMonth:0;
    return {runKva:runKva, surgeKva:surgeKva, need:need, size:size, load:load, kw:kw, loadPct:loadPct(s.w,size,s.pf),
      lph:lph, fuelMonth:fuelMonth, fuelCostMonth:fuelCostMonth, maintMonth:maintMonth, kwhMonth:kwhMonth,
      costKwh:costKwh, gridMonth:s.grid*kwhMonth, saving:fuelCostMonth+maintMonth-s.grid*kwhMonth,
      headroom:size-need};
  }

  function renderSize(s,c){
    var over=c.headroom<0;
    outS.innerHTML = verdict(over?'v-warn':'v-ok', T('The size','المقاس'),
        T('A load of '+uv(s.w,T('W','واط'),0)+' at '+fixed(s.pf,2)+' power factor needs '+kvaU(c.runKva)+', and starting takes '+kvaU(c.surgeKva)+', so the set is '+kvaU(c.size)+' from the standard sizes.',
          'حمل '+uv(s.w,T('W','واط'),0)+' على معامل قدرة '+fixed(s.pf,2)+' محتاج '+kvaU(c.runKva)+'، ووقت البدء بياخد '+kvaU(c.surgeKva)+'، فالماكينة '+kvaU(c.size)+' من المقاسات المتاحة.'),
        T('The number that catches people is the surge: a fridge, a pump or an air conditioner pulls two to three times its running watts for a second or two when it starts, and a set sized on running watts alone trips on the first start. The size is the first rung of the ladder above the surge, not above the running load.',
          'الرقم اللي بيوقّع الناس هو البدء: التلاجة أو الطرمبة أو التكييف بيسحبوا ضعفين لتلاتة من الواط وهم شغالين لأول ثانية أو اتنين، والماكينة اللي متقاسّة على الحمل الشغال بس بتفصل أول ما حاجة تبدأ. المقاس هو أول درجة في السلم فوق البدء، مش فوق الحمل الشغال.'))
      + kpis([
        [T('Running','شغال'), kvaU(c.runKva), uv(s.w,T('W','واط'),0)],
        [T('Starting','وقت البدء'), kvaU(c.surgeKva), T('the surge','البدء')],
        [T('Set to buy','المقاس'), kvaU(c.size), pc(c.loadPct)+T(' loaded',' تحميل')],
        [T('Spare','الفاضي'), kvaU(Math.max(0,c.headroom)), T('above the need','فوق الاحتياج')]
      ]);
    noteS.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الشغال '+FX(fixed(c.runKva,2))+' ك.ف.أ، والبدء '+FX(fixed(c.surgeKva,2))+'، والاحتياج '+FX(fixed(c.need,2))+'، فالمقاس '+FX(fixed(c.size,1))+' والتحميل '+FX(fixed(c.loadPct,0))+'%.',
          'running '+fixed(s.w,0)+' ÷ ('+fixed(s.pf,2)+' × 1000) = '+fixed(c.runKva,2)+' kVA · starting '+fixed(Math.max(s.w,s.s),0)+' ÷ ('+fixed(s.pf,2)+' × 1000) = '+fixed(c.surgeKva,2)+' kVA · need '+fixed(c.need,2)+' · ladder gives '+fixed(c.size,1)+' kVA · load '+fixed(s.w,0)+' ÷ ('+fixed(c.size,1)+' × '+fixed(s.pf,2)+' × 1000) = '+fixed(c.loadPct,0)+'%')
      : 'With your numbers: running = '+LTR(fixed(s.w,0))+' ÷ ('+LTR(fixed(s.pf,2))+' × 1000) = '+LTR(fixed(c.runKva,2))+' kVA. Starting = '+LTR(fixed(Math.max(s.w,s.s),0))+' ÷ ('+LTR(fixed(s.pf,2))+' × 1000) = '+LTR(fixed(c.surgeKva,2))+' kVA. The need is '+LTR(fixed(c.need,2))+' kVA, so the set is '+LTR(fixed(c.size,1))+' kVA and it runs at '+LTR(fixed(c.loadPct,0))+'% of its capacity.';
    var tr=[];
    LADDER.slice(0,9).forEach(function(sz){
      var lp2=loadPct(s.w,sz,s.pf);
      tr.push([{t:kvaU(sz),hl:Math.abs(sz-c.size)<0.01},{t:kwU(sz*s.pf),n:1},{t:pc(lp2),n:1},{t:lp2>100?T('too small','صغيرة'):T('ok','مناسبة'),n:1}]);
    });
    wrapS.innerHTML = table([T('Set','المقاس'),T('Real kW','ك.و فعلي'),T('Loaded','التحميل'),T('Verdict','الحكم')],tr);
  }

  function renderFuel(s,c){
    outF.innerHTML = verdict('v-ok', T('The fuel','البنزين'),
        T('At '+pc(c.loadPct)+' load the set burns '+lU(c.lph,2)+' an hour, which is '+lU(c.fuelMonth,0)+' a month on '+hU(s.h)+' a day.',
          'على تحميل '+pc(c.loadPct)+' الماكينة بتحرق '+lU(c.lph,2)+' في الساعة، يعني '+lU(c.fuelMonth,0)+' في الشهر على '+hU(s.h)+' في اليوم.'),
        T('Fuel follows the load, not the size: a 10 kVA set at 40 per cent burns what a 5 kVA at 80 per cent burns, and the difference is that the big one has room to start a pump. The litres a kilowatt hour figure here is '+fmt(s.lp,2)+', which is a small petrol set; a diesel is nearer 0.25 and a big one lower still.',
          'البنزين بيمشي مع التحميل مش مع المقاس: ماكينة 10 ك.ف.أ على 40% بتحرق زي 5 ك.ف.أ على 80%، والفرق إن الكبيرة عندها مجال تشغّل طرمبة. والرقم هنا '+fmt(s.lp,2)+' لتر للكيلوواط ساعة، وده ماكينة بنزين صغيرة؛ والديزل أقرب لـ0.25 والكبيرة أقل.'))
      + kpis([
        [T('An hour','في الساعة'), lU(c.lph,2), T('at this load','على التحميل ده')],
        [T('A month','في الشهر'), lU(c.fuelMonth,0), hU(s.h)+T(' a day',' في اليوم')],
        [T('Output a month','الكهربا في الشهر'), uv(c.kwhMonth,T('kWh','كيلوواط ساعة'),0), T('at this load','على التحميل ده')],
        [T('A kWh','الكيلوواط ساعة'), lU(c.lph/Math.max(c.kw,0.001),3), T('of fuel','بنزين')]
      ]);
    noteF.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: '+FX(fixed(c.lph,2))+' لتر في الساعة، و'+FX(fixed(c.fuelMonth,0))+' لتر في الشهر، و'+FX(fixed(c.kwhMonth,0))+' كيلوواط ساعة.',
          'kW out '+fixed(c.size,1)+' kVA × '+fixed(s.pf,2)+' × '+fixed(c.load,3)+' = '+fixed(c.kw,2)+' kW · fuel '+fixed(c.kw,2)+' × '+fixed(s.lp,2)+' = '+fixed(c.lph,2)+' L/h · month '+fixed(c.lph,2)+' × '+fixed(s.h,0)+' × 30 = '+fixed(c.fuelMonth,0)+' L · output '+fixed(c.kw,2)+' × '+fixed(s.h,0)+' × 30 = '+fixed(c.kwhMonth,0)+' kWh')
      : 'With your numbers: '+LTR(fixed(c.size,1))+' kVA at '+LTR(fixed(s.pf,2))+' power factor and '+LTR(fixed(c.load,3))+' load is '+LTR(fixed(c.kw,2))+' kW of real output, and at '+LTR(fixed(s.lp,2))+' litres a kilowatt hour that is '+LTR(fixed(c.lph,2))+' litres an hour. A month of '+LTR(fixed(s.h,0))+' hours a day is '+LTR(fixed(c.fuelMonth,0))+' litres and '+LTR(fixed(c.kwhMonth,0))+' kWh.';
    var tr=[];
    [0.25,0.4,0.5,0.75,1].forEach(function(ld){
      var k2=kwOut(c.size,s.pf,ld), l2=litresHour(k2,s.lp);
      tr.push([{t:pc(ld*100,0),hl:Math.abs(ld-c.load)<0.03},{t:kwU(k2),n:1},{t:lU(l2,2),n:1},{t:money(l2*s.fp),n:1}]);
    });
    wrapF.innerHTML = table([T('Load','التحميل'),T('Out','الخارج'),T('An hour','في الساعة'),T('Cost','تكلفة')],tr);
  }

  function renderMoney(s,c){
    var cheaper=c.saving>0;
    outM.innerHTML = verdict(cheaper?'v-ok':'v-warn', T('The money','الحساب'),
        T('A month of this costs '+money(c.fuelCostMonth)+' of fuel and '+money(c.maintMonth)+' of service, which is '+money(c.costKwh,2)+' a kilowatt hour. The grid at '+money(s.grid,2)+' would charge '+money(c.gridMonth)+' for the same units.',
          'الشهر ده بيكلف '+money(c.fuelCostMonth)+' بنزين و'+money(c.maintMonth)+' صيانة، يعني '+money(c.costKwh,2)+' للكيلوواط ساعة. والشبكة على '+money(s.grid,2)+' هتاخد '+money(c.gridMonth)+' على نفس الكمية.'),
        T('The gap is why people run a generator for a few hours and not for a day: '+money(Math.abs(c.saving))+' a month is the price of having power when the grid is out. What the arithmetic leaves out: the oil changes and the filters are in the service line, but the price of the set itself, the AVR, the cable and the changeover panel are not, and neither is the fuel you spill or the hour somebody spends filling it.',
          'الفرق ده هو سبب إن الناس بتشغل المولد ساعات مش يوم كامل: '+money(Math.abs(c.saving))+' في الشهر هو تمن إن يبقى عندك كهربا والشبكة قاطعة. واللي الحساب سايبه: الزيت والفلاتر داخلين في سطر الصيانة، لكن سعر الماكينة نفسها والـAVR والكابل ولوحة التحويل مش داخلين، ولا البنزين اللي بيتكب ولا الساعة اللي حد بيقضيها وهو بيموّن.'))
      + kpis([
        [T('Fuel a month','بنزين الشهر'), money(c.fuelCostMonth), lU(c.fuelMonth,0)],
        [T('Service','الصيانة'), money(c.maintMonth), hU(s.h*30)+T(' a month',' في الشهر')],
        [T('A kWh here','الكيلوواط ساعة هنا'), money(c.costKwh,2), T('fuel and service','بنزين وصيانة')],
        [T('A kWh on the grid','الكيلوواط ساعة من الشبكة'), money(s.grid,2), cheaper?T('cheaper','أرخص'):T('dearer','أغلى')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: البنزين '+FX(fixed(c.fuelCostMonth,0))+' جنيه، والصيانة '+FX(fixed(c.maintMonth,0))+'، والكيلوواط ساعة '+FX(fixed(c.costKwh,2))+' جنيه، والشبكة كانت هتاخد '+FX(fixed(c.gridMonth,0))+' جنيه.',
          'fuel '+fixed(c.fuelMonth,0)+' × '+fixed(s.fp,2)+' = '+fixed(c.fuelCostMonth,0)+' · service '+fixed(s.mt,2)+' × '+fixed(s.h,0)+' × 30 = '+fixed(c.maintMonth,0)+' · cost/kWh ('+fixed(c.fuelCostMonth,0)+' + '+fixed(c.maintMonth,0)+') ÷ '+fixed(c.kwhMonth,0)+' = '+fixed(c.costKwh,2)+' · grid '+fixed(c.kwhMonth,0)+' × '+fixed(s.grid,2)+' = '+fixed(c.gridMonth,0))
      : 'With your numbers: fuel = '+LTR(fixed(c.fuelMonth,0))+' litres × '+LTR(fixed(s.fp,2))+' = '+LTR(fixed(c.fuelCostMonth,0))+' EGP. Service = '+LTR(fixed(s.mt,2))+' an hour × '+LTR(fixed(s.h,0))+' × 30 = '+LTR(fixed(c.maintMonth,0))+' EGP. Over '+LTR(fixed(c.kwhMonth,0))+' kWh that is '+LTR(fixed(c.costKwh,2))+' EGP a kWh, against '+LTR(fixed(s.grid,2))+' on the grid.';
    var tr=[];
    [1,2,4,6,8].forEach(function(hh){
      var fm=litresHour(c.kw,s.lp)*hh*30, fc=fm*s.fp, mt=s.mt*hh*30, kwh=c.kw*hh*30;
      var per=kwh>0?(fc+mt)/kwh:0;
      tr.push([{t:hU(hh),hl:Math.abs(hh-s.h)<0.01},{t:money(fc+mt),n:1},{t:uv(kwh,T('kWh','كيلوواط ساعة'),0),n:1},{t:money(per,2),n:1}]);
    });
    wrapM.innerHTML = table([T('Hours a day','ساعات في اليوم'),T('A month','في الشهر'),T('Units','الوحدات'),T('A kWh','الكيلوواط ساعة')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderSize(s,c); renderFuel(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['size','fuel','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elW,elS,elPF,elLP,elFP,elMT,elH,elGRID].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['size','fuel','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
