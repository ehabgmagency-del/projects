(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var DAYS=30, YEAR=365;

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
  function kg(v,d){ return uv(v, L()==='ar'?'كجم':'kg', d==null?2:d); }
  function eggsU(v,d){ return uv(v, L()==='ar'?'بيضة':'eggs', d==null?0:d); }
  function monthsU(v,d){ return uv(v, L()==='ar'?'شهر':'months', d==null?1:d); }
  function pctu(v,d){ return uv(v,'%',d==null?0:d); }

  /*MATH-START*/
  function feedKg(hens,g, waste){ return hens*g/1000*(1+waste/100); }
  function eggsDay(hens,lay){ return hens*lay/100; }
  function feedCostDay(hens,g,price,waste){ return feedKg(hens,g,waste)*price; }
  function otherDay(otherMonth){ return otherMonth/DAYS; }
  function costPerEgg(hens,g,price,waste,lay,otherMonth){
    var e=eggsDay(hens,lay); if(e<=0) return 0;
    return (feedCostDay(hens,g,price,waste)+otherDay(otherMonth))/e;
  }
  function surplusDay(hens,g,price,waste,lay,otherMonth,shop){
    return eggsDay(hens,lay)*(shop-costPerEgg(hens,g,price,waste,lay,otherMonth));
  }
  function flockCost(hens,pullet){ return hens*pullet; }
  function paybackMonths(hens,g,price,waste,lay,otherMonth,shop,pullet){
    var s=surplusDay(hens,g,price,waste,lay,otherMonth,shop)*DAYS;
    return s>0 ? flockCost(hens,pullet)/s : Infinity;
  }
  function eggsYear(hens,lay){ return eggsDay(hens,lay)*YEAR; }
  /*MATH-END*/

  var elHens=document.getElementById('hens'), elGram=document.getElementById('gram'), elFeed=document.getElementById('feedprice');
  var elLay=document.getElementById('lay'), elWaste=document.getElementById('waste'), elOther=document.getElementById('other');
  var elShop=document.getElementById('shop'), elPullet=document.getElementById('pullet');
  var outE=document.getElementById('out-egg'), noteE=document.getElementById('note-egg'), wrapE=document.getElementById('wrap-egg');
  var outF=document.getElementById('out-feed'), noteF=document.getElementById('note-feed'), wrapF=document.getElementById('wrap-feed');
  var outP=document.getElementById('out-pay'), noteP=document.getElementById('note-pay'), wrapP=document.getElementById('wrap-pay');
  var state={tab:'egg'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      hens:n(elHens,20,1,5000), gram:n(elGram,120,60,200), feedprice:n(elFeed,18,5,80),
      lay:n(elLay,80,10,100), waste:n(elWaste,5,0,40), other:n(elOther,100,0,10000),
      shop:n(elShop,4,0.5,30), pullet:n(elPullet,120,10,800)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderEgg(s){
    var e=eggsDay(s.hens,s.lay), fd=feedKg(s.hens,s.gram,s.waste), fcd=feedCostDay(s.hens,s.gram,s.feedprice,s.waste);
    var cpe=costPerEgg(s.hens,s.gram,s.feedprice,s.waste,s.lay,s.other), margin=s.shop-cpe;
    outE.innerHTML = verdict(margin>0?'v-ok':'v-warn', T('The egg','البيضة'),
        T('An egg costs '+money(cpe,2)+' to produce and sells at '+money(s.shop,2)+', so '+money(margin,2)+' an egg.',
          'البيضة بتتكلف '+money(cpe,2)+' تنتجها وبتتباع بـ '+money(s.shop,2)+'، يعني '+money(margin,2)+' في البيضة.'),
        T('The flock gives '+eggsU(e)+' a day on '+kg(fd)+' of feed, and '+eggsU(eggsYear(s.hens,s.lay))+' a year.',
          'القطيع بيدي '+eggsU(e)+' في اليوم على '+kg(fd)+' علف، و'+eggsU(eggsYear(s.hens,s.lay))+' في السنة.'))
      + kpis([
        [T('Eggs a day','بيض في اليوم'), eggsU(e), T('from '+q(s.hens,0)+' hens','من '+q(s.hens,0)+' فرخة')],
        [T('Feed a day','علف في اليوم'), kg(fd), q(s.gram,0)+T(' g a hen',' جم للفرخة')],
        [T('An egg costs','البيضة بتكلف'), money(cpe,2), T('feed and the rest','علف والباقي')],
        [T('An egg earns','البيضة بتكسب'), money(margin,2), T('against the shop price','عن سعر المحل')]
      ]);
    noteE.textContent = T('With your numbers: '+q(s.hens,0)+' hens × '+q(s.gram,0)+' g × '+q(1+s.waste/100,2)+' = '+kg(fd)+' of feed a day, × '+money(s.feedprice,0)+' = '+money(fcd,1)+'. The '+money(s.other,0)+' a month of other costs is '+money(otherDay(s.other),2)+' a day. '+money(fcd,1)+' + '+money(otherDay(s.other),2)+' = '+money(fcd+otherDay(s.other),1)+' a day over '+q(e,0)+' eggs = '+money(cpe,2)+' an egg.',
      'بأرقامك: '+q(s.hens,0)+' فرخة × '+q(s.gram,0)+' جم × '+q(1+s.waste/100,2)+' = '+kg(fd)+' علف في اليوم، × '+money(s.feedprice,0)+' = '+money(fcd,1)+'. والـ '+money(s.other,0)+' في الشهر مصاريف تانية = '+money(otherDay(s.other),2)+' في اليوم. '+money(fcd,1)+' + '+money(otherDay(s.other),2)+' = '+money(fcd+otherDay(s.other),1)+' في اليوم على '+q(e,0)+' بيضة = '+money(cpe,2)+' للبيضة.');
    var lays=[60,70,80,90,95], rows=[];
    lays.forEach(function(l){
      var e2=eggsDay(s.hens,l), c2=costPerEgg(s.hens,s.gram,s.feedprice,s.waste,l,s.other);
      var isCur=Math.abs(l-s.lay)<0.001;
      rows.push([{t:pctu(l),hl:isCur},{t:eggsU(e2),n:1},{t:money(c2,2),n:1},{t:money(s.shop-c2,2),n:1}]);
    });
    wrapE.innerHTML = table([T('Lay rate','نسبة البيض'),T('Eggs a day','بيض في اليوم'),T('An egg costs','البيضة بتكلف'),T('An egg earns','البيضة بتكسب')],rows);
  }

  function renderFeed(s){
    var fd=feedKg(s.hens,s.gram,s.waste), fcd=feedCostDay(s.hens,s.gram,s.feedprice,s.waste);
    var cpe=costPerEgg(s.hens,s.gram,s.feedprice,s.waste,s.lay,s.other);
    var e=eggsDay(s.hens,s.lay), feedShare=e>0? (fcd/e)/cpe*100 : 0;
    var month=surplusDay(s.hens,s.gram,s.feedprice,s.waste,s.lay,s.other,s.shop)*DAYS;
    outF.innerHTML = verdict(feedShare>90?'v-warn':'v-ok', T('The feed','العلف'),
        T('Feed is '+pctu(feedShare)+' of what an egg costs: '+kg(fd)+' a day at '+money(s.feedprice,0)+' a kilo is '+money(fcd,1)+'.',
          'العلف '+pctu(feedShare)+' من تكلفة البيضة: '+kg(fd)+' في اليوم على '+money(s.feedprice,0)+' الكيلو يعني '+money(fcd,1)+'.'),
        T('Everything else, bedding and medicine and light, is '+money(otherDay(s.other),2)+' a day, which is why the feed price is the only lever that moves much.','الباقي، فرشة ودوا و نور، '+money(otherDay(s.other),2)+' في اليوم، وعشان كده سعر العلف هو الرافعة الوحيدة اللي بتحرك حاجة.'));
    outF.innerHTML += kpis([
      [T('Feed a day','علف في اليوم'), kg(fd), T('including '+pctu(s.waste)+' waste','شامل '+pctu(s.waste)+' هدر')],
      [T('Feed a day in money','العلف بالفلوس'), money(fcd,1), T('at '+money(s.feedprice,0)+' a kilo','على '+money(s.feedprice,0)+' الكيلو')],
      [T('Feed share','نصيب العلف'), pctu(feedShare), T('of the egg','من البيضة')],
      [T('Surplus a month','المكسب في الشهر'), money(month,1), T('at the shop price','على سعر المحل')]
    ]);
    noteF.textContent = T('With your numbers: feed is '+money(fcd,1)+' of the '+money(cpe,2)+' an egg costs, which is '+pctu(feedShare)+'. At '+q(e,0)+' eggs a day the surplus is '+money(surplusDay(s.hens,s.gram,s.feedprice,s.waste,s.lay,s.other,s.shop),2)+' a day, '+money(month,1)+' a month.',
      'بأرقامك: العلف '+money(fcd,1)+' من '+money(cpe,2)+' تكلفة البيضة، يعني '+pctu(feedShare)+'. وعلى '+q(e,0)+' بيضة في اليوم المكسب '+money(surplusDay(s.hens,s.gram,s.feedprice,s.waste,s.lay,s.other,s.shop),2)+' في اليوم، و'+money(month,1)+' في الشهر.');
    var prices=[12,15,18,22,26], rows=[];
    prices.forEach(function(p){
      var c2=costPerEgg(s.hens,s.gram,p,s.waste,s.lay,s.other);
      var isCur=Math.abs(p-s.feedprice)<0.001;
      rows.push([{t:money(p),hl:isCur},{t:money(feedCostDay(s.hens,s.gram,p,s.waste),1),n:1},{t:money(c2,2),n:1},{t:money(s.shop-c2,2),n:1}]);
    });
    wrapF.innerHTML = table([T('Feed a kilo','كيلو العلف'),T('Feed a day','العلف في اليوم'),T('An egg costs','البيضة بتكلف'),T('An egg earns','البيضة بتكسب')],rows);
  }

  function renderPay(s){
    var fc=flockCost(s.hens,s.pullet), month=surplusDay(s.hens,s.gram,s.feedprice,s.waste,s.lay,s.other,s.shop)*DAYS;
    var pb=paybackMonths(s.hens,s.gram,s.feedprice,s.waste,s.lay,s.other,s.shop,s.pullet);
    var ok=isFinite(pb)&&pb<=18;
    outP.innerHTML = verdict(ok?'v-ok':'v-warn', T('The payback','الاسترداد'),
        isFinite(pb)
          ? T('The flock costs '+money(fc)+' and pays itself back in '+monthsU(pb)+' at the current surplus.',
              'القطيع بيتكلف '+money(fc)+' وبيرجّع تمنه في '+monthsU(pb)+' على المكسب الحالي.')
          : T('At these numbers the flock never pays itself back, because an egg costs more than the shop sells it for.',
              'بالأرقام دي القطيع عمره ما يرجّع تمنه، لأن البيضة بتتكلف أكتر من سعر المحل.'),
        T('After that the '+money(month,1)+' a month is the return, and the hen lays for about two years before the rate falls.','بعد كده الـ '+money(month,1)+' في الشهر هي المكسب، والفرخة بتبيض حوالي سنتين قبل ما النسبة تقل.'));
    outP.innerHTML += kpis([
      [T('The flock','القطيع'), money(fc), q(s.hens,0)+T(' at '+money(s.pullet,0),' فرخة على '+money(s.pullet,0))],
      [T('Surplus a month','المكسب في الشهر'), money(month,1), T('eggs minus feed','بيض ناقص علف')],
      [T('Paid back in','بيرجّع تمنه في'), isFinite(pb)?monthsU(pb):'—', T('at this surplus','على المكسب ده')],
      [T('Eggs a year','بيض في السنة'), eggsU(eggsYear(s.hens,s.lay)), T('from the flock','من القطيع')]
    ]);
    noteP.textContent = T('With your numbers: '+q(s.hens,0)+' hens × '+money(s.pullet,0)+' = '+money(fc)+'. The surplus is '+money(month,1)+' a month, so '+q(fc,0)+' ÷ '+q(month,1)+' = '+(isFinite(pb)?monthsU(pb):'—')+'.',
      'بأرقامك: '+q(s.hens,0)+' فرخة × '+money(s.pullet,0)+' = '+money(fc)+'. والمكسب '+money(month,1)+' في الشهر، يعني '+q(fc,0)+' ÷ '+q(month,1)+' = '+(isFinite(pb)?monthsU(pb):'—')+'.');
    var pullets=[80,100,120,150,200], rows=[];
    pullets.forEach(function(p){
      var f2=flockCost(s.hens,p), pb2=paybackMonths(s.hens,s.gram,s.feedprice,s.waste,s.lay,s.other,s.shop,p);
      var isCur=Math.abs(p-s.pullet)<0.001;
      rows.push([{t:money(p),hl:isCur},{t:money(f2),n:1},{t:money(month,1),n:1},{t:isFinite(pb2)?monthsU(pb2):'—',n:1}]);
    });
    wrapP.innerHTML = table([T('A pullet','الفرخة'),T('The flock','القطيع'),T('Surplus a month','المكسب في الشهر'),T('Paid back in','بيرجّع تمنه في')],rows);
  }

  function render(){
    var s=read();
    renderEgg(s); renderFeed(s); renderPay(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['egg','feed','pay'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elHens,elGram,elFeed,elLay,elWaste,elOther,elShop,elPullet].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['egg','feed','pay'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
