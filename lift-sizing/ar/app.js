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
  function pc(v,d){ return ISOc+fmt(v,d==null?2:d)+'%'+ISOE; }
  function pplU(v,d){ var one=Math.abs(v-1)<1e-9; return uv(v, L()==='ar'?(one?'فرد':'أفراد'):(one?'person':'people'), d==null?0:d); }
  function secU(v,d){ return uv(v, L()==='ar'?'ث':'s', d==null?0:d); }
  function carU(v,d){ var one=Math.abs(v-1)<1e-9; return uv(v, L()==='ar'?(one?'كابينة':'كبائن'):(one?'car':'cars'), d==null?0:d); }
  function stU(v,d){ var one=Math.abs(v-1)<1e-9; return uv(v, L()==='ar'?(one?'وقفة':'وقفات'):(one?'stop':'stops'), d==null?1:d); }

  /*MATH-START*/
  function population(flats, people, floors){ return flats*people*floors; }
  function peakOf(pop, pct){ return pop*pct/100; }
  function travelHeight(floors, fh){ return floors*fh; }
  function stopsAt(n, cap){ return n>0 ? n*(1-Math.pow(1-1/n, cap)) : 0; }
  function roundTrip(h, speed, stops, stopT){ return 2*h/speed + stops*stopT; }
  function capacity(cap, cars, rtt){ return rtt>0 ? 300*cap*cars/rtt : 0; }
  function interval(rtt, cars){ return cars>0 ? rtt/cars : 0; }
  function carsByCapacity(peak, perCar){ return perCar>0 ? Math.ceil(peak/perCar) : 0; }
  function carsByInterval(rtt, target){ return target>0 ? Math.ceil(rtt/target) : 0; }
  /*MATH-END*/

  var elFloors=document.getElementById('floors'), elFlats=document.getElementById('flats'), elPeople=document.getElementById('people');
  var elFh=document.getElementById('fh'), elCap=document.getElementById('cap'), elSpeed=document.getElementById('speed');
  var elStop=document.getElementById('stop'), elPeak=document.getElementById('peak'), elTarget=document.getElementById('target'), elCars=document.getElementById('cars');
  var outP=document.getElementById('out-peak'), noteP=document.getElementById('note-peak'), wrapP=document.getElementById('wrap-peak');
  var outT=document.getElementById('out-trip'), noteT=document.getElementById('note-trip'), wrapT=document.getElementById('wrap-trip');
  var outC=document.getElementById('out-cars'), noteC=document.getElementById('note-cars'), wrapC=document.getElementById('wrap-cars');
  var state={tab:'peak'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      floors:n(elFloors,10,1,80), flats:n(elFlats,4,1,40), people:n(elPeople,4,1,20),
      fh:n(elFh,3,2,8), cap:n(elCap,8,2,40), speed:n(elSpeed,1,0.3,6),
      stop:n(elStop,10,2,60), peak:n(elPeak,12,1,40), target:n(elTarget,60,15,180), cars:n(elCars,2,1,12)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var pop=population(s.flats,s.people,s.floors), peak=peakOf(pop,s.peak);
    var h=travelHeight(s.floors,s.fh), st=stopsAt(s.floors,s.cap);
    var rtt=roundTrip(h,s.speed,st,s.stop);
    var perCar=capacity(s.cap,1,rtt);
    var byCap=carsByCapacity(peak,perCar), byInt=carsByInterval(rtt,s.target);
    var cars=Math.max(byCap,byInt,1);
    return {pop:pop, peak:peak, h:h, stops:st, rtt:rtt, perCar:perCar, byCap:byCap, byInt:byInt, cars:cars,
      intNow:interval(rtt,s.cars), capNow:capacity(s.cap,s.cars,rtt)};
  }

  function renderPeak(s){
    var c=calc(s);
    outP.innerHTML = verdict('v-ok', T('The peak','الذروة'),
        T(q(c.pop,0)+' people, and at '+pc(s.peak,0)+' that is '+pplU(c.peak,1)+' wanting the lift in the worst five minutes.',
          q(c.pop,0)+' فرد، وعلى '+pc(s.peak,0)+' يعني '+pplU(c.peak,1)+' عايزين المصعد في أسوأ خمس دقايق.'),
        T('One car of '+q(s.cap,0)+' carries '+pplU(c.perCar,1)+' in five minutes, so on capacity alone the building needs '+carU(c.byCap,0)+'. Keep that number: the next tab gives the round trip it came from, and the last one shows why the answer is usually bigger.',
          'كابينة '+q(s.cap,0)+' بتشيل '+pplU(c.perCar,1)+' في خمس دقايق، فالسعة لوحدها بتقول '+carU(c.byCap,0)+'. خد الرقم ده معاك: التاب اللي بعده بيدي الرحلة اللي جاي منها، والأخير بيوضح ليه الإجابة عادةً أكبر.'))
      + kpis([
        [T('Population','السكان'), q(c.pop,0), q(s.flats,0)+T(' flats × ',' شقة × ')+q(s.people,0)+T(' over '+q(s.floors,0)+' floors',' على '+q(s.floors,0)+' دور')],
        [T('The peak','الذروة'), pplU(c.peak,1), pc(s.peak,0)+T(' in five minutes',' في خمس دقايق')],
        [T('One car carries','الكابينة بتشيل'), pplU(c.perCar,1), T('in five minutes','في خمس دقايق')],
        [T('Cars by capacity','كبائن بالسعة'), carU(c.byCap,0), T('the smaller answer','الإجابة الأصغر')]
      ]);
    noteP.textContent = T('With your numbers: '+q(s.flats,0)+' × '+q(s.people,0)+' × '+q(s.floors,0)+' = '+q(c.pop,0)+' people. Peak '+q(c.pop,0)+' × '+q(s.peak,0)+' ÷ 100 = '+q(c.peak,2)+'. One car carries 300 × '+q(s.cap,0)+' ÷ '+q(c.rtt,1)+' s = '+q(c.perCar,2)+', so '+q(c.peak,2)+' ÷ '+q(c.perCar,2)+' = '+q(c.byCap,0)+' car.',
      'بأرقامك: '+q(s.flats,0)+' × '+q(s.people,0)+' × '+q(s.floors,0)+' = '+q(c.pop,0)+' فرد. والذروة '+q(c.pop,0)+' × '+q(s.peak,0)+' ÷ 100 = '+q(c.peak,2)+'. والكابينة بتشيل 300 × '+q(s.cap,0)+' ÷ '+q(c.rtt,1)+' ث = '+q(c.perCar,2)+'، يعني '+q(c.peak,2)+' ÷ '+q(c.perCar,2)+' = '+q(c.byCap,0)+' كابينة.');
    var rows=[
      [{t:T('Flats a floor','شقق في الدور'),hl:true},{t:q(s.flats,0),n:1}],
      [{t:T('People a flat','أفراد في الشقة')},{t:q(s.people,0),n:1}],
      [{t:T('Floors served','أدوار مخدومة')},{t:q(s.floors,0),n:1}],
      [{t:T('Population','السكان')},{t:q(c.pop,0),n:1}],
      [{t:T('Peak share','نسبة الذروة')},{t:pc(s.peak,0),n:1}],
      [{t:T('The peak','الذروة')},{t:pplU(c.peak,1),n:1}],
      [{t:T('One car in five minutes','الكابينة في خمس دقايق')},{t:pplU(c.perCar,1),n:1}]
    ];
    var peaks=[8,10,12,15,20], pr=[];
    peaks.forEach(function(p){
      var pk=peakOf(c.pop,p);
      pr.push([{t:pc(p,0),hl:Math.abs(p-s.peak)<0.01},{t:pplU(pk,1),n:1},{t:carU(carsByCapacity(pk,c.perCar),0),n:1},{t:pplU(capacity(s.cap,c.cars,c.rtt),1),n:1}]);
    });
    wrapP.innerHTML = table([T('What','إيه'),T('Value','القيمة')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('Peak','الذروة'),T('People in 5 min','أفراد في 5 دقايق'),T('Cars by capacity','كبائن بالسعة'),T('What '+carU(c.cars,0)+' carry','اللي '+carU(c.cars,0)+' بيشيلوه')],pr);
  }

  function renderTrip(s){
    var c=calc(s);
    outT.innerHTML = verdict('v-ok', T('The round trip','الرحلة الكاملة'),
        T('A car stops at '+stU(c.stops,1)+' of the '+q(s.floors,0)+' floors, spends '+secU(2*c.h/s.speed,0)+' travelling and '+secU(c.stops*s.stop,0)+' standing still: a round trip of '+secU(c.rtt,0)+'.',
          'الكابينة بتقف عند '+stU(c.stops,1)+' من '+q(s.floors,0)+' دور، وبتقضي '+secU(2*c.h/s.speed,0)+' في الحركة و'+secU(c.stops*s.stop,0)+' واقفة: رحلة كاملة '+secU(c.rtt,0)+'.'),
        T('The stops are the formula doing its work: '+q(s.cap,0)+' people over '+q(s.floors,0)+' floors stop at '+q(c.stops,2)+' of them, not all of them, because each extra person makes another floor likely. Double the car and the stops go up but the trips go down, which is why a bigger car is not the same as a faster one.',
          'الوقفات هي المعادلة وهي بتشتغل: '+q(s.cap,0)+' أفراد على '+q(s.floors,0)+' دور بيقفوا عند '+q(c.stops,2)+' منهم مش كلهم، لأن كل فرد زيادة بيرجّح دور تاني. ولو ضاعفت الكابينة الوقفات تزيد بس المشاوير تقل، وعشان كده الكابينة الأكبر مش زي الأسرع.'))
      + kpis([
        [T('Stops','الوقفات'), stU(c.stops,1), T('of '+q(s.floors,0)+' floors','من '+q(s.floors,0)+' دور')],
        [T('Travelling','الحركة'), secU(2*c.h/s.speed,0), uv(c.h, L()==='ar'?'م':'m', 0)+T(' up and down',' طالع ونازل')],
        [T('Standing still','واقفة'), secU(c.stops*s.stop,0), secU(s.stop,0)+T(' a stop',' للوقفة')],
        [T('The round trip','الرحلة الكاملة'), secU(c.rtt,0), T('one car, one loop','كابينة واحدة لفة واحدة')]
      ]);
    noteT.textContent = T('With your numbers: height '+q(s.floors,0)+' × '+q(s.fh,1)+' = '+q(c.h,1)+' m, so travel 2 × '+q(c.h,1)+' ÷ '+q(s.speed,1)+' = '+q(2*c.h/s.speed,1)+' s. Stops '+q(s.floors,0)+' × (1 − (1 − 1 ÷ '+q(s.floors,0)+')^'+q(s.cap,0)+') = '+q(c.stops,2)+', which at '+q(s.stop,0)+' s each is '+q(c.stops*s.stop,1)+' s. Round trip '+q(2*c.h/s.speed,1)+' + '+q(c.stops*s.stop,1)+' = '+q(c.rtt,1)+' s.',
      'بأرقامك: الارتفاع '+q(s.floors,0)+' × '+q(s.fh,1)+' = '+q(c.h,1)+' م، فالحركة 2 × '+q(c.h,1)+' ÷ '+q(s.speed,1)+' = '+q(2*c.h/s.speed,1)+' ث. والوقفات '+q(s.floors,0)+' × (1 − (1 − 1 ÷ '+q(s.floors,0)+')^'+q(s.cap,0)+') = '+q(c.stops,2)+'، وعلى '+q(s.stop,0)+' ث للوقفة تبقى '+q(c.stops*s.stop,1)+' ث. والرحلة '+q(2*c.h/s.speed,1)+' + '+q(c.stops*s.stop,1)+' = '+q(c.rtt,1)+' ث.');
    var rows=[
      [{t:T('Floors served','أدوار مخدومة'),hl:true},{t:q(s.floors,0),n:1}],
      [{t:T('Height','الارتفاع')},{t:uv(c.h,L()==='ar'?'م':'m',1),n:1}],
      [{t:T('Speed','السرعة')},{t:uv(s.speed,L()==='ar'?'م/ث':'m/s',1),n:1}],
      [{t:T('Travelling','الحركة')},{t:secU(2*c.h/s.speed,0),n:1}],
      [{t:T('Stops','الوقفات')},{t:stU(c.stops,1),n:1}],
      [{t:T('A stop','الوقفة')},{t:secU(s.stop,0),n:1}],
      [{t:T('Standing still','واقفة')},{t:secU(c.stops*s.stop,0),n:1}],
      [{t:T('The round trip','الرحلة الكاملة')},{t:secU(c.rtt,0),n:1}]
    ];
    var caps=[6,8,10,13,16], cr=[];
    caps.forEach(function(k){
      var st=stopsAt(s.floors,k), r=roundTrip(c.h,s.speed,st,s.stop);
      cr.push([{t:pplU(k,0),hl:Math.abs(k-s.cap)<0.01},{t:stU(st,1),n:1},{t:secU(r,0),n:1},{t:pplU(capacity(k,1,r),1),n:1}]);
    });
    wrapT.innerHTML = table([T('What','إيه'),T('Value','القيمة')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('Car','الكابينة'),T('Stops','الوقفات'),T('The round trip','الرحلة الكاملة'),T('Five minutes','خمس دقايق')],cr);
  }

  function renderCars(s){
    var c=calc(s);
    var capNow=c.capNow, cover=capNow>0?capNow/c.peak:0;
    outC.innerHTML = verdict('v-ok', T('The cars','الكبائن'),
        T('Capacity says '+carU(c.byCap,0)+' and the '+secU(s.target,0)+' interval says '+carU(c.byInt,0)+', so the building needs '+carU(c.cars,0)+': '+secU(c.intNow,1)+' of average wait and '+pplU(capNow,1)+' in five minutes with the '+carU(s.cars,0)+' you have.',
          'السعة بتقول '+carU(c.byCap,0)+' والفاصل '+secU(s.target,0)+' بيقول '+carU(c.byInt,0)+'، فالمبنى محتاج '+carU(c.cars,0)+': '+secU(c.intNow,1)+' انتظار في المتوسط و'+pplU(capNow,1)+' في خمس دقايق بالـ'+carU(s.cars,0)+' اللي عندك.'),
        T('The cars you have cover '+q(cover,2)+' times the peak, which is the honest reading of the number: '+pplU(capNow,1)+' against '+pplU(c.peak,1)+'. Waiting is the part people feel, so a building that passes on capacity and fails on interval is a building where everyone says the lift is slow, and they are right.',
          'الكبائن اللي عندك بتغطي '+q(cover,2)+' ضعف الذروة، وده القراءة الأمينة للرقم: '+pplU(capNow,1)+' مقابل '+pplU(c.peak,1)+'. والانتظار هو اللي الناس بتحسه، فمبنى بيعدي بالسعة وبيقع في الفاصل هو مبنى كل الناس فيه بتقول المصعد بطيء، وهما صح.'))
      + kpis([
        [T('By capacity','بالسعة'), carU(c.byCap,0), T('to carry the peak','عشان تشيل الذروة')],
        [T('By interval','بالفاصل'), carU(c.byInt,0), secU(s.target,0)+T(' target',' مستهدف')],
        [T('The answer','الإجابة'), carU(c.cars,0), T('the larger of the two','الأكبر من الاتنين')],
        [T('Waiting','الانتظار'), secU(c.intNow,1), T('with '+carU(s.cars,0)+' running','بالـ'+carU(s.cars,0)) ]
      ]);
    noteC.textContent = T('With your numbers: round trip '+q(c.rtt,1)+' s ÷ '+q(s.target,0)+' s = '+q(c.rtt/s.target,2)+', so '+q(c.byInt,0)+' cars by interval, against '+q(c.byCap,0)+' by capacity. With '+q(s.cars,0)+' running the interval is '+q(c.rtt,1)+' ÷ '+q(s.cars,0)+' = '+q(c.intNow,1)+' s and the capacity is 300 × '+q(s.cap,0)+' × '+q(s.cars,0)+' ÷ '+q(c.rtt,1)+' = '+q(capNow,1)+'.',
      'بأرقامك: الرحلة '+q(c.rtt,1)+' ث ÷ '+q(s.target,0)+' ث = '+q(c.rtt/s.target,2)+'، يعني '+q(c.byInt,0)+' كابينة بالفاصل، مقابل '+q(c.byCap,0)+' بالسعة. وبـ'+q(s.cars,0)+' شغالين الفاصل '+q(c.rtt,1)+' ÷ '+q(s.cars,0)+' = '+q(c.intNow,1)+' ث والسعة 300 × '+q(s.cap,0)+' × '+q(s.cars,0)+' ÷ '+q(c.rtt,1)+' = '+q(capNow,1)+'.');
    var targets=[30,40,50,60,75,90], tr=[];
    targets.forEach(function(t){
      var n=carsByInterval(c.rtt,t);
      tr.push([{t:secU(t,0),hl:Math.abs(t-s.target)<0.01},{t:carU(n,0),n:1},{t:secU(c.rtt/n,1),n:1},{t:pplU(capacity(s.cap,n,c.rtt),1),n:1}]);
    });
    wrapC.innerHTML = table([T('Target interval','الفاصل المستهدف'),T('Cars','الكبائن'),T('Interval you get','الفاصل اللي هتجيبه'),T('Five minutes','خمس دقايق')],tr);
  }

  function render(){
    var s=read();
    renderPeak(s); renderTrip(s); renderCars(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['peak','trip','cars'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elFloors,elFlats,elPeople,elFh,elCap,elSpeed,elStop,elPeak,elTarget,elCars].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['peak','trip','cars'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
