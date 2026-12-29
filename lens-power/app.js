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
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function Dtxt(v,d){ return ISOc+fmt(v,d==null?2:d)+' D'+ISOE; }
  function mmU(v,d){ return uv(v, T('mm','مم'), d==null?0:d); }
  function cmU(v,d){ return uv(v, T('cm','سم'), d==null?1:d); }
  function xU(v,d){ return ISOc+fmt(v,d==null?2:d)+'×'+ISOE; }
  function fixed(v,d){ var s=Number(v).toFixed(d); var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return p.join('.'); }
  function Df(v,d){ return ISOc+fixed(v,d)+' D'+ISOE; }
  function LTR(x){ return '\u2066'+x+'\u2069'; }

  /*MATH-START*/
  function focalMm(D){ return D>0 ? 1000/D : Infinity; }
  function magRelaxed(D){ return D/4; }
  function magNear(D){ return D/4+1; }
  function addFor(wantCm, nearCm){ return 100/wantCm - 100/nearCm; }
  function nearWithAdd(add, nearCm){ var p=100/nearCm+add; return p>0 ? 100/p : Infinity; }
  function farWithAdd(add){ return add>0 ? 100/add : Infinity; }
  function stacked(D1, D2, gapMm){ return D1+D2-(gapMm/1000)*D1*D2; }
  /*MATH-END*/

  var elP=document.getElementById('power'), elN=document.getElementById('near'), elW=document.getElementById('want');
  var elP2=document.getElementById('power2'), elG=document.getElementById('gap');
  var outL=document.getElementById('out-lens'), noteL=document.getElementById('note-lens'), wrapL=document.getElementById('wrap-lens');
  var outE=document.getElementById('out-eye'), noteE=document.getElementById('note-eye'), wrapE=document.getElementById('wrap-eye');
  var outR=document.getElementById('out-pair'), noteR=document.getElementById('note-pair'), wrapR=document.getElementById('wrap-pair');
  var state={tab:'lens'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {D:Math.round(n(elP,4,0.5,40)*4)/4, near:Math.round(n(elN,100,15,500)), want:Math.round(n(elW,40,15,200)),
      D2:Math.round(n(elP2,2,0,40)*4)/4, gap:Math.round(n(elG,20,0,200))};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderLens(s){
    var f=focalMm(s.D), m1=magRelaxed(s.D), m2=magNear(s.D);
    outL.innerHTML = verdict('v-ok', T('The lens','العدسة'),
        T('A '+Dtxt(s.D)+' lens focuses at '+mmU(f,0)+', so print at that distance looks '+xU(m1)+' bigger, and '+xU(m2)+' with the eye also working at 25 cm.',
          'عدسة '+Dtxt(s.D)+' بتركز على '+mmU(f,0)+'، فالكتابة على المسافة دي بتبان أكبر '+xU(m1)+'، و'+xU(m2)+' لما العين كمان تشتغل على 25 سم.'),
        T('The power and the focal length are one fact: 1 ÷ '+LTR(fmt(s.D,2))+' m. The two magnifications are the two conventions in the trade, so a lens quoted as '+xU(m1)+' and the same lens quoted as '+xU(m2)+' can be the same glass.',
          'القدرة والبعد البؤري حقيقة واحدة: 1 ÷ '+LTR(fmt(s.D,2))+' م. والتكبيرين هما الاصطلاحين في السوق، فالعدسة اللي بتتباع '+xU(m1)+' ونفسها اللي بتتباع '+xU(m2)+' ممكن تكون نفس الزجاجة.'))
      + kpis([
        [T('Power','القدرة'), Dtxt(s.D), T('dioptres','ديوبتر')],
        [T('Focal length','البعد البؤري'), mmU(f,0), T('hold it there','حطها هناك')],
        [T('Looks bigger','التكبير'), xU(m1), T('eye relaxed','عين مرتاحة')],
        [T('With the eye at 25 cm','والعين على 25 سم'), xU(m2), T('one more','واحدة زيادة')]
      ]);
    noteL.textContent = T('With your numbers: focal length = 1000 ÷ '+q(s.D,2)+' = '+mmU(f,0)+'. Magnification = 25 ÷ '+LTR(fmt(f/10,1))+' = '+xU(m1)+', or '+xU(m2)+' with the eye pulled in to 25 cm.',
      'بأرقامك: البعد البؤري = 1000 ÷ '+q(s.D,2)+' = '+mmU(f,0)+'. والتكبير = 25 ÷ '+LTR(fmt(f/10,1))+' = '+xU(m1)+'، أو '+xU(m2)+' لما العين تقرب لـ25 سم.');
    var list=[1,2,3,4,5,8,10,20], lr=[];
    list.forEach(function(d){
      lr.push([{t:Dtxt(d,2),hl:Math.abs(d-s.D)<0.01},{t:mmU(focalMm(d),0),n:1},{t:xU(magRelaxed(d)),n:1},{t:xU(magNear(d)),n:1}]);
    });
    wrapL.innerHTML = table([T('Power','القدرة'),T('Focal length','البعد البؤري'),T('Looks bigger','التكبير'),T('Eye at 25 cm','العين على 25 سم')],lr);
  }

  function renderEye(s){
    var raw=addFor(s.want,s.near), add=raw>0?raw:0;
    var nAdd=nearWithAdd(add,s.near), fAdd=farWithAdd(add);
    var band=(isFinite(fAdd)&&isFinite(nAdd)) ? fAdd-nAdd : Infinity;
    var strong=add>3;
    outE.innerHTML = verdict(strong?'v-warn':'v-ok', T('The eye','العين'),
        T('Reading at '+cmU(s.want,0)+' with a nearest clear point of '+cmU(s.near,0)+' needs '+Dtxt(add,2)+', and with that add the clear band runs from '+cmU(nAdd,0)+' to '+cmU(fAdd,0)+'.',
          'القراية على '+cmU(s.want,0)+' وأقرب نقطة واضحة عندك '+cmU(s.near,0)+' محتاجة '+Dtxt(add,2)+'، وبالإضافة دي مدى الوضوح من '+cmU(nAdd,0)+' لـ'+cmU(fAdd,0)+'.'),
        T('The add is the difference of the two powers: 1 ÷ '+LTR(fixed(s.want/100,2))+' m − 1 ÷ '+LTR(fixed(s.near/100,2))+' m = '+Df(100/s.want,2)+' − '+Df(100/s.near,2)+'. The far end of the band is 1 ÷ the add, which is why the room goes soft.',
          'الإضافة هي الفرق بين القدرتين: 1 ÷ '+LTR(fixed(s.want/100,2))+' م − 1 ÷ '+LTR(fixed(s.near/100,2))+' م = '+Df(100/s.want,2)+' − '+Df(100/s.near,2)+'. وآخر المدى هو 1 ÷ الإضافة، وعشان كده الأوضة بتضبب.'))
      + kpis([
        [T('Add needed','الإضافة المطلوبة'), Dtxt(add,2), T('for '+fmt(s.want,0)+' cm','لـ'+fmt(s.want,0)+' سم')],
        [T('Nearest clear','أقرب نقطة واضحة'), cmU(nAdd,0), T('with the add','بالإضافة')],
        [T('Farthest clear','أبعد نقطة واضحة'), isFinite(fAdd)?cmU(fAdd,0):T('no limit','بلا حد'), T('with the add','بالإضافة')],
        [T('Clear band','مدى الوضوح'), isFinite(band)?cmU(band,0):T('open','مفتوح'), T('deep','عمق')]
      ]);
    noteE.textContent = T('With your numbers: 1 ÷ '+LTR(fixed(s.want/100,2))+' = '+Df(100/s.want,2)+' and 1 ÷ '+LTR(fixed(s.near/100,2))+' = '+Df(100/s.near,2)+', so the add is '+Df(add,2)+'. Nearest clear = 1 ÷ ('+LTR(fixed(100/s.near,2))+'+'+LTR(fixed(add,2))+') = '+cmU(nAdd,0)+'. Farthest clear = 100 ÷ '+LTR(fixed(add,2))+' = '+(isFinite(fAdd)?cmU(fAdd,0):T('no limit','بلا حد'))+'. This assumes you see far without correction.',
      'بأرقامك: 1 ÷ '+LTR(fixed(s.want/100,2))+' = '+Df(100/s.want,2)+' و1 ÷ '+LTR(fixed(s.near/100,2))+' = '+Df(100/s.near,2)+'، فالإضافة '+Df(add,2)+'. أقرب نقطة = 1 ÷ ('+LTR(fixed(100/s.near,2))+'+'+LTR(fixed(add,2))+') = '+cmU(nAdd,0)+'. وأبعد نقطة = 100 ÷ '+LTR(fixed(add,2))+' = '+(isFinite(fAdd)?cmU(fAdd,0):T('no limit','بلا حد'))+'. وده مفترض إنك بتشوف البعيد من غير تصحيح.');
    var list=[25,30,35,40,50,60,75,100], er=[];
    list.forEach(function(w){
      var a=addFor(w,s.near); if(a<0) a=0;
      var nn=nearWithAdd(a,s.near), ff=farWithAdd(a);
      er.push([{t:cmU(w,0),hl:Math.abs(w-s.want)<0.01},{t:Dtxt(a,2),n:1},{t:cmU(nn,0),n:1},{t:isFinite(ff)?cmU(ff,0):T('no limit','بلا حد'),n:1}]);
    });
    wrapE.innerHTML = table([T('Read at','القراية على'),T('Add','الإضافة'),T('Nearest clear','أقرب نقطة واضحة'),T('Farthest clear','أبعد نقطة واضحة')],er);
  }

  function renderPair(s){
    var sum=s.D+s.D2, deff=stacked(s.D,s.D2,s.gap), loss=sum-deff, f=focalMm(deff);
    var heavy=loss>0.5;
    outR.innerHTML = verdict(heavy?'v-warn':'v-ok', T('The pair','الاتنين'),
        T(Dtxt(s.D)+' and '+Dtxt(s.D2)+' stacked '+mmU(s.gap,0)+' apart give '+Dtxt(deff)+', not '+Dtxt(sum)+': the gap costs '+Dtxt(loss)+' and the pair focuses at '+mmU(f,0)+'.',
          Dtxt(s.D)+' و'+Dtxt(s.D2)+' ورا بعض بمسافة '+mmU(s.gap,0)+' بيدوا '+Dtxt(deff)+' مش '+Dtxt(sum)+': المسافة بتكلف '+Dtxt(loss)+' والاتنين بيتركزوا على '+mmU(f,0)+'.'),
        T('Effective power = the two powers added − gap in metres × both powers: '+LTR(fmt(s.D,2))+' + '+LTR(fmt(s.D2,2))+' − '+LTR(fmt(s.gap/1000,3))+' × '+LTR(fmt(s.D,2))+' × '+LTR(fmt(s.D2,2))+' = '+LTR(fmt(deff,2))+'. The pair magnifies '+xU(magRelaxed(deff))+' with the eye relaxed.',
          'القدرة الفعلية = القدرتين مجموعين − المسافة بالمتر × القدرتين: '+LTR(fmt(s.D,2))+' + '+LTR(fmt(s.D2,2))+' − '+LTR(fmt(s.gap/1000,3))+' × '+LTR(fmt(s.D,2))+' × '+LTR(fmt(s.D2,2))+' = '+LTR(fmt(deff,2))+'. والاتنين بيكبّروا '+xU(magRelaxed(deff))+' والعين مرتاحة.'))
      + kpis([
        [T('Stacked power','القدرة المجموعة'), Dtxt(deff), T('over '+fmt(s.gap,0)+' mm','على '+fmt(s.gap,0)+' مم')],
        [T('Plain sum','المجموع الصافي'), Dtxt(sum), T('touching','لازقين')],
        [T('Focal length','البعد البؤري'), mmU(f,0), T('of the pair','للاتنين')],
        [T('Lost to the gap','اللي راح بالمسافة'), Dtxt(loss), T('dioptres','ديوبتر')]
      ]);
    noteR.textContent = T('With your numbers: '+LTR(fmt(s.D,2))+' + '+LTR(fmt(s.D2,2))+' = '+LTR(fmt(sum,2))+', and the gap costs '+LTR(fmt(s.gap/1000,3))+' × '+LTR(fmt(s.D,2))+' × '+LTR(fmt(s.D2,2))+' = '+LTR(fmt(loss,2))+', so the pair is '+LTR(fmt(deff,2))+' D and focuses at '+LTR(fmt(f,0))+' mm.',
      'بأرقامك: '+LTR(fmt(s.D,2))+' + '+LTR(fmt(s.D2,2))+' = '+LTR(fmt(sum,2))+'، والمسافة بتكلف '+LTR(fmt(s.gap/1000,3))+' × '+LTR(fmt(s.D,2))+' × '+LTR(fmt(s.D2,2))+' = '+LTR(fmt(loss,2))+'، فالاتنين '+LTR(fmt(deff,2))+' ديوبتر وبيتركزوا على '+LTR(fmt(f,0))+' مم.');
    var list=[0,5,10,20,40,80], pr=[];
    list.forEach(function(g){
      var d=stacked(s.D,s.D2,g);
      pr.push([{t:mmU(g,0),hl:Math.abs(g-s.gap)<0.01},{t:Dtxt(d),n:1},{t:mmU(focalMm(d),0),n:1},{t:xU(magRelaxed(d)),n:1}]);
    });
    wrapR.innerHTML = table([T('Gap','المسافة'),T('Stacked power','القدرة المجموعة'),T('Focal length','البعد البؤري'),T('Looks bigger','التكبير')],pr);
  }

  function render(){
    var s=read();
    renderLens(s); renderEye(s); renderPair(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['lens','eye','pair'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elP,elN,elW,elP2,elG].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['lens','eye','pair'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
