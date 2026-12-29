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
  function q(v,d){ var s=fmt(v,d); return L()==='ar'?ISOc+s+ISOE:s; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?2:d); }
  function mmU(v,d){ return uv(v, T('mm','مم'), d==null?0:d); }
  function mU(v,d){ return uv(v, T('m','م'), d==null?0:d); }
  function m2U(v,d){ return ISOc+fixed(v,d==null?4:d)+' '+T('m²','م²')+ISOE; }
  function LTR(x){ return '\u2066'+x+'\u2069'; }

  /*MATH-START*/
  function capMm(dist){ return dist*1000/300; }
  function strokeMm(cap){ return cap/5; }
  function advanceMm(cap){ return 0.65*cap; }
  function wordMm(letters, cap){ return letters*advanceMm(cap); }
  function panelW(word, margin){ return word+2*margin; }
  function panelH(cap){ return 1.6*cap; }
  function areaM2(w, h){ return w*h/1e6; }
  function charsPerLine(wall, margin, cap){ var usable=wall-2*margin; var adv=advanceMm(cap); return adv>0 && usable>0 ? Math.floor(usable/adv) : 0; }
  function linesNeeded(chars, per){ return per>0 ? Math.ceil(chars/per) : 0; }
  function blockH(lines, cap, margin){ return lines>0 ? 2*margin + lines*cap + (lines-1)*0.5*cap : 0; }
  /*MATH-END*/

  var elD=document.getElementById('dist'), elL=document.getElementById('letters'), elM=document.getElementById('margin');
  var elV=document.getElementById('vprice'), elWa=document.getElementById('waste');
  var elW=document.getElementById('wall'), elC=document.getElementById('chars');
  var outL=document.getElementById('out-letter'), noteL=document.getElementById('note-letter'), wrapL=document.getElementById('wrap-letter');
  var outS=document.getElementById('out-sign'), noteS=document.getElementById('note-sign'), wrapS=document.getElementById('wrap-sign');
  var outW=document.getElementById('out-wall'), noteW=document.getElementById('note-wall'), wrapW=document.getElementById('wrap-wall');
  var state={tab:'letter'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {dist:Math.round(n(elD,30,1,500)), letters:Math.round(n(elL,6,1,40)), margin:Math.round(n(elM,100,0,1000)),
      vprice:n(elV,900,10,100000), waste:Math.round(n(elWa,15,0,60)),
      wall:Math.round(n(elW,3000,200,20000)), chars:Math.round(n(elC,24,1,400))};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderLetter(s){
    var cap=capMm(s.dist), stroke=strokeMm(cap), word=wordMm(s.letters,cap);
    var small=cap<50;
    outL.innerHTML = verdict(small?'v-warn':'v-ok', T('The letter','الحرف'),
        T('Read from '+mU(s.dist,0)+', a letter needs '+mmU(cap,0)+' of cap height, a stroke of '+mmU(stroke,0)+', and '+q(s.letters,0)+' of them run '+mmU(word,0)+' wide.',
          'عشان تتقرا من '+mU(s.dist,0)+'، الحرف محتاج '+mmU(cap,0)+' طول، وقلم '+mmU(stroke,0)+'، و'+q(s.letters,0)+' حروف بيمشوا '+mmU(word,0)+' عرض.'),
        T('The rule is 1 mm of cap height for every 3 m, so the distance in metres × 1,000 ÷ 300. The stroke is a fifth of the height, and the word width follows from the letters, which is what the next tab prices.',
          'القاعدة ملليمتر لكل 3 متر، يعني المسافة بالمتر × 1,000 ÷ 300. والقلم خُمس الطول، وعرض الكلمة بيطلع من الحروف، واللي التاب اللي بعده بيسعّره.'))
      + kpis([
        [T('Cap height','طول الحرف'), mmU(cap,0), T('the rule gives','القاعدة بتدي')],
        [T('Stroke','القلم'), mmU(stroke,0), T('a fifth of it','خُمسه')],
        [T('The word','الكلمة'), mmU(word,0), T('wide','عرض')],
        [T('Read from','تتقرا من'), mU(s.dist,0), T('away','بعيد')]
      ]);
    noteL.textContent = T('With your numbers: '+q(s.dist,0)+' m × 1,000 ÷ 300 = '+LTR(fixed(cap,1))+' mm. Stroke = '+LTR(fixed(cap,1))+' ÷ 5 = '+LTR(fixed(stroke,1))+' mm. Word = '+q(s.letters,0)+' × 0.65 × '+LTR(fixed(cap,1))+' = '+LTR(fixed(word,0))+' mm.',
      'بأرقامك: '+q(s.dist,0)+' متر × 1,000 ÷ 300 = '+LTR(fixed(cap,1))+' مم. والقلم = '+LTR(fixed(cap,1))+' ÷ 5 = '+LTR(fixed(stroke,1))+' مم. والكلمة = '+q(s.letters,0)+' × 0.65 × '+LTR(fixed(cap,1))+' = '+LTR(fixed(word,0))+' مم.');
    var list=[10,20,30,50,75,100,150], lr=[];
    list.forEach(function(d){
      var c=capMm(d);
      lr.push([{t:mU(d,0),hl:Math.abs(d-s.dist)<0.01},{t:mmU(c,0),n:1},{t:mmU(strokeMm(c),0),n:1},{t:mmU(wordMm(s.letters,c),0),n:1}]);
    });
    wrapL.innerHTML = table([T('Read from','تتقرا من'),T('Cap height','طول الحرف'),T('Stroke','القلم'),T('The word','الكلمة')],lr);
  }

  function renderSign(s){
    var cap=capMm(s.dist), word=wordMm(s.letters,cap), pw=panelW(word,s.margin), ph=panelH(cap);
    var area=areaM2(pw,ph), vinyl=area*(1+s.waste/100), cost=vinyl*s.vprice;
    var big=area>0.5;
    outS.innerHTML = verdict(big?'v-warn':'v-ok', T('The sign','اللافتة'),
        T('The panel is '+mmU(pw,0)+' × '+mmU(ph,0)+', which is '+m2U(area)+', and '+pc(s.waste,0)+' waste makes it '+m2U(vinyl)+' of vinyl: '+money(cost)+' at '+money(s.vprice,0)+' a square metre.',
          'اللوح '+mmU(pw,0)+' × '+mmU(ph,0)+'، يعني '+m2U(area)+'، و'+pc(s.waste,0)+' هدر تخليه '+m2U(vinyl)+' فينيل: '+money(cost)+' على '+money(s.vprice,0)+' في المتر المربع.'),
        T('The word is '+mmU(word,0)+' and the margin adds '+mmU(s.margin,0)+' on each side. The depth is 1.6 times the cap height, because a line needs air above and below it. The vinyl is the panel plus the cutting waste, and this is material only.',
          'الكلمة '+mmU(word,0)+' والهامش بيزود '+mmU(s.margin,0)+' على كل جنب. والعمق 1.6 × طول الحرف، لأن السطر محتاج هوا فوقه وتحته. والفينيل هو اللوح + هدر القص، وده خامة بس.'))
      + kpis([
        [T('Panel','اللوح'), mmU(pw,0)+' × '+mmU(ph,0), T('width × depth','عرض × عمق')],
        [T('Panel area','مساحة اللوح'), m2U(area), T('of a square metre','من المتر المربع')],
        [T('Vinyl to cut','الفينيل المطلوب'), m2U(vinyl), T('with waste','بالهدر')],
        [T('Material','الخامة'), money(cost), T('vinyl only','فينيل بس')]
      ]);
    noteS.textContent = T('With your numbers: word = '+LTR(fixed(word,0))+' mm, panel = ('+LTR(fixed(word,0))+' + 2 × '+q(s.margin,0)+') × (1.6 × '+LTR(fixed(cap,1))+') = '+LTR(fixed(pw,0))+' × '+LTR(fixed(ph,1))+' mm. Area = '+LTR(fixed(pw,0))+' × '+LTR(fixed(ph,1))+' ÷ 1,000,000 = '+LTR(fixed(area,4))+' m². Vinyl = '+LTR(fixed(area,4))+' × '+LTR(fixed(1+s.waste/100,2))+' = '+LTR(fixed(vinyl,4))+' m². Cost = '+LTR(fixed(vinyl,4))+' × '+LTR(fixed(s.vprice,0))+' = '+LTR(fixed(cost,2))+'.',
      'بأرقامك: الكلمة = '+LTR(fixed(word,0))+' مم، واللوح = ('+LTR(fixed(word,0))+' + 2 × '+q(s.margin,0)+') × (1.6 × '+LTR(fixed(cap,1))+') = '+LTR(fixed(pw,0))+' × '+LTR(fixed(ph,1))+' مم. والمساحة = '+LTR(fixed(pw,0))+' × '+LTR(fixed(ph,1))+' ÷ 1,000,000 = '+LTR(fixed(area,4))+' م². والفينيل = '+LTR(fixed(area,4))+' × '+LTR(fixed(1+s.waste/100,2))+' = '+LTR(fixed(vinyl,4))+' م². والتكلفة = '+LTR(fixed(vinyl,4))+' × '+LTR(fixed(s.vprice,0))+' = '+LTR(fixed(cost,2))+'.');
    var list=[3,4,6,8,10,12], sr=[];
    list.forEach(function(n){
      var wd=wordMm(n,cap), p=panelW(wd,s.margin), a=areaM2(p,ph), v=a*(1+s.waste/100);
      sr.push([{t:q(n,0),hl:Math.abs(n-s.letters)<0.01},{t:mmU(wd,0),n:1},{t:mmU(p,0),n:1},{t:m2U(a),n:1},{t:m2U(v),n:1},{t:money(v*s.vprice),n:1}]);
    });
    wrapS.innerHTML = table([T('Letters','الحروف'),T('Word','الكلمة'),T('Panel width','عرض اللوح'),T('Area','المساحة'),T('Vinyl','الفينيل'),T('Cost','التكلفة')],sr);
  }

  function renderWall(s){
    var cap=capMm(s.dist), per=charsPerLine(s.wall,s.margin,cap), lines=linesNeeded(s.chars,per);
    var bh=blockH(lines,cap,s.margin), fits=lines>0 && lines<=2;
    outW.innerHTML = verdict(fits?'v-ok':'v-warn', T('The wall','الحيطة'),
        T('A '+mmU(s.wall,0)+' wall holds '+q(per,0)+' characters a line at this size, so '+q(s.chars,0)+' characters '+(lines===1?'fit on one line':(lines===0?'do not fit at all':'need '+q(lines,0)+' lines'))+' and a block '+mmU(bh,0)+' tall.',
          'حيطة '+mmU(s.wall,0)+' بتاخد '+q(per,0)+' حرف في السطر على المقاس ده، فـ'+q(s.chars,0)+' حرف '+(lines===1?'يدخلوا في سطر واحد':(lines===0?'مش داخلين خالص':'محتاجين '+q(lines,0)+' سطور'))+' والبلوك '+mmU(bh,0)+' طول.'),
        T('The margin comes off both ends first, and each letter takes '+mmU(advanceMm(cap),0)+'. Every line adds the cap height plus half of it for the gap, which is why three lines on a fascia is a warning sign and not a layout.',
          'الهامش بيتشال من الطرفين الأول، وكل حرف بياخد '+mmU(advanceMm(cap),0)+'. وكل سطر بيضيف طول الحرف ونصه للفراغ، وعشان كده تلات سطور على واجهة إنذار مش تقسيم.'))
      + kpis([
        [T('Characters a line','حروف في السطر'), q(per,0), T('at this size','على المقاس ده')],
        [T('Lines','السطور'), q(lines,0), T('needed','مطلوبة')],
        [T('Block height','طول البلوك'), mmU(bh,0), T('with margins','بالهوامش')],
        [T('Wall','الحيطة'), mmU(s.wall,0), T('to fill','تتملا')]
      ]);
    noteW.textContent = T('With your numbers: usable width = '+q(s.wall,0)+' − 2 × '+q(s.margin,0)+' = '+LTR(fixed(s.wall-2*s.margin,0))+' mm. Characters a line = '+LTR(fixed(s.wall-2*s.margin,0))+' ÷ '+LTR(fixed(advanceMm(cap),1))+' = '+LTR(fixed(per,0))+'. Lines = '+q(s.chars,0)+' ÷ '+LTR(fixed(per,0))+' = '+LTR(fixed(lines,0))+'. Block = 2 × '+q(s.margin,0)+' + '+LTR(fixed(lines,0))+' × '+LTR(fixed(cap,1))+' + '+LTR(fixed(Math.max(0,lines-1),0))+' × '+LTR(fixed(cap*0.5,1))+' = '+LTR(fixed(bh,0))+' mm.',
      'بأرقامك: العرض المتاح = '+q(s.wall,0)+' − 2 × '+q(s.margin,0)+' = '+LTR(fixed(s.wall-2*s.margin,0))+' مم. والحروف في السطر = '+LTR(fixed(s.wall-2*s.margin,0))+' ÷ '+LTR(fixed(advanceMm(cap),1))+' = '+LTR(fixed(per,0))+'. والسطور = '+q(s.chars,0)+' ÷ '+LTR(fixed(per,0))+' = '+LTR(fixed(lines,0))+'. والبلوك = 2 × '+q(s.margin,0)+' + '+LTR(fixed(lines,0))+' × '+LTR(fixed(cap,1))+' + '+LTR(fixed(Math.max(0,lines-1),0))+' × '+LTR(fixed(cap*0.5,1))+' = '+LTR(fixed(bh,0))+' مم.');
    var list=[1000,1500,2000,3000,4000,6000], wr=[];
    list.forEach(function(w){
      var p=charsPerLine(w,s.margin,cap), ln=linesNeeded(s.chars,p);
      wr.push([{t:mmU(w,0),hl:Math.abs(w-s.wall)<0.01},{t:q(p,0),n:1},{t:q(ln,0),n:1},{t:mmU(blockH(ln,cap,s.margin),0),n:1}]);
    });
    wrapW.innerHTML = table([T('Wall','الحيطة'),T('Characters a line','حروف في السطر'),T('Lines','السطور'),T('Block height','طول البلوك')],wr);
  }

  function render(){
    var s=read();
    renderLetter(s); renderSign(s); renderWall(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['letter','sign','wall'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elD,elL,elM,elV,elWa,elW,elC].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['letter','sign','wall'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
