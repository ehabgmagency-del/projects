(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';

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
  function kmh(v,d){ return uv(v, L()==='ar'?'كم/س':'km/h', d==null?2:d); }
  function rpmU(v,d){ return uv(v, L()==='ar'?'لفة/دقيقة':'rpm', d==null?0:d); }
  function mU(v,d){ return uv(v, L()==='ar'?'متر':'m', d==null?3:d); }
  function mmU(v,d){ return uv(v, L()==='ar'?'مم':'mm', d==null?1:d); }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function sgn(v,d){ return (v>0?'+':'')+q(v,d); }
  function sz(t){ return ISOc+'\u200E'+t+ISOE; }
  function tyreName(w,a,r){ return sz(q(w,0)+'/'+q(a,0)+'-'+q(r,0)); }
  function pair(f,r){ return sz(q(f,0)+'/'+q(r,0)); }
  function sgnpc(v,d){ return (v>0?'+':'')+pc(v,d); }

  /*MATH-START*/
  function tyreDiaMm(width, aspect, rim){ return rim*25.4 + 2*width*aspect/100; }
  function circumference(width, aspect, rim){ return Math.PI*tyreDiaMm(width,aspect,rim)/1000; }
  function overallRatio(primary, gear, front, rear){ return front>0 ? primary*gear*(rear/front) : 0; }
  function speedAt(rpm, circ, ratio){ return ratio>0 ? rpm*circ*60/(1000*ratio) : 0; }
  function rpmFor(kmh, circ, ratio){ return circ>0 ? kmh*1000/60/circ*ratio : 0; }
  /*MATH-END*/

  var elRpm=document.getElementById('rpm'), elPrim=document.getElementById('prim'), elGear=document.getElementById('gear');
  var elFront=document.getElementById('front'), elRear=document.getElementById('rear');
  var elW=document.getElementById('tw'), elA=document.getElementById('ta'), elR=document.getElementById('tr');
  var elNW=document.getElementById('nw'), elNA=document.getElementById('na'), elNR=document.getElementById('nr');
  var outG=document.getElementById('out-gearing'), noteG=document.getElementById('note-gearing'), wrapG=document.getElementById('wrap-gearing');
  var outS=document.getElementById('out-sprockets'), noteS=document.getElementById('note-sprockets'), wrapS=document.getElementById('wrap-sprockets');
  var outT=document.getElementById('out-tyre'), noteT=document.getElementById('note-tyre'), wrapT=document.getElementById('wrap-tyre');
  var state={tab:'gearing'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      rpm:n(elRpm,7000,1000,16000), prim:n(elPrim,3.2,1,6), gear:n(elGear,1.05,0.5,3),
      front:n(elFront,15,10,20), rear:n(elRear,45,25,80),
      w:n(elW,150,80,240), a:n(elA,60,30,90), r:n(elR,17,10,23),
      nw:n(elNW,160,80,240), na:n(elNA,60,30,90), nr:n(elNR,17,10,23)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderGearing(s){
    var circ=circumference(s.w,s.a,s.r), ratio=overallRatio(s.prim,s.gear,s.front,s.rear);
    var v=speedAt(s.rpm,circ,ratio), r100=rpmFor(100,circ,ratio), dia=tyreDiaMm(s.w,s.a,s.r);
    outG.innerHTML = verdict('v-ok', T('The gearing','التروس'),
        T('At '+rpmU(s.rpm)+' with '+pair(s.front,s.rear)+' sprockets the overall ratio is '+q(ratio,2)+', and the bike does '+kmh(v)+'.',
          'على '+rpmU(s.rpm)+' بترس '+pair(s.front,s.rear)+' النسبة الكلية '+q(ratio,2)+' والموتوسيكل بيمشي '+kmh(v)+'.'),
        T('The wheel goes round '+mU(circ)+' a turn, and the engine turns '+q(ratio,2)+' times for each of those turns, which is where the speed comes from. At a true '+kmh(100,0)+' the engine is at '+rpmU(r100)+'.',
          'العجلة بتلف '+mU(circ)+' في اللفة، والموتور بيلف '+q(ratio,2)+' مرة لكل لفة عجلة، ومن هنا بتيجي السرعة. وعلى '+kmh(100,0)+' حقيقية الموتور بيلف '+rpmU(r100)+'.'))
      + kpis([
        [T('Overall ratio','النسبة الكلية'), q(ratio,2), T('engine turns a wheel turn','لفة موتور لكل لفة عجلة')],
        [T('Wheel a turn','العجلة في اللفة'), mU(circ), T('a '+q(dia,1)+' mm tyre','عجلة '+q(dia,1)+' مم')],
        [T('Speed at '+q(s.rpm,0),'السرعة على '+q(s.rpm,0)), kmh(v), T('in this gear','في الغيار ده')],
        [T('Engine at 100','الموتور على 100'), rpmU(r100), T('in this gear','في الغيار ده')]
      ]);
    noteG.textContent = T('With your numbers: the tyre is 17 × 25.4 + 2 × 150 × 0.60 = '+q(dia,1)+' mm across, so π × '+q(dia/1000,4)+' = '+q(circ,4)+' m a turn. The ratio is '+q(s.prim,2)+' × '+q(s.gear,2)+' × ('+q(s.rear,0)+' ÷ '+q(s.front,0)+') = '+q(ratio,3)+'. Speed = '+q(s.rpm,0)+' × '+q(circ,4)+' × 60 ÷ 1000 ÷ '+q(ratio,3)+' = '+q(v,2)+' km/h.',
      'بأرقامك: العجلة 17 × 25.4 + 2 × 150 × 0.60 = '+q(dia,1)+' مم قطر، يعني π × '+q(dia/1000,4)+' = '+q(circ,4)+' متر في اللفة. والنسبة '+q(s.prim,2)+' × '+q(s.gear,2)+' × ('+q(s.rear,0)+' ÷ '+q(s.front,0)+') = '+q(ratio,3)+'. والسرعة = '+q(s.rpm,0)+' × '+q(circ,4)+' × 60 ÷ 1000 ÷ '+q(ratio,3)+' = '+q(v,2)+' كم/س.');
    wrapG.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Tyre','العجلة'),hl:true},{t:tyreName(s.w,s.a,s.r)}],
      [{t:T('Tyre diameter','قطر العجلة')},{t:mmU(dia),n:1}],
      [{t:T('Wheel a turn','العجلة في اللفة')},{t:mU(circ),n:1}],
      [{t:T('Primary drive','نقل الحركة الأساسي')},{t:q(s.prim,2),n:1}],
      [{t:T('Gearbox ratio','نسبة الغيار')},{t:q(s.gear,2),n:1}],
      [{t:T('Sprockets','التروس')},{t:pair(s.front,s.rear)}],
      [{t:T('Overall ratio','النسبة الكلية')},{t:q(ratio,2),n:1}],
      [{t:T('Speed at '+q(s.rpm,0),'السرعة على '+q(s.rpm,0))},{t:kmh(v),n:1}]
    ]);
  }

  function renderSprockets(s){
    var circ=circumference(s.w,s.a,s.r);
    var stock=overallRatio(s.prim,s.gear,s.front,s.rear), v0=speedAt(s.rpm,circ,stock);
    var up=overallRatio(s.prim,s.gear,s.front+1,s.rear), down=overallRatio(s.prim,s.gear,s.front-1,s.rear);
    var vUp=speedAt(s.rpm,circ,up), vDown=speedAt(s.rpm,circ,down);
    var oneBack=overallRatio(s.prim,s.gear,s.front,s.rear+1), vBack=speedAt(s.rpm,circ,oneBack);
    var frontPct=(vUp/v0-1)*100, rearPct=(vBack/v0-1)*100;
    outS.innerHTML = verdict('v-ok', T('The sprockets','التروس'),
        T('One tooth more on the front is '+sgnpc(frontPct)+' speed, '+kmh(vUp)+' against '+kmh(v0)+'; one tooth more on the rear is only '+pc(Math.abs(rearPct),1)+' the other way.',
          'سنة زيادة قدام = '+sgnpc(frontPct)+' سرعة، '+kmh(vUp)+' مقابل '+kmh(v0)+'، وسنة زيادة ورا بتعمل '+pc(Math.abs(rearPct),1)+' في الاتجاه التاني بس.'),
        T('A front tooth is worth about three at the back, because the front only has '+q(s.front,0)+' teeth to divide by and the rear has '+q(s.rear,0)+'. That is also why a front change is the cheap way to move the gearing and the rear change is the fine one.',
          'سنة القدام بتساوي حوالي تلاتة ورا، لأن القدام فيه '+q(s.front,0)+' سنة بس يقسم عليهم والورا فيه '+q(s.rear,0)+'. وعشان كده التغيير القدام أرخص طريقة تحرك بيها النقل، والورا هي التظبيط الناعم.'))
      + kpis([
        [T('One tooth less front','سنة أقل قدام'), kmh(vDown), T('ratio '+q(down,2),'النسبة '+q(down,2))],
        [T('Stock','الأصلي'), kmh(v0), T('ratio '+q(stock,2),'النسبة '+q(stock,2))],
        [T('One tooth more front','سنة زيادة قدام'), kmh(vUp), T('ratio '+q(up,2),'النسبة '+q(up,2))],
        [T('One tooth more rear','سنة زيادة ورا'), kmh(vBack), T('ratio '+q(oneBack,2),'النسبة '+q(oneBack,2))]
      ]);
    noteS.textContent = T('With your numbers: the front change moves the ratio by 1 ÷ '+q(s.front,0)+' = '+q(100/s.front,2)+'%, so the speed moves by the same share. The rear change moves it by 1 ÷ '+q(s.rear,0)+' = '+q(100/s.rear,2)+'%. Each ratio is '+q(s.prim,2)+' × '+q(s.gear,2)+' × (rear ÷ front), and the speed is '+q(s.rpm,0)+' × '+q(circ,4)+' × 60 ÷ 1000 ÷ the ratio.',
      'بأرقامك: تغيير القدام بيحرك النسبة بـ1 ÷ '+q(s.front,0)+' = '+q(100/s.front,2)+'%، فالسرعة بتتحرك بنفس النسبة. وتغيير الورا بيحركها بـ1 ÷ '+q(s.rear,0)+' = '+q(100/s.rear,2)+'%. وكل نسبة هي '+q(s.prim,2)+' × '+q(s.gear,2)+' × (الورا ÷ القدام)، والسرعة '+q(s.rpm,0)+' × '+q(circ,4)+' × 60 ÷ 1000 ÷ النسبة.');
    var rears=[], rows=[];
    for(var r=s.rear-3;r<=s.rear+3;r++) rears.push(r);
    rears.forEach(function(rr){
      var rat=overallRatio(s.prim,s.gear,s.front,rr), v=speedAt(s.rpm,circ,rat);
      rows.push([{t:q(rr,0),hl:rr===s.rear},{t:q(rat,2),n:1},{t:kmh(v),n:1},{t:sgnpc((v/v0-1)*100,1),n:1}]);
    });
    wrapS.innerHTML = table([T('Rear teeth','سنة الورا'),T('Ratio','النسبة'),T('Speed at '+q(s.rpm,0),'السرعة على '+q(s.rpm,0)),T('Against stock','مقارنة بالأصلي')],rows);
  }

  function renderTyre(s){
    var c0=circumference(s.w,s.a,s.r), c1=circumference(s.nw,s.na,s.nr);
    var d0=tyreDiaMm(s.w,s.a,s.r), d1=tyreDiaMm(s.nw,s.na,s.nr);
    var diff=(c1/c0-1)*100, true100=100*c1/c0;
    var ratio=overallRatio(s.prim,s.gear,s.front,s.rear);
    var rpmNew=rpmFor(100,c1,ratio), rpmOld=rpmFor(100,c0,ratio);
    outT.innerHTML = verdict('v-ok', T('The tyre','العجلة'),
        T('A '+tyreName(s.nw,s.na,s.nr)+' is '+mmU(d1-d0)+' taller than a '+tyreName(s.w,s.a,s.r)+', which is '+sgnpc(diff,2)+' of the way round.',
          'عجلة '+tyreName(s.nw,s.na,s.nr)+' أطول من '+tyreName(s.w,s.a,s.r)+' بـ'+mmU(d1-d0)+'، يعني '+sgnpc(diff,2)+' في محيط اللفة.'),
        T('So when the speedo says 100 you are really doing '+kmh(true100)+', and the engine is at '+rpmU(rpmNew)+' instead of '+rpmU(rpmOld)+': the bike is geared taller without touching a sprocket, and the odometer under-reads by the same share.',
          'يعني لما العداد يقول 100 إنت فعلاً ماشي '+kmh(true100)+'، والموتور بيلف '+rpmU(rpmNew)+' بدل '+rpmU(rpmOld)+': النقل بقى أطول من غير ما تلمس ترس، والعداد بيسجل أقل بنفس النسبة.'))
      + kpis([
        [T('Stock diameter','قطر الأصلي'), mmU(d0), T('a '+tyreName(s.w,s.a,s.r),'عجلة '+tyreName(s.w,s.a,s.r))],
        [T('New diameter','قطر الجديد'), mmU(d1), T('a '+tyreName(s.nw,s.na,s.nr),'عجلة '+tyreName(s.nw,s.na,s.nr))],
        [T('Round the tyre','محيط العجلة'), mU(c1), sgnpc(diff,2)+T(' against stock','عن الأصلي')],
        [T('True speed at 100','السرعة الحقيقية على 100'), kmh(true100), T('what the speedo shows','اللي العداد بيقوله')]
      ]);
    noteT.textContent = T('With your numbers: '+tyreName(s.w,s.a,s.r)+' is '+q(s.r,0)+' × 25.4 + 2 × '+q(s.w,0)+' × '+q(s.a/100,2)+' = '+q(d0,1)+' mm, and '+tyreName(s.nw,s.na,s.nr)+' is '+q(d1,1)+' mm. Circumference '+q(c0,4)+' against '+q(c1,4)+' m, which is '+sgnpc(diff,2)+'. An indicated 100 is '+q(c1/c0,4)+' × 100 = '+q(true100,2)+' km/h true.',
      'بأرقامك: '+tyreName(s.w,s.a,s.r)+' = '+q(s.r,0)+' × 25.4 + 2 × '+q(s.w,0)+' × '+q(s.a/100,2)+' = '+q(d0,1)+' مم، و'+tyreName(s.nw,s.na,s.nr)+' = '+q(d1,1)+' مم. والمحيط '+q(c0,4)+' مقابل '+q(c1,4)+' متر، يعني '+sgnpc(diff,2)+'. والعداد على 100 يعني '+q(c1/c0,4)+' × 100 = '+q(true100,2)+' كم/س حقيقية.');
    var sizes=[[150,60,17],[160,60,17],[170,60,17],[160,55,17],[180,55,17]], rows=[];
    sizes.forEach(function(t){
      var cc=circumference(t[0],t[1],t[2]);
      var isCur=(t[0]===s.nw&&t[1]===s.na&&t[2]===s.nr);
      rows.push([{t:tyreName(t[0],t[1],t[2]),hl:isCur},{t:mmU(tyreDiaMm(t[0],t[1],t[2])),n:1},{t:mU(cc),n:1},{t:sgnpc((cc/c0-1)*100,2),n:1},{t:kmh(100*cc/c0),n:1}]);
    });
    wrapT.innerHTML = table([T('Tyre','العجلة'),T('Diameter','القطر'),T('Round a turn','محيط اللفة'),T('Against stock','عن الأصلي'),T('True speed at 100','السرعة الحقيقية على 100')],rows);
  }

  function render(){
    var s=read();
    renderGearing(s); renderSprockets(s); renderTyre(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['gearing','sprockets','tyre'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elRpm,elPrim,elGear,elFront,elRear,elW,elA,elR,elNW,elNA,elNR].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['gearing','sprockets','tyre'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
