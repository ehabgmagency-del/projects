(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var DRY=1.54, BAG_M3=0.0347, BAG_KG=50, WC=0.5, CEM=1, SAND=2, GRAV=4;
  var MIXES=[[1,1.5,3,'columns and beams','أعمدة وكمرات'],[1,2,4,'a slab','سقف'],[1,3,6,'mass concrete','خرسانة عادية'],[1,4,8,'blinding','طبقة نظافة']];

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
  function m3(v,d){ return uv(v, L()==='ar'?'م³':'m³', d==null?2:d); }
  function bags(v){ return uv(v, L()==='ar'?'شكارة':'bags', 0); }
  function lit(v,d){ return uv(v, L()==='ar'?'لتر':'L', d==null?0:d); }

  /*MATH-START*/
  function wetVolume(len,wid,thickCm){ return len*wid*(thickCm/100); }
  function dryVolume(wet){ return wet*DRY; }
  function partShare(dry,parts,part){ return dry*part/parts; }
  function cementBags(cementM3){ return Math.ceil(cementM3/BAG_M3-1e-9); }
  function waterLitres(bagsN){ return bagsN*BAG_KG*WC; }
  function materials(wet,ratio){
    var parts=ratio[0]+ratio[1]+ratio[2], dry=dryVolume(wet);
    var cem=partShare(dry,parts,ratio[0]), sand=partShare(dry,parts,ratio[1]), grav=partShare(dry,parts,ratio[2]);
    var bn=cementBags(cem);
    return {dry:dry, cemM3:cem, bags:bn, sand:sand, gravel:grav, water:waterLitres(bn)};
  }
  function costOf(m,cp,sp,gp){ return m.bags*cp + m.sand*sp + m.gravel*gp; }
  /*MATH-END*/

  var lenEl=document.getElementById('len'), widEl=document.getElementById('wid'), thickEl=document.getElementById('thick');
  var cemEl=document.getElementById('cement'), sandEl=document.getElementById('sand'), gravEl=document.getElementById('gravel');
  var outM=document.getElementById('out-mat'), noteM=document.getElementById('note-mat'), wrapM=document.getElementById('wrap-mat');
  var outX=document.getElementById('out-mix'), noteX=document.getElementById('note-mix'), wrapX=document.getElementById('wrap-mix');
  var outC=document.getElementById('out-cost'), noteC=document.getElementById('note-cost'), wrapC=document.getElementById('wrap-cost');
  var state={tab:'mat'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      len:n(lenEl,4,0.5,40), wid:n(widEl,3,0.5,40), thick:n(thickEl,15,3,60),
      cp:n(cemEl,4200,50,30000), sp:n(sandEl,600,20,20000), gp:n(gravEl,800,20,20000)
    };
  }

  function renderMat(){
    var d=read();
    var wet=wetVolume(d.len,d.wid,d.thick);
    var m=materials(wet,[CEM,SAND,GRAV]);
    outM.innerHTML=verdict('v-ok',T('MATERIALS','المواد'),
      T('The slab is '+m3(wet)+', so '+bags(m.bags)+' of cement, '+m3(m.sand)+' of sand and '+m3(m.gravel)+' of gravel.',
        'السقف '+m3(wet)+'، يعني '+bags(m.bags)+' أسمنت و'+m3(m.sand)+' رمل و'+m3(m.gravel)+' زلط.'),
      T('Add '+lit(m.water)+' of water, and the dry materials come to '+m3(m.dry)+' before mixing.',
        'زوّد '+lit(m.water)+' مية، والمواد الجافة بتوصل '+m3(m.dry)+' قبل الخلط.'))+
      kpis([
        [T('Concrete','الخرسانة'), m3(wet)],
        [T('Cement','الأسمنت'), bags(m.bags)],
        [T('Sand','الرمل'), m3(m.sand)],
        [T('Gravel','الزلط'), m3(m.gravel)]
      ]);
    noteM.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.len,1)+' × '+fmt(d.wid,1)+' × '+fmt(d.thick/100,2)+' m = '+fmt(wet,3)+' m³. × 1.54 = '+fmt(m.dry,3)+' m³ dry. On 1:2:4 the seven parts give cement '+fmt(m.cemM3,3)+' m³, which is '+fmt(m.cemM3/BAG_M3,2)+' bags of 0.0347 m³, rounded up to '+fmt(m.bags,0)+'. Sand is 2/7 = '+fmt(m.sand,3)+' m³ and gravel 4/7 = '+fmt(m.gravel,3)+' m³. Water is '+fmt(BAG_KG,0)+' kg × '+fmt(BAG_KG*WC,0)+' L a bag × '+fmt(m.bags,0)+' = '+fmt(m.water,0)+' L.',
        q(d.len,1)+' × '+q(d.wid,1)+' × '+q(d.thick/100,2)+' متر = '+q(wet,3)+' م³. × 1.54 = '+q(m.dry,3)+' م³ جاف. على 1:2:4 الأجزاء السبعة بتدي أسمنت '+q(m.cemM3,3)+' م³، يعني '+q(m.cemM3/BAG_M3,2)+' شكارة 0.0347 م³، مقرّبة لفوق '+q(m.bags,0)+'. والرمل سبعين = '+q(m.sand,3)+' م³ والزلط أربع أسباع = '+q(m.gravel,3)+' م³. والمية '+q(BAG_KG,0)+' كيلو × '+q(BAG_KG*WC,0)+' لتر للشكارة × '+q(m.bags,0)+' = '+q(m.water,0)+' لتر.');
    var rows=[8,10,12,15,18,20,25].map(function(t){
      var w2=wetVolume(d.len,d.wid,t), m2=materials(w2,[CEM,SAND,GRAV]);
      var mark=Math.abs(t-d.thick)<0.1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(t,0)+'</td><td class="n">'+q(w2,2)+'</td><td class="n">'+q(m2.bags,0)+'</td><td class="n">'+q(m2.sand,2)+'</td><td class="n">'+q(m2.gravel,2)+'</td></tr>';
    }).join('');
    wrapM.innerHTML='<table class="tbl"><thead><tr><th>'+T('Thickness (cm)','السماكة (سم)')+'</th><th>'+T('Concrete (m³)','الخرسانة (م³)')+'</th><th>'+T('Cement bags','شكاير الأسمنت')+'</th><th>'+T('Sand (m³)','الرمل (م³)')+'</th><th>'+T('Gravel (m³)','الزلط (م³)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same floor area at seven thicknesses. Two centimetres of thickness is about a bag of cement for this area, which is why a slab is levelled before it is poured and not made thicker to hide a hollow.','نفس المساحة على سبع سماكات. سنتين سماكة يعني شكارة أسمنت تقريبًا على المساحة دي، وعشان كده السقف بيتظبط قبل الصب ومش بيتخن عشان يخبي واطي.')+'</p>';
  }

  function renderMix(){
    var d=read();
    var wet=wetVolume(d.len,d.wid,d.thick);
    var base=materials(wet,[CEM,SAND,GRAV]);
    var strong=materials(wet,[1,1.5,3]);
    var strongCost=costOf(strong,d.cp,d.sp,d.gp), baseCost=costOf(base,d.cp,d.sp,d.gp);
    outX.innerHTML=verdict('v-ok',T('MIX','الخلطة'),
      T('On 1:2:4 this slab takes '+bags(base.bags)+'. The same slab on 1:1.5:3 takes '+bags(strong.bags)+', and costs '+money(strongCost-baseCost)+' more.',
        'على 1:2:4 السقف بياخد '+bags(base.bags)+'. ونفس السقف على 1:1.5:3 بياخد '+bags(strong.bags)+'، وبيكلف '+money(strongCost-baseCost)+' زيادة.'),
      T('That is '+uv((strongCost/baseCost-1)*100,'%',0)+' more per cubic metre, for concrete that carries what a column carries and not what a floor carries.',
        'يعني '+uv((strongCost/baseCost-1)*100,'%',0)+' زيادة في المتر المكعب، مقابل خرسانة تشيل حمل عمود مش حمل أرضية.'))+
      kpis([
        [T('1:2:4 bags','شكاير 1:2:4'), uv(base.bags,'',0)],
        [T('1:1.5:3 bags','شكاير 1:1.5:3'), uv(strong.bags,'',0)],
        [T('Cost 1:2:4','تكلفة 1:2:4'), money(baseCost)],
        [T('Extra for strong','فرق الخلطة القوية'), money(strongCost-baseCost)]
      ]);
    noteX.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(base.dry,3)+' m³ of dry material. A 1:2:4 mix has 7 parts, so cement is 1/7 = '+fmt(base.cemM3,3)+' m³. A 1:1.5:3 mix has 5.5 parts, so cement is 1/5.5 = '+fmt(strong.cemM3,3)+' m³, which is '+fmt(strong.bags,0)+' bags against '+fmt(base.bags,0)+'.',
        q(base.dry,3)+' م³ مواد جافة. خلطة 1:2:4 فيها 7 أجزاء، فالأسمنت سُبع = '+q(base.cemM3,3)+' م³. وخلطة 1:1.5:3 فيها 5.5 جزء، فالأسمنت 1/5.5 = '+q(strong.cemM3,3)+' م³، يعني '+q(strong.bags,0)+' شكارة مقابل '+q(base.bags,0)+'.');
    var rows=MIXES.map(function(mx){
      var mm=materials(wet,mx), c=costOf(mm,d.cp,d.sp,d.gp);
      var mark=(mx[0]===1&&mx[1]===2&&mx[2]===4)?' style="font-weight:700"':'';
      var ratioTxt=ISOc+fmt(mx[0],0)+':'+fmt(mx[1],1)+':'+fmt(mx[2],0)+ISOE;
      return '<tr'+mark+'><td class="n">'+ratioTxt+'</td><td class="n">'+q(mm.bags,0)+'</td><td class="n">'+q(mm.sand,2)+'</td><td class="n">'+q(mm.gravel,2)+'</td><td class="n">'+q(c,0)+'</td><td>'+T(mx[3],mx[4])+'</td></tr>';
    }).join('');
    wrapX.innerHTML='<table class="tbl"><thead><tr><th>'+T('Mix','الخلطة')+'</th><th>'+T('Bags','شكاير')+'</th><th>'+T('Sand (m³)','رمل (م³)')+'</th><th>'+T('Gravel (m³)','زلط (م³)')+'</th><th>'+T('Cost','التكلفة')+'</th><th>'+T('For','لـ')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('Four mixes on the same slab. The strongest uses the most cement and the least sand, and the weakest is the one poured where nobody will ever see it. Buying a stronger mix than the element needs is not extra safety: it is money in the ground, and a floor that cracks because the mix was too rich is as common as one that crumbles because it was too lean.','أربع خلطات على نفس السقف. الأقوى بتاخد أسمنت أكتر ورمل أقل، والأضعف هي اللي بتتصب في مكان محدش هيشوفه. إنك تشتري خلطة أقوى من اللي العنصر محتاجه مش أمان زيادة: ده فلوس في الأرض، وأرضية بتشرخ لأن الخلطة كانت غنية زيادة زيها زي اللي بتفتت لأنها كانت فقيرة.')+'</p>';
  }

  function renderCost(){
    var d=read();
    var wet=wetVolume(d.len,d.wid,d.thick);
    var m=materials(wet,[CEM,SAND,GRAV]);
    var total=costOf(m,d.cp,d.sp,d.gp);
    var perM3=wet>0?total/wet:0;
    var cemCost=m.bags*d.cp;
    var cemShare=total>0?cemCost/total*100:0;
    outC.innerHTML=verdict('v-ok',T('COST','التكلفة'),
      T('The materials come to '+money(total)+', which is '+money(perM3)+' a cubic metre.',
        'المواد بتوصل '+money(total)+'، يعني '+money(perM3)+' للمتر المكعب.'),
      T('Cement is '+money(cemCost)+' of it, '+uv(cemShare,'%',0)+' of the bill, and the sand and gravel are the rest.',
        'الأسمنت منهم '+money(cemCost)+'، يعني '+uv(cemShare,'%',0)+' من الفاتورة، والباقي رمل وزلط.'))+
      kpis([
        [T('Cement','الأسمنت'), money(cemCost)],
        [T('Sand','الرمل'), money(m.sand*d.sp)],
        [T('Gravel','الزلط'), money(m.gravel*d.gp)],
        [T('A cubic metre','المتر المكعب'), money(perM3)]
      ]);
    noteC.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(m.bags,0)+' bags × '+fmt(d.cp,0)+' = '+fmt(cemCost,0)+'. '+fmt(m.sand,3)+' m³ × '+fmt(d.sp,0)+' = '+fmt(m.sand*d.sp,0)+'. '+fmt(m.gravel,3)+' m³ × '+fmt(d.gp,0)+' = '+fmt(m.gravel*d.gp,0)+'. Total '+fmt(total,0)+' for '+fmt(wet,3)+' m³ = '+fmt(perM3,0)+' a cubic metre.',
        q(m.bags,0)+' شكارة × '+q(d.cp,0)+' = '+q(cemCost,0)+'. '+q(m.sand,3)+' م³ × '+q(d.sp,0)+' = '+q(m.sand*d.sp,0)+'. '+q(m.gravel,3)+' م³ × '+q(d.gp,0)+' = '+q(m.gravel*d.gp,0)+'. الإجمالي '+q(total,0)+' على '+q(wet,3)+' م³ = '+q(perM3,0)+' للمتر المكعب.');
    var rows=[8,10,12,15,18,20,25].map(function(t){
      var w2=wetVolume(d.len,d.wid,t), m2=materials(w2,[CEM,SAND,GRAV]), c=costOf(m2,d.cp,d.sp,d.gp);
      var mark=Math.abs(t-d.thick)<0.1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(t,0)+'</td><td class="n">'+q(w2,2)+'</td><td class="n">'+q(c,0)+'</td><td class="n">'+q(w2>0?c/w2:0,0)+'</td></tr>';
    }).join('');
    wrapC.innerHTML='<table class="tbl"><thead><tr><th>'+T('Thickness (cm)','السماكة (سم)')+'</th><th>'+T('Concrete (m³)','الخرسانة (م³)')+'</th><th>'+T('Materials','المواد')+'</th><th>'+T('A m³','المتر المكعب')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The price a cubic metre barely moves with the thickness, because everything scales together; the wobble on a thin slab is the last bag being rounded up. What does not scale is the labour, the steel and the pump, so this is the material bill and not the price of the slab.','سعر المتر تقريبًا ثابت مع السماكة، لأن كل حاجة بتزيد مع بعض؛ والفرق الصغير على السقف الرقيق هو الشكارة الأخيرة لما تتقرّب لفوق. اللي مش بزيد هو المصنعية والحديد والمضخة، فدي فاتورة المواد مش سعر السقف.')+'</p>';
  }

  function render(){
    if(state.tab==='mat') renderMat();
    if(state.tab==='mix') renderMix();
    if(state.tab==='cost') renderCost();
  }
  function show(tab){
    state.tab=tab;
    ['mat','mix','cost'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [lenEl,widEl,thickEl,cemEl,sandEl,gravEl].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',function(){ render(); });

  var p=new URLSearchParams(location.search);
  var tab=p.get('tab'); show(tab==='mix'||tab==='cost'?tab:'mat');
})();
