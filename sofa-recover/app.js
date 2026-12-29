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
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function cmU(v,d){ return uv(v, T('cm','سم'), d==null?1:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?2:d); }
  function m2U(v,d){ return uv(v, T('m²','م²'), d==null?2:d); }
  function m3U(v,d){ return uv(v, T('m³','م³'), d==null?3:d); }
  function mU(v,d){ return uv(v, T('m','م'), d==null?2:d); }

  /*MATH-START*/
  function volPer(len,wid,thk){ return len*wid*thk/1000000; }
  function weightPer(vol,dens){ return vol*dens; }
  function surfPer(len,wid,thk){ return (2*len*wid + 2*(len+wid)*thk)/10000; }
  function fabricArea(num,surf,body){ return num*surf+body; }
  function pieces(num){ return num*2+2; }
  function metres(area,widthCm,waste,repeat,pc2){ return area/(widthCm/100)*(1+waste/100) + pc2*repeat/100; }
  function diyTotal(foam,fabric,sundry,hours,rate){ return foam+fabric+sundry+hours*rate; }
  function breakEven(quote,foam,fabric,sundry,hours){ return hours>0 ? (quote-foam-fabric-sundry)/hours : 0; }
  /*MATH-END*/

  var elLen=document.getElementById('len'), elWid=document.getElementById('wid'), elThk=document.getElementById('thk');
  var elNum=document.getElementById('num'), elDens=document.getElementById('dens'), elFp=document.getElementById('fprice');
  var elFw=document.getElementById('fwidth'), elFm=document.getElementById('fm'), elRep=document.getElementById('repeat');
  var elWaste=document.getElementById('waste'), elBody=document.getElementById('body');
  var elSun=document.getElementById('sundry'), elHrs=document.getElementById('hours'), elRate=document.getElementById('rate'), elQ=document.getElementById('quote');
  var outF=document.getElementById('out-foam'), noteF=document.getElementById('note-foam'), wrapF=document.getElementById('wrap-foam');
  var outC=document.getElementById('out-cloth'), noteC=document.getElementById('note-cloth'), wrapC=document.getElementById('wrap-cloth');
  var outD=document.getElementById('out-deal'), noteD=document.getElementById('note-deal'), wrapD=document.getElementById('wrap-deal');
  var state={tab:'foam'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {len:n(elLen,60,10,200), wid:n(elWid,60,10,200), thk:n(elThk,12,3,40),
      num:Math.round(n(elNum,4,1,20)), dens:n(elDens,25,10,60), fprice:n(elFp,110,5,2000),
      fwidth:n(elFw,140,60,320), fm:n(elFm,250,10,5000), repeat:n(elRep,0,0,120),
      waste:n(elWaste,15,0,60), body:n(elBody,2.0,0,30),
      sundry:n(elSun,250,0,20000), hours:n(elHrs,8,0,200), rate:n(elRate,60,0,5000), quote:n(elQ,4500,0,200000)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var vol=volPer(s.len,s.wid,s.thk);
    var wEach=weightPer(vol,s.dens);
    var wTot=wEach*s.num;
    var foam=wTot*s.fprice;
    var surf=surfPer(s.len,s.wid,s.thk);
    var area=fabricArea(s.num,surf,s.body);
    var pcs=pieces(s.num);
    var plain=metres(area,s.fwidth,0,0,0);
    var cut=metres(area,s.fwidth,s.waste,s.repeat,pcs);
    var fabric=cut*s.fm;
    var diy=diyTotal(foam,fabric,s.sundry,s.hours,s.rate);
    var save=s.quote-diy;
    var be=breakEven(s.quote,foam,fabric,s.sundry,s.hours);
    return {vol:vol,wEach:wEach,wTot:wTot,foam:foam,surf:surf,area:area,pcs:pcs,plain:plain,cut:cut,
      fabric:fabric,diy:diy,save:save,savePct:s.quote>0?save/s.quote*100:0,be:be,mat:foam+fabric+s.sundry};
  }

  function renderFoam(s,c){
    outF.innerHTML = verdict('v-ok', T('The foam','الفوم'),
        T('Each cushion is '+m3U(c.vol,4)+' of foam, which at '+uv(s.dens,T('kg/m³','كجم/م³'),0)+' is '+kgU(c.wEach)+', so '+kgU(c.wTot)+' for '+fmt(s.num,0)+' cushions and '+money(c.foam)+' at '+money(s.fprice)+' a kilo.',
          'كل كرسي فيه '+m3U(c.vol,4)+' فوم، واللي على '+uv(s.dens,T('kg/m³','كجم/م³'),0)+' يبقى '+kgU(c.wEach)+'، يعني '+kgU(c.wTot)+' لـ'+fmt(s.num,0)+' كراسي و'+money(c.foam)+' على '+money(s.fprice)+' الكيلو.'),
        T('Foam is sold by weight, not by size, so the thickness and the density decide the bill. The volume is the three sides multiplied; the weight is that volume times the density, and a denser foam is firmer and lasts longer but costs more for the same block.',
          'الفوم بيتاع بالوزن مش بالمقاس، فالسُمك والكثافة هما اللي بيحددوا الفاتورة. والحجم هو التلات أبعاد مضروبة في بعض؛ والوزن هو الحجم × الكثافة، والفوم الأكثف أصلب وبيعيش أكتر بس بيكلف أكتر لنفس البلوك.'))
      + kpis([
        [T('Per cushion','كل كرسي'), kgU(c.wEach), T('at '+fmt(s.dens,0)+' kg/m³','على '+fmt(s.dens,0)+' كجم/م³')],
        [T('Total foam','الفوم كله'), kgU(c.wTot), T('for '+fmt(s.num,0)+' cushions','لـ'+fmt(s.num,0)+' كراسي')],
        [T('Foam cost','تكلفة الفوم'), money(c.foam), T('at '+money(s.fprice)+' a kg','على '+money(s.fprice)+' الكيلو')],
        [T('Volume each','حجم الواحد'), m3U(c.vol,4), T('cubic metres','متر مكعب')]
      ]);
    noteF.textContent = T('With your numbers: volume = '+LTR(fixed(s.len/100,2))+' × '+LTR(fixed(s.wid/100,2))+' × '+LTR(fixed(s.thk/100,2))+' = '+LTR(fixed(c.vol,4))+' m³. Weight each = '+LTR(fixed(c.vol,4))+' × '+LTR(fixed(s.dens,0))+' = '+LTR(fixed(c.wEach,2))+' kg. Total = '+LTR(fixed(c.wEach,2))+' × '+LTR(fixed(s.num,0))+' = '+LTR(fixed(c.wTot,2))+' kg, cost = '+LTR(fixed(c.wTot,2))+' × '+LTR(fixed(s.fprice,0))+' = '+LTR(fixed(c.foam,2))+'.',
      'بأرقامك: الحجم = '+LTR(fixed(s.len/100,2))+' × '+LTR(fixed(s.wid/100,2))+' × '+LTR(fixed(s.thk/100,2))+' = '+LTR(fixed(c.vol,4))+' م³. ووزن الواحد = '+LTR(fixed(c.vol,4))+' × '+LTR(fixed(s.dens,0))+' = '+LTR(fixed(c.wEach,2))+' كجم. والإجمالي = '+LTR(fixed(c.wEach,2))+' × '+LTR(fixed(s.num,0))+' = '+LTR(fixed(c.wTot,2))+' كجم، والتكلفة = '+LTR(fixed(c.wTot,2))+' × '+LTR(fixed(s.fprice,0))+' = '+LTR(fixed(c.foam,2))+'.');
    var list=[20,25,30,35,40], tr=[];
    list.forEach(function(d){
      var w=weightPer(c.vol,d)*s.num;
      tr.push([{t:uv(d,T('kg/m³','كجم/م³'),0),hl:Math.abs(d-s.dens)<0.01},{t:kgU(weightPer(c.vol,d),2),n:1},{t:kgU(w,2),n:1},{t:money(w*s.fprice),n:1}]);
    });
    wrapF.innerHTML = table([T('Density','الكثافة'),T('Each','الواحد'),T('Total','الإجمالي'),T('Cost','التكلفة')],tr);
  }

  function renderCloth(s,c){
    outC.innerHTML = verdict(c.repeat>0?'v-warn':'v-ok', T('The cloth','القماش'),
        T(m2U(c.area)+' of cover on a '+cmU(s.fwidth,0)+' fabric is '+mU(c.plain)+', and '+mU(c.cut)+' once '+pc(s.waste,0)+' waste is allowed, which is '+money(c.fabric)+' at '+money(s.fm)+' a metre.',
          m2U(c.area)+' قماش على توب '+cmU(s.fwidth,0)+' يبقوا '+mU(c.plain)+'، و'+mU(c.cut)+' بعد '+pc(s.waste,0)+' هدر، واللي يساوي '+money(c.fabric)+' على '+money(s.fm)+' المتر.'),
        T('Every cushion is a box: top and bottom plus the four sides, which is '+m2U(c.surf)+' for one, and the frame takes '+m2U(s.body,1)+' more. '+(s.repeat>0?'A patterned fabric adds a whole repeat for every piece you cut, so '+fmt(c.pcs,0)+' pieces at '+cmU(s.repeat,0)+' is '+mU(c.pcs*s.repeat/100)+' on its own.':'With no pattern repeat the metres are the area over the width and the waste, and nothing else.'),
          'كل كرسي عبارة عن صندوق: وش وضهر والأربع جوانب، واللي يساوي '+m2U(c.surf)+' للواحد، والهيكل بياخد '+m2U(s.body,1)+' كمان. '+(s.repeat>0?'والقماش المشجر بياخد تكرار كامل لكل قطعة تتقص، فـ'+fmt(c.pcs,0)+' قطعة على '+cmU(s.repeat,0)+' يبقوا '+mU(c.pcs*s.repeat/100)+' لوحدهم.':'ومن غير تكرار رسمة، الأمتار هي المساحة على العرض والهدر، ومفيش حاجة تانية.')))
      + kpis([
        [T('Cover needed','القماش المطلوب'), m2U(c.area), T('cushions plus frame','الكراسي والهيكل')],
        [T('Metres','الأمتار'), mU(c.cut), T('with waste and repeat','بالهدر والتكرار')],
        [T('Cloth cost','تكلفة القماش'), money(c.fabric), T('at '+money(s.fm)+' a metre','على '+money(s.fm)+' المتر')],
        [T('Cost a m²','تكلفة المتر المربع'), money(c.area>0?c.fabric/c.area:0), T('of actual cover','من القماش الفعلي')]
      ]);
    noteC.textContent = T('With your numbers: one cushion = 2 × '+LTR(fixed(s.len/100,2))+' × '+LTR(fixed(s.wid/100,2))+' + 2 × ('+LTR(fixed(s.len/100,2))+' + '+LTR(fixed(s.wid/100,2))+') × '+LTR(fixed(s.thk/100,2))+' = '+LTR(fixed(c.surf,3))+' m². Area = '+LTR(fixed(s.num,0))+' × '+LTR(fixed(c.surf,3))+' + '+LTR(fixed(s.body,2))+' = '+LTR(fixed(c.area,2))+' m². Metres = '+LTR(fixed(c.area,2))+' ÷ '+LTR(fixed(s.fwidth/100,2))+' × '+LTR(fixed(1+s.waste/100,2))+' = '+LTR(fixed(c.cut,2))+'.',
      'بأرقامك: الكرسي الواحد = 2 × '+LTR(fixed(s.len/100,2))+' × '+LTR(fixed(s.wid/100,2))+' + 2 × ('+LTR(fixed(s.len/100,2))+' + '+LTR(fixed(s.wid/100,2))+') × '+LTR(fixed(s.thk/100,2))+' = '+LTR(fixed(c.surf,3))+' م². والمساحة = '+LTR(fixed(s.num,0))+' × '+LTR(fixed(c.surf,3))+' + '+LTR(fixed(s.body,2))+' = '+LTR(fixed(c.area,2))+' م². والأمتار = '+LTR(fixed(c.area,2))+' ÷ '+LTR(fixed(s.fwidth/100,2))+' × '+LTR(fixed(1+s.waste/100,2))+' = '+LTR(fixed(c.cut,2))+'.');
    var list=[110,140,160,180], cr=[];
    list.forEach(function(w){
      var mt=metres(c.area,w,s.waste,s.repeat,c.pcs), cost=mt*s.fm;
      cr.push([{t:cmU(w,0),hl:Math.abs(w-s.fwidth)<0.01},{t:mU(mt),n:1},{t:money(cost),n:1},{t:money(c.area>0?cost/c.area:0),n:1}]);
    });
    wrapC.innerHTML = table([T('Fabric width','عرض التوب'),T('Metres','الأمتار'),T('Cost','التكلفة'),T('Cost a m²','تكلفة المتر المربع')],cr);
  }

  function renderDeal(s,c){
    var wins=c.save>0;
    outD.innerHTML = verdict(wins?'v-ok':'v-warn', T('The decision','القرار'),
        T('Doing it yourself comes to '+money(c.diy)+' against a quote of '+money(s.quote)+', '+(wins?'a saving of '+money(c.save)+' ('+pc(c.savePct,1)+')':'which is '+money(-c.save)+' more than the shop')+'. The shop is the better buy only if your hour is worth more than '+money(c.be)+'.',
          'العمل بنفسك يطلع '+money(c.diy)+' مقابل عرض بـ'+money(s.quote)+'، '+(wins?'توفير '+money(c.save)+' ('+pc(c.savePct,1)+')':'يعني أغلى من المحل بـ'+money(-c.save))+'. والمحل أوفر بس لو ساعة وقتك تساوي أكتر من '+money(c.be)+'.'),
        T('The materials are '+money(c.mat)+' and your own time is '+fmt(s.hours,0)+' hours at '+money(s.rate)+', so the labour is what moves the answer. The break-even rate is the money the shop charges above the materials, divided by the hours you would spend.',
          'الخامات بـ'+money(c.mat)+' ووقتك إنت '+fmt(s.hours,0)+' ساعة على '+money(s.rate)+'، يعني الوقت هو اللي بيحرك الإجابة. ومعدل التعادل هو اللي المحل بياخده فوق الخامات مقسوم على الساعات اللي هتقضيها.'))
      + kpis([
        [T('Materials','الخامات'), money(c.mat), T('foam, cloth, sundries','فوم وقماش ومستلزمات')],
        [T('DIY total','الإجمالي بنفسك'), money(c.diy), T('with '+fmt(s.hours,0)+' hours','بـ'+fmt(s.hours,0)+' ساعة')],
        [T('Shop quote','عرض المحل'), money(s.quote), T('for the same job','لنفس الشغل')],
        [T('Break-even','نقطة التعادل'), money(c.be), T('an hour','في الساعة')]
      ]);
    noteD.textContent = T('With your numbers: materials = '+LTR(fixed(c.foam,2))+' + '+LTR(fixed(c.fabric,2))+' + '+LTR(fixed(s.sundry,0))+' = '+LTR(fixed(c.mat,2))+'. DIY = '+LTR(fixed(c.mat,2))+' + '+LTR(fixed(s.hours,0))+' × '+LTR(fixed(s.rate,0))+' = '+LTR(fixed(c.diy,2))+'. Break-even = ('+LTR(fixed(s.quote,0))+' − '+LTR(fixed(c.mat,2))+') ÷ '+LTR(fixed(s.hours,0))+' = '+LTR(fixed(c.be,2))+' an hour.',
      'بأرقامك: الخامات = '+LTR(fixed(c.foam,2))+' + '+LTR(fixed(c.fabric,2))+' + '+LTR(fixed(s.sundry,0))+' = '+LTR(fixed(c.mat,2))+'. وبنفسك = '+LTR(fixed(c.mat,2))+' + '+LTR(fixed(s.hours,0))+' × '+LTR(fixed(s.rate,0))+' = '+LTR(fixed(c.diy,2))+'. والتعادل = ('+LTR(fixed(s.quote,0))+' − '+LTR(fixed(c.mat,2))+') ÷ '+LTR(fixed(s.hours,0))+' = '+LTR(fixed(c.be,2))+' في الساعة.');
    var list=[3000,4000,4500,5500,6500], dr=[];
    list.forEach(function(q){
      var sv=q-c.diy, be=breakEven(q,c.foam,c.fabric,s.sundry,s.hours);
      dr.push([{t:money(q),hl:Math.abs(q-s.quote)<0.01},{t:money(sv),n:1},{t:money(be),n:1},{t:(sv>0?T('DIY','بنفسك'):T('The shop','المحل'))}]);
    });
    wrapD.innerHTML = table([T('Shop quote','عرض المحل'),T('DIY saves','توفير بنفسك'),T('Break-even an hour','التعادل في الساعة'),T('Cheaper','الأوفر')],dr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderFoam(s,c); renderCloth(s,c); renderDeal(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['foam','cloth','deal'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elLen,elWid,elThk,elNum,elDens,elFp,elFw,elFm,elRep,elWaste,elBody,elSun,elHrs,elRate,elQ].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['foam','cloth','deal'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
