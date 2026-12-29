(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var SALT_PRICE=15, YEAST_PRICE=120, BAKE_LOSS=0.1;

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
  function gr(v,d){ return uv(v, L()==='ar'?'جم':'g', d==null?0:d); }
  function lt(v,d){ return uv(v, L()==='ar'?'لتر':'L', d==null?2:d); }
  function pct(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function loavesTxt(v){ return uv(v, L()==='ar'?'رغيف':'loaves', 0); }

  /*MATH-START*/
  function doughKg(flourKg,hyd,salt,yeast){ return flourKg*(1+(hyd+salt+yeast)/100); }
  function waterKg(flourKg,hyd){ return flourKg*hyd/100; }
  function saltKg(flourKg,salt){ return flourKg*salt/100; }
  function yeastKg(flourKg,yeast){ return flourKg*yeast/100; }
  function loavesFrom(dough,loafG){ return Math.floor(dough*1000/loafG+1e-9); }
  function leftover(dough,loafG){ return dough - loavesFrom(dough,loafG)*loafG/1000; }
  function flourPerLoaf(loafG,hyd,salt,yeast){ return loafG/1000/(1+(hyd+salt+yeast)/100); }
  function bakedG(loafG){ return loafG*(1-BAKE_LOSS); }
  function batchCost(flourKg,hyd,salt,yeast,fp){ return flourKg*fp + saltKg(flourKg,salt)*SALT_PRICE + yeastKg(flourKg,yeast)*YEAST_PRICE; }
  /*MATH-END*/

  var flourEl=document.getElementById('flour'), hydEl=document.getElementById('hyd'), saltEl=document.getElementById('salt');
  var yeastEl=document.getElementById('yeast'), loafEl=document.getElementById('loaf'), priceEl=document.getElementById('price');
  var outD=document.getElementById('out-dough'), noteD=document.getElementById('note-dough'), wrapD=document.getElementById('wrap-dough');
  var outL=document.getElementById('out-loaf'), noteL=document.getElementById('note-loaf'), wrapL=document.getElementById('wrap-loaf');
  var outC=document.getElementById('out-cost'), noteC=document.getElementById('note-cost'), wrapC=document.getElementById('wrap-cost');
  var state={tab:'dough'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      flour:n(flourEl,5,0.5,50), hyd:n(hydEl,68,40,100), salt:n(saltEl,2,0,5),
      yeast:n(yeastEl,1,0.1,4), loafG:n(loafEl,800,100,3000), fp:n(priceEl,30,5,400)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderDough(s){
    var d=doughKg(s.flour,s.hyd,s.salt,s.yeast), w=waterKg(s.flour,s.hyd);
    var n=loavesFrom(d,s.loafG), left=leftover(d,s.loafG);
    outD.innerHTML = verdict('v-ok', T('The dough','العجين'),
        T(s.flour+' kg of flour makes '+q(d,2)+' kg of dough, which is '+n+' loaves of '+gr(s.loafG,0)+'.',
          q(s.flour,1)+' كجم دقيق بيعملوا '+q(d,2)+' كجم عجين، يعني '+q(n,0)+' رغيف بوزن '+gr(s.loafG,0)+'.'),
        T('Water '+lt(w,2)+', salt '+gr(saltKg(s.flour,s.salt)*1000,0)+', yeast '+gr(yeastKg(s.flour,s.yeast)*1000,0)+', and '+kg(left,2)+' of dough that does not fill another loaf.',
          'مية '+lt(w,2)+'، وملح '+gr(saltKg(s.flour,s.salt)*1000,0)+'، وخميرة '+gr(yeastKg(s.flour,s.yeast)*1000,0)+'، و'+kg(left,2)+' عجين مش مكملين رغيف تاني.'))
      + kpis([
        [T('Dough','العجين'), kg(d,2), T('from '+kg(s.flour,1)+' of flour','من '+kg(s.flour,1)+' دقيق')],
        [T('Loaves','الرغيفان'), q(n,0), T('at '+gr(s.loafG,0)+' each','بوزن '+gr(s.loafG,0)+' للرغيف')],
        [T('Water','المية'), lt(w,2), pct(s.hyd,0)+T(' of the flour',' من الدقيق')],
        [T('Left over','الفاضل'), kg(left,2), T('not a whole loaf','مش رغيف كامل')]
      ]);
    noteD.textContent = T('The batch weighs the flour times one plus the three percentages: '+q(s.flour,1)+' × (1 + '+q((s.hyd+s.salt+s.yeast)/100,2)+') = '+q(d,2)+' kg. Each percentage is of the flour, not of the dough.',
      'الدفعة وزنها الدقيق × (1 + التلات نسب): '+q(s.flour,1)+' × (1 + '+q((s.hyd+s.salt+s.yeast)/100,2)+') = '+q(d,2)+' كجم. وكل نسبة من الدقيق مش من العجين.');
    var flours=[1,2,3,4,5,7,10], rows=[];
    flours.forEach(function(f){
      var dd=doughKg(f,s.hyd,s.salt,s.yeast);
      var isCur=Math.abs(f-s.flour)<0.001;
      rows.push([{t:kg(f,f<10?1:0),hl:isCur},{t:kg(dd,2),n:1},{t:q(loavesFrom(dd,s.loafG),0),n:1},{t:lt(waterKg(f,s.hyd),2),n:1}]);
    });
    wrapD.innerHTML = table([T('Flour','الدقيق'),T('Dough','العجين'),T('Loaves','الرغيفان'),T('Water','المية')],rows);
  }

  function renderLoaf(s){
    var n=Math.max(1,loavesFrom(doughKg(s.flour,s.hyd,s.salt,s.yeast),s.loafG));
    var fpl=flourPerLoaf(s.loafG,s.hyd,s.salt,s.yeast)*1000;
    var wpl=fpl*s.hyd/100, spl=fpl*s.salt/100, ypl=fpl*s.yeast/100;
    outL.innerHTML = verdict('v-ok', T('One loaf','الرغيف'),
        T('One '+gr(s.loafG,0)+' loaf is '+gr(fpl,0)+' of flour, '+gr(wpl,0)+' of water, '+gr(spl,1)+' of salt and '+gr(ypl,1)+' of yeast.',
          'الرغيف '+gr(s.loafG,0)+' فيه '+gr(fpl,0)+' دقيق، و'+gr(wpl,0)+' مية، و'+gr(spl,1)+' ملح، و'+gr(ypl,1)+' خميرة.'),
        T('It comes out of the oven at about '+gr(bakedG(s.loafG),0)+', a tenth lighter than it went in.','بيخرج من الفرن حوالي '+gr(bakedG(s.loafG),0)+'، أخف بعُشر من اللي دخل.'))
      + kpis([
        [T('Flour','الدقيق'), gr(fpl,0), T('a loaf','للرغيف')],
        [T('Water','المية'), gr(wpl,0), T('a loaf','للرغيف')],
        [T('Salt and yeast','الملح والخميرة'), gr(spl+ypl,1), T('a loaf','للرغيف')],
        [T('Out of the oven','بعد الفرن'), gr(bakedG(s.loafG),0), T('baked weight','وزن العيش')]
      ]);
    noteL.textContent = T('One loaf is '+q(s.loafG,0)+' g of dough divided by its own recipe: '+q(s.loafG,0)+' ÷ '+q(1+(s.hyd+s.salt+s.yeast)/100,2)+' = '+gr(fpl,0)+' of flour. The batch makes '+q(n,0)+' loaves of that size.',
      'الرغيف = '+q(s.loafG,0)+' جم عجين ÷ وصفته: '+q(s.loafG,0)+' ÷ '+q(1+(s.hyd+s.salt+s.yeast)/100,2)+' = '+gr(fpl,0)+' دقيق. والدفعة بتعمل '+q(n,0)+' رغيف بالحجم ده.');
    var sizes=[400,600,800,1000,1200], rows=[];
    sizes.forEach(function(g){
      var fpl2=flourPerLoaf(g,s.hyd,s.salt,s.yeast)*1000;
      var isCur=Math.abs(g-s.loafG)<0.001;
      rows.push([{t:gr(g,0),hl:isCur},{t:q(loavesFrom(doughKg(s.flour,s.hyd,s.salt,s.yeast),g),0),n:1},{t:gr(fpl2,0),n:1},{t:gr(fpl2*s.hyd/100,0),n:1},{t:gr(bakedG(g),0),n:1}]);
    });
    wrapL.innerHTML = table([T('Dough a loaf','عجين الرغيف'),T('Loaves','الرغيفان'),T('Flour','الدقيق'),T('Water','المية'),T('Baked','بعد الفرن')],rows);
  }

  function renderCost(s){
    var d=doughKg(s.flour,s.hyd,s.salt,s.yeast);
    var n=Math.max(1,loavesFrom(d,s.loafG));
    var fl=s.flour*s.fp, sa=saltKg(s.flour,s.salt)*SALT_PRICE, ye=yeastKg(s.flour,s.yeast)*YEAST_PRICE;
    var tot=fl+sa+ye, per=tot/n, bakedKg=n*bakedG(s.loafG)/1000, perKg=tot/bakedKg;
    outC.innerHTML = verdict('v-ok', T('Cost','التكلفة'),
        T('The batch costs '+money(tot,2)+', which is '+money(per,2)+' a loaf and '+money(perKg,2)+' a kilogram of bread.',
          'الدفعة بتكلف '+money(tot,2)+'، يعني '+money(per,2)+' للرغيف و'+money(perKg,2)+' لكيلو العيش.'),
        T('Flour is '+money(fl,2)+' of it, '+pct(fl/tot*100,0)+' of the bill; salt and yeast are the rest.','الدقيق منهم '+money(fl,2)+'، يعني '+pct(fl/tot*100,0)+' من الفاتورة؛ والملح والخميرة الباقي.'))
      + kpis([
        [T('The batch','الدفعة'), money(tot,2), T('for '+q(n,0)+' loaves','لـ '+q(n,0)+' رغيف')],
        [T('A loaf','الرغيف'), money(per,2), T('ingredients only','مقادير بس')],
        [T('A kilogram of bread','كيلو العيش'), money(perKg,2), T('baked weight','وزن بعد الفرن')],
        [T('Flour','الدقيق'), money(fl,2), pct(fl/tot*100,0)+T(' of the cost',' من التكلفة')]
      ]);
    noteC.textContent = T('With your numbers: flour '+q(s.flour,1)+' × '+q(s.fp,0)+' = '+q(fl,0)+', salt '+q(sa,1)+' and yeast '+q(ye,1)+'. Total '+q(tot,2)+' for '+q(n,0)+' loaves, '+q(per,2)+' each.',
      'بأرقامك: دقيق '+q(s.flour,1)+' × '+q(s.fp,0)+' = '+q(fl,0)+'، وملح '+q(sa,1)+' وخميرة '+q(ye,1)+'. الإجمالي '+q(tot,2)+' لـ '+q(n,0)+' رغيف، يعني '+q(per,2)+' للرغيف.');
    var prices=[20,25,30,35,40,50], rows=[];
    prices.forEach(function(p){
      var t2=batchCost(s.flour,s.hyd,s.salt,s.yeast,p), per2=t2/n, pk2=t2/bakedKg;
      var isCur=Math.abs(p-s.fp)<0.001;
      rows.push([{t:money(p,0),hl:isCur},{t:money(t2,2),n:1},{t:money(per2,2),n:1},{t:money(pk2,2),n:1}]);
    });
    wrapC.innerHTML = table([T('Flour a kg','كيلو الدقيق'),T('The batch','الدفعة'),T('A loaf','الرغيف'),T('A kg of bread','كيلو العيش')],rows);
  }

  function render(){
    var s=read();
    renderDough(s); renderLoaf(s); renderCost(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['dough','loaf','cost'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [flourEl,hydEl,saltEl,yeastEl,loafEl,priceEl].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['dough','loaf','cost'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
