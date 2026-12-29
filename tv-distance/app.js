(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var ASPECT=Math.sqrt(337), ACUITY=60;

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
  function inch(v,d){ return uv(v, L()==='ar'?'بوصة':'inches', d==null?0:d); }
  function cmu(v,d){ return uv(v, L()==='ar'?'سم':'cm', d==null?1:d); }
  function mt(v,d){ return uv(v, L()==='ar'?'متر':'metres', d==null?2:d); }
  function deg(v,d){ return uv(v, L()==='ar'?'درجة':'degrees', d==null?1:d); }
  function px(v,d){ return uv(v, L()==='ar'?'بكسل':'pixels', d==null?0:d); }

  /*MATH-START*/
  function widthIn(diag){ return diag*16/ASPECT; }
  function heightIn(diag){ return diag*9/ASPECT; }
  function fovDeg(diag, distM){ var w=widthIn(diag)*2.54; return 2*Math.atan((w/2)/(distM*100))*180/Math.PI; }
  function ppd(pixels, diag, distM){ var f=fovDeg(diag,distM); return f>0 ? pixels/f : 0; }
  function distForPpd(pixels, diag, target){ var w=widthIn(diag)*2.54; return (w/2)/Math.tan((pixels/target)*Math.PI/360)/100; }
  function distForFov(diag, fov){ var w=widthIn(diag)*2.54; return (w/2)/Math.tan(fov*Math.PI/360)/100; }
  /*MATH-END*/

  var elDiag=document.getElementById('diag'), elPix=document.getElementById('pix'), elDist=document.getElementById('dist');
  var outS=document.getElementById('out-screen'), noteS=document.getElementById('note-screen'), wrapS=document.getElementById('wrap-screen');
  var outP=document.getElementById('out-pixel'), noteP=document.getElementById('note-pixel'), wrapP=document.getElementById('wrap-pixel');
  var outT=document.getElementById('out-table'), noteT=document.getElementById('note-table'), wrapT=document.getElementById('wrap-table');
  var state={tab:'screen'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return { diag:n(elDiag,55,15,150), pix:n(elPix,3840,480,8640), dist:n(elDist,2.5,0.5,12) };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderScreen(s){
    var w=widthIn(s.diag)*2.54, h=heightIn(s.diag)*2.54, fov=fovDeg(s.diag,s.dist);
    var d40=distForFov(s.diag,40), d30=distForFov(s.diag,30), dAcute=distForPpd(s.pix,s.diag,ACUITY);
    var close = s.dist < dAcute;
    outS.innerHTML = verdict(close?'v-warn':'v-ok', T('The screen','الشاشة'),
        T('A '+inch(s.diag)+' screen is '+cmu(w,0)+' wide and '+cmu(h,0)+' tall, and at '+mt(s.dist)+' it fills '+deg(fov)+' of your view.',
          'شاشة '+inch(s.diag)+' عرضها '+cmu(w,0)+' وطولها '+cmu(h,0)+'، وعلى '+mt(s.dist)+' بتاخد '+deg(fov)+' من مجال نظرك.'),
        T('Cinema seating puts you at '+mt(d40)+' for this size and a mixed living room at '+mt(d30)+'.','جلوس السينما بيحطك على '+mt(d40)+' للمقاس ده، والصالة المختلطة على '+mt(d30)+'.'))
      + kpis([
        [T('Screen width','عرض الشاشة'), cmu(w,0), inch(widthIn(s.diag),0)],
        [T('Screen height','طول الشاشة'), cmu(h,0), inch(heightIn(s.diag),0)],
        [T('Your view fills','بتاخد من نظرك'), deg(fov), T('at '+mt(s.dist),'على '+mt(s.dist))],
        [T('Cinema distance','مسافة السينما'), mt(d40), T('40 degrees of view','40 درجة من النظر')]
      ]);
    noteS.textContent = T('With your numbers: '+q(s.diag,0)+' × 16 ÷ '+q(ASPECT,4)+' = '+q(widthIn(s.diag),2)+' inches wide, × 2.54 = '+q(w,1)+' cm. The view angle is 2 × atan(('+q(w,1)+' ÷ 2) ÷ '+q(s.dist*100,0)+') = '+deg(fov)+'.',
      'بأرقامك: '+q(s.diag,0)+' × 16 ÷ '+q(ASPECT,4)+' = '+q(widthIn(s.diag),2)+' بوصة عرض، × 2.54 = '+q(w,1)+' سم. وزاوية النظر = 2 × atan(('+q(w,1)+' ÷ 2) ÷ '+q(s.dist*100,0)+') = '+deg(fov)+'.');
    wrapS.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Width','العرض'),hl:true},{t:cmu(w,1),n:1}],
      [{t:T('Height','الطول')},{t:cmu(h,1),n:1}],
      [{t:T('Area','المساحة')},{t:uv(w*h/10000,'m²',2),n:1}],
      [{t:T('View at 30 degrees','نظر على 30 درجة')},{t:mt(d30),n:1}],
      [{t:T('View at 40 degrees','نظر على 40 درجة')},{t:mt(d40),n:1}]
    ]);
  }

  function renderPixel(s){
    var p=ppd(s.pix,s.diag,s.dist), p1080=ppd(1920,s.diag,s.dist), p4k=ppd(3840,s.diag,s.dist);
    var dAcute=distForPpd(s.pix,s.diag,ACUITY);
    var sharp = p>=ACUITY;
    outP.innerHTML = verdict(sharp?'v-ok':'v-warn', T('The pixels','البكسلات'),
        T('At '+mt(s.dist)+' you see '+q(p,0)+' pixels per degree, and the eye stops at about '+q(ACUITY,0)+'.',
          'على '+mt(s.dist)+' بتشوف '+q(p,0)+' بكسل في الدرجة، والعين بتقف عند حوالي '+q(ACUITY,0)+'.'),
        sharp
          ? T('So the screen is already sharper than you can see from here: a higher resolution at this distance would be invisible.','يعني الشاشة أدق من اللي عينك تشوفه من هنا: دقة أعلى على المسافة دي مش هتتشاف.')
          : T('So you are close enough to see the pixels: to make this resolution invisible you would sit at '+mt(dAcute)+' or further.','يعني انت قريب كفاية تشوف البكسلات: عشان الدقة دي تختفي تقعد على '+mt(dAcute)+' أو أبعد.'))
      + kpis([
        [T('Pixels per degree','بكسل في الدرجة'), q(p,0), T('at your distance','على مسافتك')],
        [T('1080 would give','1080 بيدي'), q(p1080,0), T('per degree','في الدرجة')],
        [T('4K would give','4K بيدي'), q(p4k,0), T('per degree','في الدرجة')],
        [T('No gain beyond','أبعد من كده مفيش فرق'), mt(dAcute), T('at this resolution','على الدقة دي')]
      ]);
    noteP.textContent = T('With your numbers: '+q(s.pix,0)+' pixels ÷ '+deg(fovDeg(s.diag,s.dist))+' of view = '+q(p,0)+' per degree. The eye resolves about 60 per degree, which for '+q(s.pix,0)+' pixels is a view of '+q(s.pix/ACUITY,0)+' degrees, and that is '+mt(dAcute)+'.',
      'بأرقامك: '+q(s.pix,0)+' بكسل ÷ '+deg(fovDeg(s.diag,s.dist))+' زاوية = '+q(p,0)+' في الدرجة. والعين بتحل حوالي 60 في الدرجة، واللي مع '+q(s.pix,0)+' بكسل معناه زاوية '+q(s.pix/ACUITY,0)+' درجة، وده '+mt(dAcute)+'.');
    var res=[[1920,T('1080p','1080p')],[2560,T('1440p','1440p')],[3840,T('4K','4K')],[7680,T('8K','8K')]], rows=[];
    res.forEach(function(r){
      var pp=ppd(r[0],s.diag,s.dist), dd=distForPpd(r[0],s.diag,ACUITY);
      var isCur=Math.abs(r[0]-s.pix)<1;
      rows.push([{t:r[1],hl:isCur},{t:q(pp,0),n:1},{t:mt(dd),n:1},{t:pp>=ACUITY?T('beyond the eye','أبعد من العين'):T('you can see the pixels','هتشوف البكسلات'),n:1}]);
    });
    wrapP.innerHTML = table([T('Resolution','الدقة'),T('Pixels per degree','بكسل في الدرجة'),T('No gain beyond','أبعد من كده مفيش فرق'),T('At your distance','على مسافتك')],rows);
  }

  function renderTable(s){
    var list=[32,43,50,55,65,75,85], rows=[];
    var best=null, bestGap=Infinity;
    list.forEach(function(d){
      var fov=fovDeg(d,s.dist), p=ppd(s.pix,d,s.dist), dAcute=distForPpd(s.pix,d,ACUITY);
      var isCur=Math.abs(d-s.diag)<0.001;
      rows.push([{t:inch(d),hl:isCur},{t:cmu(widthIn(d)*2.54,0),n:1},{t:deg(fov),n:1},{t:q(p,0),n:1},{t:mt(dAcute),n:1}]);
    });
    var d40=distForFov(s.diag,40);
    outT.innerHTML = verdict('v-ok', T('The sizes','المقاسات'),
        T('From '+mt(s.dist)+' a bigger screen takes more of your view and shows fewer pixels per degree.',
          'من '+mt(s.dist)+' الشاشة الأكبر بتاخد أكتر من نظرك وبتعرض بكسل أقل في الدرجة.'),
        T('For a 40 degree view from where you sit, the screen wants to be about '+inch(2*s.dist*100*Math.tan(20*Math.PI/180)/2.54*ASPECT/16,0)+'.','عشان زاوية 40 درجة من مكانك، الشاشة المفروض تبقى حوالي '+inch(2*s.dist*100*Math.tan(20*Math.PI/180)/2.54*ASPECT/16,0)+'.'))
      + kpis([
        [T('Your screen','شاشتك'), inch(s.diag), T('at '+mt(s.dist),'على '+mt(s.dist))],
        [T('For a 40 degree view','لزاوية 40 درجة'), inch(2*s.dist*100*Math.tan(20*Math.PI/180)/2.54*ASPECT/16,0), T('from '+mt(s.dist),'من '+mt(s.dist))],
        [T('Cinema distance','مسافة السينما'), mt(d40), T('for your size','لمقاسك')],
        [T('The eye stops at','العين بتقف عند'), q(ACUITY,0), T('pixels a degree','بكسل في الدرجة')]
      ]);
    noteT.textContent = T('With your numbers: the distance that gives a 40 degree view is (width ÷ 2) ÷ tan(20°), so a '+cmu(widthIn(s.diag)*2.54,0)+' wide screen needs '+mt(d40)+'. From '+mt(s.dist)+' a 40 degree view needs a screen about '+inch(2*s.dist*100*Math.tan(20*Math.PI/180)/2.54*ASPECT/16,0)+' across the diagonal.',
      'بأرقامك: المسافة اللي بتدي زاوية 40 درجة = (العرض ÷ 2) ÷ tan(20°)، فشاشة عرضها '+cmu(widthIn(s.diag)*2.54,0)+' محتاجة '+mt(d40)+'. ومن '+mt(s.dist)+' الزاوية 40 درجة محتاجة شاشة حوالي '+inch(2*s.dist*100*Math.tan(20*Math.PI/180)/2.54*ASPECT/16,0)+' على القطر.');
    wrapT.innerHTML = table([T('Diagonal','القطر'),T('Width','العرض'),T('View at your distance','الزاوية على مسافتك'),T('Pixels per degree','بكسل في الدرجة'),T('No gain beyond','أبعد من كده مفيش فرق')],rows);
  }

  function render(){
    var s=read();
    renderScreen(s); renderPixel(s); renderTable(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['screen','pixel','table'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elDiag,elPix,elDist].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['screen','pixel','table'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
