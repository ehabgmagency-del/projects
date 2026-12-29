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
  function m2U(v,d){ return uv(v, T('m²','م²'), d==null?1:d); }
  function lU(v,d){ return uv(v, T('L','لتر'), d==null?1:d); }

  /*MATH-START*/
  var COVER={painted:10, plaster:7, rough:5.5};
  var CAN=[9,4,1];
  function perimeter(len,wid){ return 2*(len+wid); }
  function wallArea(len,wid,hgt,open){ return Math.max(0, perimeter(len,wid)*hgt-open); }
  function litresFor(area,coats,cover){ return area*coats/cover; }
  function primerFor(area,cover){ return area/cover; }
  function cansFor(litres){
    var left=litres, out=[];
    CAN.forEach(function(c){ var n=Math.floor(left/c+1e-9); if(n>0){ out.push([c,n]); left-=c*n; } });
    if(left>1e-9){ out.push([1,Math.ceil(left)]); }
    return out;
  }
  function cansLitres(cans){ return cans.reduce(function(a,c){return a+c[0]*c[1];},0); }
  /*MATH-END*/

  var elLen=document.getElementById('len'), elWid=document.getElementById('wid'), elHgt=document.getElementById('hgt');
  var elOpen=document.getElementById('open'), elCoats=document.getElementById('coats'), elSurf=document.getElementById('surf');
  var elPrice=document.getElementById('price'), elPPrice=document.getElementById('pprice'), elLab=document.getElementById('labour');
  var outP=document.getElementById('out-paint'), noteP=document.getElementById('note-paint'), wrapP=document.getElementById('wrap-paint');
  var outS=document.getElementById('out-surface'), noteS=document.getElementById('note-surface'), wrapS=document.getElementById('wrap-surface');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'paint'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {len:n(elLen,5,1,40), wid:n(elWid,4,1,40), hgt:n(elHgt,3,1.8,8), open:n(elOpen,4,0,80),
      coats:n(elCoats,2,1,4), surf:elSurf.value||'painted', price:n(elPrice,120,20,1200),
      pprice:n(elPPrice,90,10,900), labour:n(elLab,35,0,500)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }
  function cansText(cans){
    if(!cans.length) return '—';
    if(L()==='ar'){
      return cans.map(function(c){ return T('can ','علبة ')+ISOc+fmt(c[0],0)+ISOE+' '+T('L','لتر')+(c[1]>1?' × '+ISOc+fmt(c[1],0)+ISOE:''); }).join(' + ');
    }
    return cans.map(function(c){ return LTR(fmt(c[1],0))+' × '+LTR(fmt(c[0],0))+' L'; }).join(' + ');
  }

  function calc(s){
    var perim=perimeter(s.len,s.wid);
    var gross=perim*s.hgt;
    var area=wallArea(s.len,s.wid,s.hgt,s.open);
    var cover=COVER[s.surf];
    var litres=litresFor(area,s.coats,cover);
    var primer=primerFor(area,12);
    var cans=cansFor(litres);
    var bought=cansLitres(cans);
    var paintCost=litres*s.price, primerCost=primer*s.pprice, labourCost=area*s.labour;
    var total=paintCost+primerCost+labourCost;
    var smooth=litresFor(area,s.coats,COVER.painted);
    return {perim:perim, gross:gross, area:area, cover:cover, litres:litres, primer:primer, cans:cans, bought:bought,
      paintCost:paintCost, primerCost:primerCost, labourCost:labourCost, total:total,
      perM2:area>0?total/area:0, paintShare:total>0?paintCost/total*100:0,
      smooth:smooth, extraLitres:litres-smooth, extraCost:(litres-smooth)*s.price};
  }

  function renderPaint(s,c){
    outP.innerHTML = verdict('v-ok', T('The paint','الدهان'),
        T(m2U(c.area)+' of wall at '+uv(s.coats,T('coats','أوش'),0)+' takes '+lU(c.litres)+' of paint, so you buy '+cansText(c.cans)+'.',
          m2U(c.area)+' حيطة على '+uv(s.coats,T('أوش','أوش'),0)+' بياخدوا '+lU(c.litres)+' دهان، يعني بتشتري '+cansText(c.cans)+'.'),
        T('The room is '+uv(c.perim,T('metres','متر'),1)+' round, so '+m2U(c.gross)+' of wall before the openings and '+m2U(c.area)+' after. At '+m2U(c.cover)+' a litre per coat and '+uv(s.coats,T('coats','أوش'),0)+', that is '+LTR(fixed(c.litres,1))+' litres, and the cans round it up to '+LTR(fixed(c.bought,0))+' litres.',
          'محيط الأوضة '+uv(c.perim,T('متر','متر'),1)+'، يعني '+m2U(c.gross)+' حيطة قبل الفتحات و'+m2U(c.area)+' بعدها. وعلى '+m2U(c.cover)+' للتر في الوش و'+uv(s.coats,T('coats','أوش'),0)+'، يبقوا '+LTR(fixed(c.litres,1))+' لتر، والعلب بتقربهم لـ'+LTR(fixed(c.bought,0))+' لتر.'))
      + kpis([
        [T('Wall area','مساحة الحيطة'), m2U(c.area), T('openings taken out','بعد الفتحات')],
        [T('Paint needed','دهان مطلوب'), lU(c.litres), T('at '+fmt(c.cover,1)+' m² a litre','على '+fmt(c.cover,1)+' م² للتر')],
        [T('Buy','تشتري'), LTR(fixed(c.bought,0))+T(' L',' لتر'), T('in cans','في علب')],
        [T('Paint costs','الدهان بيكلف'), money(c.paintCost), T('at this price','على السعر ده')]
      ]);
    noteP.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: المساحة = '+FX(fixed(c.area,1))+' م²، والدهان = '+FX(fixed(c.litres,1))+' لتر، وتشتري '+FX(fixed(c.bought,0))+' لتر في علب.',
          'perimeter 2 × ('+fixed(s.len,1)+' + '+fixed(s.wid,1)+') = '+fixed(c.perim,1)+' m · wall '+fixed(c.perim,1)+' × '+fixed(s.hgt,1)+' = '+fixed(c.gross,1)+' m² · less openings '+fixed(c.gross,1)+' − '+fixed(s.open,1)+' = '+fixed(c.area,1)+' m² · litres '+fixed(c.area,1)+' × '+fixed(s.coats,0)+' ÷ '+fixed(c.cover,1)+' = '+fixed(c.litres,1)+' L')
      : 'With your numbers: perimeter = 2 × ('+LTR(fixed(s.len,1))+' + '+LTR(fixed(s.wid,1))+') = '+LTR(fixed(c.perim,1))+' m. Wall = '+LTR(fixed(c.perim,1))+' × '+LTR(fixed(s.hgt,1))+' = '+LTR(fixed(c.gross,1))+' m². Less openings = '+LTR(fixed(c.area,1))+' m². Litres = '+LTR(fixed(c.area,1))+' × '+LTR(fixed(s.coats,0))+' ÷ '+LTR(fixed(c.cover,1))+' = '+LTR(fixed(c.litres,1))+' L.';
    var list=[1,2,3,4], tr=[];
    list.forEach(function(k){
      var l=litresFor(c.area,k,c.cover), cn=cansFor(l);
      tr.push([{t:uv(k,T('coats','أوش'),0),hl:Math.abs(k-s.coats)<0.01},{t:lU(l),n:1},{t:LTR(fixed(cansLitres(cn),0))+T(' L',' لتر'),n:1},{t:money(l*s.price),n:1}]);
    });
    wrapP.innerHTML = table([T('Coats','الأوش'),T('Paint','الدهان'),T('Buy','تشتري'),T('Cost','تكلفة')],tr);
  }

  function renderSurface(s,c){
    var alt=s.surf==='painted'?'plaster':'painted';
    var altL=litresFor(c.area,s.coats,COVER[alt]);
    var altName=alt==='plaster'?T('new plaster','محارة جديدة'):T('a painted wall','حيطة مدهونة');
    var diff=altL-c.litres, diffCost=diff*s.price;
    outS.innerHTML = verdict('v-ok', T('The surface','السطح'),
        T('On this wall a litre covers '+m2U(c.cover)+', so the job takes '+lU(c.litres)+', and the primer for it is '+lU(c.primer)+'.',
          'على الحيطة دي اللتر بيغطي '+m2U(c.cover)+'، فالشغلانة تاخد '+lU(c.litres)+'، والسيلر بتاعها '+lU(c.primer)+'.'),
        T('The same wall on '+altName+' would take '+lU(altL)+', so this surface is '+lU(Math.abs(diff))+' '+(diff>=0?'less':'more')+' and '+money(Math.abs(diffCost))+' '+(diff>=0?'cheaper':'dearer')+'. Primer goes on at about 12 square metres a litre, which is one coat and not a finish.',
          'نفس الحيطة على '+altName+' كانت هتاخد '+lU(altL)+'، يعني السطح ده '+lU(Math.abs(diff))+' '+(diff>=0?'أقل':'أكتر')+' و'+money(Math.abs(diffCost))+' '+(diff>=0?'أرخص':'أغلى')+'. والسيلر بيمشي على حوالي 12 متر مربع للتر، وده وش واحد ومش تشطيب.'))
      + kpis([
        [T('Cover here','التغطية هنا'), m2U(c.cover), T('a litre, a coat','للتر في الوش')],
        [T('Paint','الدهان'), lU(c.litres), T('for ','لـ')+uv(s.coats,'coats',0)],
        [T('Primer','السيلر'), lU(c.primer), T('one coat at 12','وش على 12')],
        [T('Difference','الفرق'), money(Math.abs(diffCost)), altName]
      ]);
    noteS.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الدهان = '+FX(fixed(c.litres,1))+' لتر على السطح ده، والسيلر = '+FX(fixed(c.primer,1))+' لتر، والزيادة عن الناعم '+FX(fixed(c.extraLitres,1))+' لتر.',
          'litres '+fixed(c.area,1)+' × '+fixed(s.coats,0)+' ÷ '+fixed(c.cover,1)+' = '+fixed(c.litres,1)+' L · smooth '+fixed(c.area,1)+' × '+fixed(s.coats,0)+' ÷ 10 = '+fixed(c.smooth,1)+' L · extra '+fixed(c.litres,1)+' − '+fixed(c.smooth,1)+' = '+fixed(c.extraLitres,1)+' L · primer '+fixed(c.area,1)+' ÷ 12 = '+fixed(c.primer,1)+' L')
      : 'With your numbers: litres = '+LTR(fixed(c.area,1))+' × '+LTR(fixed(s.coats,0))+' ÷ '+LTR(fixed(c.cover,1))+' = '+LTR(fixed(c.litres,1))+' L. Smooth = '+LTR(fixed(c.smooth,1))+' L. Extra = '+LTR(fixed(c.extraLitres,1))+' L. Primer = '+LTR(fixed(c.area,1))+' ÷ 12 = '+LTR(fixed(c.primer,1))+' L.';
    var tr=[];
    [['painted',T('Already painted','مدهونة قبل كده')],['plaster',T('New plaster','محارة جديدة')],['rough',T('Rough','خشن')]].forEach(function(pair){
      var k=pair[0], l=litresFor(c.area,s.coats,COVER[k]);
      tr.push([{t:pair[1],hl:k===s.surf},{t:m2U(COVER[k],1),n:1},{t:lU(l),n:1},{t:money(l*s.price),n:1}]);
    });
    wrapS.innerHTML = table([T('Surface','السطح'),T('A litre','اللتر'),T('Paint','الدهان'),T('Cost','تكلفة')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict('v-ok', T('The money','الحساب'),
        T('The room costs '+money(c.total)+', which is '+money(c.perM2,1)+' a square metre, and the paint is '+pc(c.paintShare,0)+' of it.',
          'الأوضة بتكلف '+money(c.total)+'، يعني '+money(c.perM2,1)+' للمتر المربع، والدهان '+pc(c.paintShare,0)+' منها.'),
        T('Paint '+money(c.paintCost)+', primer '+money(c.primerCost)+', painter '+money(c.labourCost)+' at '+money(s.labour)+' a square metre. The painter is the biggest line on a normal room, which is why the paint price matters less than how many coats and how well the wall is prepared.',
          'الدهان '+money(c.paintCost)+'، والسيلر '+money(c.primerCost)+'، والنقاش '+money(c.labourCost)+' على '+money(s.labour)+' للمتر المربع. والنقاش أكبر سطر في أوضة عادية، وعشان كده سعر الدهان أقل أهمية من عدد الأوش ومن تحضير الحيطة.'))
      + kpis([
        [T('Paint','الدهان'), money(c.paintCost), lU(c.litres)+T(' of it',' منه')],
        [T('Primer','السيلر'), money(c.primerCost), lU(c.primer)],
        [T('Painter','النقاش'), money(c.labourCost), money(s.labour)+T(' a m²',' للمتر')],
        [T('Total','الإجمالي'), money(c.total), money(c.perM2,1)+T(' a m²',' للمتر')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الدهان '+FX(fixed(c.paintCost,0))+' جنيه، والسيلر '+FX(fixed(c.primerCost,0))+'، والنقاش '+FX(fixed(c.labourCost,0))+'، والإجمالي '+FX(fixed(c.total,0))+' جنيه، يعني '+FX(fixed(c.perM2,1))+' جنيه للمتر.',
          'paint '+fixed(c.litres,1)+' × '+fixed(s.price,0)+' = '+fixed(c.paintCost,0)+' EGP · primer '+fixed(c.primer,1)+' × '+fixed(s.pprice,0)+' = '+fixed(c.primerCost,0)+' EGP · labour '+fixed(c.area,1)+' × '+fixed(s.labour,0)+' = '+fixed(c.labourCost,0)+' EGP · total '+fixed(c.total,0)+' EGP ÷ '+fixed(c.area,1)+' = '+fixed(c.perM2,1)+' per m²')
      : 'With your numbers: paint = '+LTR(fixed(c.litres,1))+' × '+LTR(fixed(s.price,0))+' = '+LTR(fixed(c.paintCost,0))+' EGP. Primer = '+LTR(fixed(c.primer,1))+' × '+LTR(fixed(s.pprice,0))+' = '+LTR(fixed(c.primerCost,0))+' EGP. Labour = '+LTR(fixed(c.area,1))+' × '+LTR(fixed(s.labour,0))+' = '+LTR(fixed(c.labourCost,0))+' EGP. Total = '+LTR(fixed(c.total,0))+' EGP, which is '+LTR(fixed(c.perM2,1))+' a square metre.';
    var list=[60,90,120,180,240], tr=[];
    list.forEach(function(pr){
      var l=c.litres*pr, tot=l+c.primerCost+c.labourCost;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.price)<0.5},{t:money(l),n:1},{t:money(tot),n:1},{t:money(tot/c.area,1),n:1}]);
    });
    wrapM.innerHTML = table([T('Paint a litre','سعر اللتر'),T('Paint','الدهان'),T('Total','الإجمالي'),T('A m²','للمتر')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderPaint(s,c); renderSurface(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['paint','surface','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elLen,elWid,elHgt,elOpen,elCoats,elSurf,elPrice,elPPrice,elLab].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['paint','surface','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
