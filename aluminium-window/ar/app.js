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
  var PL={windows:'window',kilos:'kilo',bars:'bar',days:'day'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function m2U(v,d){ return uv(v, T('m²','م²'), d==null?2:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?2:d); }

  /*MATH-START*/
  function winArea(w,h){ return w*h; }
  function profileKg(area,kgPerM2){ return area*kgPerM2; }
  function glassArea(area,framePct){ return area*(1-framePct/100); }
  function costPerM2(total,area){ return area>0?total/area:0; }
  function marginPct(margin,revenue){ return revenue>0?margin/revenue*100:0; }
  /*MATH-END*/

  var elW=document.getElementById('width'), elH=document.getElementById('height'), elN=document.getElementById('count');
  var elKG=document.getElementById('kgm2'), elAP=document.getElementById('alprice'), elBars=document.getElementById('barlen');
  var elFrame=document.getElementById('frame'), elGP=document.getElementById('glassprice');
  var elHW=document.getElementById('hardware'), elLab=document.getElementById('labour'), elSell=document.getElementById('sell');
  var outF=document.getElementById('out-frame'), noteF=document.getElementById('note-frame'), wrapF=document.getElementById('wrap-frame');
  var outG=document.getElementById('out-glass'), noteG=document.getElementById('note-glass'), wrapG=document.getElementById('wrap-glass');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'frame'};

  function kpis(rows){ return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>'; }
  function verdict(cls,badge,h,p){ return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>'; }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {w:n(elW,1.2,0.3,6), h:n(elH,1.4,0.3,4), n:n(elN,1,1,200),
      kg:n(elKG,4.5,2,9), ap:n(elAP,150,40,500), bar:n(elBars,6,3,7.5),
      frame:n(elFrame,15,5,30), gp:n(elGP,350,80,1500),
      hw:n(elHW,450,0,5000), lab:n(elLab,120,0,600), sell:n(elSell,1800,400,6000)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var area=winArea(s.w,s.h);
    var kg=profileKg(area,s.kg);
    var alCost=kg*s.ap;
    var gArea=glassArea(area,s.frame);
    var glassCost=gArea*s.gp;
    var labCost=area*s.lab;
    var perWin=alCost+glassCost+s.hw+labCost;
    var total=perWin*s.n;
    var totalArea=area*s.n;
    var rev=totalArea*s.sell;
    var margin=rev-total;
    return {area:area, kg:kg, alCost:alCost, gArea:gArea, glassCost:glassCost, labCost:labCost, perWin:perWin,
      total:total, totalArea:totalArea, perM2:costPerM2(perWin,area), rev:rev, margin:margin,
      marginPct:marginPct(margin,rev), alShare:perWin>0?alCost/perWin*100:0, barM:s.bar};
  }

  function renderFrame(s,c){
    outF.innerHTML = verdict('v-ok', T('The frame','الحلق'),
        T('A window of '+m2U(c.area)+' takes '+kgU(c.kg)+' of profile at '+fixed(s.kg,1)+' kilos a square metre, which is '+money(c.alCost)+' at '+money(s.ap)+' a kilo.',
          'شباك '+m2U(c.area)+' بياخد '+kgU(c.kg)+' قطاع على '+fixed(s.kg,1)+' كيلو للمتر المربع، يعني '+money(c.alCost)+' على '+money(s.ap)+' للكيلو.'),
        T('Profile is sold by the kilo and drawn in six metre bars, so the weight is what you pay for and the bars are what you cut: a window that needs 7.5 kilos takes two bars, and the offcuts are the part of the price nobody quotes. The kilos a square metre figure is the one to ask the workshop for, because a heavy profile and a light one look the same on a photo.',
          'القطاع بيتباع بالكيلو وبييجي مواسير ستة متر، فالوزن هو اللي بتدفعه والمواسير هي اللي بتتقطع: شباك محتاج 7.5 كيلو ياخد ماسورتين، والبواكي هي الجزء من السعر اللي محدش بيقوله. ورقم الكيلو للمتر المربع هو اللي تسأل عنه الورشة، لأن القطاع التقيل والخفيف بيبانوا زي بعض في الصورة.'))
      + kpis([
        [T('The window','الشباك'), m2U(c.area), fmt(s.w,2)+' × '+fmt(s.h,2)],
        [T('Profile','القطاع'), kgU(c.kg), fixed(s.kg,1)+T(' kg a m²',' كجم للمتر')],
        [T('Bars','المواسير'), uv(Math.ceil(c.kg/s.bar),T('bars','ماسورة'),0), fixed(s.bar,1)+T(' m a bar',' متر للماسورة')],
        [T('Aluminium cost','تكلفة الألوميتال'), money(c.alCost), money(s.ap)+T(' a kilo',' للكيلو')]
      ]);
    noteF.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الشباك '+FX(fixed(c.area,2))+' م²، والقطاع '+FX(fixed(c.kg,2))+' كجم، وتكلفته '+FX(fixed(c.alCost,0))+' جنيه، والمواسير '+FX(fixed(Math.ceil(c.kg/s.bar),0))+'.',
          'area '+fixed(s.w,2)+' × '+fixed(s.h,2)+' = '+fixed(c.area,2)+' m² · profile '+fixed(c.area,2)+' × '+fixed(s.kg,1)+' = '+fixed(c.kg,2)+' kg · × '+fixed(s.ap,0)+' = '+fixed(c.alCost,0)+' EGP · bars ceil('+fixed(c.kg,2)+' ÷ '+fixed(s.bar,1)+') = '+fixed(Math.ceil(c.kg/s.bar),0))
      : 'With your numbers: '+LTR(fixed(s.w,2))+' × '+LTR(fixed(s.h,2))+' = '+LTR(fixed(c.area,2))+' m². Profile = '+LTR(fixed(c.area,2))+' × '+LTR(fixed(s.kg,1))+' = '+LTR(fixed(c.kg,2))+' kg, which is '+LTR(fixed(c.alCost,0))+' EGP. That is '+LTR(fixed(Math.ceil(c.kg/s.bar),0))+' bars of '+LTR(fixed(s.bar,1))+' metres.';
    var list=[3,4,4.5,5.5,7], tr=[];
    list.forEach(function(kgm){
      var k2=profileKg(c.area,kgm);
      tr.push([{t:uv(kgm,T('kg a m²','كجم للمتر'),1),hl:Math.abs(kgm-s.kg)<0.01},{t:kgU(k2),n:1},{t:uv(Math.ceil(k2/s.bar),T('bars','ماسورة'),0),n:1},{t:money(k2*s.ap),n:1}]);
    });
    wrapF.innerHTML = table([T('Profile','القطاع'),T('Kilos','كيلو'),T('Bars','مواسير'),T('Cost','تكلفة')],tr);
  }

  function renderGlass(s,c){
    outG.innerHTML = verdict('v-ok', T('The glass','الزجاج'),
        T('The frame takes '+pc(s.frame,0)+' of the opening, so the glass is '+m2U(c.gArea)+', which is '+money(c.glassCost)+' at '+money(s.gp)+' a square metre.',
          'الحلق بياخد '+pc(s.frame,0)+' من الفتحة، فالزجاج '+m2U(c.gArea)+'، يعني '+money(c.glassCost)+' على '+money(s.gp)+' للمتر المربع.'),
        T('The glass is smaller than the hole and that is the number people get wrong when they order it themselves: a 1.68 square metre window carries 1.43 of glass, and the frame takes the rest. Glass is bought by the square metre and cut from a sheet, so the offcut is yours.',
          'الزجاج أصغر من الفتحة وده الرقم اللي الناس بتغلط فيه لما تطلب الزجاج بنفسها: شباك 1.68 متر مربع شايل 1.43 زجاج، والحلق واخد الباقي. والزجاج بيتشترى بالمتر المربع وبيتقطع من لوح، فالقصاصة بتاعتك.'))
      + kpis([
        [T('The opening','الفتحة'), m2U(c.area), T('frame and glass','حلق وزجاج')],
        [T('Frame takes','الحلق بياخد'), pc(s.frame,0), m2U(c.area-c.gArea)],
        [T('Glass','الزجاج'), m2U(c.gArea), money(s.gp)+T(' a m²',' للمتر')],
        [T('Glass cost','تكلفة الزجاج'), money(c.glassCost), pc(c.perWin>0?c.glassCost/c.perWin*100:0)+T(' of the window',' من الشباك')]
      ]);
    noteG.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الزجاج '+FX(fixed(c.gArea,2))+' م²، وتكلفته '+FX(fixed(c.glassCost,0))+' جنيه، والحلق واخد '+FX(fixed(c.area-c.gArea,2))+' م².',
          'glass '+fixed(c.area,2)+' × (1 − '+fixed(s.frame,0)+'%) = '+fixed(c.gArea,2)+' m² · × '+fixed(s.gp,0)+' = '+fixed(c.glassCost,0)+' EGP')
      : 'With your numbers: glass = '+LTR(fixed(c.area,2))+' × (1 − '+LTR(fixed(s.frame,0))+'%) = '+LTR(fixed(c.gArea,2))+' m², which is '+LTR(fixed(c.glassCost,0))+' EGP at '+LTR(fixed(s.gp,0))+' a square metre.';
    var list=[10,15,20,25,30], tr=[];
    list.forEach(function(fp){
      var ga=glassArea(c.area,fp);
      tr.push([{t:pc(fp,0),hl:Math.abs(fp-s.frame)<0.01},{t:m2U(ga),n:1},{t:money(ga*s.gp),n:1},{t:money(c.alCost+ga*s.gp+s.hw+c.labCost),n:1}]);
    });
    wrapG.innerHTML = table([T('Frame takes','الحلق'),T('Glass','الزجاج'),T('Its cost','تكلفته'),T('The window','الشباك')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict(c.margin>=0?'v-ok':'v-warn', T('The money','الحساب'),
        T('One window costs '+money(c.perWin)+', which is '+money(c.perM2)+' a square metre, and '+(s.n===1?'that is the job':uv(s.n,T('windows','شباك'),0)+' come to')+' '+money(c.total)+'.',
          'الشباك الواحد بيتكلف '+money(c.perWin)+'، يعني '+money(c.perM2)+' للمتر المربع، و'+(s.n===1?'ده الشغل كله':'الشغل '+uv(s.n,T('windows','شباك'),0))+' بـ'+money(c.total)+'.'),
        T('The aluminium is '+pc(c.alShare)+' of the window, so the profile price is the number that moves it, and the glass is the second. At '+money(s.sell)+' a square metre the job sells for '+money(c.rev)+' and leaves '+money(c.margin)+'. What is not in here: the measuring visit, the transport, the silicone and the screws, the shutter or the mosquito net, and the wall you have to repair around a window that was made two centimetres small.',
          'الألوميتال '+pc(c.alShare)+' من الشباك، فسعر القطاع هو الرقم اللي بيحركه، والزجاج التاني. وعلى '+money(s.sell)+' للمتر المربع الشغل بيتباع بـ'+money(c.rev)+' ويفضل '+money(c.margin)+'. واللي مش هنا: زيارة المقاس والنقل والسيلكون والمسامير والشيش أو السلك، والحيطة اللي هتتصلح حوالين شباك اتقفل صغير بسنتيمترين.'))
      + kpis([
        [T('Aluminium','الألوميتال'), money(c.alCost), pc(c.alShare)+T(' of the window',' من الشباك')],
        [T('Glass','الزجاج'), money(c.glassCost), m2U(c.gArea)],
        [T('A window','الشباك'), money(c.perWin), money(c.perM2)+T(' a m²',' للمتر')],
        [T('Margin','الهامش'), money(c.margin), pc(c.marginPct)+T(' of the sale',' من البيع')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الشباك '+FX(fixed(c.perWin,0))+' جنيه، والمتر '+FX(fixed(c.perM2,0))+'، والشغل كله '+FX(fixed(c.total,0))+' جنيه، والهامش '+FX(fixed(c.margin,0))+' جنيه.',
          'aluminium '+fixed(c.alCost,0)+' + glass '+fixed(c.glassCost,0)+' + hardware '+fixed(s.hw,0)+' + work '+fixed(c.labCost,0)+' = '+fixed(c.perWin,0)+' EGP a window · ÷ '+fixed(c.area,2)+' = '+fixed(c.perM2,0)+' EGP/m² · '+fixed(s.n,0)+' windows = '+fixed(c.total,0)+' EGP · sale '+fixed(c.totalArea,2)+' × '+fixed(s.sell,0)+' = '+fixed(c.rev,0)+' · margin '+fixed(c.margin,0))
      : 'With your numbers: '+LTR(fixed(c.alCost,0))+' of aluminium plus '+LTR(fixed(c.glassCost,0))+' of glass plus '+LTR(fixed(s.hw,0))+' of hardware plus '+LTR(fixed(c.labCost,0))+' of work is '+LTR(fixed(c.perWin,0))+' EGP a window, which over '+LTR(fixed(c.area,2))+' m² is '+LTR(fixed(c.perM2,0))+' EGP a square metre. '+LTR(fixed(s.n,0))+' windows are '+LTR(fixed(c.total,0))+' EGP and sell for '+LTR(fixed(c.rev,0))+' EGP, so the margin is '+LTR(fixed(c.margin,0))+' EGP.';
    var list=[900,1200,1500,1800,2400], tr=[];
    list.forEach(function(pr){
      var rv=c.totalArea*pr, mg=rv-c.total;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.sell)<1},{t:money(rv),n:1},{t:money(mg),n:1},{t:pc(marginPct(mg,rv)),n:1}]);
    });
    wrapM.innerHTML = table([T('A m²','المتر'),T('The job','الشغل'),T('Margin','الهامش'),T('Per cent','النسبة')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderFrame(s,c); renderGlass(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['frame','glass','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elW,elH,elN,elKG,elAP,elBars,elFrame,elGP,elHW,elLab,elSell].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['frame','glass','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
