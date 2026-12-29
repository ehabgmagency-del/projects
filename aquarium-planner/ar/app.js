(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';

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

  /*MATH-START*/
  function grossL(a,b,c){ return a*b*c/1000; }
  function gravelL(a,b,depth){ return a*b*depth/1000; }
  function waterL(a,b,c,depth){ return Math.max(0,(a*b*Math.max(0,c-2))/1000 - gravelL(a,b,depth)); }
  function glassKg(a,b,c){ return (2*a*b+2*a*c+2*b*c)*0.8*2.5/1000; }
  function totalKg(a,b,c,depth){ return waterL(a,b,c,depth)*1 + gravelL(a,b,depth)*1.4 + glassKg(a,b,c) + 5; }
  function heaterW(litres,dT){ if(dT<=0) return 0; var w=litres*dT/5; return Math.max(25,Math.ceil(w/25)*25); }
  function flowNeeded(litres){ return {min:litres*4, max:litres*6}; }
  /*MATH-END*/

  var lenEl=document.getElementById('len'), widEl=document.getElementById('wid'), hgtEl=document.getElementById('hgt');
  var gravEl=document.getElementById('grav'), roomEl=document.getElementById('room'), tgtEl=document.getElementById('target'), flowEl=document.getElementById('flow');
  var outT=document.getElementById('out-tank'), noteT=document.getElementById('note-tank'), wrapT=document.getElementById('wrap-tank');
  var outH=document.getElementById('out-heat'), noteH=document.getElementById('note-heat'), wrapH=document.getElementById('wrap-heat');
  var outF=document.getElementById('out-filter'), noteF=document.getElementById('note-filter'), wrapF=document.getElementById('wrap-filter');
  var state={tab:'tank'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      a:n(lenEl,100,10,400), b:n(widEl,40,10,200), c:n(hgtEl,50,10,150),
      g:n(gravEl,4,0,15), room:n(roomEl,20,0,35), tgt:n(tgtEl,26,10,35), flow:n(flowEl,600,0,5000)
    };
  }

  function renderTank(){
    var d=read();
    var g=grossL(d.a,d.b,d.c), w=waterL(d.a,d.b,d.c,d.g), kg=totalKg(d.a,d.b,d.c,d.g);
    var area=(d.a*d.b)/10000;
    var perM2=kg/area;
    var gal=w/3.785411784;
    outT.innerHTML=verdict('v-ok',T('TANK','الحوض'),
      T(q(w,0)+' litres of water in a '+q(d.a,0)+' × '+q(d.b,0)+' × '+q(d.c,0)+' cm tank.', q(w,0)+' لتر مية في حوض '+q(d.a,0)+' × '+q(d.b,0)+' × '+q(d.c,0)+' سم.'),
      T('The box is '+uv(g, L()==='ar'?'لتر':'litres',0)+' before the gravel, the filter and the two centimetres of air at the top.',
        'الصندوق '+uv(g, L()==='ar'?'لتر':'litres',0)+' قبل الحصى والفلتر وسنتيمترين الهوا اللي فوق.'))+
      kpis([
        [T('Water','المية'), uv(w,L()==='ar'?'لتر':'litres',0)],
        [T('Gross volume','حجم الصندوق'), uv(g,L()==='ar'?'لتر':'litres',0)],
        [T('Total weight','الوزن الكلي'), uv(kg,'kg',0)],
        [T('US gallons','جالون أمريكي'), uv(gal,'gal',1)]
      ]);
    noteT.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.a,0)+' × '+fmt(d.b,0)+' × '+fmt(d.c,0)+' ÷ 1000 = '+fmt(g,0)+' litres gross. Gravel at '+fmt(d.g,1)+' cm takes '+fmt(gravelL(d.a,d.b,d.g),0)+' litres, so the water is '+fmt(w,0)+' litres. Water '+fmt(w,0)+' kg + gravel '+fmt(gravelL(d.a,d.b,d.g)*1.4,0)+' kg + glass '+fmt(glassKg(d.a,d.b,d.c),0)+' kg + equipment 5 kg = '+fmt(kg,0)+' kg.',
        fmt(d.a,0)+' × '+fmt(d.b,0)+' × '+fmt(d.c,0)+' ÷ 1000 = '+q(g,0)+' لتر إجمالي. الحصى بسُمك '+q(d.g,1)+' سم بياخد '+q(gravelL(d.a,d.b,d.g),0)+' لتر، فالمية '+q(w,0)+' لتر. مية '+q(w,0)+' كجم + حصى '+q(gravelL(d.a,d.b,d.g)*1.4,0)+' كجم + زجاج '+q(glassKg(d.a,d.b,d.c),0)+' كجم + أجهزة 5 كجم = '+q(kg,0)+' كجم.');
    var rows=[[60,30,30],[80,35,40],[100,40,50],[120,50,60],[150,60,60],[200,60,70]].map(function(r){
      var ww=waterL(r[0],r[1],r[2],d.g), kk=totalKg(r[0],r[1],r[2],d.g);
      var mark=(r[0]===d.a&&r[1]===d.b&&r[2]===d.c)?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(r[0],0)+' × '+q(r[1],0)+' × '+q(r[2],0)+'</td><td class="n">'+q(ww,0)+'</td><td class="n">'+q(kk,0)+'</td></tr>';
    }).join('');
    wrapT.innerHTML='<table class="tbl"><thead><tr><th>'+T('Tank (cm)','الحوض (سم)')+'</th><th>'+T('Water (L)','مية (لتر)')+'</th><th>'+T('Weight (kg)','وزن (كجم)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('Your '+fmt(kg,0)+' kg is spread over '+fmt(area,2)+' m² of floor, which is '+fmt(perM2,0)+' kg per square metre. Floors in modern buildings take that; a shelf, a thin table or a floor with a joist running the wrong way under it may not.','وزنك '+q(kg,0)+' كجم موزع على '+q(area,2)+' متر مربع من الأرضية، يعني '+q(perM2,0)+' كجم على المتر المربع. الأرضيات في المباني الحديثة بتشيل ده؛ الرف أو الترابيزة الرقيقة أو أرضية فيها عرق خشب في الاتجاه الغلط ممكن لأ.')+'</p>';
  }

  function renderHeat(){
    var d=read();
    var w=waterL(d.a,d.b,d.c,d.g);
    var dT=d.tgt-d.room;
    var watts=heaterW(w,dT);
    var cls = dT<=0?'v-warn':'v-ok';
    var head = dT<=0
      ? T('Your room is already at or above the target, so no heater is needed.', 'أوضتك أصلاً على الحرارة المطلوبة أو أعلى، فمش محتاج سخان.')
      : T('A tank of '+q(w,0)+' litres needs about '+uv(watts,'W',0)+' to hold '+q(d.tgt,1)+' °C in a '+q(d.room,1)+' °C room.',
          q(w,0)+' لتر محتاجة حوالي '+uv(watts,'W',0)+' عشان تثبّت '+q(d.tgt,1)+' °م في أوضة '+q(d.room,1)+' °م.');
    var sub = dT<=0
      ? T('Cooling is a different problem: a fan over the surface or a chiller, not a heater.','التبريد مشكلة تانية: مروحة على السطح أو تشيلر، مش سخان.')
      : T('The gap is '+uv(dT,'°',1)+', and the rule is one watt per litre for every five degrees of gap.','الفرق '+uv(dT,'°',1)+'، والقاعدة وات لكل لتر لكل خمس درجات فرق.');
    outH.innerHTML=verdict(cls,T('HEATER','السخان'),head,sub)+
      kpis([
        [T('Heater','السخان'), uv(watts,'W',0)],
        [T('Water','المية'), uv(w,L()==='ar'?'لتر':'litres',0)],
        [T('Gap to lift','الفرق'), uv(Math.max(0,dT),'°',1)],
        [T('Watts per litre','وات لكل لتر'), uv(w?watts/w:0,'W/L',2)]
      ]);
    noteH.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(w,0)+' litres × '+fmt(Math.max(0,dT),1)+' degrees ÷ 5 = '+fmt(w*Math.max(0,dT)/5,0)+' W, rounded up to the nearest 25 W, which is '+fmt(watts,0)+' W.',
        q(w,0)+' لتر × '+q(Math.max(0,dT),1)+' درجة ÷ 5 = '+q(w*Math.max(0,dT)/5,0)+' وات، مقرّبة لأقرب 25 وات، يعني '+q(watts,0)+' وات.');
    var rows=[2,4,6,8,10].map(function(g){
      var x=heaterW(w,g);
      var mark=Math.abs(g-Math.max(0,dT))<1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+uv(g,'°',0)+'</td><td class="n">'+q(x,0)+'</td><td class="n">'+q(w*g/5,0)+'</td></tr>';
    }).join('');
    wrapH.innerHTML='<table class="tbl"><thead><tr><th>'+T('Degrees above room','درجات فوق الأوضة')+'</th><th>'+T('Heater (W)','السخان (وات)')+'</th><th>'+T('Raw (W)','الحساب الخام (وات)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T(w>200?'Past 200 litres, two smaller heaters on opposite ends beat one big one: they heat more evenly and if one sticks on, the tank does not cook.':'Buy the next size up rather than the next size down: an oversized heater with a thermostat costs nothing extra to run and climbs back faster after a water change.','فوق 200 لتر، سخانين أصغر على الطرفين أحسن من سخان كبير: بيسخنوا أعدل، ولو واحد علّق الحوض ما يستويش.')+'</p>';
  }

  function renderFilter(){
    var d=read();
    var w=waterL(d.a,d.b,d.c,d.g);
    var need=flowNeeded(w);
    var turn=d.flow/w;
    var cls = turn<3?'v-bad':(turn<4?'v-warn':'v-ok');
    var label = turn<3?T('Too little flow','الفلتر ضعيف'):(turn<4?T('A bit low','قليل شوية'):(turn<=8?T('Right range','في المدى الصح'):T('Strong current','تيار قوي')));
    var head=T('This tank needs '+uv(need.min,'L/h',0)+' to '+uv(need.max,'L/h',0)+'. Yours moves '+uv(d.flow,'L/h',0)+', which is '+uv(turn,'×',1)+' the tank volume an hour.',
               'الحوض ده محتاج من '+uv(need.min,'L/h',0)+' لـ'+uv(need.max,'L/h',0)+'. فلترك بيحرك '+uv(d.flow,'L/h',0)+'، يعني '+uv(turn,'×',1)+' حجم الحوض في الساعة.');
    var sub=T('Four to six full turnovers an hour is the range that keeps ammonia at zero once the filter is cycled.','أربع لست مرات تدوير كاملة في الساعة هي المدى اللي بيخلي الأمونيا على صفر بعد ما الفلتر يتسايكل.');
    outF.innerHTML=verdict(cls,label,head,sub)+
      kpis([
        [T('Needed','المطلوب'), uv(need.min,L()==='ar'?'لتر/ساعة':'L/h',0), T('to ','لـ')+fmt(need.max,0)],
        [T('Yours','فلترك'), uv(d.flow,L()==='ar'?'لتر/ساعة':'L/h',0)],
        [T('Turnover','التدوير'), uv(turn,'×',1), T('per hour','في الساعة')],
        [T('Fish, slim','سمك نحيف'), uv(w,'cm',0)]
      ]);
    noteF.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(w,0)+' litres × 4 = '+fmt(need.min,0)+' L/h and × 6 = '+fmt(need.max,0)+' L/h. Your '+fmt(d.flow,0)+' L/h ÷ '+fmt(w,0)+' litres = '+fmt(turn,1)+' turnovers an hour. Water change: '+fmt(w*0.1,0)+' to '+fmt(w*0.25,0)+' litres a week.',
        q(w,0)+' لتر × 4 = '+q(need.min,0)+' لتر/ساعة و× 6 = '+q(need.max,0)+' لتر/ساعة. فلترك '+q(d.flow,0)+' ÷ '+q(w,0)+' لتر = '+q(turn,1)+' تدوير في الساعة. تغيير المية: من '+q(w*0.1,0)+' لـ'+q(w*0.25,0)+' لتر في الأسبوع.');
    var rows=[300,600,900,1200,1500,2000].map(function(f){
      var t=f/w;
      var mark=Math.abs(f-d.flow)<1?' style="font-weight:700"':'';
      var band=t<3?T('too little','قليل'):(t<4?T('a bit low','قليل شوية'):(t<=8?T('right','مناسب'):T('strong','قوي')));
      return '<tr'+mark+'><td class="n">'+uv(f,'L/h',0)+'</td><td class="n">'+q(t,1)+'</td><td>'+band+'</td></tr>';
    }).join('');
    wrapF.innerHTML='<table class="tbl"><thead><tr><th>'+T('Filter flow','قوة الفلتر')+'</th><th>'+T('Turnovers an hour','تدوير في الساعة')+'</th><th>'+T('Verdict','الحكم')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The fish figures are a ceiling, not a target: '+fmt(w,0)+' cm of slim adult fish or '+fmt(w/2,0)+' cm of deep-bodied fish in '+fmt(w,0)+' litres. Buy young fish and count their adult size, and let the filter cycle for four to six weeks before the first one goes in.','أرقام السمك سقف مش هدف: '+q(w,0)+' سم من السمك النحيف البالغ أو '+q(w/2,0)+' سم من السمك العريض في '+q(w,0)+' لتر. اشتري سمك صغير واحسب مقاسه وهو كبير، وسيب الفلتر يتسايكل أربع لست أسابيع قبل أول سمكة.')+'</p>';
  }

  function render(){
    if(state.tab==='tank') renderTank();
    if(state.tab==='heat') renderHeat();
    if(state.tab==='filter') renderFilter();
  }
  function show(tab){
    state.tab=tab;
    ['tank','heat','filter'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [lenEl,widEl,hgtEl,gravEl,roomEl,tgtEl,flowEl].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',function(){ render(); });

  var p=new URLSearchParams(location.search);
  var tab=p.get('tab'); show(tab==='heat'||tab==='filter'?tab:'tank');
})();
