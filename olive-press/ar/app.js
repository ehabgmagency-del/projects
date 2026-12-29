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
  var PL={litres:'litre',kilos:'kilo',bottles:'bottle',trees:'tree'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?1:d); }
  function lU(v,d){ return uv(v, T('L','لتر'), d==null?1:d); }
  function botU(v,d){ return uv(v, T('bottles','إزازة'), d==null?0:d); }

  /*MATH-START*/
  function oilKg(olivesKg,yieldPct,lossPct){ return olivesKg*(yieldPct/100)*(1-lossPct/100); }
  function oilLitres(oilKgVal,density){ return density>0?oilKgVal/density:0; }
  function bottlesNeeded(litres,bottleL){ return bottleL>0?litres/bottleL:0; }
  function litresPer100kg(olivesKg,litres){ return olivesKg>0?litres/olivesKg*100:0; }
  function costPerLitre(total,litres){ return litres>0?total/litres:0; }
  function marginPct(margin,revenue){ return revenue>0?margin/revenue*100:0; }
  /*MATH-END*/

  var elO=document.getElementById('olives'), elY=document.getElementById('yield'), elLoss=document.getElementById('loss');
  var elD=document.getElementById('density'), elFee=document.getElementById('fee'), elOp=document.getElementById('oprice');
  var elBot=document.getElementById('bottle'), elBp=document.getElementById('bprice'), elSell=document.getElementById('sell');
  var outO=document.getElementById('out-oil'), noteO=document.getElementById('note-oil'), wrapO=document.getElementById('wrap-oil');
  var outB=document.getElementById('out-bottles'), noteB=document.getElementById('note-bottles'), wrapB=document.getElementById('wrap-bottles');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'oil'};

  function kpis(rows){ return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>'; }
  function verdict(cls,badge,h,p){ return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>'; }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {o:n(elO,500,10,20000), y:n(elY,20,8,35), loss:n(elLoss,3,0,15), d:n(elD,0.916,0.88,0.94),
      fee:n(elFee,1.5,0,10), op:n(elOp,0,0,120), bot:n(elBot,0.75,0.2,5), bp:n(elBp,8,1,60), sell:n(elSell,350,40,1200)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var okg=oilKg(s.o,s.y,s.loss);
    var litres=oilLitres(okg,s.d);
    var bots=bottlesNeeded(litres,s.bot);
    var pressCost=s.o*s.fee;
    var botBuy=Math.ceil(bots);
    var botCost=botBuy*s.bp;
    var oliveCost=s.o*s.op;
    var total=pressCost+botCost+oliveCost;
    var perL=costPerLitre(total,litres);
    var rev=litres*s.sell;
    var margin=rev-total;
    return {okg:okg, litres:litres, bots:bots, botBuy:botBuy, pressCost:pressCost, botCost:botCost, oliveCost:oliveCost, total:total, perL:perL,
      rev:rev, margin:margin, marginPct:marginPct(margin,rev), per100:litresPer100kg(s.o,litres), oilShare:total>0?pressCost/total*100:0};
  }

  function renderOil(s,c){
    outO.innerHTML = verdict('v-ok', T('The oil','الزيت'),
        T(kgU(s.o)+' of olives at '+pc(s.y,0)+' yield gives '+kgU(c.okg)+' of oil, which is '+lU(c.litres)+' once the '+pc(s.loss,0)+' lost in filtering is taken off.',
          kgU(s.o)+' زيتون على '+pc(s.y,0)+' استخلاص بيدّي '+kgU(c.okg)+' زيت، يعني '+lU(c.litres)+' بعد ما نشيل '+pc(s.loss,0)+' اللي بيضيع في الفلترة.'),
        T('Oil is sold by the litre and the press weighs kilos, so the density is the bridge: a litre of olive oil weighs about 0.916 of a kilo. A hundred kilos of olives gives you '+lU(c.per100,0)+' here, which is the number to compare with what the press man promises.',
          'الزيت بيتباع باللتر والمعصرة بتوزن بالكيلو، فالكثافة هي الكوبري: لتر زيت الزيتون وزنه حوالي 0.916 كيلو. مية كيلو زيتون بتدّيك هنا '+lU(c.per100,0)+'، وده الرقم اللي تقارن بيه بكلام صاحب المعصرة.'))
      + kpis([
        [T('Olives','الزيتون'), kgU(s.o), pc(s.y,0)+T(' yield',' استخلاص')],
        [T('Oil','الزيت'), kgU(c.okg), T('after filtering','بعد الفلترة')],
        [T('Litres','اللترات'), lU(c.litres), T('at 0.916 a litre','على 0.916 للتر')],
        [T('A 100 kg','المية كيلو'), lU(c.per100,0), T('of olives','زيتون')]
      ]);
    noteO.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الزيت '+FX(fixed(c.okg,1))+' كجم، واللترات '+FX(fixed(c.litres,1))+' لتر، والمية كيلو تدّي '+FX(fixed(c.per100,1))+' لتر.',
          'oil '+fixed(s.o,0)+' × '+fixed(s.y,0)+'% × (1 − '+fixed(s.loss,0)+'%) = '+fixed(c.okg,2)+' kg · litres '+fixed(c.okg,2)+' ÷ '+fixed(s.d,3)+' = '+fixed(c.litres,2)+' L · per 100 kg '+fixed(c.litres,2)+' ÷ '+fixed(s.o,0)+' × 100 = '+fixed(c.per100,2)+' L')
      : 'With your numbers: oil = '+LTR(fixed(s.o,0))+' × '+LTR(fixed(s.y,0))+'% × (1 − '+LTR(fixed(s.loss,0))+'%) = '+LTR(fixed(c.okg,2))+' kg. Litres = '+LTR(fixed(c.okg,2))+' ÷ '+LTR(fixed(s.d,3))+' = '+LTR(fixed(c.litres,2))+' L. Every hundred kilos of olives gives '+LTR(fixed(c.per100,2))+' litres.';
    var list=[12,15,18,20,22,25], tr=[];
    list.forEach(function(y){
      var ok=oilKg(s.o,y,s.loss), li=oilLitres(ok,s.d);
      tr.push([{t:pc(y,0),hl:Math.abs(y-s.y)<0.01},{t:kgU(ok),n:1},{t:lU(li),n:1},{t:lU(litresPer100kg(s.o,li),0),n:1}]);
    });
    wrapO.innerHTML = table([T('Yield','الاستخلاص'),T('Oil','الزيت'),T('Litres','لترات'),T('A 100 kg','المية كيلو')],tr);
  }

  function renderBottles(s,c){
    outB.innerHTML = verdict('v-ok', T('The bottles','الإزاز'),
        T(lU(c.litres)+' fills '+botU(Math.ceil(c.bots))+' of '+lU(s.bot,2)+', and the bottles cost '+money(c.botCost)+' against '+money(c.pressCost)+' for the pressing.',
          lU(c.litres)+' بتملا '+botU(Math.ceil(c.bots))+' حجم '+lU(s.bot,2)+'، والإزاز بيكلف '+money(c.botCost)+' مقابل '+money(c.pressCost)+' للمعصرة.'),
        T('The last bottle is never full, so buy the one above the count. What is not counted here: the cap and the label, the carton, and the fact that a bottle of oil is the only part of this that a customer ever sees.',
          'آخر إزازة مش بتمتلي، فاشتري اللي بعد العدد. واللي مش محسوب هنا: الغطا والاستيكر والكرتونة، وإن إزازة الزيت هي الجزء الوحيد من الحكاية اللي الزبون بيشوفه.'))
      + kpis([
        [T('Bottles','الإزاز'), botU(Math.ceil(c.bots)), lU(s.bot,2)+T(' each',' للواحدة')],
        [T('Bottle cost','تكلفة الإزاز'), money(c.botCost), T('for the lot','للكمية')],
        [T('Pressing','المعصرة'), money(c.pressCost), money(s.fee,2)+T(' a kilo',' للكيلو')],
        [T('Cost a bottle','تكلفة الإزازة'), money(c.total/Math.max(c.bots,1),2), T('oil and glass','زيت وإزاز')]
      ]);
    noteB.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: '+FX(fixed(c.bots,1))+' إزازة، وتكلفتها '+FX(fixed(c.botCost,0))+' جنيه، والمعصرة '+FX(fixed(c.pressCost,0))+' جنيه.',
          'litres '+fixed(c.litres,2)+' ÷ '+fixed(s.bot,2)+' = '+fixed(c.bots,2)+' bottles, buy '+fixed(c.botBuy,0)+' · × '+fixed(s.bp,0)+' = '+fixed(c.botCost,0)+' EGP · pressing '+fixed(s.o,0)+' × '+fixed(s.fee,2)+' = '+fixed(c.pressCost,0)+' EGP')
      : 'With your numbers: '+LTR(fixed(c.litres,2))+' litres ÷ '+LTR(fixed(s.bot,2))+' = '+LTR(fixed(c.bots,2))+' bottles, which is '+LTR(fixed(c.botCost,0))+' EGP of glass at '+LTR(fixed(s.bp,0))+' each. The pressing is '+LTR(fixed(s.o,0))+' kilos at '+LTR(fixed(s.fee,2))+' = '+LTR(fixed(c.pressCost,0))+' EGP.';
    var list=[0.5,0.75,1,2,5], tr=[];
    list.forEach(function(bz){
      var bn=bottlesNeeded(c.litres,bz);
      var buy=Math.ceil(bn), tot2=c.total-c.botCost+buy*s.bp;
      tr.push([{t:lU(bz,2),hl:Math.abs(bz-s.bot)<0.001},{t:botU(buy),n:1},{t:money(buy*s.bp),n:1},{t:money(tot2/Math.max(buy,1),2),n:1}]);
    });
    wrapB.innerHTML = table([T('Bottle','الإزازة'),T('How many','العدد'),T('Cost','التكلفة'),T('A bottle','الإزازة')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict(c.margin>=0?'v-ok':'v-warn', T('The money','الحساب'),
        T((s.op>0?'The olives, the pressing and the glass come to ':'The pressing and the glass come to ')+money(c.total)+', which is '+money(c.perL,2)+' a litre. At '+money(s.sell)+' a litre the oil brings '+money(c.rev)+', so the margin is '+money(c.margin)+'.',
          (s.op>0?'الزيتون والمعصرة والإزاز بيكلفوا ':'المعصرة والإزاز بيكلفوا ')+money(c.total)+'، يعني '+money(c.perL,2)+' للتر. وعلى '+money(s.sell)+' للتر الزيت بيجيب '+money(c.rev)+'، فالهامش '+money(c.margin)+'.'),
        T('The pressing is '+pc(c.oilShare)+' of the cost here, and it is the line you can argue about: some presses charge by the kilo, some by the hour, and some take a share of the oil instead. The price of a litre in the market is set by the harvest of that year, so the cost per litre is what tells you whether to press at all.',
          'المعصرة '+pc(c.oilShare)+' من التكلفة هنا، وهي السطر اللي تقدر تفاصل فيه: فيه معاصر بتحسب بالكيلو، وفيه بالساعة، وفيه بتاخد نسبة من الزيت. وسعر اللتر في السوق بيتحدد بمحصول السنة، فتكلفة اللتر هي اللي بتقولك تعصر ولا لأ.'))
      + kpis([
        [T('Pressing','المعصرة'), money(c.pressCost), pc(c.oilShare)+T(' of cost',' من التكلفة')],
        [T('Glass','الإزاز'), money(c.botCost), botU(Math.ceil(c.bots))],
        [T('Cost a litre','تكلفة اللتر'), money(c.perL,2), T('all in','بكل حاجة')],
        [T('Margin','الهامش'), money(c.margin), pc(c.marginPct)+T(' of the sale',' من البيع')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: التكلفة '+FX(fixed(c.total,0))+' جنيه، واللتر '+FX(fixed(c.perL,2))+' جنيه، والبيع '+FX(fixed(c.rev,0))+' جنيه، والهامش '+FX(fixed(c.margin,0))+' جنيه.',
          'pressing '+fixed(c.pressCost,0)+' + glass '+fixed(c.botCost,0)+' = '+fixed(c.total,0)+' EGP · ÷ '+fixed(c.litres,2)+' L = '+fixed(c.perL,2)+' EGP/L · sale '+fixed(c.litres,2)+' × '+fixed(s.sell,0)+' = '+fixed(c.rev,0)+' · margin '+fixed(c.margin,0)+' EGP')
      : 'With your numbers: '+LTR(fixed(c.pressCost,0))+' EGP of pressing plus '+LTR(fixed(c.botCost,0))+' EGP of glass is '+LTR(fixed(c.total,0))+' EGP, over '+LTR(fixed(c.litres,2))+' litres that is '+LTR(fixed(c.perL,2))+' EGP a litre. Sold at '+LTR(fixed(s.sell,0))+' the oil brings '+LTR(fixed(c.rev,0))+' EGP, so the margin is '+LTR(fixed(c.margin,0))+' EGP.';
    var list=[120,180,250,350,500], tr=[];
    list.forEach(function(pr){
      var rev=c.litres*pr, m=rev-c.total;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.sell)<0.5},{t:money(rev),n:1},{t:money(m),n:1},{t:pc(marginPct(m,rev)),n:1}]);
    });
    wrapM.innerHTML = table([T('A litre','اللتر'),T('The lot','الكمية'),T('Margin','الهامش'),T('Per cent','النسبة')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderOil(s,c); renderBottles(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['oil','bottles','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elO,elY,elLoss,elD,elFee,elOp,elBot,elBp,elSell].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['oil','bottles','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
