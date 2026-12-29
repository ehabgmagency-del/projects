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
  function cmU(v,d){ return uv(v, L()==='ar'?'سم':'cm', d==null?2:d); }
  function mmU(v,d){ return uv(v, L()==='ar'?'مم':'mm', d==null?1:d); }
  function gU(v,d){ return uv(v, L()==='ar'?'جم':'g', d==null?0:d); }
  function kgU(v,d){ return uv(v, L()==='ar'?'كجم':'kg', d==null?2:d); }
  function kwhU(v,d){ return uv(v, L()==='ar'?'كيلوواط ساعة':'kWh', d==null?1:d); }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }

  /*MATH-START*/
  function factorOf(dryPct, firePct){ return (1-dryPct/100)*(1-firePct/100); }
  function totalShrink(dryPct, firePct){ return (1-factorOf(dryPct,firePct))*100; }
  function wetSize(finished, dryPct, firePct){ var f=factorOf(dryPct,firePct); return f>0 ? finished/f : 0; }
  function clayCm3(wetD, wetH, wallMm){
    var t=wallMm/10, Ro=wetD/2, Ri=Ro-t;
    if(Ri<=0) return 0;
    return Math.PI*(Ro*Ro-Ri*Ri)*wetH + Math.PI*Ri*Ri*t;
  }
  function clayGrams(wetD, wetH, wallMm, density){ return clayCm3(wetD,wetH,wallMm)*density; }
  function glazeArea(finishedD, finishedH, wallMm, dryPct, firePct){
    var tf=(wallMm/10)*factorOf(dryPct,firePct), Ro=finishedD/2;
    return Math.PI*finishedD*finishedH + Math.PI*(finishedD-2*tf)*finishedH + Math.PI*Ro*Ro + Math.PI*finishedD*tf;
  }
  function fireKwh(kw, hours){ return kw*hours; }
  function perPotCost(clayCost, glazeCost, fireCost, pots){ return pots>0 ? clayCost+glazeCost+fireCost/pots : 0; }
  /*MATH-END*/

  var elD=document.getElementById('dia'), elH=document.getElementById('hgt');
  var elDry=document.getElementById('dry'), elFire=document.getElementById('fire');
  var elWall=document.getElementById('wall'), elDens=document.getElementById('dens'), elWaste=document.getElementById('waste'), elClayPrice=document.getElementById('clayprice');
  var elPots=document.getElementById('pots'), elKw=document.getElementById('kw'), elHours=document.getElementById('hours'), elPower=document.getElementById('power');
  var elGlaze=document.getElementById('glaze'), elGlazePrice=document.getElementById('glazeprice'), elSell=document.getElementById('sell');
  var outS=document.getElementById('out-shrink'), noteS=document.getElementById('note-shrink'), wrapS=document.getElementById('wrap-shrink');
  var outC=document.getElementById('out-clay'), noteC=document.getElementById('note-clay'), wrapC=document.getElementById('wrap-clay');
  var outF=document.getElementById('out-firing'), noteF=document.getElementById('note-firing'), wrapF=document.getElementById('wrap-firing');
  var state={tab:'shrink'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      dia:n(elD,20,3,80), hgt:n(elH,10,2,60), dry:n(elDry,6,0,20), fire:n(elFire,7,0,20),
      wall:n(elWall,6,2,20), dens:n(elDens,2.0,1.2,3), waste:n(elWaste,10,0,50), clayPrice:n(elClayPrice,25,1,500),
      pots:n(elPots,12,1,200), kw:n(elKw,3.2,0.5,20), hours:n(elHours,8,0.5,48), power:n(elPower,2.5,0.2,20),
      glaze:n(elGlaze,45,1,500), glazePrice:n(elGlazePrice,200,10,3000), sell:n(elSell,150,1,5000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderShrink(s){
    var f=factorOf(s.dry,s.fire), wetD=wetSize(s.dia,s.dry,s.fire), wetH=wetSize(s.hgt,s.dry,s.fire);
    var tot=totalShrink(s.dry,s.fire);
    outS.innerHTML = verdict('v-ok', T('The shrink','الانكماش'),
        T('To finish at '+cmU(s.dia)+' across and '+cmU(s.hgt)+' tall, throw it at '+cmU(wetD)+' by '+cmU(wetH)+'.',
          'عشان تطلع '+cmU(s.dia)+' عرض و'+cmU(s.hgt)+' طول، اعملها على '+cmU(wetD)+' في '+cmU(wetH)+'.'),
        T('Two shrinkages stack: '+pc(s.dry,0)+' drying and '+pc(s.fire,0)+' firing make '+pc(tot,2)+' in all, because each one takes its share of what is left rather than adding up.',
          'فيه انكماشين ورا بعض: '+pc(s.dry,0)+' في التجفيف و'+pc(s.fire,0)+' في الحرق، مجموعهم '+pc(tot,1)+'، لأن كل واحد بياخد نسبته من اللي فاضل مش بيتجمعوا.'))
      + kpis([
        [T('Throw at','اعملها على'), cmU(wetD), T('across','عرض')],
        [T('Throw tall','طولها وهي طينة'), cmU(wetH), T('tall','طول')],
        [T('Shrink in all','الانكماش الكلي'), pc(tot,2), pc(s.dry,0)+T(' + ',' + ')+pc(s.fire,0)],
        [T('After drying','بعد التجفيف'), cmU(wetD*(1-s.dry/100)), T('across, before the kiln','عرض، قبل الحرق')]
      ]);
    noteS.textContent = T('With your numbers: ('+q(1-s.dry/100,2)+') × ('+q(1-s.fire/100,2)+') = '+q(f,4)+' of the wet size survives. '+cmU(s.dia)+' ÷ '+q(f,4)+' = '+q(wetD,2)+' cm across, and '+cmU(s.hgt)+' ÷ '+q(f,4)+' = '+q(wetH,2)+' cm tall. Total shrink 1 − '+q(f,4)+' = '+q(tot,2)+'%.',
      'بأرقامك: ('+q(1-s.dry/100,2)+') × ('+q(1-s.fire/100,2)+') = '+q(f,4)+' من مقاس الطينة بيفضل. و'+cmU(s.dia)+' ÷ '+q(f,4)+' = '+q(wetD,2)+' سم عرض، و'+cmU(s.hgt)+' ÷ '+q(f,4)+' = '+q(wetH,2)+' سم طول. والانكماش الكلي 1 − '+q(f,4)+' = '+q(tot,2)+'%.');
    wrapS.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Finished diameter','القطر بعد الحرق'),hl:true},{t:cmU(s.dia),n:1}],
      [{t:T('Finished height','الطول بعد الحرق')},{t:cmU(s.hgt),n:1}],
      [{t:T('Drying shrink','انكماش التجفيف')},{t:pc(s.dry,0),n:1}],
      [{t:T('Firing shrink','انكماش الحرق')},{t:pc(s.fire,0),n:1}],
      [{t:T('What survives both','اللي بيفضل بعد الاتنين')},{t:pc(f*100,2),n:1}],
      [{t:T('Throw diameter','قطر الطينة')},{t:cmU(wetD),n:1}],
      [{t:T('Throw height','طول الطينة')},{t:cmU(wetH),n:1}]
    ]);
  }

  function renderClay(s){
    var wetD=wetSize(s.dia,s.dry,s.fire), wetH=wetSize(s.hgt,s.dry,s.fire);
    var vol=clayCm3(wetD,wetH,s.wall), g=clayGrams(wetD,wetH,s.wall,s.dens);
    var need=g*(1+s.waste/100), cost=need/1000*s.clayPrice;
    var t=s.wall/10, Ro=wetD/2, Ri=Ro-t;
    var wallV=Math.PI*(Ro*Ro-Ri*Ri)*wetH, baseV=Math.PI*Ri*Ri*t;
    outC.innerHTML = verdict('v-ok', T('The clay','الطينة'),
        T('A pot '+cmU(wetD)+' across, '+cmU(wetH)+' tall with a '+mmU(s.wall)+' wall is '+q(vol,0)+' cm³ of clay, which weighs '+gU(g,0)+' and costs '+mA(cost)+' before you sell anything.',
          'قطعة '+cmU(wetD)+' عرض و'+cmU(wetH)+' طول وبحيط '+mmU(s.wall)+' فيه '+q(vol,0)+' سم³ طينة، وزنه '+gU(g,0)+' وتكلفته '+mA(cost)+' قبل ما تبيع حاجة.'),
        T('Wedged up with '+pc(s.waste,0)+' spare that is '+kgU(need/1000)+' of clay, because the wall and the base are the only parts that stay: everything inside is air.',
          'ومع '+pc(s.waste,0)+' زيادة للعجن يبقى '+kgU(need/1000)+' طينة، لأن الحيطة والقاعدة بس هما اللي بيفضلوا: اللي جوه هوا.'))
      + kpis([
        [T('Wall','الحيطة'), gU(wallV*s.dens,0), T('of the weight','من الوزن')],
        [T('Base','القاعدة'), gU(baseV*s.dens,0), mmU(s.wall)+T(' thick',' تخانة')],
        [T('Clay a pot','الطينة للقطعة'), kgU(need/1000), pc(s.waste,0)+T(' extra wedged in','زيادة للعجن')],
        [T('Clay money','فلوس الطينة'), mA(cost), T('at '+mA(s.clayPrice)+' a kilo','على '+mA(s.clayPrice)+' الكيلو')]
      ]);
    noteC.textContent = T('With your numbers: the wall is π × ('+q(Ro,2)+'² − '+q(Ri,2)+'²) × '+q(wetH,2)+' = '+q(wallV,0)+' cm³, the base π × '+q(Ri,2)+'² × '+q(t,1)+' = '+q(baseV,0)+' cm³, so '+q(vol,0)+' cm³ × '+q(s.dens,1)+' g a cm³ = '+q(g,0)+' g. × '+q(1+s.waste/100,2)+' = '+q(need,0)+' g of clay, × '+mA(s.clayPrice)+' a kilo = '+mA(cost)+'.',
      'بأرقامك: الحيطة π × ('+q(Ro,2)+'² − '+q(Ri,2)+'²) × '+q(wetH,2)+' = '+q(wallV,0)+' سم³، والقاعدة π × '+q(Ri,2)+'² × '+q(t,1)+' = '+q(baseV,0)+' سم³، يبقى '+q(vol,0)+' سم³ × '+q(s.dens,1)+' جم = '+q(g,0)+' جم. × '+q(1+s.waste/100,2)+' = '+q(need,0)+' جم طينة، × '+mA(s.clayPrice)+' الكيلو = '+mA(cost)+'.');
    var walls=[4,5,6,8,10], rows=[];
    walls.forEach(function(w){
      var gg=clayGrams(wetD,wetH,w,s.dens), nn=gg*(1+s.waste/100);
      rows.push([{t:mmU(w),hl:Math.abs(w-s.wall)<0.01},{t:gU(gg,0),n:1},{t:gU(nn,0),n:1},{t:mA(nn/1000*s.clayPrice),n:1}]);
    });
    wrapC.innerHTML = table([T('Wall','الحيطة'),T('Clay','الطينة'),T('With the waste','مع الزيادة'),T('Cost','التكلفة')],rows);
  }

  function renderFiring(s){
    var wetD=wetSize(s.dia,s.dry,s.fire), wetH=wetSize(s.hgt,s.dry,s.fire);
    var g=clayGrams(wetD,wetH,s.wall,s.dens), need=g*(1+s.waste/100), clayCost=need/1000*s.clayPrice;
    var area=glazeArea(s.dia,s.hgt,s.wall,s.dry,s.fire);
    var glazeCost=s.glaze/1000*s.glazePrice;
    var kwh=fireKwh(s.kw,s.hours), fireCost=kwh*s.power, firePer=fireCost/s.pots;
    var perPot=perPotCost(clayCost,glazeCost,fireCost,s.pots);
    var profit=s.sell-perPot, margin=s.sell>0?profit/s.sell*100:0;
    var batchRev=s.sell*s.pots, batchCost=perPot*s.pots, batchProfit=batchRev-batchCost;
    outF.innerHTML = verdict(profit>=0?'v-ok':'v-bad', T('The firing','الحرق'),
        T('Each pot costs '+mA(perPot)+' to make and sells for '+mA(s.sell)+', so it leaves '+mA(profit)+', and the kiln of '+q(s.pots,0)+' leaves '+mA(batchProfit)+'.',
          'القطعة بيتكلف '+mA(perPot)+' ويتاباع بـ'+mA(s.sell)+'، يعني بيسيب '+mA(profit)+'، والحرقة بـ'+q(s.pots,0)+' قطعة بتسيب '+mA(batchProfit)+'.'),
        T('The firing is '+kwhU(kwh)+' of electricity at '+mA(fireCost)+', which is '+mA(firePer)+' a pot. A fuller kiln is the cheapest thing you can change: the clay and the glaze cost what they cost either way.',
          'الحرق بياخد '+kwhU(kwh)+' كهربا بـ'+mA(fireCost)+'، يعني '+mA(firePer)+' للقطعة. والحرقة المليانة أرخص حاجة تقدر تغيرها: الطينة والجليز تكلفتهم واحدة على أي حال.'))
      + kpis([
        [T('Clay a pot','الطينة للقطعة'), mA(clayCost), T('with '+pc(s.waste,0)+' waste','مع '+pc(s.waste,0)+' زيادة')],
        [T('Glaze a pot','الجليز للقطعة'), mA(glazeCost), gU(s.glaze,0)+T(' on '+q(area,0)+' cm²',' على '+q(area,0)+' سم²')],
        [T('The firing','الحرقة'), mA(fireCost), kwhU(kwh)+T(' at '+mA(s.power),' على '+mA(s.power))],
        [T('Cost a pot','تكلفة القطعة'), mA(perPot), T('clay, glaze and firing','طينة وجليز وحرق')]
      ]);
    noteF.textContent = T('With your numbers: clay '+mA(clayCost)+' + glaze '+q(s.glaze,0)+' g × '+mA(s.glazePrice)+' a kilo = '+mA(glazeCost)+' + firing '+kwhU(kwh)+' × '+mA(s.power)+' = '+mA(fireCost)+' ÷ '+q(s.pots,0)+' = '+mA(firePer)+'. Total '+mA(perPot)+' a pot, '+mA(profit)+' left at '+mA(s.sell)+', which is '+pc(margin,1)+' of the price.',
      'بأرقامك: طينة '+mA(clayCost)+' + جليز '+q(s.glaze,0)+' جم × '+mA(s.glazePrice)+' الكيلو = '+mA(glazeCost)+' + حرق '+kwhU(kwh)+' × '+mA(s.power)+' = '+mA(fireCost)+' ÷ '+q(s.pots,0)+' = '+mA(firePer)+'. الإجمالي '+mA(perPot)+' للقطعة، ويفضل '+mA(profit)+' على سعر '+mA(s.sell)+'، يعني '+pc(margin,0)+' من السعر.');
    var sizes=[6,12,24,48], rows=[];
    sizes.forEach(function(p){
      var fp=fireCost/p, pp=perPotCost(clayCost,glazeCost,fireCost,p);
      rows.push([{t:q(p,0),hl:p===s.pots},{t:mA(fp),n:1},{t:mA(pp),n:1},{t:mA(s.sell-pp),n:1},{t:mA((s.sell-pp)*p),n:1}]);
    });
    wrapF.innerHTML = table([T('Pots in the kiln','قطع في الحرقة'),T('Firing a pot','الحرق للقطعة'),T('Cost a pot','تكلفة القطعة'),T('Left a pot','اللي يفضل للقطعة'),T('The whole kiln','الحرقة كلها')],rows);
  }

  function render(){
    var s=read();
    renderShrink(s); renderClay(s); renderFiring(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['shrink','clay','firing'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elD,elH,elDry,elFire,elWall,elDens,elWaste,elClayPrice,elPots,elKw,elHours,elPower,elGlaze,elGlazePrice,elSell].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['shrink','clay','firing'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
