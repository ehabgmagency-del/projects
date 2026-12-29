(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var SOUND=343;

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
  function vol(v,d){ return uv(v, L()==='ar'?'م³':'m³', d==null?1:d); }
  function area(v,d){ return uv(v, L()==='ar'?'م²':'m²', d==null?1:d); }
  function sab(v,d){ return uv(v, L()==='ar'?'سابين':'sabins', d==null?1:d); }
  function secs(v,d){ return uv(v, L()==='ar'?'ثانية':'seconds', d==null?2:d); }
  function hz(v,d){ return uv(v, L()==='ar'?'هرتز':'Hz', d==null?1:d); }
  function pctu(v,d){ return uv(v,'%',d==null?0:d); }

  /*MATH-START*/
  function volume(l,w,h){ return l*w*h; }
  function floorArea(l,w){ return l*w; }
  function wallArea(l,w,h){ return 2*(l+w)*h; }
  function absorption(l,w,h,af,aw,ac,furn){ return floorArea(l,w)*af + floorArea(l,w)*ac + wallArea(l,w,h)*aw + furn; }
  function rt60(l,w,h,af,aw,ac,furn){ var a=absorption(l,w,h,af,aw,ac,furn); return a>0 ? 0.161*volume(l,w,h)/a : 0; }
  function sabinsFor(l,w,h,target){ return target>0 ? 0.161*volume(l,w,h)/target : 0; }
  function panelsM2(l,w,h,af,aw,ac,furn,target,panelA){
    var extra=sabinsFor(l,w,h,target)-absorption(l,w,h,af,aw,ac,furn);
    return extra>0 && panelA>0 ? extra/panelA : 0;
  }
  function modeFreq(n,dim){ return n*SOUND/(2*dim); }
  function fundamental(l,w,h){ return SOUND/(2*Math.max(l,w,h)); }
  /*MATH-END*/

  var elL=document.getElementById('len'), elW=document.getElementById('wid'), elH=document.getElementById('hgt');
  var elAF=document.getElementById('af'), elAW=document.getElementById('aw'), elAC=document.getElementById('ac'), elFurn=document.getElementById('furn');
  var elTarget=document.getElementById('target'), elPanel=document.getElementById('panel'), elPrice=document.getElementById('price');
  var outE=document.getElementById('out-echo'), noteE=document.getElementById('note-echo'), wrapE=document.getElementById('wrap-echo');
  var outA=document.getElementById('out-add'), noteA=document.getElementById('note-add'), wrapA=document.getElementById('wrap-add');
  var outM=document.getElementById('out-modes'), noteM=document.getElementById('note-modes'), wrapM=document.getElementById('wrap-modes');
  var state={tab:'echo'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      l:n(elL,4,1,30), w:n(elW,3.5,1,30), h:n(elH,2.8,2,8),
      af:n(elAF,0.3,0,1), aw:n(elAW,0.03,0,1), ac:n(elAC,0.05,0,1), furn:n(elFurn,2,0,200),
      target:n(elTarget,0.4,0.15,2), panel:n(elPanel,0.9,0.05,1), price:n(elPrice,350,10,5000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderEcho(s){
    var V=volume(s.l,s.w,s.h), A=absorption(s.l,s.w,s.h,s.af,s.aw,s.ac,s.furn), rt=rt60(s.l,s.w,s.h,s.af,s.aw,s.ac,s.furn);
    var fl=floorArea(s.l,s.w), wl=wallArea(s.l,s.w,s.h);
    var live = rt>0.6, dead = rt<0.35;
    outE.innerHTML = verdict(live?'v-warn':(dead?'v-warn':'v-ok'), T('The echo','الصدى'),
        T('The room holds '+vol(V)+' of air and '+sab(A)+' of absorption, so a sound takes '+secs(rt)+' to fall by 60 dB.',
          'الأوضة فيها '+vol(V)+' هوا و'+sab(A)+' امتصاص، فالصوت بياخد '+secs(rt)+' عشان ينزل 60 ديسيبل.'),
        live
          ? T('That is a live room: speech smears and recordings carry the room. Under about 0.4 s is what a small room sounds like with soft things in it.','دي أوضة صدى عالي: الكلام بيلخبط والتسجيل بيشيل صوت الأوضة. أقل من حوالي 0.4 ثانية هو صوت أوضة صغيرة فيها حاجات طرية.')
          : (dead ? T('That is a dead room: the sound stops almost at once and a voice sounds flat and tiring to hear.','دي أوضة ميتة: الصوت بيقف بسرعة جدًا والصوت بيبان مسطح ومتعب للسمع.')
                  : T('That is in the working range for speech, between about 0.35 and 0.6 s.','دي في المدى العملي للكلام، بين حوالي 0.35 و0.6 ثانية.')))
      + kpis([
        [T('The air','الهوا'), vol(V), T('length × width × height','طول × عرض × ارتفاع')],
        [T('Absorption','الامتصاص'), sab(A), T('every surface plus the furniture','كل سطح زائد الفرش')],
        [T('Echo time','زمن الصدى'), secs(rt), T('to fall 60 dB','لين ينزل 60 ديسيبل')],
        [T('The floor is','الأرضية'), sab(fl*s.af), T('of the '+sab(A),'من '+sab(A))]
      ]);
    noteE.textContent = T('With your numbers: '+q(s.l,2)+' × '+q(s.w,2)+' × '+q(s.h,2)+' = '+vol(V)+'. Floor '+area(fl)+' × '+q(s.af,2)+' = '+sab(fl*s.af)+', ceiling '+area(fl)+' × '+q(s.ac,2)+' = '+sab(fl*s.ac)+', walls '+area(wl)+' × '+q(s.aw,2)+' = '+sab(wl*s.aw)+', plus '+sab(s.furn)+' of furniture. Total '+sab(A)+', and 0.161 × '+q(V,1)+' ÷ '+q(A,2)+' = '+secs(rt)+'.',
      'بأرقامك: '+q(s.l,2)+' × '+q(s.w,2)+' × '+q(s.h,2)+' = '+vol(V)+'. الأرضية '+area(fl)+' × '+q(s.af,2)+' = '+sab(fl*s.af)+'، والسقف '+area(fl)+' × '+q(s.ac,2)+' = '+sab(fl*s.ac)+'، والحيطان '+area(wl)+' × '+q(s.aw,2)+' = '+sab(wl*s.aw)+'، زائد '+sab(s.furn)+' فرش. الإجمالي '+sab(A)+'، و0.161 × '+q(V,1)+' ÷ '+q(A,2)+' = '+secs(rt)+'.');
    wrapE.innerHTML = table([T('Surface','السطح'),T('Area','المساحة'),T('Absorption','معامل الامتصاص'),T('Sabins','سابين')],[
      [{t:T('Floor','الأرضية'),hl:true},{t:area(fl),n:1},{t:q(s.af,2),n:1},{t:sab(fl*s.af),n:1}],
      [{t:T('Ceiling','السقف')},{t:area(fl),n:1},{t:q(s.ac,2),n:1},{t:sab(fl*s.ac),n:1}],
      [{t:T('Walls','الحيطان')},{t:area(wl),n:1},{t:q(s.aw,2),n:1},{t:sab(wl*s.aw),n:1}],
      [{t:T('Furniture and people','الفرش والناس')},{t:'—',n:1},{t:'—',n:1},{t:sab(s.furn),n:1}],
      [{t:T('Total','الإجمالي')},{t:area(fl*2+wl),n:1},{t:'—',n:1},{t:sab(A),n:1}]
    ]);
  }

  function renderAdd(s){
    var V=volume(s.l,s.w,s.h), A=absorption(s.l,s.w,s.h,s.af,s.aw,s.ac,s.furn);
    var need=sabinsFor(s.l,s.w,s.h,s.target), extra=need-A;
    var m2=panelsM2(s.l,s.w,s.h,s.af,s.aw,s.ac,s.furn,s.target,s.panel);
    var cost=m2*s.price, wl=wallArea(s.l,s.w,s.h), cover=wl>0?m2/wl*100:0;
    var done = extra<=0;
    outA.innerHTML = verdict(done?'v-ok':'v-warn', T('What it takes','المطلوب'),
        done
          ? T('The room already absorbs '+sab(A)+', which is more than the '+sab(need)+' a '+secs(s.target,2)+' room needs. Nothing to add.',
              'الأوضة بتمتص '+sab(A)+'، وده أكتر من '+sab(need)+' اللي أوضة بـ '+secs(s.target,2)+' محتاجاها. مفيش حاجة تتضاف.')
          : T('To reach '+secs(s.target,2)+' the room needs '+sab(need)+', so '+sab(extra)+' more, which is '+area(m2)+' of panel at '+q(s.panel,2)+' absorption.',
              'عشان توصل '+secs(s.target,2)+' الأوضة محتاجة '+sab(need)+'، يعني '+sab(extra)+' كمان، وده '+area(m2)+' بانل بامتصاص '+q(s.panel,2)+'.'),
        done
          ? T('Softening the room further will only make it deader.','لو نعّمت الأوضة أكتر هتبقى ميتة أكتر.')
          : T('That is '+pctu(cover)+' of the wall area, and '+money(cost)+' at '+money(s.price)+' a square metre.','ده '+pctu(cover)+' من مساحة الحيطة، و'+money(cost)+' على '+money(s.price)+' للمتر.')
      )
      + kpis([
        [T('Target','المستهدف'), secs(s.target,2), T('what you want','اللي عايزه')],
        [T('Needed','المطلوب'), sab(need), T('for that target','للمستهدف ده')],
        [T('Short by','الناقص'), sab(Math.max(extra,0)), T('absorption to add','امتصاص يتضاف')],
        [T('Panels','البانل'), area(m2), T('costing '+money(cost),'بتكلفة '+money(cost))]
      ]);
    noteA.textContent = T('With your numbers: 0.161 × '+q(V,1)+' ÷ '+q(s.target,2)+' = '+sab(need)+' needed. The room has '+sab(A)+', so '+sab(Math.max(extra,0))+' short. At '+q(s.panel,2)+' absorption a square metre that is '+area(m2)+', and × '+money(s.price)+' = '+money(cost)+'.',
      'بأرقامك: 0.161 × '+q(V,1)+' ÷ '+q(s.target,2)+' = '+sab(need)+' مطلوبة. والأوضة فيها '+sab(A)+'، يعني ناقص '+sab(Math.max(extra,0))+'. وعلى امتصاص '+q(s.panel,2)+' للمتر المربع ده '+area(m2)+'، × '+money(s.price)+' = '+money(cost)+'.');
    var targets=[0.3,0.4,0.5,0.6,0.8], rows=[];
    targets.forEach(function(t){
      var nd=sabinsFor(s.l,s.w,s.h,t), ex=nd-A;
      var pm=panelsM2(s.l,s.w,s.h,s.af,s.aw,s.ac,s.furn,t,s.panel);
      var isCur=Math.abs(t-s.target)<0.001;
      rows.push([{t:secs(t,2),hl:isCur},{t:sab(nd),n:1},{t:sab(Math.max(ex,0)),n:1},{t:area(pm),n:1},{t:money(pm*s.price),n:1}]);
    });
    wrapA.innerHTML = table([T('Target echo','الصدى المستهدف'),T('Absorption needed','الامتصاص المطلوب'),T('Short by','الناقص'),T('Panels','البانل'),T('Cost','التكلفة')],rows);
  }

  function renderModes(s){
    var list=[];
    [['L','length',s.l],['W','width',s.w],['H','height',s.h]].forEach(function(ax){
      [1,2,3].forEach(function(n){ list.push({n:n,axis:ax[0],name:ax[1],f:modeFreq(n,ax[2])}); });
    });
    list.sort(function(a,b){return a.f-b.f;});
    var f1=fundamental(s.l,s.w,s.h);
    var clashes=[];
    for(var i=1;i<list.length;i++){ if(list[i].f-list[i-1].f<3) clashes.push([list[i-1],list[i]]); }
    var gaps=list.map(function(x,i){ return i? x.f-list[i-1].f : null; }).filter(function(x){return x!=null;});
    var minGap=Math.min.apply(null,gaps);
    var axName={L:T('length','الطول'),W:T('width','العرض'),H:T('height','الارتفاع')};
    outM.innerHTML = verdict(clashes.length?'v-warn':'v-ok', T('The modes','الرنّات'),
        T('The lowest note the room sings is '+hz(f1)+', set by the longest side at '+q(Math.max(s.l,s.w,s.h),2)+' m.',
          'أوطى نغمة الأوضة بتغنيها هي '+hz(f1)+'، وبيحددها أطول ضلع عند '+q(Math.max(s.l,s.w,s.h),2)+' متر.'),
        clashes.length
          ? T(q(clashes.length,0)+' pairs of modes land within 3 Hz of each other, and those are the notes that ring louder than the rest.',q(clashes.length,0)+' أزواج رنّات بتقع في حدود 3 هرتز من بعض، ودي النغمات اللي بترن أعلى مرة ونص.')
          : T('None of the nine lowest modes land within 3 Hz of another, so the room has no single boom note. A cube holding the same air would put its three lowest modes on one note.','مفيش رنة من التسعة الأوطى بتقع في حدود 3 هرتز من غيرها، فالأوضة ملهاش نغمة رنين واحدة. ومكعب بنفس كمية الهوا كان هيحط أوطى تلات رنّات على نغمة واحدة.'))
      + kpis([
        [T('Lowest note','أوطى نغمة'), hz(f1), T('the longest side','أطول ضلع')],
        [T('Next one up','اللي بعدها'), hz(list[1].f), axName[list[1].axis]],
        [T('Closest pair','أقرب زوج'), hz(minGap), T('between neighbours','بين الرنّات')],
        [T('Clashes','خبطات'), q(clashes.length,0), T('within 3 Hz','في حدود 3 هرتز')]
      ]);
    noteM.textContent = T('With your numbers: a mode is '+q(SOUND,0)+' ÷ (2 × the side) × the mode number. The length gives '+hz(modeFreq(1,s.l))+' and '+hz(modeFreq(2,s.l))+', the width gives '+hz(modeFreq(1,s.w))+' and '+hz(modeFreq(2,s.w))+', the height gives '+hz(modeFreq(1,s.h))+' and '+hz(modeFreq(2,s.h))+'.',
      'بأرقامك: الرنة = '+q(SOUND,0)+' ÷ (2 × الضلع) × رقم الرنة. الطول بيدي '+hz(modeFreq(1,s.l))+' و'+hz(modeFreq(2,s.l))+', والعرض بيدي '+hz(modeFreq(1,s.w))+' و'+hz(modeFreq(2,s.w))+', والارتفاع بيدي '+hz(modeFreq(1,s.h))+' و'+hz(modeFreq(2,s.h))+'.');
    var rows=list.map(function(x,i){
      var gap = i? x.f-list[i-1].f : null;
      return [{t:hz(x.f),hl: i===0},{t:axName[x.axis],n:1},{t:q(x.n,0),n:1},{t:gap==null?'—':hz(gap),n:1},{t:(gap!=null&&gap<3)?T('clash','خبطة'):'—',n:1}];
    });
    wrapM.innerHTML = table([T('Frequency','التردد'),T('Which side','أنهي ضلع'),T('Mode','رقم الرنة'),T('Gap from the one below','الفرق عن اللي تحتها'),T('Clash','خبطة')],rows);
  }

  function render(){
    var s=read();
    renderEcho(s); renderAdd(s); renderModes(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['echo','add','modes'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elL,elW,elH,elAF,elAW,elAC,elFurn,elTarget,elPanel,elPrice].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['echo','add','modes'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
