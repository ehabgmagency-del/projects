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
  function q(v,d){ var s=fmt(v,d); return L()==='ar'?ISOc+s+ISOE:s; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?2:d); }
  function mmU(v,d){ return uv(v, T('mm','مم'), d==null?1:d); }
  function kmU(v,d){ return uv(v, T('km','كم'), d==null?0:d); }
  function monU(v,d){ return uv(v, T('months','شهر'), d==null?1:d); }
  function LTR(x){ return '\u2066'+x+'\u2069'; }

  /*MATH-START*/
  function usable(depth, limit){ return Math.max(0, depth-limit); }
  function kmLeft(depth, limit, kmmm){ return usable(depth,limit)*kmmm; }
  function monthsLeft(km, perMonth){ return perMonth>0 ? km/perMonth : 0; }
  function lifeKm(fresh, limit, kmmm){ return usable(fresh,limit)*kmmm; }
  function costPer1000(cost, km){ return km>0 ? cost/(km/1000) : 0; }
  /*MATH-END*/

  var elNow=document.getElementById('now'), elFresh=document.getElementById('fresh'), elLim=document.getElementById('limit');
  var elKm=document.getElementById('kmmm'), elMo=document.getElementById('month');
  var elPr=document.getElementById('price'), elFit=document.getElementById('fit');
  var elRe=document.getElementById('retread'), elSh=document.getElementById('share');
  var outT=document.getElementById('out-tread'), noteT=document.getElementById('note-tread'), wrapT=document.getElementById('wrap-tread');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var outR=document.getElementById('out-retread'), noteR=document.getElementById('note-retread'), wrapR=document.getElementById('wrap-retread');
  var state={tab:'tread'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {now:n(elNow,7,0.5,30), fresh:n(elFresh,8,1,30), limit:n(elLim,1.6,0.5,10),
      kmmm:n(elKm,8000,500,40000), month:Math.round(n(elMo,1500,100,20000)),
      price:n(elPr,3500,100,200000), fit:n(elFit,200,0,20000),
      retread:n(elRe,1800,100,200000), share:Math.round(n(elSh,60,10,100))};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderTread(s){
    var left=kmLeft(s.now,s.limit,s.kmmm), mo=monthsLeft(left,s.month);
    var low=s.now-s.limit<=1;
    outT.innerHTML = verdict(low?'v-warn':'v-ok', T('The tread','النقشة'),
        T(mmU(s.now,1)+' of tread down to '+mmU(s.limit,1)+' is '+mmU(usable(s.now,s.limit),1)+' of rubber, which is '+kmU(left,0)+' and about '+monU(mo,1)+' at '+kmU(s.month,0)+' a month.',
          mmU(s.now,1)+' نقشة لحد '+mmU(s.limit,1)+' يعني '+mmU(usable(s.now,s.limit),1)+' كاوتش، واللي يساوي '+kmU(left,0)+' وحوالي '+monU(mo,1)+' على '+kmU(s.month,0)+' في الشهر.'),
        T('The depth above the limit is the distance, because tread wears at a steady rate per kilometre. Every millimetre here is worth '+kmU(s.kmmm,0)+', so the answer moves with the wear rate more than with the depth you read.',
          'العمق اللي فوق الحد هو المسافة، لأن النقشة بتتآكل بمعدل ثابت لكل كيلومتر. وكل ملليمتر هنا بيساوي '+kmU(s.kmmm,0)+'، فالإجابة بتتحرك مع معدل الأكل أكتر من العمق اللي قرأته.'))
      + kpis([
        [T('Usable tread','النقشة القابلة'), mmU(usable(s.now,s.limit),1), T('above the limit','فوق الحد')],
        [T('Left','الفاضل'), kmU(left,0), T('on this tyre','على الكاوتش ده')],
        [T('Months','الشهور'), monU(mo,1), T('at your mileage','على مشيك')],
        [T('Per mm','كل ملليمتر'), kmU(s.kmmm,0), T('wear rate','معدل الأكل')]
      ]);
    noteT.textContent = T('With your numbers: ('+LTR(fixed(s.now,1))+' − '+LTR(fixed(s.limit,1))+') × '+LTR(fixed(s.kmmm,0))+' = '+LTR(fixed(left,0))+' km. Months = '+LTR(fixed(left,0))+' ÷ '+LTR(fixed(s.month,0))+' = '+LTR(fixed(mo,1))+'.',
      'بأرقامك: ('+LTR(fixed(s.now,1))+' − '+LTR(fixed(s.limit,1))+') × '+LTR(fixed(s.kmmm,0))+' = '+LTR(fixed(left,0))+' كم. والشهور = '+LTR(fixed(left,0))+' ÷ '+LTR(fixed(s.month,0))+' = '+LTR(fixed(mo,1))+'.');
    var list=[2,3,4,5,6,7,8], tr=[];
    list.forEach(function(d){
      var k=kmLeft(d,s.limit,s.kmmm);
      tr.push([{t:mmU(d,1),hl:Math.abs(d-s.now)<0.01},{t:mmU(usable(d,s.limit),1),n:1},{t:kmU(k,0),n:1},{t:monU(monthsLeft(k,s.month),1),n:1}]);
    });
    wrapT.innerHTML = table([T('Tread now','النقشة دلوقتي'),T('Usable','قابلة'),T('Left','الفاضل'),T('Months','الشهور')],tr);
  }

  function renderMoney(s){
    var cost=s.price+s.fit, life=lifeKm(s.fresh,s.limit,s.kmmm), per1=costPer1000(cost,life), perKm=life>0?cost/life:0;
    outM.innerHTML = verdict('v-ok', T('The money','الفلوس'),
        T(money(cost,0)+' over '+kmU(life,0)+' is '+money(per1)+' for every 1,000 km, which is '+LTR(fixed(perKm*100,1))+' piastres a kilometre.',
          money(cost,0)+' على '+kmU(life,0)+' يعني '+money(per1)+' لكل 1,000 كم، واللي يساوي '+LTR(fixed(perKm*100,1))+' قرش للكيلومتر.'),
        T('The tyre lasts its tread above the limit, so '+mmU(usable(s.fresh,s.limit),1)+' × '+kmU(s.kmmm,0)+' = '+kmU(life,0)+'. The price alone says nothing: a cheaper tyre that wears faster can cost more a kilometre, and this is the number to ask a shop for.',
          'الكاوتش بيعيش نقشة اللي فوق الحد، يعني '+mmU(usable(s.fresh,s.limit),1)+' × '+kmU(s.kmmm,0)+' = '+kmU(life,0)+'. والسعر لوحده مش بيقول حاجة: كاوتش أرخص بياكل أسرع ممكن يكلف أكتر في الكيلومتر، وده الرقم اللي تسأل عليه المحل.'))
      + kpis([
        [T('Tyre plus fitting','الكاوتش بالتركيب'), money(cost,0), T('what you pay','اللي بتدفعه')],
        [T('Life','العمر'), kmU(life,0), T('from new','من جديد')],
        [T('Per 1,000 km','لكل 1,000 كم'), money(per1), T('the comparison','المقارنة')],
        [T('Per km','للكيلومتر'), LTR(fixed(perKm*100,1))+' '+T('pt','قرش'), T('in piastres','بالقروش')]
      ]);
    noteM.textContent = T('With your numbers: cost = '+LTR(fixed(s.price,0))+' + '+LTR(fixed(s.fit,0))+' = '+LTR(fixed(cost,0))+'. Life = ('+LTR(fixed(s.fresh,1))+' − '+LTR(fixed(s.limit,1))+') × '+LTR(fixed(s.kmmm,0))+' = '+LTR(fixed(life,0))+' km. Per 1,000 km = '+LTR(fixed(cost,0))+' ÷ '+LTR(fixed(life/1000,2))+' = '+LTR(fixed(per1,2))+'.',
      'بأرقامك: التكلفة = '+LTR(fixed(s.price,0))+' + '+LTR(fixed(s.fit,0))+' = '+LTR(fixed(cost,0))+'. والعمر = ('+LTR(fixed(s.fresh,1))+' − '+LTR(fixed(s.limit,1))+') × '+LTR(fixed(s.kmmm,0))+' = '+LTR(fixed(life,0))+' كم. ولكل 1,000 كم = '+LTR(fixed(cost,0))+' ÷ '+LTR(fixed(life/1000,2))+' = '+LTR(fixed(per1,2))+'.');
    var list=[2500,3500,4500,6000], mr=[];
    list.forEach(function(p){
      var c=p+s.fit;
      mr.push([{t:money(p,0),hl:Math.abs(p-s.price)<0.01},{t:money(c,0),n:1},{t:kmU(life,0),n:1},{t:money(costPer1000(c,life)),n:1},{t:LTR(fixed(c/life*100,1)),n:1}]);
    });
    wrapM.innerHTML = table([T('Tyre price','سعر الكاوتش'),T('With fitting','بالتركيب'),T('Life','العمر'),T('Per 1,000 km','لكل 1,000 كم'),T('Pt a km','قرش للكم')],mr);
  }

  function renderRetread(s){
    var lifeNew=lifeKm(s.fresh,s.limit,s.kmmm);
    var costNew=s.price+s.fit, per1New=costPer1000(costNew,lifeNew);
    var costRe=s.retread+s.fit, lifeRe=lifeNew*s.share/100, per1Re=costPer1000(costRe,lifeRe);
    var save=per1New-per1Re, savePct=per1New>0?(1-per1Re/per1New)*100:0;
    var wins=save>0;
    outR.innerHTML = verdict(wins?'v-ok':'v-warn', T('The retread','المعاد تصنيعه'),
        T(money(costRe,0)+' over '+kmU(lifeRe,0)+' is '+money(per1Re)+' for every 1,000 km against '+money(per1New)+' new: '+(wins?money(save)+' cheaper, '+pc(savePct,1):money(-save)+' dearer')+'.',
          money(costRe,0)+' على '+kmU(lifeRe,0)+' يعني '+money(per1Re)+' لكل 1,000 كم مقابل '+money(per1New)+' للجديد: '+(wins?'أرخص بـ'+money(save)+'، '+pc(savePct,1):'أغلى بـ'+money(-save))+'.'),
        T('The retread gets '+pc(s.share,0)+' of a new tyre\'s life, which is '+kmU(lifeRe,0)+', and the fitting is paid again, so the saving is smaller than the price difference suggests. It is only a saving on a casing that is sound.',
          'المعاد تصنيعه بياخد '+pc(s.share,0)+' من عمر الجديد، يعني '+kmU(lifeRe,0)+'، والتركيب بيتدفع تاني، فالتوفير أصغر من فرق السعر. وهو توفير بس على هيكل سليم.'))
      + kpis([
        [T('Retread cost','تكلفة المعاد'), money(costRe,0), T('with fitting','بالتركيب')],
        [T('Its life','عمره'), kmU(lifeRe,0), T('at '+fmt(s.share,0)+'%','على '+fmt(s.share,0)+'%')],
        [T('Per 1,000 km','لكل 1,000 كم'), money(per1Re), T('against '+money(per1New),'مقابل '+money(per1New))],
        [T('Saving','التوفير'), (wins?money(save):money(-save)), (wins?T('a thousand km','كل ألف كم'):T('lost a thousand km','خسارة كل ألف كم'))]
      ]);
    noteR.textContent = T('With your numbers: retread life = '+LTR(fixed(lifeNew,0))+' × '+LTR(fixed(s.share/100,2))+' = '+LTR(fixed(lifeRe,0))+' km. Per 1,000 km = '+LTR(fixed(costRe,0))+' ÷ '+LTR(fixed(lifeRe/1000,2))+' = '+LTR(fixed(per1Re,2))+', against '+LTR(fixed(per1New,2))+' for the new tyre.',
      'بأرقامك: عمر المعاد تصنيعه = '+LTR(fixed(lifeNew,0))+' × '+LTR(fixed(s.share/100,2))+' = '+LTR(fixed(lifeRe,0))+' كم. ولكل 1,000 كم = '+LTR(fixed(costRe,0))+' ÷ '+LTR(fixed(lifeRe/1000,2))+' = '+LTR(fixed(per1Re,2))+', مقابل '+LTR(fixed(per1New,2))+' للجديد.');
    var list=[40,50,60,70], rr=[];
    list.forEach(function(sh){
      var l=lifeNew*sh/100;
      rr.push([{t:pc(sh,0),hl:Math.abs(sh-s.share)<0.01},{t:kmU(l,0),n:1},{t:money(costPer1000(costRe,l)),n:1},{t:money(costPer1000(costNew,lifeNew)),n:1},{t:money(costPer1000(costNew,lifeNew)-costPer1000(costRe,l)),n:1}]);
    });
    wrapR.innerHTML = table([T('Retread life','عمر المعاد'),T('Km','كم'),T('Retread a 1,000','المعاد للألف'),T('New a 1,000','الجديد للألف'),T('Saving','التوفير')],rr);
  }

  function render(){
    var s=read();
    renderTread(s); renderMoney(s); renderRetread(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['tread','money','retread'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elNow,elFresh,elLim,elKm,elMo,elPr,elFit,elRe,elSh].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['tread','money','retread'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
