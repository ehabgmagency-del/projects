(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';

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
  function mA(v){ var r=Math.round(v); return money(v, Math.abs(v-r)<0.005?0:2); }
  function gU(v,d){ return uv(v, L()==='ar'?'جم':'g', d==null?0:d); }
  function kgU(v,d){ return uv(v, L()==='ar'?'كجم':'kg', d==null?2:d); }
  function barU(v,d){ return uv(v, L()==='ar'?'قطعة':'bars', d==null?0:d); }
  function pc(v,d){ return ISOc+fmt(v,d==null?2:d)+'%'+ISOE; }

  /*MATH-START*/
  var SAP={olive:0.134, coconut:0.183, castor:0.128};
  function sapBlend(o,c,ca){ var t=o+c+ca; return t>0 ? (o*SAP.olive + c*SAP.coconut + ca*SAP.castor)/t : 0; }
  function naohFor(oils, sap, sf){ return oils*sap*(1-sf/100); }
  function waterFor(oils, pct){ return oils*pct/100; }
  function lyeConc(naoh, water){ var t=naoh+water; return t>0 ? naoh/t*100 : 0; }
  function batchWeight(oils, naoh, water, fragPct){ return oils+naoh+water+oils*fragPct/100; }
  function barsFrom(batch, barG){ return barG>0 ? Math.floor(batch/barG) : 0; }
  function oilPerBar(oils, bars){ return bars>0 ? oils/bars : 0; }
  /*MATH-END*/

  var elOils=document.getElementById('oils'), elOlive=document.getElementById('olive'), elCoconut=document.getElementById('coconut');
  var elCastor=document.getElementById('castor'), elSf=document.getElementById('superfat'), elWater=document.getElementById('waterpct');
  var elFrag=document.getElementById('frag'), elBar=document.getElementById('bar'), elOilP=document.getElementById('oilprice'), elLyeP=document.getElementById('lyeprice');
  var outR=document.getElementById('out-recipe'), noteR=document.getElementById('note-recipe'), wrapR=document.getElementById('wrap-recipe');
  var outS=document.getElementById('out-superfat'), noteS=document.getElementById('note-superfat'), wrapS=document.getElementById('wrap-superfat');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'recipe'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    var o=n(elOlive,60,0,100), c=n(elCoconut,30,0,100), ca=n(elCastor,10,0,100);
    if(o+c+ca<=0){ o=100; c=0; ca=0; }
    return {
      oils:n(elOils,1000,50,20000), olive:o, coconut:c, castor:ca,
      sf:n(elSf,5,0,15), waterPct:n(elWater,33,18,45), frag:n(elFrag,3,0,10),
      bar:n(elBar,100,20,300), oilP:n(elOilP,300,1,20000), lyeP:n(elLyeP,60,1,20000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s,sf){
    var sap=sapBlend(s.olive,s.coconut,s.castor);
    var naoh=naohFor(s.oils,sap,sf), water=waterFor(s.oils,s.waterPct);
    var batch=batchWeight(s.oils,naoh,water,s.frag), bars=barsFrom(batch,s.bar);
    return {sap:sap, naoh:naoh, water:water, conc:lyeConc(naoh,water), batch:batch, bars:bars, oilBar:oilPerBar(s.oils,bars)};
  }

  function renderRecipe(s){
    var c=calc(s,s.sf), t=s.olive+s.coconut+s.castor;
    var oG=s.oils*s.olive/t, cG=s.oils*s.coconut/t, caG=s.oils*s.castor/t;
    outR.innerHTML = verdict('v-ok', T('The recipe','الوصفة'),
        T('Your '+gU(s.oils,0)+' of oils at '+q(s.olive,0)+'/'+q(s.coconut,0)+'/'+q(s.castor,0)+' take '+gU(c.naoh,1)+' of lye and '+gU(c.water,0)+' of water: a '+gU(c.batch,1)+' batch at '+pc(c.conc,1)+' lye concentration.',
          'زيوتك '+gU(s.oils,0)+' على '+q(s.olive,0)+'/'+q(s.coconut,0)+'/'+q(s.castor,0)+' بتاخد '+gU(c.naoh,1)+' صودا و'+gU(c.water,0)+' ماية: شحنة '+gU(c.batch,1)+' بتركيز صودا '+pc(c.conc,1)+'.'),
        T('The blend weighs to '+q(c.sap,4)+' g of lye a gram of oil, so '+gU(s.oils*c.sap,1)+' would soap every gram and the '+pc(s.sf,0)+' superfat takes '+gU(s.oils*c.sap*s.sf/100,1)+' off that. At '+gU(s.bar,0)+' a bar it is '+barU(c.bars,0)+' holding '+gU(c.oilBar,1)+' of oil each.',
          'الخلطة بتتوزن على '+q(c.sap,4)+' جرام صودا لكل جرام زيت، يعني '+gU(s.oils*c.sap,1)+' تصبّن كل جرام، والسوبرفات '+pc(s.sf,0)+' بيشيل '+gU(s.oils*c.sap*s.sf/100,1)+' من دول. وعلى '+gU(s.bar,0)+' للقطعة تبقى '+barU(c.bars,0)+' في كل واحدة '+gU(c.oilBar,1)+' زيت.'))
      + kpis([
        [T('Lye','الصودا'), gU(c.naoh,1), T('at '+q(c.sap,4)+' blended','على '+q(c.sap,4)+' متوزنة')],
        [T('Water','الماية'), gU(c.water,0), pc(s.waterPct,0)+T(' of the oils',' من الزيوت')],
        [T('Lye concentration','تركيز الصودا'), pc(c.conc,1), T('lye over lye and water','الصودا على الصودا والماية')],
        [T('The batch','الشحنة'), gU(c.batch,1), gU(s.oils*s.frag/100,0)+T(' of fragrance',' عطر')]
      ]);
    noteR.textContent = T('With your numbers: shares '+q(s.olive,0)+'/'+q(s.coconut,0)+'/'+q(s.castor,0)+' weigh to '+q(c.sap,4)+'. Lye '+q(s.oils,0)+' × '+q(c.sap,4)+' × (1 − '+q(s.sf,0)+' ÷ 100) = '+q(c.naoh,1)+' g. Water '+q(s.oils,0)+' × '+q(s.waterPct,0)+' ÷ 100 = '+q(c.water,0)+' g. Concentration '+q(c.naoh,1)+' ÷ ('+q(c.naoh,1)+' + '+q(c.water,0)+') = '+q(c.conc,1)+'%.',
      'بأرقامك: الأنصبة '+q(s.olive,0)+'/'+q(s.coconut,0)+'/'+q(s.castor,0)+' بتتوزن على '+q(c.sap,4)+'. والصودا '+q(s.oils,0)+' × '+q(c.sap,4)+' × (1 − '+q(s.sf,0)+' ÷ 100) = '+q(c.naoh,1)+' جم. والماية '+q(s.oils,0)+' × '+q(s.waterPct,0)+' ÷ 100 = '+q(c.water,0)+' جم. والتركيز '+q(c.naoh,1)+' ÷ ('+q(c.naoh,1)+' + '+q(c.water,0)+') = '+q(c.conc,1)+'%.');
    var orows=[
      [{t:T('Olive','زيتون'),hl:true},{t:gU(oG,0),n:1},{t:q(SAP.olive,3),n:1},{t:gU(oG*SAP.olive*(1-s.sf/100),2),n:1}],
      [{t:T('Coconut','جوز الهند')},{t:gU(cG,0),n:1},{t:q(SAP.coconut,3),n:1},{t:gU(cG*SAP.coconut*(1-s.sf/100),2),n:1}],
      [{t:T('Castor','خروع')},{t:gU(caG,0),n:1},{t:q(SAP.castor,3),n:1},{t:gU(caG*SAP.castor*(1-s.sf/100),2),n:1}],
      [{t:T('The blend','الخلطة')},{t:gU(s.oils,0),n:1},{t:q(c.sap,4),n:1},{t:gU(c.naoh,1),n:1}]
    ];
    var brows=[
      [{t:T('Oils','الزيوت'),hl:true},{t:gU(s.oils,0),n:1}],
      [{t:T('Lye','الصودا')},{t:gU(c.naoh,1),n:1}],
      [{t:T('Water','الماية')},{t:gU(c.water,0),n:1}],
      [{t:T('Fragrance','العطر')},{t:gU(s.oils*s.frag/100,0),n:1}],
      [{t:T('The batch','الشحنة')},{t:gU(c.batch,1),n:1}],
      [{t:T('Bars at '+gU(s.bar,0),'القطع على '+gU(s.bar,0))},{t:barU(c.bars,0),n:1}],
      [{t:T('Oil in a bar','الزيت في القطعة')},{t:gU(c.oilBar,1),n:1}]
    ];
    wrapR.innerHTML = table([T('Oil','الزيت'),T('Grams','الجرامات'),T('Its value','قيمته'),T('Lye it takes','الصودا اللي بياخدها')],orows)
      + '<div style="margin-top:26px"></div>'
      + table([T('What','إيه'),T('Value','القيمة')],brows);
  }

  function renderSuperfat(s){
    var base=calc(s,0), now=calc(s,s.sf);
    var perPoint=s.oils*now.sap/100;
    outS.innerHTML = verdict('v-ok', T('The superfat','السوبرفات'),
        T('A '+pc(s.sf,0)+' superfat leaves '+gU(s.oils*s.sf/100,0)+' of your '+gU(s.oils,0)+' of oils unsaponified, and takes the lye from '+gU(base.naoh,1)+' to '+gU(now.naoh,1)+'.',
          'سوبرفات '+pc(s.sf,0)+' بيسيب '+gU(s.oils*s.sf/100,0)+' من '+gU(s.oils,0)+' زيت من غير تصبن، وبيشيل الصودا من '+gU(base.naoh,1)+' لـ'+gU(now.naoh,1)+'.'),
        T('Every point of superfat is '+gU(perPoint,2)+' of lye at this blend, which is why the two numbers always move together. The bar gets milder and softer and the batch gets '+gU(s.oils*s.sf/100,0)+' heavier in oil it will never turn to soap.',
          'كل نقطة سوبرفات بـ'+gU(perPoint,2)+' صودا على الخلطة دي، وعشان كده الرقمين دايماً بيتحركوا مع بعض. والقطعة بتبقى ألطف وأطرى والشحنة تبقى أتقل بـ'+gU(s.oils*s.sf/100,0)+' زيت مش هيتحول صابون أبداً.'))
      + kpis([
        [T('Lye','الصودا'), gU(now.naoh,1), gU(base.naoh,1)+T(' at zero superfat',' على صفر سوبرفات')],
        [T('Oil left as oil','زيت بيفضل زيت'), gU(s.oils*s.sf/100,0), pc(s.sf,0)+T(' of the oils',' من الزيوت')],
        [T('The batch','الشحنة'), gU(now.batch,1), barU(now.bars,0)+T(' a batch',' للشحنة')],
        [T('A point of superfat','نقطة سوبرفات'), gU(perPoint,2), T('of lye','صودا')]
      ]);
    noteS.textContent = T('With your numbers: zero superfat takes '+q(s.oils,0)+' × '+q(now.sap,4)+' = '+q(base.naoh,1)+' g of lye. At '+q(s.sf,0)+'% it is × (1 − '+q(s.sf,0)+' ÷ 100) = '+q(now.naoh,1)+' g, a difference of '+q(base.naoh-now.naoh,1)+' g, and '+q(s.oils*s.sf/100,0)+' g of oil stays unsaponified.',
      'بأرقامك: صفر سوبرفات بياخد '+q(s.oils,0)+' × '+q(now.sap,4)+' = '+q(base.naoh,1)+' جم صودا. وعلى '+q(s.sf,0)+'% تبقى × (1 − '+q(s.sf,0)+' ÷ 100) = '+q(now.naoh,1)+' جم، فرق '+q(base.naoh-now.naoh,1)+' جم، و'+q(s.oils*s.sf/100,0)+' جم زيت بتفضل من غير تصبن.');
    var sfs=[0,3,5,8,10,12], rows=[];
    sfs.forEach(function(v){
      var c=calc(s,v);
      rows.push([{t:pc(v,0),hl:Math.abs(v-s.sf)<0.01},{t:gU(c.naoh,1),n:1},{t:gU(s.oils*v/100,0),n:1},{t:gU(c.batch,1),n:1},{t:barU(c.bars,0),n:1}]);
    });
    wrapS.innerHTML = table([T('Superfat','السوبرفات'),T('Lye','الصودا'),T('Oil left as oil','زيت بيفضل زيت'),T('The batch','الشحنة'),T('Bars','القطع')],rows);
  }

  function renderMoney(s){
    var c=calc(s,s.sf);
    var oilCost=s.oils/1000*s.oilP, lyeCost=c.naoh/1000*s.lyeP, total=oilCost+lyeCost;
    var perBar=c.bars>0?total/c.bars:0, perKg=c.batch>0?total/(c.batch/1000):0;
    var oilShare=total>0?oilCost/total*100:0;
    outM.innerHTML = verdict('v-ok', T('The money','الفلوس'),
        T('The batch costs '+mA(total)+': '+mA(oilCost)+' of oils and '+mA(lyeCost)+' of lye. That is '+mA(perBar)+' a bar and '+mA(perKg)+' a kilo of soap.',
          'الشحنة بتتكلف '+mA(total)+': '+mA(oilCost)+' زيوت و'+mA(lyeCost)+' صودا. يعني '+mA(perBar)+' للقطعة و'+mA(perKg)+' لكيلو الصابون.'),
        T('The oils are '+pc(oilShare,0)+' of the bill, so the price of a bar follows the price of oil almost straight. Fragrance is weighed into the batch but not priced here, and the jar, the label and the gas for the pot are not in it either.',
          'الزيوت '+pc(oilShare,0)+' من الفاتورة، فسعر القطعة بيمشي مع سعر الزيت على طول. والعطر متوزن في الشحنة بس مش متسعّر هنا، والبرطمان والاستيكر والغاز للحلة كمان مش في الحساب.'))
      + kpis([
        [T('Oils','الزيوت'), mA(oilCost), kgU(s.oils/1000,2)+T(' at '+mA(s.oilP)+' a kg',' على '+mA(s.oilP)+' للكيلو')],
        [T('Lye','الصودا'), mA(lyeCost), gU(c.naoh,1)+T(' at '+mA(s.lyeP)+' a kg',' على '+mA(s.lyeP)+' للكيلو')],
        [T('The batch','الشحنة'), mA(total), barU(c.bars,0)+T(' a batch',' للشحنة')],
        [T('A bar','القطعة'), mA(perBar), mA(perKg)+T(' a kilo of soap',' لكيلو الصابون')]
      ]);
    noteM.textContent = T('With your numbers: oils '+q(s.oils,0)+' ÷ 1000 × '+q(s.oilP,0)+' = '+q(oilCost,2)+'. Lye '+q(c.naoh,1)+' ÷ 1000 × '+q(s.lyeP,0)+' = '+q(lyeCost,2)+'. Batch '+q(total,2)+' ÷ '+q(c.bars,0)+' bars = '+q(perBar,2)+' a bar.',
      'بأرقامك: الزيوت '+q(s.oils,0)+' ÷ 1000 × '+q(s.oilP,0)+' = '+q(oilCost,2)+'. والصودا '+q(c.naoh,1)+' ÷ 1000 × '+q(s.lyeP,0)+' = '+q(lyeCost,2)+'. والشحنة '+q(total,2)+' ÷ '+q(c.bars,0)+' قطعة = '+q(perBar,2)+' للقطعة.');
    var prices=[200,250,300,350,400], rows=[];
    prices.forEach(function(p){
      var oc=s.oils/1000*p, tt=oc+lyeCost, pb=c.bars>0?tt/c.bars:0;
      rows.push([{t:mA(p),hl:Math.abs(p-s.oilP)<0.01},{t:mA(oc),n:1},{t:mA(tt),n:1},{t:mA(pb),n:1},{t:mA(c.batch>0?tt/(c.batch/1000):0),n:1}]);
    });
    wrapM.innerHTML = table([T('Oils a kg','سعر كيلو الزيوت'),T('Oils','الزيوت'),T('The batch','الشحنة'),T('A bar','القطعة'),T('A kilo of soap','كيلو الصابون')],rows);
  }

  function render(){
    var s=read();
    renderRecipe(s); renderSuperfat(s); renderMoney(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['recipe','superfat','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elOils,elOlive,elCoconut,elCastor,elSf,elWater,elFrag,elBar,elOilP,elLyeP].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['recipe','superfat','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
