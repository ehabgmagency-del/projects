(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var SEAM=3, TOP=15, BOTTOM=20;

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
  function cm(v,d){ return uv(v, L()==='ar'?'سم':'cm', d==null?0:d); }
  function mt(v,d){ return uv(v, L()==='ar'?'متر':'m', d==null?2:d); }
  function widthsN(v){ return uv(v, L()==='ar'?'عرض':'widths', 0); }

  /*MATH-START*/
  function finishedWidth(ww,full){ return ww*full; }
  function usableWidth(fw){ return Math.max(20, fw-2*SEAM); }
  function widthsNeeded(ww,full,fw){ return Math.max(1, Math.ceil(finishedWidth(ww,full)/usableWidth(fw)-1e-9)); }
  function plainCut(drop){ return drop+TOP+BOTTOM; }
  function cutLength(drop,rep){ var base=plainCut(drop); if(!rep||rep<=0) return base; return Math.ceil(base/rep-1e-9)*rep; }
  function metres(widths,cut){ return widths*cut/100; }
  function costOf(metres,price){ return metres*price; }
  /*MATH-END*/

  var wwEl=document.getElementById('ww'), dropEl=document.getElementById('drop'), fullEl=document.getElementById('full');
  var fwEl=document.getElementById('fw'), repEl=document.getElementById('rep'), priceEl=document.getElementById('price');
  var outF=document.getElementById('out-fabric'), noteF=document.getElementById('note-fabric'), wrapF=document.getElementById('wrap-fabric');
  var outP=document.getElementById('out-pattern'), noteP=document.getElementById('note-pattern'), wrapP=document.getElementById('wrap-pattern');
  var outU=document.getElementById('out-full'), noteU=document.getElementById('note-full'), wrapU=document.getElementById('wrap-full');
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
      ww:n(wwEl,200,40,600), drop:n(dropEl,240,40,400), full:n(fullEl,2.5,1,4),
      fw:n(fwEl,140,80,320), rep:n(repEl,32,0,120), price:n(priceEl,250,10,5000)
    };
  }

  function renderFabric(){
    var d=read();
    var widths=widthsNeeded(d.ww,d.full,d.fw);
    var cut=cutLength(d.drop,d.rep);
    var plain=plainCut(d.drop);
    var m=metres(widths,cut);
    var cost=costOf(m,d.price);
    var extra=widths*cut-widths*plain;
    outF.innerHTML=verdict('v-ok',T('FABRIC','القماش'),
      T(widthsN(widths)+' of '+cm(cut,0)+', which is '+mt(m)+' of fabric and '+money(cost)+'.',
        q(widths,0)+' عرض بطول '+cm(cut,0)+'، يعني '+mt(m)+' قماش بـ'+money(cost)+'.'),
      T('The window is '+cm(d.ww,0)+' wide and you want it '+q(d.full,1)+' times full, so the curtain is '+cm(finishedWidth(d.ww,d.full),0)+' across, and the fabric gives '+cm(usableWidth(d.fw),0)+' of that per width.',
        'الشباك عرضه '+cm(d.ww,0)+' وعايزه '+q(d.full,1)+' ضعف، فالستارة عرضها '+cm(finishedWidth(d.ww,d.full),0)+'، والقماش بيدي '+cm(usableWidth(d.fw),0)+' لكل عرض.'))+
      kpis([
        [T('Widths','العروض'), uv(widths,'',0)],
        [T('Cut each','طول القص'), cm(cut,0)],
        [T('Fabric','القماش'), mt(m)],
        [T('Cost','التكلفة'), money(cost)]
      ]);
    noteF.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.ww,0)+' cm × '+fmt(d.full,1)+' = '+fmt(finishedWidth(d.ww,d.full),0)+' cm across. '+fmt(d.fw,0)+' cm of fabric minus '+fmt(2*SEAM,0)+' cm of side seams gives '+fmt(usableWidth(d.fw),0)+' cm a width, so '+fmt(finishedWidth(d.ww,d.full),0)+' ÷ '+fmt(usableWidth(d.fw),0)+' = '+fmt(finishedWidth(d.ww,d.full)/usableWidth(d.fw),2)+', rounded up to '+fmt(widths,0)+'. Each width is '+fmt(d.drop,0)+' drop + '+fmt(TOP,0)+' top + '+fmt(BOTTOM,0)+' bottom = '+fmt(plain,0)+' cm, and with the pattern it is cut at '+fmt(cut,0)+' cm. '+fmt(widths,0)+' × '+fmt(cut,0)+' cm = '+fmt(m,2)+' m.',
        q(d.ww,0)+' سم × '+q(d.full,1)+' = '+q(finishedWidth(d.ww,d.full),0)+' سم عرض. القماش '+q(d.fw,0)+' سم ناقص '+q(2*SEAM,0)+' سم خياطة جناب = '+q(usableWidth(d.fw),0)+' سم للعرض، فـ'+q(finishedWidth(d.ww,d.full),0)+' ÷ '+q(usableWidth(d.fw),0)+' = '+q(finishedWidth(d.ww,d.full)/usableWidth(d.fw),2)+'، مقرّب لفوق '+q(widths,0)+'. كل عرض '+q(d.drop,0)+' طول + '+q(TOP,0)+' فوق + '+q(BOTTOM,0)+' تحت = '+q(plain,0)+' سم، ومع الرسمة بيتقص على '+q(cut,0)+' سم. '+q(widths,0)+' × '+q(cut,0)+' سم = '+q(m,2)+' متر.');
    var rows=[100,150,200,250,300,350,400].map(function(w){
      var wn=widthsNeeded(w,d.full,d.fw), m2=metres(wn,cut);
      var mark=Math.abs(w-d.ww)<0.5?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(w,0)+'</td><td class="n">'+q(finishedWidth(w,d.full),0)+'</td><td class="n">'+q(wn,0)+'</td><td class="n">'+q(m2,2)+'</td><td class="n">'+q(costOf(m2,d.price),0)+'</td></tr>';
    }).join('');
    wrapF.innerHTML='<table class="tbl"><thead><tr><th>'+T('Window (cm)','الشباك (سم)')+'</th><th>'+T('Curtain (cm)','الستارة (سم)')+'</th><th>'+T('Widths','العروض')+'</th><th>'+T('Fabric (m)','القماش (م)')+'</th><th>'+T('Cost','التكلفة')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same drop, fullness and fabric, on windows from one metre to four. Watch the widths jump: a window that grows ten centimetres can need a whole extra width, because widths are counted in whole pieces and the fourth one is not half price.','نفس الطول والكرمشة والقماش، على شبابيك من متر لأربعة. بص على العروض وهي بتنط: شباك بيكبر عشرة سنتي ممكن يطلب عرض كامل زيادة، لأن العروض بتتحسب قطع كاملة والرابع مش بنص السعر.')+'</p>';
  }

  function renderPattern(){
    var d=read();
    var widths=widthsNeeded(d.ww,d.full,d.fw);
    var plain=plainCut(d.drop);
    var cut=cutLength(d.drop,d.rep);
    var mPlain=metres(widths,plain), mCut=metres(widths,cut);
    var extraM=mCut-mPlain, extraCost=extraM*d.price;
    var cls = d.rep<=0?'v-ok':(extraCost<=0.15*costOf(mPlain,d.price)?'v-ok':'v-warn');
    outP.innerHTML=verdict(cls,T('PATTERN','الرسمة'),
      d.rep>0 ? T('The repeat takes the cut from '+cm(plain,0)+' to '+cm(cut,0)+', so it adds '+mt(extraM)+' and '+money(extraCost)+'.',
                  'التكرار بيرفع القص من '+cm(plain,0)+' لـ'+cm(cut,0)+'، فبيزوّد '+mt(extraM)+' و'+money(extraCost)+'.')
              : T('A plain fabric has no repeat, so each width is cut at exactly '+cm(cut,0)+'.','القماش السادة مفيهوش تكرار، فكل عرض بيتقص على '+cm(cut,0)+' بالظبط.'),
      T('You need '+widthsN(widths)+', and '+q(widths,0)+' × '+cm(cut-plain,0)+' cm of that is the pattern.',
        'محتاج '+q(widths,0)+' عرض، ومنهم '+q(widths,0)+' × '+cm(cut-plain,0)+' ضاعوا على الرسمة.'))+
      kpis([
        [T('Plain cut','قص بدون رسمة'), cm(plain,0)],
        [T('Cut with it','القص مع الرسمة'), cm(cut,0)],
        [T('Extra fabric','قماش زيادة'), mt(extraM)],
        [T('Extra cost','تكلفة زيادة'), money(extraCost)]
      ]);
    noteP.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      (d.rep>0 ?
        T('The drop plus the hems is '+fmt(plain,0)+' cm. On a '+fmt(d.rep,0)+' cm repeat that is '+fmt(plain/d.rep,2)+' repeats, so the shop cuts '+fmt(Math.ceil(plain/d.rep),0)+' repeats = '+fmt(cut,0)+' cm. '+fmt(widths,0)+' × '+fmt(cut-plain,0)+' cm = '+fmt(extraM,2)+' m extra.',
          'الطول مع الهدمات '+q(plain,0)+' سم. على تكرار '+q(d.rep,0)+' سم يعني '+q(plain/d.rep,2)+' تكرار، فالمحل بيقص '+q(Math.ceil(plain/d.rep),0)+' تكرار = '+q(cut,0)+' سم. '+q(widths,0)+' × '+q(cut-plain,0)+' سم = '+q(extraM,2)+' متر زيادة.')
        :
        T('The drop plus the hems is '+fmt(plain,0)+' cm, and a plain fabric is cut at exactly that: no extra metres, no extra cost.',
          'الطول مع الهدمات '+q(plain,0)+' سم، والقماش السادة بيتقص على كده بالظبط: مفيش متر زيادة ولا تكلفة زيادة.'));
    var rows=[0,8,16,24,32,45,64,90].map(function(r){
      var c2=cutLength(d.drop,r), m2=metres(widths,c2);
      var mark=Math.abs(r-d.rep)<0.5?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(r,0)+'</td><td class="n">'+q(c2,0)+'</td><td class="n">'+q(m2,2)+'</td><td class="n">'+q(costOf(m2,d.price),0)+'</td></tr>';
    }).join('');
    wrapP.innerHTML='<table class="tbl"><thead><tr><th>'+T('Repeat (cm)','التكرار (سم)')+'</th><th>'+T('Cut (cm)','القص (سم)')+'</th><th>'+T('Fabric (m)','القماش (م)')+'</th><th>'+T('Cost','التكلفة')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('Zero is a plain fabric. Notice that the cut is a step, not a slope: a bigger repeat only costs you when it pushes the cut past the drop, and a repeat that divides the drop neatly costs nothing at all.','الصفر يعني قماش سادة. لاحظ إن القص بيمشي درجات مش خط: التكرار الأكبر بيغلى بس لما يعدّي الطول، والتكرار اللي بيقسم الطول بالظبط مش بيكلف حاجة.')+'</p>';
  }

  function renderFull(){
    var d=read();
    var cut=cutLength(d.drop,d.rep);
    var widths=widthsNeeded(d.ww,d.full,d.fw);
    var m=metres(widths,cut);
    var cost=costOf(m,d.price);
    var flatW=widthsNeeded(d.ww,1.5,d.fw);
    var flatM=metres(flatW,cut);
    outU.innerHTML=verdict('v-ok',T('FULLNESS','الكرمشة'),
      T('At '+q(d.full,1)+' times full this window takes '+widthsN(widths)+', '+mt(m)+' and '+money(cost)+'.',
        'على '+q(d.full,1)+' ضعف الشباك ده بياخد '+q(widths,0)+' عرض، '+mt(m)+' و'+money(cost)+'.'),
      T('At one and a half times it would take '+widthsN(flatW)+' and '+mt(flatM)+', so the folds cost you '+mt(m-flatM)+' and '+money((m-flatM)*d.price)+'.',
        'على 1.5 ضعف كان بياخد '+q(flatW,0)+' عرض و'+mt(flatM)+'، يعني التطبيق بيكلفك '+mt(m-flatM)+' و'+money((m-flatM)*d.price)+'.'))+
      kpis([
        [T('Widths','العروض'), uv(widths,'',0)],
        [T('Fabric','القماش'), mt(m)],
        [T('Cost','التكلفة'), money(cost)],
        [T('Folds add','التطبيق بيزوّد'), money((m-flatM)*d.price)]
      ]);
    noteU.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T('The cut stays '+fmt(cut,0)+' cm whatever the fullness, because fullness changes the width and not the drop. What changes is the number of widths: '+fmt(d.ww,0)+' cm of window at '+fmt(d.full,1)+' times is '+fmt(finishedWidth(d.ww,d.full),0)+' cm, and the fabric gives '+fmt(usableWidth(d.fw),0)+' cm a width.',
        'القص بيفضل '+q(cut,0)+' سم مهما كانت الكرمشة، لأن الكرمشة بتغير العرض مش الطول. اللي بيتغير هو عدد العروض: '+q(d.ww,0)+' سم شباك على '+q(d.full,1)+' ضعف = '+q(finishedWidth(d.ww,d.full),0)+' سم، والقماش بيدي '+q(usableWidth(d.fw),0)+' سم للعرض.');
    var rows=[1.5,2,2.5,3,3.5,4].map(function(f){
      var wn=widthsNeeded(d.ww,f,d.fw), m2=metres(wn,cut);
      var mark=Math.abs(f-d.full)<0.05?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(f,1)+'</td><td class="n">'+q(finishedWidth(d.ww,f),0)+'</td><td class="n">'+q(wn,0)+'</td><td class="n">'+q(m2,2)+'</td><td class="n">'+q(costOf(m2,d.price),0)+'</td></tr>';
    }).join('');
    wrapU.innerHTML='<table class="tbl"><thead><tr><th>'+T('Fullness','الكرمشة')+'</th><th>'+T('Across (cm)','العرض (سم)')+'</th><th>'+T('Widths','العروض')+'</th><th>'+T('Fabric (m)','القماش (م)')+'</th><th>'+T('Cost','التكلفة')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same window and the same fabric at six fullnesses. The price does not rise smoothly: it rises when the widths jump, which is why the fullness you pick is a step and not a dial, and why a quote that looks ten percent cheaper can be a curtain that hangs flat.','نفس الشباك ونفس القماش على ست كرمشات. السعر مش بيطلع بالتدريج: بيطلع لما العروض تنط، وعشان كده الكرمشة اللي تختارها درجة مش مفتاح، وعشان كده عرض سعر أرخص 10% ممكن يكون ستارة مفرودة.')+'</p>';
  }

  function render(){
    if(state.tab==='fabric') renderFabric();
    if(state.tab==='pattern') renderPattern();
    if(state.tab==='full') renderFull();
  }
  function show(tab){
    state.tab=tab;
    ['fabric','pattern','full'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [wwEl,dropEl,fullEl,fwEl,repEl,priceEl].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',function(){ render(); });

  var p=new URLSearchParams(location.search);
  var tab=p.get('tab'); show(tab==='pattern'||tab==='full'?tab:'fabric');
})();
