(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var BOX_TILES=4, BOX_AREA=1.44, GROUT_DENSITY=1.6, GLUE_PER_M2=5, GLUE_BAG=25, GROUT_BAG=5;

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
  function m2(v,d){ return uv(v, L()==='ar'?'م²':'m²', d==null?1:d); }
  function kg(v,d){ return uv(v, L()==='ar'?'كجم':'kg', d==null?1:d); }
  function cmu(v,d){ return uv(v, L()==='ar'?'سم':'cm', d==null?1:d); }
  function mtu(v,d){ return uv(v, L()==='ar'?'متر':'m', d==null?1:d); }
  function pcs(v){ return uv(v, L()==='ar'?'بلاطة':'tiles', 0); }
  function boxn(v){ return uv(v, L()==='ar'?'كرتونة':'boxes', 0); }

  /*MATH-START*/
  function area(len,wid){ return len*wid; }
  function withWaste(a,waste){ return a*(1+waste/100); }
  function tileArea(tileCm){ var m=tileCm/100; return m*m; }
  function tilesNeeded(aNeed,tileCm){ return Math.max(1, Math.ceil(aNeed/tileArea(tileCm)-1e-9)); }
  function boxesFor(aNeed,boxArea){ return Math.max(1, Math.ceil(aNeed/boxArea-1e-9)); }
  function wholeTiles(room,tileM){ return Math.floor(room/tileM+1e-9); }
  function cutStrip(room,tileM){ var w=wholeTiles(room,tileM); return Math.max(0, room-w*tileM)*100; }
  function jointPerM2(tileCm){ return 2/(tileCm/100); }
  function groutKgPerM2(tileCm,jointMm,depthMm){ return jointPerM2(tileCm)*(jointMm/1000)*(depthMm/1000)*1000*GROUT_DENSITY; }
  /*MATH-END*/

  var lenEl=document.getElementById('len'), widEl=document.getElementById('wid'), tileEl=document.getElementById('tile');
  var wasteEl=document.getElementById('waste'), priceEl=document.getElementById('price');
  var jointEl=document.getElementById('joint'), depthEl=document.getElementById('depth');
  var outB=document.getElementById('out-boxes'), noteB=document.getElementById('note-boxes'), wrapB=document.getElementById('wrap-boxes');
  var outC=document.getElementById('out-cuts'), noteC=document.getElementById('note-cuts'), wrapC=document.getElementById('wrap-cuts');
  var outG=document.getElementById('out-grout'), noteG=document.getElementById('note-grout'), wrapG=document.getElementById('wrap-grout');
  var state={tab:'boxes'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      len:n(lenEl,5,1,30), wid:n(widEl,4,1,30), tile:n(tileEl,60,10,150),
      waste:n(wasteEl,10,0,40), price:n(priceEl,350,20,5000), joint:n(jointEl,2,0.5,15), depth:n(depthEl,8,2,30)
    };
  }

  function renderBoxes(){
    var d=read();
    var a=area(d.len,d.wid);
    var need=withWaste(a,d.waste);
    var tiles=tilesNeeded(need,d.tile);
    var boxes=boxesFor(need,BOX_AREA);
    var bought=boxes*BOX_AREA;
    var cost=bought*d.price;
    var spare=bought-need;
    outB.innerHTML=verdict('v-ok',T('BOXES','الكراتين'),
      T('The room is '+m2(a)+', with waste '+m2(need)+', so '+boxn(boxes)+' of '+pcs(BOX_TILES)+' and '+money(cost)+'.',
        'الأوضة '+m2(a)+'، ومع الهالك '+m2(need)+'، فمحتاج '+boxn(boxes)+' فيها '+pcs(BOX_TILES)+' بـ'+money(cost)+'.'),
      T('That is '+pcs(tiles)+' of tile, and the boxes carry '+m2(bought)+', so you finish with '+m2(spare)+' to keep against a crack.',
        'يعني '+pcs(tiles)+' بلاطة، والكراتين بتشيل '+m2(bought)+'، فبتخلص بـ'+m2(spare)+' تحتفظ بيها لو حاجة اتكسرت.'))+
      kpis([
        [T('Floor','الأرضية'), m2(a)],
        [T('With waste','مع الهالك'), m2(need)],
        [T('Tiles','البلاط'), uv(tiles,'',0)],
        [T('Cost','التكلفة'), money(cost)]
      ]);
    noteB.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.len,1)+' m × '+fmt(d.wid,1)+' m = '+fmt(a,2)+' m². +'+fmt(d.waste,0)+'% = '+fmt(need,2)+' m². A '+fmt(d.tile,0)+' cm tile covers '+fmt(tileArea(d.tile),3)+' m², so '+fmt(need,2)+' ÷ '+fmt(tileArea(d.tile),3)+' = '+fmt(need/tileArea(d.tile),1)+' tiles, rounded up to '+fmt(tiles,0)+'. A box covers '+fmt(BOX_AREA,2)+' m², so '+fmt(need,2)+' ÷ '+fmt(BOX_AREA,2)+' = '+fmt(need/BOX_AREA,2)+' boxes, rounded up to '+fmt(boxes,0)+', which is '+fmt(bought,2)+' m² at '+fmt(d.price,0)+' = '+fmt(cost,0)+'.',
        q(d.len,1)+' متر × '+q(d.wid,1)+' متر = '+q(a,2)+' م². زائد '+q(d.waste,0)+'% = '+q(need,2)+' م². البلاطة '+q(d.tile,0)+' سم بتغطي '+q(tileArea(d.tile),3)+' م²، فـ'+q(need,2)+' ÷ '+q(tileArea(d.tile),3)+' = '+q(need/tileArea(d.tile),1)+' بلاطة، مقرّبة لفوق '+q(tiles,0)+'. الكرتونة بتغطي '+q(BOX_AREA,2)+' م²، فـ'+q(need,2)+' ÷ '+q(BOX_AREA,2)+' = '+q(need/BOX_AREA,2)+' كرتونة، مقرّبة لفوق '+q(boxes,0)+'، يعني '+q(bought,2)+' م² بـ'+q(d.price,0)+' = '+q(cost,0)+'.');
    var rows=[5,10,15,20,25,30,40].map(function(ar){
      var nd=withWaste(ar,d.waste), bx=boxesFor(nd,BOX_AREA);
      var mark=Math.abs(ar-a)<0.05?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(ar,0)+'</td><td class="n">'+q(nd,1)+'</td><td class="n">'+q(tilesNeeded(nd,d.tile),0)+'</td><td class="n">'+q(bx,0)+'</td><td class="n">'+q(bx*BOX_AREA*d.price,0)+'</td></tr>';
    }).join('');
    wrapB.innerHTML='<table class="tbl"><thead><tr><th>'+T('Floor (m²)','الأرضية (م²)')+'</th><th>'+T('With waste','مع الهالك')+'</th><th>'+T('Tiles','البلاط')+'</th><th>'+T('Boxes','الكراتين')+'</th><th>'+T('Cost','التكلفة')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same tile and the same waste on floors from five to forty square metres. Notice the cost jumping in steps of a whole box: the last box is the difference between finishing the job and going back to a shop that has sold out of your shade.','نفس البلاط ونفس الهالك على أرضيات من خمسة لـ40 متر. لاحظ التكلفة بتنط بخطوات كرتونة كاملة: آخر كرتونة هي الفرق بين إنك تخلص الشغل وإنك ترجع لمحل يكون خلص نفس اللون.')+'</p>';
  }

  function renderCuts(){
    var d=read();
    var t=d.tile/100;
    var wholeL=wholeTiles(d.len,t), cutL=cutStrip(d.len,t);
    var wholeW=wholeTiles(d.wid,t), cutW=cutStrip(d.wid,t);
    var totalRows=Math.ceil(d.len/t-1e-9), rowsAcross=Math.ceil(d.wid/t-1e-9);
    var worst=Math.min(cutL>0.05?cutL:d.tile, cutW>0.05?cutW:d.tile);
    var cls = worst>=d.tile/3-1e-9 ? 'v-ok' : (worst>=d.tile/5-1e-9 ? 'v-warn' : 'v-bad');
    outC.innerHTML=verdict(cls,T('CUTS','القص'),
      T('Along the '+q(d.len,1)+' m wall you get '+q(wholeL,0)+' whole tiles and a '+cmu(cutL)+' strip; across the '+q(d.wid,1)+' m you get '+q(wholeW,0)+' and a '+cmu(cutW)+' strip.',
        'على حيطة الـ'+q(d.len,1)+' متر بتطلع '+q(wholeL,0)+' بلاطة كاملة وشريط '+cmu(cutL)+'؛ وعلى الـ'+q(d.wid,1)+' متر بتطلع '+q(wholeW,0)+' وشريط '+cmu(cutW)+'.'),
      T('The layout is '+q(totalRows,0)+' tiles by '+q(rowsAcross,0)+', and the narrowest strip is '+cmu(worst)+', which is the number to look at before the first tile goes down.',
        'التقسيمة '+q(totalRows,0)+' بلاطة في '+q(rowsAcross,0)+'، وأضيق شريط '+cmu(worst)+'، وده الرقم اللي تبص عليه قبل ما أول بلاطة تنزل.'))+
      kpis([
        [T('Along','بالطول'), cmu(cutL)],
        [T('Across','بالعرض'), cmu(cutW)],
        [T('Rows','الصفوف'), uv(totalRows,'',0)],
        [T('Tiles a row','في الصف'), uv(rowsAcross,'',0)]
      ]);
    noteC.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.len,1)+' ÷ '+fmt(t,2)+' = '+fmt(d.len/t,2)+', so '+fmt(wholeL,0)+' whole tiles and '+fmt(cutL,1)+' cm left. '+fmt(d.wid,1)+' ÷ '+fmt(t,2)+' = '+fmt(d.wid/t,2)+', so '+fmt(wholeW,0)+' whole and '+fmt(cutW,1)+' cm left. A strip like that is fine under a cabinet or behind a door; the one to avoid is a sliver under a third of a tile, and then you shift the whole layout by half a tile so both walls share the leftover instead of one wall taking it all.',
        q(d.len,1)+' ÷ '+q(t,2)+' = '+q(d.len/t,2)+'، يعني '+q(wholeL,0)+' بلاطة كاملة و'+q(cutL,1)+' سم فاضلين. '+q(d.wid,1)+' ÷ '+q(t,2)+' = '+q(d.wid/t,2)+'، يعني '+q(wholeW,0)+' كاملة و'+q(cutW,1)+' سم. شريط بالحجم ده عادي تحت ركنة أو ورا باب؛ اللي تتجنبه هو شريحة أقل من تلث بلاطة، وساعتها تزحزح التقسيمة نص بلاطة عشان الحيطة اللي ورا واللي قدام يتقاسموا الفاضل بدل ما ناحية تاخده كله.');
    var rows=[30,40,50,60,80,100,120].map(function(s){
      var tm=s/100;
      var cl=cutStrip(d.len,tm), cw=cutStrip(d.wid,tm);
      var mark=Math.abs(s-d.tile)<0.1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(s,0)+'</td><td class="n">'+q(Math.ceil(d.len/tm-1e-9),0)+'</td><td class="n">'+q(cl,1)+'</td><td class="n">'+q(Math.ceil(d.wid/tm-1e-9),0)+'</td><td class="n">'+q(cw,1)+'</td></tr>';
    }).join('');
    wrapC.innerHTML='<table class="tbl"><thead><tr><th>'+T('Tile (cm)','البلاطة (سم)')+'</th><th>'+T('Along','بالطول')+'</th><th>'+T('Cut (cm)','القص (سم)')+'</th><th>'+T('Across','بالعرض')+'</th><th>'+T('Cut (cm)','القص (سم)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('Seven tile sizes on the same room. A strip of a few centimetres is the thing that makes a floor look laid by accident, and it is decided by arithmetic rather than by the tiler: change the size, or shift the start, and the strip moves.','سبع مقاسات بلاط على نفس الأوضة. الشريط اللي بيتحسب بالسنتي هو اللي بيخلي الأرضية تبان مركبة بالصدفة، وهو بيتحدد بالحساب مش بالسباك: غيّر المقاس، أو زحزح البداية، والشريط بيتحرك.')+'</p>';
  }

  function renderGrout(){
    var d=read();
    var need=withWaste(area(d.len,d.wid),d.waste);
    var gPer=groutKgPerM2(d.tile,d.joint,d.depth);
    var groutTotal=gPer*need;
    var groutBags=Math.max(1,Math.ceil(groutTotal/GROUT_BAG-1e-9));
    var glueTotal=need*GLUE_PER_M2;
    var glueBags=Math.max(1,Math.ceil(glueTotal/GLUE_BAG-1e-9));
    var jointLen=jointPerM2(d.tile)*need;
    outG.innerHTML=verdict('v-ok',T('GROUT','الترويب'),
      T('The floor takes '+kg(groutTotal,2)+' of grout, so one '+kg(GROUT_BAG,0)+' bag, and '+kg(glueTotal,0)+' of adhesive, which is '+uv(glueBags,'',0)+' sacks of '+kg(GLUE_BAG,0)+'.',
        'الأرضية بتاخد '+kg(groutTotal,2)+' ترويب، يعني شكارة '+kg(GROUT_BAG,0)+'، و'+kg(glueTotal,0)+' لزق، يعني '+q(glueBags,0)+' شكارة '+kg(GLUE_BAG,0)+'.'),
      T('There is '+mtu(Math.round(jointLen),0)+' of joint to fill across the floor, and a square metre of this tile carries '+mtu(jointPerM2(d.tile),1)+' of it.',
        'في '+mtu(Math.round(jointLen),0)+' فوجة تتملا في الأرضية، والمتر المربع من البلاط ده فيه '+mtu(jointPerM2(d.tile),1)+' فوجة.'))+
      kpis([
        [T('Grout','الترويب'), kg(groutTotal,2)],
        [T('Grout bags','شكاير الترويب'), uv(groutBags,'',0)],
        [T('Adhesive','اللزق'), kg(glueTotal,0)],
        [T('Adhesive sacks','شكاير اللزق'), uv(glueBags,'',0)]
      ]);
    noteG.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T('2 ÷ '+fmt(d.tile/100,2)+' m = '+fmt(jointPerM2(d.tile),2)+' m of joint a square metre. × '+fmt(d.joint,1)+' mm × '+fmt(d.depth,0)+' mm × 1.6 kg a litre = '+fmt(gPer*1000,0)+' g a square metre, so '+fmt(gPer,3)+' × '+fmt(need,2)+' m² = '+fmt(groutTotal,2)+' kg. The adhesive is '+fmt(GLUE_PER_M2,0)+' kg × '+fmt(need,2)+' m² = '+fmt(glueTotal,0)+' kg.',
        '2 ÷ '+q(d.tile/100,2)+' متر = '+q(jointPerM2(d.tile),2)+' متر فوجة في المتر المربع. × '+q(d.joint,1)+' مم × '+q(d.depth,0)+' مم × 1.6 كيلو للتر = '+q(gPer*1000,0)+' جرام في المتر، فـ'+q(gPer,3)+' × '+q(need,2)+' م² = '+q(groutTotal,2)+' كجم. واللزق '+q(GLUE_PER_M2,0)+' كجم × '+q(need,2)+' م² = '+q(glueTotal,0)+' كجم.');
    var rows=[30,40,50,60,80,100,120].map(function(s){
      var gp=groutKgPerM2(s,d.joint,d.depth)*need;
      var mark=Math.abs(s-d.tile)<0.1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(s,0)+'</td><td class="n">'+q(jointPerM2(s),1)+'</td><td class="n">'+q(groutKgPerM2(s,d.joint,d.depth)*1000,0)+'</td><td class="n">'+q(gp,2)+'</td></tr>';
    }).join('');
    wrapG.innerHTML='<table class="tbl"><thead><tr><th>'+T('Tile (cm)','البلاطة (سم)')+'</th><th>'+T('Joint a m² (m)','فوجة في المتر (م)')+'</th><th>'+T('Grout a m² (g)','ترويب في المتر (جم)')+'</th><th>'+T('For the floor (kg)','للأرضية (كجم)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same joint width and depth, seven tile sizes. Halving the tile doubles the grout, which is why the small hexagonal tiles people like in a bathroom come with a grout bill nobody quotes at the start.','نفس عرض وعمق الفوجة، سبع مقاسات. لو نصّت البلاطة الترويب بيتضرب في اتنين، وعشان كده البلاط السداسي الصغير اللي الناس بتحبه في الحمام بييجي مع فاتورة ترويب محدش بيقولها في الأول.')+'</p>';
  }

  function render(){
    if(state.tab==='boxes') renderBoxes();
    if(state.tab==='cuts') renderCuts();
    if(state.tab==='grout') renderGrout();
  }
  function show(tab){
    state.tab=tab;
    ['boxes','cuts','grout'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [lenEl,widEl,tileEl,wasteEl,priceEl,jointEl,depthEl].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',function(){ render(); });

  var p=new URLSearchParams(location.search);
  var tab=p.get('tab'); show(tab==='cuts'||tab==='grout'?tab:'boxes');
})();
