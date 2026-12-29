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
  function FX(expr){ return '<span class="fx">'+expr+'</span>'; }
  function twoLines(prose,formula){ return '<span class="ar">'+prose+'</span><span class="fxl" dir="ltr">'+formula+'</span>'; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function mU(v,d){ return uv(v, T('m','م'), d==null?1:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?1:d); }
  function kgfU(v,d){ return uv(v, T('kgf','كجم قوة'), d==null?1:d); }
  function knU(v,d){ return uv(v, T('kn','عقدة'), d==null?1:d); }

  /*MATH-START*/
  var RHO=1.225, CD=1.2;
  function vertical(depth,roller){ return depth+roller; }
  function rodeFor(vert,scope){ return vert*scope; }
  function horiz(rode,vert){ return rode>vert ? Math.sqrt(rode*rode-vert*vert) : 0; }
  function knotsToMs(k){ return k*0.514444; }
  function windLoad(area,knots){ var v=knotsToMs(knots); return 0.5*RHO*CD*area*v*v; }
  function holding(weight,ratio){ return weight*ratio; }
  function breakKnots(holdKg,area){ return Math.sqrt(holdKg*9.81/(0.5*RHO*CD*area))/0.514444; }
  /*MATH-END*/

  var elDep=document.getElementById('depth'), elRoll=document.getElementById('roller'), elScope=document.getElementById('scope');
  var elCL=document.getElementById('chainlen'), elCK=document.getElementById('chainkg'), elRK=document.getElementById('ropekg');
  var elCP=document.getElementById('chainprice'), elRP=document.getElementById('ropeprice');
  var elA=document.getElementById('anchor'), elRatio=document.getElementById('ratio');
  var elWind=document.getElementById('wind'), elArea=document.getElementById('area');
  var outS=document.getElementById('out-scope'), noteS=document.getElementById('note-scope'), wrapS=document.getElementById('wrap-scope');
  var outW=document.getElementById('out-weight'), noteW=document.getElementById('note-weight'), wrapW=document.getElementById('wrap-weight');
  var outH=document.getElementById('out-hold'), noteH=document.getElementById('note-hold'), wrapH=document.getElementById('wrap-hold');
  var state={tab:'scope'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {depth:n(elDep,8,0.5,60), roller:n(elRoll,1.2,0,5), scope:n(elScope,5,1.5,12),
      chainlen:n(elCL,30,0,200), chainkg:n(elCK,1.4,0.2,20), ropekg:n(elRK,0.14,0.02,3),
      chainprice:n(elCP,180,5,5000), ropeprice:n(elRP,60,5,3000),
      anchor:n(elA,10,1,120), ratio:n(elRatio,10,2,30),
      wind:n(elWind,20,2,90), area:n(elArea,8,1,60)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var vert=vertical(s.depth,s.roller);
    var rode=rodeFor(vert,s.scope);
    var hz=horiz(rode,vert);
    var rope=Math.max(0,rode-s.chainlen);
    var chainKg=s.chainlen*s.chainkg;
    var ropeKg=rope*s.ropekg;
    var cost=s.chainlen*s.chainprice+rope*s.ropeprice;
    var load=windLoad(s.area,s.wind);
    var hold=holding(s.anchor,s.ratio);
    var brk=breakKnots(hold,s.area);
    return {vert:vert,rode:rode,hz:hz,rope:rope,chainKg:chainKg,ropeKg:ropeKg,total:chainKg+ropeKg,cost:cost,
      load:load,loadKg:load/9.81,hold:hold,margin:hold/(load/9.81)*100-100,brk:brk};
  }

  function renderScope(s,c){
    outS.innerHTML = verdict('v-ok', T('The scope','الطول'),
        T(mU(s.depth)+' of water plus '+mU(s.roller)+' to the roller is '+mU(c.vert)+' of vertical, and at '+LTR(fixed(s.scope,1)+':1')+' that is '+mU(c.rode)+' of rode, which puts the anchor '+mU(c.hz)+' away and lets the boat swing in a '+mU(c.hz)+' circle.',
          mU(s.depth)+' مية زائد '+mU(s.roller)+' للبكرة يبقوا '+mU(c.vert)+' رأسي، وعلى '+LTR(fixed(s.scope,1)+':1')+' يبقوا '+mU(c.rode)+' طول، والمرساة تبقى على '+mU(c.hz)+' والمركب بتلف في دايرة قطرها '+mU(c.hz)+'.'),
        T('Scope is the ratio of rope out to the vertical from the roller to the seabed, so the depth to measure is the water plus the height of the bow, not the chart. The horizontal reach is the rode squared minus the vertical squared under a root: at a shallow angle most of the rode goes sideways, which is why a long scope holds and a short one pulls the anchor out.',
          'الطول هو نسبة الحبل الخارج للرأسي من البكرة لقاع البحر، فالعمق اللي تقيسه هو المية زائد ارتفاع المقدمة، مش الخريطة. والمدى الأفقي هو الطول تربيع ناقص الرأسي تربيع تحت الجذر: على زاوية صغيرة معظم الطول بيروح على الجنب، وعشان كده الطول الكبير بيمسك والقصير بيقلع المرساة.'))
      + kpis([
        [T('Vertical','الرأسي'), mU(c.vert), T('water plus bow','مية زائد المقدمة')],
        [T('Rode out','الطول الخارج'), mU(c.rode), T('at '+LTR(fixed(s.scope,1)+':1'),'على '+LTR(fixed(s.scope,1)+':1'))],
        [T('Anchor away','بعد المرساة'), mU(c.hz), T('horizontal','أفقي')],
        [T('Swing circle','دايرة الدوران'), mU(c.hz), T('radius','نصف قطر')]
      ]);
    noteS.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الرأسي = '+FX(fixed(c.vert,1))+' م، والطول = '+FX(fixed(c.rode,1))+' م، والأفقي = '+FX(fixed(c.hz,2))+' م.',
          'vert '+fixed(s.depth,1)+' + '+fixed(s.roller,1)+' = '+fixed(c.vert,1)+' m · rode '+fixed(c.vert,1)+' × '+fixed(s.scope,1)+' = '+fixed(c.rode,1)+' m · horiz √('+fixed(c.rode,1)+'² − '+fixed(c.vert,1)+'²) = '+fixed(c.hz,2)+' m')
      : 'With your numbers: vertical = '+LTR(fixed(s.depth,1))+' + '+LTR(fixed(s.roller,1))+' = '+LTR(fixed(c.vert,1))+' m. Rode = '+LTR(fixed(c.vert,1))+' × '+LTR(fixed(s.scope,1))+' = '+LTR(fixed(c.rode,1))+' m. Horizontal = √('+LTR(fixed(c.rode,1))+'² − '+LTR(fixed(c.vert,1))+'²) = '+LTR(fixed(c.hz,2))+' m.';
    var list=[3,4,5,6,7,8], tr=[];
    list.forEach(function(sc){
      var r=rodeFor(c.vert,sc);
      tr.push([{t:LTR(fixed(sc,0))+':1',hl:Math.abs(sc-s.scope)<0.01},{t:mU(r),n:1},{t:mU(horiz(r,c.vert)),n:1},
        {t:sc<=4?T('lunch hook','وقفة قصيرة'):(sc<=6?T('overnight','مبيت'):T('a blow','ريح قوية'))}]);
    });
    wrapS.innerHTML = table([T('Scope','النسبة'),T('Rode out','الطول'),T('Anchor away','بعد المرساة'),T('For','ينفع لـ')],tr);
  }

  function renderWeight(s,c){
    outW.innerHTML = verdict('v-ok', T('The weight','الوزن'),
        T(mU(s.chainlen,0)+' of chain at '+uv(s.chainkg,T('kg a metre','كجم في المتر'),2)+' is '+kgU(c.chainKg)+', and the '+mU(c.rope,0)+' of rope it leaves is '+kgU(c.ropeKg)+', so '+kgU(c.total)+' hangs off the bow and the rode costs '+money(c.cost)+'.',
          mU(s.chainlen,0)+' سلسلة على '+uv(s.chainkg,T('كجم في المتر','كجم في المتر'),2)+' يبقوا '+kgU(c.chainKg)+'، والـ'+mU(c.rope,0)+' حبل اللي فاضلين '+kgU(c.ropeKg)+'، يعني '+kgU(c.total)+' معلقين على المقدمة والطول بيكلف '+money(c.cost)+'.'),
        T('The chain is the part that does the work: its weight lies on the seabed and keeps the pull on the anchor horizontal, which is what an anchor is designed for. Every metre of chain replaces a metre of rope and adds kilos, so the choice is a weight trade against the boat\'s trim, not only a price.',
          'السلسلة هي الجزء اللي بيعمل الشغل: وزنها بيرقد على القاع وبيخلي الشد على المرساة أفقي، وده اللي المرساة معمولة له. وكل متر سلسلة بياخد مكان متر حبل وبيضيف كيلوات، فالاختيار مقايضة وزن مقابل اتزان المركب، مش سعر بس.'))
      + kpis([
        [T('Chain weight','وزن السلسلة'), kgU(c.chainKg), T(mU(s.chainlen,0)+' of chain',mU(s.chainlen,0)+' سلسلة')],
        [T('Rope left','الحبل الفاضل'), mU(c.rope,0), T('to finish the rode','يكمل الطول')],
        [T('Total weight','الوزن الكلي'), kgU(c.total), T('on the bow','على المقدمة')],
        [T('The rode costs','تكلفة الطول'), money(c.cost), T('chain plus rope','سلسلة وحبل')]
      ]);
    noteW.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الحبل = '+FX(fixed(c.rope,1))+' م، ووزن السلسلة = '+FX(fixed(c.chainKg,2))+' كجم، ووزن الحبل = '+FX(fixed(c.ropeKg,2))+' كجم، والتكلفة = '+FX(fixed(c.cost,0))+' جنيه.',
          'rope '+fixed(c.rode,1)+' − '+fixed(s.chainlen,0)+' = '+fixed(c.rope,1)+' m · chain wt '+fixed(s.chainlen,0)+' × '+fixed(s.chainkg,2)+' = '+fixed(c.chainKg,2)+' kg · rope wt '+fixed(c.rope,1)+' × '+fixed(s.ropekg,2)+' = '+fixed(c.ropeKg,2)+' kg · cost '+fixed(s.chainlen,0)+' × '+fixed(s.chainprice,0)+' + '+fixed(c.rope,1)+' × '+fixed(s.ropeprice,0)+' = '+fixed(c.cost,0)+' EGP')
      : 'With your numbers: rope = '+LTR(fixed(c.rode,1))+' − '+LTR(fixed(s.chainlen,0))+' = '+LTR(fixed(c.rope,1))+' m. Chain weight = '+LTR(fixed(s.chainlen,0))+' × '+LTR(fixed(s.chainkg,2))+' = '+LTR(fixed(c.chainKg,2))+' kg. Rope weight = '+LTR(fixed(c.rope,1))+' × '+LTR(fixed(s.ropekg,2))+' = '+LTR(fixed(c.ropeKg,2))+' kg. Cost = '+LTR(fixed(s.chainlen,0))+' × '+LTR(fixed(s.chainprice,0))+' + '+LTR(fixed(c.rope,1))+' × '+LTR(fixed(s.ropeprice,0))+' = '+LTR(fixed(c.cost,0))+'.';
    var list=[20,25,30,40,50], tr=[];
    list.forEach(function(cl){
      var rp=Math.max(0,c.rode-cl), w=cl*s.chainkg+rp*s.ropekg, cost=cl*s.chainprice+rp*s.ropeprice;
      tr.push([{t:mU(cl,0),hl:Math.abs(cl-s.chainlen)<0.01},{t:mU(rp,0),n:1},{t:kgU(w,1),n:1},{t:money(cost),n:1}]);
    });
    wrapW.innerHTML = table([T('Chain','السلسلة'),T('Rope','الحبل'),T('Weight','الوزن'),T('Cost','التكلفة')],tr);
  }

  function renderHold(s,c){
    var holds=c.loadKg<=c.hold;
    outH.innerHTML = verdict(holds?'v-ok':'v-warn', T('The anchor','المرساة'),
        T(knU(s.wind,0)+' on '+uv(s.area,T('m²','م²'),0)+' of hull is '+kgfU(c.loadKg)+' of wind, and a '+kgU(s.anchor,0)+' anchor at '+LTR(fixed(s.ratio,0)+':1')+' holds '+kgfU(c.hold)+', so it '+(holds?'holds with '+pc(c.margin,0)+' to spare':'lets go, short by '+kgfU(c.loadKg-c.hold))+'. It gives up at about '+knU(c.brk,0)+'.',
          knU(s.wind,0)+' على '+uv(s.area,T('m²','م²'),0)+' من جسم المركب يبقوا '+kgfU(c.loadKg)+' هوا، ومرساة '+kgU(s.anchor,0)+' على '+LTR(fixed(s.ratio,0)+':1')+' بتمسك '+kgfU(c.hold)+'، فهي '+(holds?'بتستحمل وفاضل '+pc(c.margin,0):'بتقلع، ناقص '+kgfU(c.loadKg-c.hold))+'، وبتسيب على حوالي '+knU(c.brk,0)+'.'),
        T('Wind load goes with the square of the speed, so double the wind is four times the pull, and the boat area above the water is what it acts on. The holding figure is the anchor weight times a ratio that belongs to the anchor type and the seabed, not to the anchor alone, so treat the margin as an order of magnitude and not a certificate.',
          'حمل الهوا بيمشي مع مربع السرعة، فضعف الهوا أربع أضعاف الشد، والمساحة اللي فوق المية هي اللي بيتأثر بيها. ورقم المسك هو وزن المرساة × نسبة بتاعة نوع المرساة والقاع، مش المرساة لوحدها، فخد الهامش كتقدير مش كشهادة.'))
      + kpis([
        [T('Wind load','حمل الهوا'), kgfU(c.loadKg), T('at '+fmt(s.wind,0)+' kn','على '+fmt(s.wind,0)+' عقدة')],
        [T('Holding','المسك'), kgfU(c.hold), T(fmt(s.anchor,0)+' kg × '+fmt(s.ratio,0),fmt(s.anchor,0)+' كجم × '+fmt(s.ratio,0))],
        [T('Margin','الهامش'), pc(c.margin,0), T('over the wind','فوق الهوا')],
        [T('Gives up at','بتسيب عند'), knU(c.brk,0), T('of wind','هوا')]
      ]);
    noteH.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: حمل الهوا = '+FX(fixed(c.loadKg,1))+' كجم قوة، والمسك = '+FX(fixed(c.hold,0))+' كجم قوة، والمرساة بتسيب عند '+FX(fixed(c.brk,1))+' عقدة.',
          'wind 0.5 × 1.225 × 1.2 × '+fixed(s.area,1)+' × ('+fixed(s.wind,0)+' × 0.514)² = '+fixed(c.load,0)+' N = '+fixed(c.loadKg,1)+' kgf · hold '+fixed(s.anchor,0)+' × '+fixed(s.ratio,0)+' = '+fixed(c.hold,0)+' kgf · break √('+fixed(c.hold,0)+' × 9.81 ÷ '+fixed(0.5*1.225*1.2*s.area,2)+') ÷ 0.514 = '+fixed(c.brk,1)+' kn')
      : 'With your numbers: wind = 0.5 × 1.225 × 1.2 × '+LTR(fixed(s.area,1))+' × ('+LTR(fixed(s.wind,0))+' × 0.514)² = '+LTR(fixed(c.load,0))+' N = '+LTR(fixed(c.loadKg,1))+' kgf. Holding = '+LTR(fixed(s.anchor,0))+' × '+LTR(fixed(s.ratio,0))+' = '+LTR(fixed(c.hold,0))+' kgf. Break = √('+LTR(fixed(c.hold,0))+' × 9.81 ÷ (0.5 × 1.225 × 1.2 × '+LTR(fixed(s.area,1))+')) ÷ 0.514 = '+LTR(fixed(c.brk,1))+' knots.';
    var list=[10,15,20,25,30], tr=[];
    list.forEach(function(w){
      var l=windLoad(s.area,w)/9.81;
      tr.push([{t:knU(w,0),hl:Math.abs(w-s.wind)<0.01},{t:kgfU(l,1),n:1},{t:kgfU(c.hold,0),n:1},{t:(l<=c.hold?T('holds','بيمسك'):T('lets go','بيقلع'))}]);
    });
    wrapH.innerHTML = table([T('Wind','الهوا'),T('Pull','الشد'),T('Holding','المسك'),T('Result','النتيجة')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderScope(s,c); renderWeight(s,c); renderHold(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['scope','weight','hold'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elDep,elRoll,elScope,elCL,elCK,elRK,elCP,elRP,elA,elRatio,elWind,elArea].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['scope','weight','hold'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
