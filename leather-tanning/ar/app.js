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
  var PL={days:'day',kilos:'kilo',hides:'hide',feet:'foot'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?1:d); }
  function ftU(v,d){ return uv(v, T('ft²','قدم²'), d==null?1:d); }
  function dayU(v,d){ return uv(v, T('days','يوم'), d==null?0:d); }

  /*MATH-START*/
  function tanninKg(greenKg,pct){ return greenKg*pct/100; }
  function saltKg(greenKg,pct){ return greenKg*pct/100; }
  function pitDays(thickMm,daysPerMm){ return thickMm*daysPerMm; }
  function finishedArea(areaFt,lossPct){ return areaFt*(1-lossPct/100); }
  function costPerFt(total,areaFt){ return areaFt>0?total/areaFt:0; }
  function marginPct(margin,revenue){ return revenue>0?margin/revenue*100:0; }
  /*MATH-END*/

  var elA=document.getElementById('area'), elG=document.getElementById('green'), elTh=document.getElementById('thick');
  var elTp=document.getElementById('tanpct'), elTpr=document.getElementById('tanprice');
  var elSp=document.getElementById('saltpct'), elSpr=document.getElementById('saltprice');
  var elLab=document.getElementById('labour'), elLoss=document.getElementById('loss'), elSell=document.getElementById('sell');
  var outT=document.getElementById('out-tan'), noteT=document.getElementById('note-tan'), wrapT=document.getElementById('wrap-tan');
  var outH=document.getElementById('out-hide'), noteH=document.getElementById('note-hide'), wrapH=document.getElementById('wrap-hide');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'tan'};

  function kpis(rows){ return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>'; }
  function verdict(cls,badge,h,p){ return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>'; }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {a:n(elA,25,2,300), g:n(elG,20,2,300), th:n(elTh,4,1,10),
      tp:n(elTp,35,15,60), tpr:n(elTpr,120,20,400),
      sp:n(elSp,25,0,50), spr:n(elSpr,8,2,40),
      lab:n(elLab,150,0,3000), loss:n(elLoss,10,0,40), sell:n(elSell,90,20,400)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var tan=tanninKg(s.g,s.tp), salt=saltKg(s.g,s.sp);
    var days=pitDays(s.th,4);
    var tanCost=tan*s.tpr, saltCost=salt*s.spr;
    var total=tanCost+saltCost+s.lab;
    var fin=finishedArea(s.a,s.loss);
    var perFt=costPerFt(total,fin);
    var rev=fin*s.sell;
    var margin=rev-total;
    return {tan:tan, salt:salt, days:days, tanCost:tanCost, saltCost:saltCost, total:total, fin:fin, perFt:perFt,
      rev:rev, margin:margin, marginPct:marginPct(margin,rev), tanShare:total>0?tanCost/total*100:0, kgPerFt:s.a>0?s.g/s.a:0};
  }

  function renderTan(s,c){
    outT.innerHTML = verdict('v-ok', T('The tannin','الدباغة'),
        T('A '+kgU(s.g)+' green hide takes '+kgU(c.tan)+' of tannin at '+pc(s.tp,0)+', which is '+money(c.tanCost)+', and about '+dayU(c.days)+' in the pit at four days a millimetre.',
          'جلد خام '+kgU(s.g)+' بياخد '+kgU(c.tan)+' تانين على '+pc(s.tp,0)+'، يعني '+money(c.tanCost)+'، وحوالي '+dayU(c.days)+' في الحوض على أربع أيام للمليمتر.'),
        T('Vegetable tanning is the hide drinking tannin until the collagen is fixed: the liquor starts weak and gets stronger, and the hide takes about a third of its own green weight in extract. Chrome tanning does the same job in a day with a fraction of the chemistry, which is why most leather is chrome and why the pit is a craft price.',
          'الدباغة النباتية هي إن الجلد يشرب تانين لحد ما الكولاجين يثبت: المحلول بيبدأ ضعيف وبيقوى، والجلد بياخد حوالي تلت وزنه الخام تانين. والدباغة بالكروم بتعمل نفس الشغل في يوم وبجزء صغير من الكيماويات، وعشان كده معظم الجلد كروم، والحوض بقى سعر صنعة.'))
      + kpis([
        [T('Tannin','التانين'), kgU(c.tan), pc(s.tp,0)+T(' of the green weight',' من الوزن الخام')],
        [T('Salt','الملح'), kgU(c.salt), pc(s.sp,0)+T(' for curing',' للتمليح')],
        [T('In the pit','في الحوض'), dayU(c.days), T('about 4 days a mm','حوالي 4 أيام للمليمتر')],
        [T('Tannin cost','تكلفة التانين'), money(c.tanCost), pc(c.tanShare)+T(' of the hide',' من تكلفة الجلد')]
      ]);
    noteT.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: التانين '+FX(fixed(c.tan,2))+' كجم، والملح '+FX(fixed(c.salt,2))+' كجم، والحوض '+FX(fixed(c.days,0))+' يوم.',
          'tannin '+fixed(s.g,1)+' × '+fixed(s.tp,0)+'% = '+fixed(c.tan,2)+' kg · salt '+fixed(s.g,1)+' × '+fixed(s.sp,0)+'% = '+fixed(c.salt,2)+' kg · pit '+fixed(s.th,1)+' mm × 4 = '+fixed(c.days,0)+' days')
      : 'With your numbers: tannin = '+LTR(fixed(s.g,1))+' × '+LTR(fixed(s.tp,0))+'% = '+LTR(fixed(c.tan,2))+' kg. Salt = '+LTR(fixed(s.g,1))+' × '+LTR(fixed(s.sp,0))+'% = '+LTR(fixed(c.salt,2))+' kg. The pit is '+LTR(fixed(s.th,1))+' mm at four days a millimetre, so '+LTR(fixed(c.days,0))+' days.';
    var list=[25,30,35,40,45], tr=[];
    list.forEach(function(p){
      var t=tanninKg(s.g,p);
      tr.push([{t:pc(p,0),hl:Math.abs(p-s.tp)<0.01},{t:kgU(t,2),n:1},{t:money(t*s.tpr),n:1},{t:money(t*s.tpr/c.fin,2),n:1}]);
    });
    wrapT.innerHTML = table([T('Tannin','التانين'),T('Kilos','كيلو'),T('Cost','تكلفة'),T('A ft² of hide','للقدم المربع')],tr);
  }

  function renderHide(s,c){
    outH.innerHTML = verdict('v-ok', T('The leather','الجلد'),
        T(ftU(s.a)+' of hide comes out as '+ftU(c.fin)+' of leather at '+pc(s.loss,0)+' loss, and the hide weighs '+kgU(c.kgPerFt,2)+' for every square foot of it.',
          ftU(s.a)+' جلد خام بيطلع '+ftU(c.fin)+' جلد مدبوغ على خسارة '+pc(s.loss,0)+'، والقدم المربع بيطلع من '+kgU(c.kgPerFt,2)+' جلد خام.'),
        T('Hide is bought by weight and sold by area, and the loss is where the two meet: trimmings, the neck and the belly, and the shrinkage in the pit. Ten per cent is a fair number for a clean hide; a thin one loses less, a thick one with a lot of trim loses more.',
          'الجلد بيتشترى بالوزن ويت باع بالمساحة، والخسارة هي اللي بتجمع الاتنين: القصاصات والرقبة والبطن والانكماش في الحوض. عشرة في المية رقم معقول لجلد نضيف؛ الرفيع بيخسر أقل، والتخين اللي فيه قص كتير بيخسر أكتر.'))
      + kpis([
        [T('Green hide','الجلد الخام'), ftU(s.a), kgU(s.g)+T(' in weight',' في الوزن')],
        [T('Finished leather','الجلد المدبوغ'), ftU(c.fin), pc(s.loss,0)+T(' lost',' خسارة')],
        [T('Weight a ft²','وزن القدم'), kgU(c.kgPerFt,2), T('of green hide','جلد خام')],
        [T('Cost a ft²','تكلفة القدم'), money(c.perFt,2), T('before selling','قبل البيع')]
      ]);
    noteH.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الجلد المدبوغ '+FX(fixed(c.fin,1))+' قدم²، وتكلفة القدم '+FX(fixed(c.perFt,2))+' جنيه.',
          'green '+fixed(s.a,1)+' ft² × (1 − '+fixed(s.loss,0)+'%) = '+fixed(c.fin,1)+' ft² · total '+fixed(c.total,0)+' EGP ÷ '+fixed(c.fin,1)+' = '+fixed(c.perFt,2)+' EGP/ft²')
      : 'With your numbers: '+LTR(fixed(s.a,1))+' ft² × (1 − '+LTR(fixed(s.loss,0))+'%) = '+LTR(fixed(c.fin,1))+' ft² of leather, and '+LTR(fixed(c.total,0))+' EGP over that is '+LTR(fixed(c.perFt,2))+' EGP a square foot.';
    var list=[5,10,15,20,30], tr=[];
    list.forEach(function(lp){
      var f=finishedArea(s.a,lp), p=costPerFt(c.total,f);
      tr.push([{t:pc(lp,0),hl:Math.abs(lp-s.loss)<0.01},{t:ftU(f),n:1},{t:money(p,2),n:1},{t:money(s.sell-p,2),n:1}]);
    });
    wrapH.innerHTML = table([T('Loss','الخسارة'),T('Leather','الجلد'),T('Cost a ft²','تكلفة القدم'),T('Margin a ft²','هامش القدم')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict(c.margin>=0?'v-ok':'v-warn', T('The money','الحساب'),
        T('One hide costs '+money(c.total)+' to make: '+money(c.tanCost)+' of tannin, '+money(c.saltCost)+' of salt and '+money(s.lab)+' of work. That is '+money(c.perFt,2)+' a square foot, and at '+money(s.sell)+' a foot it sells for '+money(c.rev)+', so the margin is '+money(c.margin)+'.',
          'الجلد الواحد بيتكلف '+money(c.total)+': '+money(c.tanCost)+' تانين و'+money(c.saltCost)+' ملح و'+money(s.lab)+' شغل. يعني '+money(c.perFt,2)+' للقدم المربع، وعلى '+money(s.sell)+' للقدم بيتباع بـ'+money(c.rev)+'، فالهامش '+money(c.margin)+'.'),
        T('Tannin is '+pc(c.tanShare)+' of the cost, so the two numbers that move this the most are the extract price and the loss. What the arithmetic leaves out: the lime and the bate before the pit, the oil and the finishing after it, the water and the heat, and the fact that a hide is not a product until somebody cuts and sews it.',
          'التانين '+pc(c.tanShare)+' من التكلفة، فالرقمين اللي بيحركوا الحساب أكتر هما سعر المستخلص والخسارة. واللي الحساب سايبه: الجير والإنزيمات قبل الحوض، والزيت والتشطيب بعده، والمية والحرارة، وإن الجلد مش منتج لحد ما حد يقصّه ويخيطه.'))
      + kpis([
        [T('Tannin','التانين'), money(c.tanCost), pc(c.tanShare)+T(' of cost',' من التكلفة')],
        [T('Salt','الملح'), money(c.saltCost), kgU(c.salt,1)],
        [T('A ft²','القدم'), money(c.perFt,2), T('all in','بكل حاجة')],
        [T('Margin a hide','هامش الجلد'), money(c.margin), pc(c.marginPct)+T(' of the sale',' من البيع')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: التكلفة '+FX(fixed(c.total,0))+' جنيه، والبيع '+FX(fixed(c.rev,0))+' جنيه، والهامش '+FX(fixed(c.margin,0))+' جنيه.',
          'tannin '+fixed(c.tan,2)+' × '+fixed(s.tpr,0)+' = '+fixed(c.tanCost,0)+' · salt '+fixed(c.salt,2)+' × '+fixed(s.spr,0)+' = '+fixed(c.saltCost,0)+' · labour '+fixed(s.lab,0)+' · total '+fixed(c.total,0)+' EGP · sale '+fixed(c.fin,1)+' × '+fixed(s.sell,0)+' = '+fixed(c.rev,0)+' · margin '+fixed(c.margin,0)+' EGP')
      : 'With your numbers: tannin = '+LTR(fixed(c.tan,2))+' × '+LTR(fixed(s.tpr,0))+' = '+LTR(fixed(c.tanCost,0))+' EGP. Salt = '+LTR(fixed(c.saltCost,0))+' EGP. Work = '+LTR(fixed(s.lab,0))+' EGP. Total = '+LTR(fixed(c.total,0))+' EGP. The sale is '+LTR(fixed(c.fin,1))+' × '+LTR(fixed(s.sell,0))+' = '+LTR(fixed(c.rev,0))+' EGP, so the margin is '+LTR(fixed(c.margin,0))+' EGP.';
    var list=[60,75,90,110,140], tr=[];
    list.forEach(function(pr){
      var rev=c.fin*pr, m=rev-c.total;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.sell)<0.5},{t:money(rev),n:1},{t:money(m),n:1},{t:pc(marginPct(m,rev)),n:1}]);
    });
    wrapM.innerHTML = table([T('A ft²','القدم'),T('The hide','الجلد'),T('Margin','الهامش'),T('Per cent','النسبة')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderTan(s,c); renderHide(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['tan','hide','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elA,elG,elTh,elTp,elTpr,elSp,elSpr,elLab,elLoss,elSell].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['tan','hide','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
