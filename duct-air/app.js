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
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function mmU(v,d){ return uv(v, T('mm','مم'), d==null?0:d); }
  function m2U(v,d){ return uv(v, T('m²','م²'), d==null?2:d); }
  function mU(v,d){ return uv(v, T('m','م'), d==null?2:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?2:d); }
  function m3hU(v,d){ return uv(v, T('m³/h','م³/س'), d==null?0:d); }
  function msU(v,d){ return uv(v, T('m/s','م/ث'), d==null?2:d); }

  /*MATH-START*/
  function crossArea(w,h){ return w*h/1000000; }
  function airM3h(area,v){ return area*v*3600; }
  function velocity(air,area){ return area>0 ? air/3600/area : 0; }
  function eqDia(w,h){ return 1.30*Math.pow(w*h,0.625)/Math.pow(w+h,0.25); }
  function sheetPerM(w,h,allow){ return 2*(w+h)/1000*(1+allow/100); }
  function weightPerM(sheet,t){ return sheet*t*7.85; }
  function heightFor(air,v,w){ return v>0&&w>0 ? air/3600/v/(w/1000)*1000 : 0; }
  /*MATH-END*/

  var elW=document.getElementById('w'), elH=document.getElementById('h'), elV=document.getElementById('v');
  var elLen=document.getElementById('len'), elT=document.getElementById('t'), elPrice=document.getElementById('price');
  var elAllow=document.getElementById('allow'), elOut=document.getElementById('outlets'), elEach=document.getElementById('each');
  var outD=document.getElementById('out-duct'), noteD=document.getElementById('note-duct'), wrapD=document.getElementById('wrap-duct');
  var outM=document.getElementById('out-metal'), noteM=document.getElementById('note-metal'), wrapM=document.getElementById('wrap-metal');
  var outA=document.getElementById('out-air'), noteA=document.getElementById('note-air'), wrapA=document.getElementById('wrap-air');
  var state={tab:'duct'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {w:n(elW,500,50,3000), h:n(elH,300,50,3000), v:n(elV,5,0.5,25), len:n(elLen,12,0.5,200),
      t:n(elT,0.7,0.3,3), price:n(elPrice,95,10,2000), allow:n(elAllow,10,0,50),
      outlets:Math.round(n(elOut,6,1,200)), each:n(elEach,250,10,20000)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var area=crossArea(s.w,s.h);
    var air=airM3h(area,s.v);
    var de=eqDia(s.w,s.h);
    var sheet=sheetPerM(s.w,s.h,s.allow);
    var wt=weightPerM(sheet,s.t);
    var cpm=wt*s.price;
    var total=s.outlets*s.each;
    var velHere=velocity(total,area);
    var hNeed=heightFor(total,s.v,s.w);
    return {area:area,air:air,de:de,sheet:sheet,wt:wt,cpm:cpm,run:cpm*s.len,
      total:total,velHere:velHere,hNeed:hNeed};
  }

  function renderDuct(s,c){
    outD.innerHTML = verdict('v-ok', T('The duct','الدكت'),
        T('A '+mmU(s.w,0)+' × '+mmU(s.h,0)+' duct is '+m2U(c.area,3)+' of cross-section, so at '+msU(s.v,1)+' it moves '+m3hU(c.air,0)+'. The round duct that drops the same pressure is '+mmU(c.de,0)+' across.',
          'دكت '+mmU(s.w,0)+' × '+mmU(s.h,0)+' مقطعه '+m2U(c.area,3)+'، فعلى '+msU(s.v,1)+' بيشيل '+m3hU(c.air,0)+'. والدكت المدور اللي بيقع بنفس الضغط قطره '+mmU(c.de,0)+'.'),
        T('Air is area times speed: '+m2U(c.area,3)+' × '+msU(s.v,1)+' is '+(ISOc+fixed(c.area*s.v,2)+ISOE)+' m³ a second, times 3,600 is the hour. The equivalent diameter is not the average of the sides: a flat duct loses more on its walls for the same area, so 500 × 300 behaves like a round duct of 420, not 400.',
          'الهوا هو المساحة × السرعة: '+m2U(c.area,3)+' × '+msU(s.v,1)+' يبقوا '+(ISOc+fixed(c.area*s.v,2)+ISOE)+' متر مكعب في الثانية، × 3,600 يبقى بالساعة. والقطر المكافئ مش متوسط الأضلاع: الدكت المسطح بيخسر أكتر على حيطانه لنفس المساحة، فـ500 × 300 بيتعامل كدكت مدور 420 مش 400.'))
      + kpis([
        [T('Cross-section','المقطع'), m2U(c.area,3), T('width × height','العرض × الارتفاع')],
        [T('Air it moves','الهوا اللي بيشيله'), m3hU(c.air,0), T('at '+fmt(s.v,1)+' m/s','على '+fmt(s.v,1)+' م/ث')],
        [T('Round equivalent','القطر المكافئ'), mmU(c.de,0), T('same pressure drop','نفس فقد الضغط')],
        [T('A second','في الثانية'), ISOc+fixed(c.area*s.v,2)+ISOE+' '+T('m³','م³'), T('the raw flow','التصرف الخام')]
      ]);
    noteD.textContent = T('With your numbers: area = '+LTR(fixed(s.w/1000,3))+' × '+LTR(fixed(s.h/1000,3))+' = '+LTR(fixed(c.area,3))+' m². Air = '+LTR(fixed(c.area,3))+' × '+LTR(fixed(s.v,1))+' × 3,600 = '+LTR(fixed(c.air,0))+' m³/h. Round equivalent = 1.30 × ('+LTR(fixed(s.w,0))+' × '+LTR(fixed(s.h,0))+')^0.625 ÷ ('+LTR(fixed(s.w,0))+' + '+LTR(fixed(s.h,0))+')^0.25 = '+LTR(fixed(c.de,0))+' mm.',
      'بأرقامك: المساحة = '+LTR(fixed(s.w/1000,3))+' × '+LTR(fixed(s.h/1000,3))+' = '+LTR(fixed(c.area,3))+' م². والهوا = '+LTR(fixed(c.area,3))+' × '+LTR(fixed(s.v,1))+' × 3,600 = '+LTR(fixed(c.air,0))+' م³/س. والقطر المكافئ = 1.30 × ('+LTR(fixed(s.w,0))+' × '+LTR(fixed(s.h,0))+')^0.625 ÷ ('+LTR(fixed(s.w,0))+' + '+LTR(fixed(s.h,0))+')^0.25 = '+LTR(fixed(c.de,0))+' مم.');
    var list=[200,250,300,400,500], tr=[];
    list.forEach(function(hh){
      var a=crossArea(s.w,hh);
      tr.push([{t:mmU(hh,0),hl:Math.abs(hh-s.h)<0.01},{t:m2U(a,3),n:1},{t:m3hU(airM3h(a,s.v),0),n:1},{t:mmU(eqDia(s.w,hh),0),n:1}]);
    });
    wrapD.innerHTML = table([T('Height','الارتفاع'),T('Area','المساحة'),T('Air at '+fmt(s.v,1)+' m/s','الهوا على '+fmt(s.v,1)+' م/ث'),T('Round equivalent','القطر المكافئ')],tr);
  }

  function renderMetal(s,c){
    outM.innerHTML = verdict('v-ok', T('The metal','الصاج'),
        T('A metre of '+mmU(s.w,0)+' × '+mmU(s.h,0)+' duct is '+m2U(2*(s.w+s.h)/1000,2)+' of sheet, '+m2U(c.sheet,2)+' with '+pc(s.allow,0)+' for joints, which at '+mmU(s.t,1)+' is '+kgU(c.wt)+' and '+money(c.cpm)+' a metre at '+money(s.price)+' a kilo. The '+mU(s.len,0)+' run is '+money(c.run)+'.',
          'متر دكت '+mmU(s.w,0)+' × '+mmU(s.h,0)+' فيه '+m2U(2*(s.w+s.h)/1000,2)+' صاج، و'+m2U(c.sheet,2)+' مع '+pc(s.allow,0)+' وصلات، واللي على '+mmU(s.t,1)+' يبقى '+kgU(c.wt)+' و'+money(c.cpm)+' المتر على '+money(s.price)+' الكيلو. والمشوار '+mU(s.len,0)+' يبقى '+money(c.run)+'.'),
        T('A duct is bought as flat sheet, so what you pay for is the perimeter, not the air. Twice the width plus height is the sheet a metre, the thickness turns it into kilos at 7.85 a millimetre, and the price a kilo finishes it. The sheet is also where the gauge rule lives: a thin sheet on a wide duct drums and whistles, so the size decides the thickness, not the budget.',
          'الدكت بيتشرى صاج مسطح، فاللي بتدفعه هو المحيط مش الهوا. ضعف (العرض + الارتفاع) هو الصاج في المتر، والسُمك بيحوله لكيلو على 7.85 للملليمتر، وسعر الكيلو بيقفل الحساب. والصاج هو كمان مكان قاعدة السُمك: صاج رفيع على دكت عريض بيرن وبيصفر، فالمقاس هو اللي بيحدد السُمك مش الميزانية.'))
      + kpis([
        [T('Sheet a metre','الصاج في المتر'), m2U(c.sheet,2), T('with joints','بالوصلات')],
        [T('Weight a metre','الوزن في المتر'), kgU(c.wt), T('at '+fmt(s.t,1)+' mm','على '+fmt(s.t,1)+' مم')],
        [T('Cost a metre','تكلفة المتر'), money(c.cpm), T('at '+money(s.price)+' a kg','على '+money(s.price)+' الكيلو')],
        [T('The run','المشوار'), money(c.run), T(mU(s.len,0)+' of duct',mU(s.len,0)+' دكت')]
      ]);
    noteM.textContent = T('With your numbers: sheet = 2 × ('+LTR(fixed(s.w/1000,3))+' + '+LTR(fixed(s.h/1000,3))+') × '+LTR(fixed(1+s.allow/100,2))+' = '+LTR(fixed(c.sheet,2))+' m² a metre. Weight = '+LTR(fixed(c.sheet,2))+' × '+LTR(fixed(s.t,1))+' × 7.85 = '+LTR(fixed(c.wt,2))+' kg. Cost a metre = '+LTR(fixed(c.wt,2))+' × '+LTR(fixed(s.price,0))+' = '+LTR(fixed(c.cpm,2))+'. The run = '+LTR(fixed(c.cpm,2))+' × '+LTR(fixed(s.len,0))+' = '+LTR(fixed(c.run,2))+'.',
      'بأرقامك: الصاج = 2 × ('+LTR(fixed(s.w/1000,3))+' + '+LTR(fixed(s.h/1000,3))+') × '+LTR(fixed(1+s.allow/100,2))+' = '+LTR(fixed(c.sheet,2))+' م² في المتر. والوزن = '+LTR(fixed(c.sheet,2))+' × '+LTR(fixed(s.t,1))+' × 7.85 = '+LTR(fixed(c.wt,2))+' كجم. وتكلفة المتر = '+LTR(fixed(c.wt,2))+' × '+LTR(fixed(s.price,0))+' = '+LTR(fixed(c.cpm,2))+'. والمشوار = '+LTR(fixed(c.cpm,2))+' × '+LTR(fixed(s.len,0))+' = '+LTR(fixed(c.run,2))+'.');
    var list=[0.5,0.7,0.9,1.2], tr=[];
    list.forEach(function(tt){
      var w2=weightPerM(c.sheet,tt);
      tr.push([{t:mmU(tt,1),hl:Math.abs(tt-s.t)<0.001},{t:kgU(w2,2),n:1},{t:money(w2*s.price),n:1},{t:money(w2*s.price*s.len),n:1}]);
    });
    wrapM.innerHTML = table([T('Thickness','السُمك'),T('Kg a metre','كجم في المتر'),T('Cost a metre','تكلفة المتر'),T('The run','المشوار')],tr);
  }

  function renderAir(s,c){
    var low=c.velHere<3, high=c.velHere>7;
    var cls=(low||high)?'v-warn':'v-ok';
    outA.innerHTML = verdict(cls, T('The air','الهوا'),
        T(fmt(s.outlets,0)+' outlets at '+m3hU(s.each,0)+' need '+m3hU(c.total,0)+', which in this duct is only '+msU(c.velHere,2)+': '+(low?'the duct is oversized for the load and the air will drop out in the run.':(high?'the duct is too small and the noise will be the complaint.':'that is inside the working band.')),
          fmt(s.outlets,0)+' مخرج على '+m3hU(s.each,0)+' محتاجين '+m3hU(c.total,0)+'، واللي في الدكت ده '+msU(c.velHere,2)+' بس: '+(low?'الدكت كبير على الحمل والهوا هيقع في المشوار.':(high?'الدكت صغير والهوا هيصفر والدوشة هي الشكوى.':'ده جوه المدى الشغال.'))+'.'),
        T('At '+msU(s.v,1)+' the same air needs a height of '+mmU(c.hNeed,0)+' at '+mmU(s.w,0)+' wide, and the shop\'s next standard sizes either side are not free: the duct is cut to the size the load needs, not to the size the ceiling allows.',
          'على '+msU(s.v,1)+' نفس الهوا محتاج ارتفاع '+mmU(c.hNeed,0)+' على عرض '+mmU(s.w,0)+'، والمقاسات القياسية اللي فوق وتحت مش ببلاش: الدكت بيتقص على المقاس اللي الحمل محتاجه، مش على المقاس اللي السقف بيسمح بيه.'))
      + kpis([
        [T('Total air','الهوا الكلي'), m3hU(c.total,0), T('outlets × each','المخارج × الواحد')],
        [T('Speed here','السرعة هنا'), msU(c.velHere,2), T('in this duct','في الدكت ده')],
        [T('Height for '+fmt(s.v,1)+' m/s','الارتفاع لـ'+fmt(s.v,1)+' م/ث'), mmU(c.hNeed,0), T('at this width','على العرض ده')],
        [T('Air an outlet','هوا المخرج'), m3hU(s.each,0), T('the design load','حمل التصميم')]
      ]);
    noteA.textContent = T('With your numbers: total = '+LTR(fixed(s.outlets,0))+' × '+LTR(fixed(s.each,0))+' = '+LTR(fixed(c.total,0))+' m³/h. Speed = '+LTR(fixed(c.total,0))+' ÷ 3,600 ÷ '+LTR(fixed(c.area,3))+' = '+LTR(fixed(c.velHere,2))+' m/s. Height for '+LTR(fixed(s.v,1))+' m/s = '+LTR(fixed(c.total,0))+' ÷ 3,600 ÷ '+LTR(fixed(s.v,1))+' ÷ '+LTR(fixed(s.w/1000,3))+' = '+LTR(fixed(c.hNeed/1000,3))+' m.',
      'بأرقامك: الإجمالي = '+LTR(fixed(s.outlets,0))+' × '+LTR(fixed(s.each,0))+' = '+LTR(fixed(c.total,0))+' م³/س. والسرعة = '+LTR(fixed(c.total,0))+' ÷ 3,600 ÷ '+LTR(fixed(c.area,3))+' = '+LTR(fixed(c.velHere,2))+' م/ث. والارتفاع لـ'+LTR(fixed(s.v,1))+' م/ث = '+LTR(fixed(c.total,0))+' ÷ 3,600 ÷ '+LTR(fixed(s.v,1))+' ÷ '+LTR(fixed(s.w/1000,3))+' = '+LTR(fixed(c.hNeed/1000,3))+' م.');
    var list=[3,4,5,6,7], tr=[];
    list.forEach(function(vv){
      tr.push([{t:msU(vv,0),hl:Math.abs(vv-s.v)<0.001},{t:m3hU(airM3h(c.area,vv),0),n:1},{t:mmU(heightFor(c.total,vv,s.w),0),n:1},
        {t:vv<=4?T('branch','فرع'):(vv<=6?T('trunk','خط رئيسي'):T('too noisy','دوشة زيادة'))}]);
    });
    wrapA.innerHTML = table([T('Speed','السرعة'),T('This duct moves','الدكت ده بيشيل'),T('Height for your air','ارتفاع لهواك'),T('Where it fits','فين ينفع')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderDuct(s,c); renderMetal(s,c); renderAir(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['duct','metal','air'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elW,elH,elV,elLen,elT,elPrice,elAllow,elOut,elEach].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['duct','metal','air'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
