(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var BTU_M2=600, REF_H=2.8, BTU_PERSON=600, FREE_PEOPLE=2, COP=3.0, KW_PER_BTU=0.000293071, DAYS=30;
  var STD=[9000,12000,18000,24000,30000,36000,48000,60000];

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
  function btu(v){ return uv(v, 'BTU', 0); }
  function kw(v,d){ return uv(v, L()==='ar'?'كيلوواط':'kW', d==null?2:d); }
  function kwh(v,d){ return uv(v, L()==='ar'?'كيلوواط ساعة':'kWh', d==null?0:d); }
  function tons(v){ return uv(v, L()==='ar'?'طن':'ton', 2); }
  function m2(v){ return uv(v, L()==='ar'?'م²':'m²', 0); }

  /*MATH-START*/
  function needBtu(area,h,sun,ppl){
    var base=area*BTU_M2*(h/REF_H)*(sun/100);
    return base + Math.max(0,ppl-FREE_PEOPLE)*BTU_PERSON;
  }
  function pickUnit(need){
    for(var i=0;i<STD.length;i++){ if(STD[i]>=need-1e-9) return STD[i]; }
    return Math.ceil(need/STD[STD.length-1])*STD[STD.length-1];
  }
  function coolKw(b){ return b*KW_PER_BTU; }
  function inputKw(b){ return coolKw(b)/COP; }
  function monthKwh(b,hrs){ return inputKw(b)*hrs*DAYS; }
  function monthCost(b,hrs,tar){ return monthKwh(b,hrs)*tar; }
  function areaCovered(b,h,sun,ppl){
    return (b - Math.max(0,ppl-FREE_PEOPLE)*BTU_PERSON)/(BTU_M2*(h/REF_H)*(sun/100));
  }
  /*MATH-END*/

  var areaEl=document.getElementById('area'), hgtEl=document.getElementById('hgt'), sunEl=document.getElementById('sun');
  var pplEl=document.getElementById('ppl'), hrsEl=document.getElementById('hrs'), tarEl=document.getElementById('tar');
  var outR=document.getElementById('out-room'), noteR=document.getElementById('note-room'), wrapR=document.getElementById('wrap-room');
  var outS=document.getElementById('out-size'), noteS=document.getElementById('note-size'), wrapS=document.getElementById('wrap-size');
  var outC=document.getElementById('out-run'), noteC=document.getElementById('note-run'), wrapC=document.getElementById('wrap-run');
  var state={tab:'room'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      area:n(areaEl,20,4,200), h:n(hgtEl,2.8,2,5), sun:n(sunEl,100,60,160),
      ppl:n(pplEl,2,1,30), hrs:n(hrsEl,8,1,24), tar:n(tarEl,1.75,0.1,20)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderRoom(s){
    var need=needBtu(s.area,s.h,s.sun,s.ppl), unit=pickUnit(need);
    outR.innerHTML = verdict('v-ok', T('The room','الاوضة'),
        T('The room needs '+btu(need)+', so the '+btu(unit)+' unit is the one.','الاوضة محتاجة '+btu(need)+'، فالتكييف '+btu(unit)+' هو اللي يغطيها.'),
        T('The unit covers up to '+m2(areaCovered(unit,s.h,s.sun,s.ppl))+' on these settings'+(unit-need<1?' and it is the need exactly, with nothing to spare.':' and it is '+btu(unit-need)+' above the need.'),
          'التكييف بيغطي لحد '+m2(areaCovered(unit,s.h,s.sun,s.ppl))+' بالإعدادات دي'+(unit-need<1?' وهو الاحتياج بالظبط، من غير أي زيادة.':' وهو أعلى من الاحتياج بـ '+btu(unit-need)+'.')))
      + kpis([
        [T('The need','الاحتياج'), btu(need), T('for this room','للأوضة دي')],
        [T('The unit','التكييف'), btu(unit), tons(unit/12000)],
        [T('Cooling','التبريد'), kw(coolKw(unit)), T('of cold air','هوا بارد')],
        [T('From the socket','من الكهربا'), kw(inputKw(unit)), T('while it runs','وهو شغال')]
      ]);
    noteR.textContent = T('With your room: '+q(s.area,0)+' m² × 600 = '+q(s.area*600,0)+', × '+q(s.h/REF_H,2)+' for the ceiling, × '+q(s.sun/100,2)+' for the sun = '+q(s.area*600*(s.h/REF_H)*(s.sun/100),0)+', plus '+q(Math.max(0,s.ppl-FREE_PEOPLE),0)+' extra people × 600 = '+q(need,0)+' BTU.',
      'بأوضتك: '+q(s.area,0)+' م² × 600 = '+q(s.area*600,0)+'، × '+q(s.h/REF_H,2)+' للسقف، × '+q(s.sun/100,2)+' للشمس = '+q(s.area*600*(s.h/REF_H)*(s.sun/100),0)+'، زائد '+q(Math.max(0,s.ppl-FREE_PEOPLE),0)+' شخص زيادة × 600 = '+q(need,0)+' BTU.');
    var areas=[12,16,20,25,30,40,50], rows=[];
    areas.forEach(function(a){
      var nd=needBtu(a,s.h,s.sun,s.ppl), un=pickUnit(nd);
      var isCur=Math.abs(a-s.area)<0.001;
      rows.push([{t:m2(a),hl:isCur},{t:btu(nd),n:1},{t:btu(un),n:1},{t:tons(un/12000),n:1},{t:kw(inputKw(un)),n:1}]);
    });
    wrapR.innerHTML = table([T('Area','المساحة'),T('The need','الاحتياج'),T('The unit','التكييف'),T('Tons','الطن'),T('From the socket','من الكهربا')],rows);
  }

  function renderSize(s){
    var need=needBtu(s.area,s.h,s.sun,s.ppl), unit=pickUnit(need);
    outS.innerHTML = verdict('v-ok', T('The sizes','المقاسات'),
        T('The smallest unit that covers '+btu(need)+' is the '+btu(unit)+', which is '+tons(unit/12000)+' of cooling.','أصغر تكييف بيغطي '+btu(need)+' هو '+btu(unit)+'، يعني '+tons(unit/12000)+' تبريد.'),
        T('Nothing smaller reaches the need, and anything bigger is money spent on starting and stopping.','مفيش أصغر منه بيوصل للاحتياج، وأي حاجة أكبر بتبقى فلوس بتتصرف على القيام والقعدة.'))
      + kpis([
        [T('The unit','التكييف'), btu(unit), tons(unit/12000)],
        [T('Cooling','التبريد'), kw(coolKw(unit)), T('of cold air','هوا بارد')],
        [T('From the socket','من الكهربا'), kw(inputKw(unit)), T('at a ratio of three','على نسبة 3')],
        [T('It covers','بيغطي'), m2(areaCovered(unit,s.h,s.sun,s.ppl)), T('on these settings','بالإعدادات دي')]
      ]);
    noteS.textContent = T('The unit is '+btu(unit)+' × 0.000293 = '+q(coolKw(unit),2)+' kW of cooling, and that divided by an efficiency of three is '+q(inputKw(unit),2)+' kW from the socket.',
      'التكييف '+btu(unit)+' × 0.000293 = '+q(coolKw(unit),2)+' كيلوواط تبريد، ومقسوم على كفاءة 3 يبقى '+q(inputKw(unit),2)+' كيلوواط من الكهربا.');
    var rows=[];
    STD.forEach(function(b){
      var isCur=b===unit;
      rows.push([{t:btu(b),hl:isCur},{t:tons(b/12000),n:1},{t:m2(areaCovered(b,s.h,s.sun,s.ppl)),n:1},{t:kw(coolKw(b)),n:1},{t:kw(inputKw(b)),n:1}]);
    });
    wrapS.innerHTML = table([T('The unit','التكييف'),T('Tons','الطن'),T('It covers','بيغطي'),T('Cooling','التبريد'),T('From the socket','من الكهربا')],rows);
  }

  function renderRun(s){
    var need=needBtu(s.area,s.h,s.sun,s.ppl), unit=pickUnit(need);
    var kwhM=monthKwh(unit,s.hrs), cost=monthCost(unit,s.hrs,s.tar);
    outC.innerHTML = verdict('v-ok', T('The bill','الفاتورة'),
        T(q(s.hrs,0)+' hours a day on the '+btu(unit)+' unit is '+kwh(kwhM)+' a month, which is '+money(cost)+'.',
          q(s.hrs,0)+' ساعة في اليوم على تكييف '+btu(unit)+' تبقى '+kwh(kwhM)+' في الشهر، يعني '+money(cost)+'.'),
        T('That is '+kw(inputKw(unit))+' from the socket for '+q(s.hrs*DAYS,0)+' hours, and it assumes the compressor runs the whole time the unit is on.','ده '+kw(inputKw(unit))+' من الكهربا لمدة '+q(s.hrs*DAYS,0)+' ساعة، وعلى أساس إن الكمبروسر شغال طول ما التكييف شغال.'))
      + kpis([
        [T('A month','الشهر'), kwh(kwhM), T('at '+q(s.hrs,0)+' hours a day','على '+q(s.hrs,0)+' ساعة في اليوم')],
        [T('A month in money','الشهر بالفلوس'), money(cost), T('at '+money(s.tar,2)+' a kWh','على '+money(s.tar,2)+' للكيلوواط ساعة')],
        [T('A four month summer','صيف أربع شهور'), money(cost*4), T('of the same use','بنفس الاستخدام')],
        [T('A day','اليوم'), money(cost/DAYS,1), T('of running','تشغيل')]
      ]);
    noteC.textContent = T('With your numbers: '+q(inputKw(unit),2)+' kW × '+q(s.hrs,0)+' hours × 30 days = '+q(kwhM,0)+' kWh, × '+q(s.tar,2)+' = '+q(cost,0)+' a month.',
      'بأرقامك: '+q(inputKw(unit),2)+' كيلوواط × '+q(s.hrs,0)+' ساعة × 30 يوم = '+q(kwhM,0)+' كيلوواط ساعة، × '+q(s.tar,2)+' = '+q(cost,0)+' في الشهر.');
    var hours=[4,6,8,10,12,16], rows=[];
    hours.forEach(function(h){
      var k=monthKwh(unit,h), c=monthCost(unit,h,s.tar);
      var isCur=Math.abs(h-s.hrs)<0.001;
      rows.push([{t:q(h,0)+T(' h',' س'),hl:isCur},{t:kwh(k),n:1},{t:money(c),n:1},{t:money(c*4),n:1}]);
    });
    wrapC.innerHTML = table([T('Hours a day','ساعات في اليوم'),T('A month','الشهر'),T('A month in money','الشهر بالفلوس'),T('A four month summer','صيف أربع شهور')],rows);
  }

  function render(){
    var s=read();
    renderRoom(s); renderSize(s); renderRun(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['room','size','run'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [areaEl,hgtEl,sunEl,pplEl,hrsEl,tarEl].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['room','size','run'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
