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
  function mt(v,d){ return uv(v, L()==='ar'?'متر':'metres', d==null?2:d); }
  function cmu(v,d){ return uv(v, L()==='ar'?'سم':'cm', d==null?0:d); }
  function m2u(v,d){ return uv(v, L()==='ar'?'م²':'m²', d==null?2:d); }
  function pctu(v,d){ return uv(v, '%', d==null?0:d); }
  function hrs(v,d){ return uv(v, L()==='ar'?'ساعة':'hours', d==null?1:d); }
  function wearsU(v){ return uv(v, L()==='ar'?'لبسة':'wears', 0); }

  /*MATH-START*/
  function cutCm(len,sa){ return len + 2*sa; }
  function perWidth(fw,pw,sa){ var w=pw+2*sa; return w>0 ? Math.max(1, Math.floor(fw/w)) : 1; }
  function rowsN(panels,fw,pw,sa){ return Math.ceil(panels/perWidth(fw,pw,sa)); }
  function exactM(panels,len,sa,fw,pw,shrink){ return rowsN(panels,fw,pw,sa)*cutCm(len,sa)/100*(1+shrink/100); }
  function buyM(panels,len,sa,fw,pw,shrink){ return Math.ceil(exactM(panels,len,sa,fw,pw,shrink)*10)/10; }
  function fabricCost(m,priceM){ return m*priceM; }
  function totalCost(m,priceM,extras,hours,rate){ return fabricCost(m,priceM)+extras+hours*rate; }
  function perWear(total,wears){ return wears>0 ? total/wears : 0; }
  function usedArea(panels,pw,len){ return panels*pw*len/10000; }
  function boughtArea(m,fw){ return m*fw/100; }
  function usedPct(panels,pw,len,m,fw){ var b=boughtArea(m,fw); return b>0 ? usedArea(panels,pw,len)/b*100 : 0; }
  /*MATH-END*/

  var elPanels=document.getElementById('panels'), elPW=document.getElementById('pw'), elLen=document.getElementById('len');
  var elFW=document.getElementById('fw'), elSA=document.getElementById('sa'), elShrink=document.getElementById('shrink');
  var elPrice=document.getElementById('price'), elExtras=document.getElementById('extras');
  var elHours=document.getElementById('hours'), elRate=document.getElementById('rate'), elWears=document.getElementById('wears'), elShop=document.getElementById('shop');
  var outF=document.getElementById('out-fabric'), noteF=document.getElementById('note-fabric'), wrapF=document.getElementById('wrap-fabric');
  var outP=document.getElementById('out-price'), noteP=document.getElementById('note-price'), wrapP=document.getElementById('wrap-price');
  var outO=document.getElementById('out-offcut'), noteO=document.getElementById('note-offcut'), wrapO=document.getElementById('wrap-offcut');
  var state={tab:'fabric'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      panels:n(elPanels,6,1,30), pw:n(elPW,55,10,200), len:n(elLen,75,10,200),
      fw:n(elFW,140,40,320), sa:n(elSA,1.5,0,10), shrink:n(elShrink,3,0,20),
      price:n(elPrice,180,5,5000), extras:n(elExtras,100,0,5000),
      hours:n(elHours,4,0,60), rate:n(elRate,60,0,2000), wears:n(elWears,40,1,2000), shop:n(elShop,900,0,20000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderFabric(s){
    var cut=cutCm(s.len,s.sa), across=perWidth(s.fw,s.pw,s.sa), rws=rowsN(s.panels,s.fw,s.pw,s.sa);
    var ex=exactM(s.panels,s.len,s.sa,s.fw,s.pw,s.shrink), buy=buyM(s.panels,s.len,s.sa,s.fw,s.pw,s.shrink);
    outF.innerHTML = verdict('v-ok', T('The fabric','القماش'),
        T(q(s.panels,0)+' pieces at '+cmu(s.pw)+' × '+cmu(s.len)+' need '+mt(ex)+' of '+cmu(s.fw)+' fabric.',
          q(s.panels,0)+' قطعة مقاس '+cmu(s.pw)+' × '+cmu(s.len)+' بتاخد '+mt(ex)+' من قماش عرضه '+cmu(s.fw)+'.'),
        T(q(across,0)+' pieces sit side by side across the width and the allowance makes every piece '+cmu(cut)+' long, so it is '+q(rws,0)+' rows. Fabric is sold by the tenth of a metre, so you buy '+mt(buy,1)+'.',
          q(across,0)+' قطع بيقعدوا جنب بعض في العرض، والزيادة بتخلي طول كل قطعة '+cmu(cut)+'، يعني '+q(rws,0)+' صفوف. والقماش بيتباع بعُشر المتر، فبتشتري '+mt(buy,1)+'.'))
      + kpis([
        [T('Fabric needed','القماش المطلوب'), mt(ex), T('before rounding up','قبل التقريب لفوق')],
        [T('You buy','بتشتري'), mt(buy,1), T('sold by the tenth','بيتباع بعُشر المتر')],
        [T('Pieces across','قطع في العرض'), q(across,0), T('side by side','جنب بعض')],
        [T('Rows','صفوف'), q(rws,0), T('one after another','صف ورا صف')]
      ]);
    noteF.textContent = T('With your numbers: '+q(s.pw,0)+' + 2 × '+q(s.sa,1)+' = '+q(s.pw+2*s.sa,1)+' cm across, '+q(s.fw,0)+' ÷ '+q(s.pw+2*s.sa,1)+' = '+q(across,0)+' pieces a row, '+q(s.panels,0)+' ÷ '+q(across,0)+' = '+q(rws,0)+' rows. Each piece is '+q(s.len,0)+' + 2 × '+q(s.sa,1)+' = '+q(cut,0)+' cm, so '+q(rws,0)+' × '+q(cut/100,2)+' = '+mt(rws*cut/100)+', plus '+pctu(s.shrink,0)+' for shrinkage = '+mt(ex)+'.',
      'بأرقامك: '+q(s.pw,0)+' + 2 × '+q(s.sa,1)+' = '+q(s.pw+2*s.sa,1)+' سم في العرض، و'+q(s.fw,0)+' ÷ '+q(s.pw+2*s.sa,1)+' = '+q(across,0)+' قطعة في الصف، و'+q(s.panels,0)+' ÷ '+q(across,0)+' = '+q(rws,0)+' صف. وطول القطعة '+q(s.len,0)+' + 2 × '+q(s.sa,1)+' = '+q(cut,0)+' سم، يعني '+q(rws,0)+' × '+q(cut/100,2)+' = '+mt(rws*cut/100)+'، وزوّد '+pctu(s.shrink,0)+' انكماش = '+mt(ex)+'.');
    var widths=[90,100,110,120,130,140,150,160], rows=[];
    widths.forEach(function(w){
      var a=perWidth(w,s.pw,s.sa), r=rowsN(s.panels,w,s.pw,s.sa);
      var e=exactM(s.panels,s.len,s.sa,w,s.pw,s.shrink);
      var isCur=Math.abs(w-s.fw)<0.001;
      rows.push([{t:cmu(w),hl:isCur},{t:q(a,0),n:1},{t:q(r,0),n:1},{t:mt(e),n:1},{t:mt(buyM(s.panels,s.len,s.sa,w,s.pw,s.shrink),1),n:1}]);
    });
    wrapF.innerHTML = table([T('Fabric width','عرض القماش'),T('Pieces across','قطع في العرض'),T('Rows','صفوف'),T('Metres','أمتار'),T('You buy','بتشتري')],rows);
  }

  function renderPrice(s){
    var ex=exactM(s.panels,s.len,s.sa,s.fw,s.pw,s.shrink);
    var fc=fabricCost(ex,s.price), lab=s.hours*s.rate, tot=totalCost(ex,s.price,s.extras,s.hours,s.rate);
    var pw=perWear(tot,s.wears), shopPW=perWear(s.shop,s.wears), diff=s.shop-tot;
    var shopDearer = diff>0;
    outP.innerHTML = verdict(shopDearer?'v-ok':'v-warn', T('The price','السعر'),
        T('The garment costs '+money(tot,1)+', which is '+money(pw,2)+' a wear over '+wearsU(s.wears)+'.',
          'القطعة بتتكلف '+money(tot,1)+'، يعني '+money(pw,2)+' للبسة على '+wearsU(s.wears)+'.'),
        shopDearer
          ? T('A shop copy at '+money(s.shop)+' is '+money(diff,1)+' more, or '+money(shopPW-pw,2)+' more a wear.','نسخة من المحل بـ '+money(s.shop)+' أغلى بـ '+money(diff,1)+'، يعني '+money(shopPW-pw,2)+' أكتر للبسة.')
          : T('A shop copy at '+money(s.shop)+' is '+money(-diff,1)+' cheaper, so the sewing is not paying for itself at these prices.','نسخة من المحل بـ '+money(s.shop)+' أرخص بـ '+money(-diff,1)+'، يعني الخياطة مش بتوفر حاجة بالأرقام دي.'))
      + kpis([
        [T('The garment','القطعة'), money(tot,1), T('fabric, notions and work','قماش وكماليات وشغل')],
        [T('The fabric','القماش'), money(fc,1), mt(ex)+T(' at '+money(s.price,0),' على '+money(s.price,0))],
        [T('The work','الشغل'), money(lab,1), hrs(s.hours)+T(' at '+money(s.rate,0),' على '+money(s.rate,0))],
        [T('A wear','البسة'), money(pw,2), T('over '+wearsU(s.wears),'على '+wearsU(s.wears))]
      ]);
    noteP.textContent = T('With your numbers: '+mt(ex)+' × '+money(s.price,0)+' = '+money(fc,1)+' of fabric, + '+money(s.extras,0)+' of lining and notions, + '+q(s.hours,1)+' hours × '+money(s.rate,0)+' = '+money(lab,1)+' of work, so '+money(tot,1)+'. Over '+wearsU(s.wears)+' that is '+money(pw,2)+' a wear.',
      'بأرقامك: '+mt(ex)+' × '+money(s.price,0)+' = '+money(fc,1)+' قماش، زائد '+money(s.extras,0)+' بطانة وكماليات، زائد '+q(s.hours,1)+' ساعة × '+money(s.rate,0)+' = '+money(lab,1)+' شغل، يبقى '+money(tot,1)+'. وعلى '+wearsU(s.wears)+' ده '+money(pw,2)+' للبسة.');
    var list=[10,20,30,40,60], rows=[];
    list.forEach(function(w){
      var isCur=Math.abs(w-s.wears)<0.001;
      rows.push([{t:wearsU(w),hl:isCur},{t:money(perWear(tot,w),2),n:1},{t:money(perWear(s.shop,w),2),n:1},{t:money(perWear(s.shop,w)-perWear(tot,w),2),n:1}]);
    });
    wrapP.innerHTML = table([T('Wears','لبسات'),T('A wear, sewn','البسة مخيطة'),T('A wear, from a shop','البسة من المحل'),T('The sewing saves','الخياطة بتوفر')],rows);
  }

  function renderOffcut(s){
    var buy=buyM(s.panels,s.len,s.sa,s.fw,s.pw,s.shrink);
    var usedA=usedArea(s.panels,s.pw,s.len), boughtA=boughtArea(buy,s.fw);
    var pct=usedPct(s.panels,s.pw,s.len,buy,s.fw), off=boughtA-usedA;
    var fc=fabricCost(buy,s.price), offCost=fc*(1-pct/100);
    outO.innerHTML = verdict(pct>=75?'v-ok':'v-warn', T('The offcut','البواقي'),
        T('You buy '+m2u(boughtA)+' of fabric and the pieces use '+m2u(usedA)+', so '+pctu(pct,0)+' of it ends up on the body.',
          'بتشتري '+m2u(boughtA)+' قماش والقطع بتاخد '+m2u(usedA)+'، يعني '+pctu(pct,0)+' منه بيروح على الجسم.'),
        T('The offcut is '+m2u(off)+', which is '+money(offCost,1)+' of the '+money(fc,1)+' you spend on fabric.','البواقي '+m2u(off)+'، يعني '+money(offCost,1)+' من '+money(fc,1)+' بتوع القماش.'))
      + kpis([
        [T('You buy','بتشتري'), m2u(boughtA), mt(buy,1)+T(' × '+cmu(s.fw),' × '+cmu(s.fw))],
        [T('The pieces use','القطع بتاخد'), m2u(usedA), uv(s.panels,'pieces',0)],
        [T('On the body','على الجسم'), pctu(pct,0), T('of the fabric','من القماش')],
        [T('The offcut costs','البواقي بتكلف'), money(offCost,1), T('of the fabric bill','من فاتورة القماش')]
      ]);
    noteO.textContent = T('With your numbers: '+mt(buy,1)+' × '+q(s.fw,0)+' cm = '+m2u(boughtA)+' bought. '+q(s.panels,0)+' pieces × '+q(s.pw,0)+' × '+q(s.len,0)+' cm = '+m2u(usedA)+' used. '+q(usedA,2)+' ÷ '+q(boughtA,2)+' = '+pctu(pct,1)+', so '+q(off,2)+' m² of offcut.',
      'بأرقامك: '+mt(buy,1)+' × '+q(s.fw,0)+' سم = '+m2u(boughtA)+' مشتراة. و'+q(s.panels,0)+' قطعة × '+q(s.pw,0)+' × '+q(s.len,0)+' سم = '+m2u(usedA)+' مستخدمة. و'+q(usedA,2)+' ÷ '+q(boughtA,2)+' = '+pctu(pct,1)+'، يعني '+q(off,2)+' م² بواقي.');
    var widths=[90,100,110,120,130,140,150,160], rows=[];
    widths.forEach(function(w){
      var b2=buyM(s.panels,s.len,s.sa,w,s.pw,s.shrink);
      var ba=boughtArea(b2,w), p2=usedPct(s.panels,s.pw,s.len,b2,w);
      var isCur=Math.abs(w-s.fw)<0.001;
      rows.push([{t:cmu(w),hl:isCur},{t:mt(b2,1),n:1},{t:m2u(ba),n:1},{t:pctu(p2,0),n:1},{t:money(fabricCost(b2,s.price)*(1-p2/100),1),n:1}]);
    });
    wrapO.innerHTML = table([T('Fabric width','عرض القماش'),T('You buy','بتشتري'),T('Bought','مشترى'),T('On the body','على الجسم'),T('The offcut costs','البواقي بتكلف')],rows);
  }

  function render(){
    var s=read();
    renderFabric(s); renderPrice(s); renderOffcut(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['fabric','price','offcut'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elPanels,elPW,elLen,elFW,elSA,elShrink,elPrice,elExtras,elHours,elRate,elWears,elShop].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['fabric','price','offcut'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
