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
  var PL={fish:'fish',kilos:'kilo',bags:'bag',days:'day',months:'month'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?0:d); }
  function m3U(v,d){ return uv(v, T('m³','م³'), d==null?0:d); }
  function fishU(v,d){ return uv(v, T('fish','سمكة'), d==null?0:d); }

  /*MATH-START*/
  function pondVolume(areaM2,depthM){ return areaM2*depthM; }
  function fingerlings(volume,perM3){ return Math.floor(volume*perM3); }
  function harvested(stocked,survivalPct){ return Math.floor(stocked*survivalPct/100); }
  function biomassKg(fishCount,avgG){ return fishCount*avgG/1000; }
  function feedKg(bioKg,fcr){ return bioKg*fcr; }
  function costPerKg(total,bioKg){ return bioKg>0?total/bioKg:0; }
  /*MATH-END*/

  var elA=document.getElementById('area'), elD=document.getElementById('depth'), elS=document.getElementById('stock');
  var elSv=document.getElementById('survival'), elW=document.getElementById('weight'), elF=document.getElementById('fcr');
  var elFP=document.getElementById('feedprice'), elFing=document.getElementById('fingerprice');
  var elOther=document.getElementById('other'), elSell=document.getElementById('sell');
  var outP=document.getElementById('out-pond'), noteP=document.getElementById('note-pond'), wrapP=document.getElementById('wrap-pond');
  var outF=document.getElementById('out-feed'), noteF=document.getElementById('note-feed'), wrapF=document.getElementById('wrap-feed');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'pond'};

  function kpis(rows){ return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>'; }
  function verdict(cls,badge,h,p){ return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>'; }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {a:n(elA,1000,20,100000), d:n(elD,1.5,0.3,5), s:n(elS,5,0.5,40),
      sv:n(elSv,80,40,98), w:n(elW,400,50,2000), f:n(elF,1.6,1,3),
      fp:n(elFP,30,8,120), fing:n(elFing,3,0.2,30), other:n(elOther,10000,0,500000), sell:n(elSell,70,10,300)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var vol=pondVolume(s.a,s.d);
    var stock=fingerlings(vol,s.s);
    var fish=harvested(stock,s.sv);
    var bio=biomassKg(fish,s.w);
    var feed=feedKg(bio,s.f);
    var feedCost=feed*s.fp, fingCost=stock*s.fing;
    var total=feedCost+fingCost+s.other;
    var perKg=costPerKg(total,bio);
    var rev=bio*s.sell, margin=rev-total;
    return {vol:vol, stock:stock, fish:fish, bio:bio, feed:feed, feedCost:feedCost, fingCost:fingCost, total:total,
      perKg:perKg, rev:rev, margin:margin, marginPct:rev>0?margin/rev*100:0, perM3:vol>0?bio/vol:0,
      feedShare:total>0?feedCost/total*100:0, lost:stock-fish};
  }

  function renderPond(s,c){
    outP.innerHTML = verdict('v-ok', T('The pond','الحوض'),
        T(m3U(c.vol)+' of water at '+uv(s.s,T('fish','سمكة'),0)+' a cubic metre takes '+fishU(c.stock)+', and at '+pc(s.sv,0)+' survival you harvest '+fishU(c.fish)+'.',
          m3U(c.vol)+' مية على '+uv(s.s,T('fish','سمكة'),0)+' في المتر المكعب تاخد '+fishU(c.stock)+'، وعلى نجاة '+pc(s.sv,0)+' بتحصد '+fishU(c.fish)+'.'),
        T('The pond is the first limit and the one people skip: a cubic metre of water carries a few fish and not more, because the oxygen and the waste both come out of the same litre. The fish are counted whole, so the stock is rounded down and so is the harvest, and the '+fishU(c.lost)+' you lose are already in the survival number.',
          'الحوض هو أول حد وهو اللي الناس بتعديه: المتر المكعب بيشيل كام سمكة ومش أكتر، لأن الأكسجين والمخلفات الاتنين بيطلعوا من نفس اللتر. والسمك بيتعد بالسمكة الصحيحة، فالتزريع بيتقرّب لتحت والحصاد كذلك، والـ'+fishU(c.lost)+' اللي بتخسرهم داخلين في رقم النجاة أصلاً.'))
      + kpis([
        [T('Water','المية'), m3U(c.vol), fmt(s.d,1)+T(' m deep',' متر عمق')],
        [T('Stocked','التزريع'), fishU(c.stock), uv(s.s,T('fish','سمكة'),0)+T(' a m³',' للمتر')],
        [T('Harvested','الحصاد'), fishU(c.fish), pc(s.sv,0)+T(' survival',' نجاة')],
        [T('Biomass','الوزن'), kgU(c.bio), kgU(c.perM3,1)+T(' a m³',' للمتر')]
      ]);
    noteP.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الحوض '+FX(fixed(c.vol,0))+' م³، والتزريع '+FX(fixed(c.stock,0))+' سمكة، والحصاد '+FX(fixed(c.fish,0))+' سمكة بوزن '+FX(fixed(c.bio,0))+' كجم.',
          'volume '+fixed(s.a,0)+' × '+fixed(s.d,1)+' = '+fixed(c.vol,0)+' m³ · stock floor('+fixed(c.vol,0)+' × '+fixed(s.s,1)+') = '+fixed(c.stock,0)+' · harvest floor('+fixed(c.stock,0)+' × '+fixed(s.sv,0)+'%) = '+fixed(c.fish,0)+' · biomass '+fixed(c.fish,0)+' × '+fixed(s.w,0)+' g ÷ 1000 = '+fixed(c.bio,1)+' kg')
      : 'With your numbers: volume = '+LTR(fixed(s.a,0))+' × '+LTR(fixed(s.d,1))+' = '+LTR(fixed(c.vol,0))+' m³. Stock = '+LTR(fixed(c.vol,0))+' × '+LTR(fixed(s.s,1))+' = '+LTR(fixed(c.stock,0))+' fish. Harvest = '+LTR(fixed(c.stock,0))+' × '+LTR(fixed(s.sv,0))+'% = '+LTR(fixed(c.fish,0))+' fish, which at '+LTR(fixed(s.w,0))+' g is '+LTR(fixed(c.bio,1))+' kg.';
    var list=[2,3,5,7,10], tr=[];
    list.forEach(function(dn){
      var v2=pondVolume(s.a,s.d), st=fingerlings(v2,dn), fs=harvested(st,s.sv), b2=biomassKg(fs,s.w);
      tr.push([{t:uv(dn,T('fish','سمكة'),0)+T(' a m³',' للمتر'),hl:Math.abs(dn-s.s)<0.01},{t:fishU(st),n:1},{t:fishU(fs),n:1},{t:kgU(b2),n:1}]);
    });
    wrapP.innerHTML = table([T('Density','الكثافة'),T('Stocked','التزريع'),T('Harvested','الحصاد'),T('Weight','الوزن')],tr);
  }

  function renderFeed(s,c){
    outF.innerHTML = verdict('v-ok', T('The feed','العلف'),
        T('Two and a bit tonnes of fish at an FCR of '+fixed(s.f,2)+' takes '+kgU(c.feed)+' of feed, which is '+money(c.feedCost)+' at '+money(s.fp)+' a kilo.',
          'طنين وشوية سمك على معامل تحويل '+fixed(s.f,2)+' بياخدوا '+kgU(c.feed)+' علف، يعني '+money(c.feedCost)+' على '+money(s.fp)+' للكيلو.'),
        T('The feed conversion ratio is the whole business: '+fixed(s.f,2)+' kilos of feed for a kilo of fish, and every tenth you shave off it is money. It falls with better feed, smaller meals more often, and warm water, and it rises with overstocking and with feed that sinks and is never eaten.',
          'معامل التحويل هو الشغل كله: '+fixed(s.f,2)+' كيلو علف لكل كيلو سمك، وكل عُشر بتشيله منه فلوس. وبيقل مع علف أحسن ووجبات أصغر وأكتر ومية دافية، وبيزيد مع الزحمة في الحوض والعلف اللي بيغرق ومحدش بياكله.'))
      + kpis([
        [T('Feed','العلف'), kgU(c.feed), kgU(c.bio)+T(' of fish',' سمك')],
        [T('FCR','معامل التحويل'), uv(s.f,T('kg/kg','كجم/كجم'),2), T('feed a kilo','علف للكيلو')],
        [T('Feed cost','تكلفة العلف'), money(c.feedCost), pc(c.feedShare)+T(' of cost',' من التكلفة')],
        [T('Fingerlings','التزريع'), money(c.fingCost), fishU(c.stock)]
      ]);
    noteF.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: العلف '+FX(fixed(c.feed,0))+' كجم، وتكلفته '+FX(fixed(c.feedCost,0))+' جنيه، والتزريع '+FX(fixed(c.fingCost,0))+' جنيه.',
          'feed '+fixed(c.bio,1)+' kg × '+fixed(s.f,2)+' = '+fixed(c.feed,0)+' kg · × '+fixed(s.fp,0)+' = '+fixed(c.feedCost,0)+' EGP · fingerlings '+fixed(c.stock,0)+' × '+fixed(s.fing,2)+' = '+fixed(c.fingCost,0)+' EGP')
      : 'With your numbers: feed = '+LTR(fixed(c.bio,1))+' kg × '+LTR(fixed(s.f,2))+' = '+LTR(fixed(c.feed,0))+' kg, which is '+LTR(fixed(c.feedCost,0))+' EGP at '+LTR(fixed(s.fp,0))+' a kilo. Fingerlings = '+LTR(fixed(c.stock,0))+' × '+LTR(fixed(s.fing,2))+' = '+LTR(fixed(c.fingCost,0))+' EGP.';
    var list=[1.2,1.4,1.6,1.8,2], tr=[];
    list.forEach(function(f2){
      var fd=feedKg(c.bio,f2), fc=fd*s.fp, tot=fc+c.fingCost+s.other;
      tr.push([{t:uv(f2,T('kg/kg','كجم/كجم'),1),hl:Math.abs(f2-s.f)<0.01},{t:kgU(fd),n:1},{t:money(fc),n:1},{t:money(tot/Math.max(c.bio,1),2),n:1}]);
    });
    wrapF.innerHTML = table([T('FCR','معامل التحويل'),T('Feed','العلف'),T('Cost','التكلفة'),T('A kilo of fish','كيلو السمك')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict(c.margin>=0?'v-ok':'v-warn', T('The money','الحساب'),
        T('The crop costs '+money(c.total)+' to grow, which is '+money(c.perKg,2)+' a kilo, and at '+money(s.sell)+' a kilo it sells for '+money(c.rev)+', so the margin is '+money(c.margin)+'.',
          'الدورة بتتكلف '+money(c.total)+'، يعني '+money(c.perKg,2)+' للكيلو، وعلى '+money(s.sell)+' للكيلو بتبيع بـ'+money(c.rev)+'، فالهامش '+money(c.margin)+'.'),
        T('Feed is '+pc(c.feedShare)+' of the cost, so the FCR and the feed price are the two numbers that decide whether this works. What the arithmetic leaves out: the fingerlings that die before they are counted, the electricity for the aerators, the lime and the drying between cycles, the losses to birds and theft, and the fact that the market price falls in the week everybody harvests.',
          'العلف '+pc(c.feedShare)+' من التكلفة، فمعامل التحويل وسعر العلف هما الرقمين اللي بيحددوا الشغل ينفع ولا لأ. واللي الحساب سايبه: الزريعة اللي بتموت قبل ما تتعد، وكهربا البلاعات، والجير والتجفيف بين الدورات، والخسارة في الطيور والسرقة، وإن سعر السوق بيقع في الأسبوع اللي الكل بيحصد فيه.'))
      + kpis([
        [T('Feed','العلف'), money(c.feedCost), kgU(c.feed)],
        [T('Everything else','الباقي'), money(c.fingCost+s.other), T('seed and running','تقاوي ومصاريف')],
        [T('A kilo','الكيلو'), money(c.perKg,2), T('to grow','تكلفة الإنتاج')],
        [T('Margin','الهامش'), money(c.margin), pc(c.marginPct)+T(' of the sale',' من البيع')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: التكلفة '+FX(fixed(c.total,0))+' جنيه، والكيلو '+FX(fixed(c.perKg,2))+' جنيه، والبيع '+FX(fixed(c.rev,0))+'، والهامش '+FX(fixed(c.margin,0))+' جنيه.',
          'feed '+fixed(c.feedCost,0)+' + fingerlings '+fixed(c.fingCost,0)+' + running '+fixed(s.other,0)+' = '+fixed(c.total,0)+' EGP ÷ '+fixed(c.bio,1)+' kg = '+fixed(c.perKg,2)+' EGP/kg · sale '+fixed(c.bio,1)+' × '+fixed(s.sell,0)+' = '+fixed(c.rev,0)+' · margin '+fixed(c.margin,0)+' EGP')
      : 'With your numbers: '+LTR(fixed(c.feedCost,0))+' of feed plus '+LTR(fixed(c.fingCost,0))+' of fingerlings plus '+LTR(fixed(s.other,0))+' of running costs is '+LTR(fixed(c.total,0))+' EGP, over '+LTR(fixed(c.bio,1))+' kg that is '+LTR(fixed(c.perKg,2))+' EGP a kilo. Sold at '+LTR(fixed(s.sell,0))+' it brings '+LTR(fixed(c.rev,0))+' EGP, so the margin is '+LTR(fixed(c.margin,0))+' EGP.';
    var list=[40,55,70,90,110], tr=[];
    list.forEach(function(pr){
      var rv=c.bio*pr, mg=rv-c.total;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.sell)<0.5},{t:money(rv),n:1},{t:money(mg),n:1},{t:pc(c.rev>0?mg/rv*100:0),n:1}]);
    });
    wrapM.innerHTML = table([T('A kilo','الكيلو'),T('The crop','الدورة'),T('Margin','الهامش'),T('Per cent','النسبة')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderPond(s,c); renderFeed(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['pond','feed','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elA,elD,elS,elSv,elW,elF,elFP,elFing,elOther,elSell].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['pond','feed','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
