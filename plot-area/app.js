(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';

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
  function mA(v){ var r=Math.round(v); return money(v, Math.abs(v-r)<0.005?0:2); }
  function mU(v,d){ return uv(v, L()==='ar'?'م':'m', d==null?2:d); }
  function m2U(v,d){ return uv(v, L()==='ar'?'م²':'m²', d==null?2:d); }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }

  /*MATH-START*/
  function heron(x,y,z){
    if(!(x>0&&y>0&&z>0)) return 0;
    var s=(x+y+z)/2, v=s*(s-x)*(s-y)*(s-z);
    return v>0 ? Math.sqrt(v) : 0;
  }
  function closes(x,y,z){ return x+y>z && x+z>y && y+z>x; }
  function diagLo(a,b,c,d){ return Math.max(Math.abs(a-b), Math.abs(c-d)); }
  function diagHi(a,b,c,d){ return Math.min(a+b, c+d); }
  function plotArea(a,b,c,d,e){
    if(!closes(a,b,e)||!closes(c,d,e)) return 0;
    return heron(a,b,e)+heron(c,d,e);
  }
  function perimeter(a,b,c,d){ return a+b+c+d; }
  function postsFor(per, spacing){ return spacing>0 ? Math.ceil(per/spacing) : 0; }
  function fenceCost(per, spacing, postCost, perMetre){ return per*perMetre + postsFor(per,spacing)*postCost; }
  /*MATH-END*/

  var elA=document.getElementById('a'), elB=document.getElementById('b'), elC=document.getElementById('c');
  var elD=document.getElementById('d'), elE=document.getElementById('e');
  var elSp=document.getElementById('spacing'), elPost=document.getElementById('post'), elFence=document.getElementById('fence');
  var outP=document.getElementById('out-plot'), noteP=document.getElementById('note-plot'), wrapP=document.getElementById('wrap-plot');
  var outF=document.getElementById('out-fence'), noteF=document.getElementById('note-fence'), wrapF=document.getElementById('wrap-fence');
  var outS=document.getElementById('out-shape'), noteS=document.getElementById('note-shape'), wrapS=document.getElementById('wrap-shape');
  var state={tab:'plot'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      a:n(elA,20,1,2000), b:n(elB,15,1,2000), c:n(elC,18,1,2000), d:n(elD,12,1,2000), e:n(elE,22,0.5,4000),
      sp:n(elSp,3,0.5,50), post:n(elPost,150,0,5000), fence:n(elFence,250,0,5000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderPlot(s){
    var lo=diagLo(s.a,s.b,s.c,s.d), hi=diagHi(s.a,s.b,s.c,s.d);
    var ok=closes(s.a,s.b,s.e)&&closes(s.c,s.d,s.e);
    var area=plotArea(s.a,s.b,s.c,s.d,s.e), per=perimeter(s.a,s.b,s.c,s.d);
    var A1=heron(s.a,s.b,s.e), A2=heron(s.c,s.d,s.e);
    if(!ok){
      outP.innerHTML = verdict('v-bad', T('The plot','الأرض'),
        T('A diagonal of '+mU(s.e)+' does not close these four sides.', 'قطر '+mU(s.e)+' مش بيقفل الأضلاع الأربعة دي.'),
        T('Two triangles only make a plot if each one closes, and here the diagonal has to be more than '+mU(lo)+' and less than '+mU(hi)+'. Outside that the shape is not a quadrilateral and there is no area to give.',
          'المثلثين بيعملوا أرض لو كل واحد فيهم مقفول، وهنا القطر لازم يكون أكبر من '+mU(lo)+' وأقل من '+mU(hi)+'. برة المدى ده الشكل مش رباعي ومفيش مساحة تتحسب.'))
        + kpis([
          [T('Diagonal you gave','القطر اللي دخلته'), mU(s.e), T('does not close','مش بيقفل')],
          [T('Smallest that closes','أصغر قطر يقفل'), mU(lo), T('the two sides apart','الضلعين بعيد عن بعض')],
          [T('Largest that closes','أكبر قطر يقفل'), mU(hi), T('the two sides together','الضلعين مع بعض')],
          [T('Perimeter','المحيط'), mU(per), T('all four sides','الأضلاع الأربعة')]
        ]);
      noteP.textContent = T('With your numbers: the sides '+q(s.a,0)+' and '+q(s.b,0)+' can only meet a diagonal between '+q(Math.abs(s.a-s.b),2)+' and '+q(s.a+s.b,2)+', and the sides '+q(s.c,0)+' and '+q(s.d,0)+' between '+q(Math.abs(s.c-s.d),2)+' and '+q(s.c+s.d,2)+'. Both have to hold, so the range is '+q(lo,2)+' to '+q(hi,2)+'.',
        'بأرقامك: الضلعين '+q(s.a,0)+' و'+q(s.b,0)+' ميقبلوش قطر إلا بين '+q(Math.abs(s.a-s.b),2)+' و'+q(s.a+s.b,2)+'، والضلعين '+q(s.c,0)+' و'+q(s.d,0)+' بين '+q(Math.abs(s.c-s.d),2)+' و'+q(s.c+s.d,2)+'. والاتنين لازم يتحققوا، فالمدى '+q(lo,2)+' لـ'+q(hi,2)+'.');
      wrapP.innerHTML = '';
      return;
    }
    outP.innerHTML = verdict('v-ok', T('The plot','الأرض'),
        T('This plot is '+m2U(area)+' with a perimeter of '+mU(per)+'.',
          'الأرض دي '+m2U(area)+' ومحيطها '+mU(per)+'.'),
        T('The diagonal splits it into two triangles, '+m2U(A1)+' and '+m2U(A2)+', and the area is their sum. That is the only way to get an area from four sides and one diagonal, and it is why the diagonal has to be measured, not guessed.',
          'القطر بيقسمها مثلثين، '+m2U(A1)+' و'+m2U(A2)+'، والمساحة مجموعهم. ودي الطريقة الوحيدة تطلع مساحة من أربع أضلاع وقطر واحد، وعشان كده القطر بيتقاس مش بيتخمن.'))
      + kpis([
        [T('Area','المساحة'), m2U(area), T('two triangles','مثلثين')],
        [T('Perimeter','المحيط'), mU(per), q(s.a,0)+' + '+q(s.b,0)+' + '+q(s.c,0)+' + '+q(s.d,0)],
        [T('Square metres a metre of edge','متر مربع لكل متر محيط'), q(area/per,2), T('how square the plot is','قد إيه الأرض مربعة')],
        [T('A square of the same area','مربع بنفس المساحة'), mU(Math.sqrt(area)), T('a side','الضلع')]
      ]);
    noteP.textContent = T('With your numbers: triangle one has sides '+q(s.a,0)+', '+q(s.b,0)+', '+q(s.e,0)+', so half the perimeter is '+q((s.a+s.b+s.e)/2,2)+' and the area is the square root of '+q((s.a+s.b+s.e)/2,2)+' × '+q((s.a+s.b+s.e)/2-s.a,2)+' × '+q((s.a+s.b+s.e)/2-s.b,2)+' × '+q((s.a+s.b+s.e)/2-s.e,2)+' = '+q(A1,2)+' m². Triangle two is '+q(A2,2)+' m². Total '+q(area,2)+' m².',
      'بأرقامك: المثلث الأول أضلاعه '+q(s.a,0)+' و'+q(s.b,0)+' و'+q(s.e,0)+'، فنص المحيط '+q((s.a+s.b+s.e)/2,2)+' والمساحة جذر ('+q((s.a+s.b+s.e)/2,2)+' × '+q((s.a+s.b+s.e)/2-s.a,2)+' × '+q((s.a+s.b+s.e)/2-s.b,2)+' × '+q((s.a+s.b+s.e)/2-s.e,2)+') = '+q(A1,2)+' م². والمثلث التاني '+q(A2,2)+' م². الإجمالي '+q(area,2)+' م².');
    wrapP.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Side a','الضلع أ'),hl:true},{t:mU(s.a),n:1}],
      [{t:T('Side b','الضلع ب')},{t:mU(s.b),n:1}],
      [{t:T('Side c','الضلع ج')},{t:mU(s.c),n:1}],
      [{t:T('Side d','الضلع د')},{t:mU(s.d),n:1}],
      [{t:T('Diagonal','القطر')},{t:mU(s.e),n:1}],
      [{t:T('First triangle','المثلث الأول')},{t:m2U(A1),n:1}],
      [{t:T('Second triangle','المثلث التاني')},{t:m2U(A2),n:1}],
      [{t:T('Area','المساحة')},{t:m2U(area),n:1}],
      [{t:T('Perimeter','المحيط')},{t:mU(per),n:1}]
    ]);
  }

  function renderFence(s){
    var per=perimeter(s.a,s.b,s.c,s.d), posts=postsFor(per,s.sp);
    var wire=per*s.fence, postMoney=posts*s.post, total=wire+postMoney;
    var area=plotArea(s.a,s.b,s.c,s.d,s.e);
    outF.innerHTML = verdict('v-ok', T('The fence','السور'),
        T(mU(per)+' of edge takes '+q(posts,0)+' posts at '+mU(s.sp)+' apart, which is '+mA(total)+' in all.',
          mU(per)+' محيط بياخدوا '+q(posts,0)+' عمود على '+mU(s.sp)+' بين كل واحد، يعني '+mA(total)+' في الإجمالي.'),
        T('The fence itself is '+mA(wire)+' and the posts '+mA(postMoney)+', which is '+mA(total/per)+' a metre'+(area>0?' and '+mA(total/area)+' a square metre':'')+'. The posts cost more than people expect because you always need one more than the divisions, to close the run.',
          'السور نفسه '+mA(wire)+' والاعمدة '+mA(postMoney)+'، يعني '+mA(total/per)+' للمتر'+(area>0?' و'+mA(total/area)+' للمتر المربع':'')+'. والاعمدة بتكلف أكتر من اللي الناس فاكره لأنك دايماً محتاج عمود زيادة عن عدد الأقسام عشان تقفل الدورة.'))
      + kpis([
        [T('Edge','المحيط'), mU(per), T('the four sides','الأضلاع الأربعة')],
        [T('Posts','الاعمدة'), q(posts,0), T('at '+mU(s.sp)+' apart','كل '+mU(s.sp))],
        [T('Fence and posts','السور والاعمدة'), mA(total), mA(wire)+T(' + ',' + ')+mA(postMoney)],
        [T('A metre of edge','متر المحيط'), mA(total/per), area>0?mA(total/area)+T(' a square metre',' للمتر المربع'):T('per metre','للمتر')]
      ]);
    noteF.textContent = T('With your numbers: '+q(s.a,0)+' + '+q(s.b,0)+' + '+q(s.c,0)+' + '+q(s.d,0)+' = '+q(per,2)+' m. ÷ '+q(s.sp,1)+' = '+q(per/s.sp,2)+', so '+q(posts,0)+' posts. Fence '+q(per,2)+' × '+mA(s.fence)+' = '+mA(wire)+', posts '+q(posts,0)+' × '+mA(s.post)+' = '+mA(postMoney)+', total '+mA(total)+'.',
      'بأرقامك: '+q(s.a,0)+' + '+q(s.b,0)+' + '+q(s.c,0)+' + '+q(s.d,0)+' = '+q(per,2)+' م. ÷ '+q(s.sp,1)+' = '+q(per/s.sp,2)+'، يعني '+q(posts,0)+' عمود. السور '+q(per,2)+' × '+mA(s.fence)+' = '+mA(wire)+'، والاعمدة '+q(posts,0)+' × '+mA(s.post)+' = '+mA(postMoney)+'، الإجمالي '+mA(total)+'.');
    wrapF.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Edge','المحيط'),hl:true},{t:mU(per),n:1}],
      [{t:T('Spacing','المسافة بين الاعمدة')},{t:mU(s.sp),n:1}],
      [{t:T('Posts','الاعمدة')},{t:q(posts,0),n:1}],
      [{t:T('Fence','السور')},{t:mA(wire),n:1}],
      [{t:T('Posts in money','الاعمدة بالفلوس')},{t:mA(postMoney),n:1}],
      [{t:T('Total','الإجمالي')},{t:mA(total),n:1}],
      [{t:T('A metre of edge','متر المحيط')},{t:mA(total/per),n:1}]
    ]);
  }

  function renderShape(s){
    var area=plotArea(s.a,s.b,s.c,s.d,s.e), per=perimeter(s.a,s.b,s.c,s.d);
    if(area<=0){
      outS.innerHTML = verdict('v-bad', T('The shape','الشكل'),
        T('There is no area to compare until the diagonal closes the plot.','مفيش مساحة نقارن بيها غير لما القطر يقفل الأرض.'),
        T('Fix the diagonal and this tab compares your plot with a square and a circle of the same area.','ظبط القطر والتاب ده هيقارن أرضك بمربع ودايرة بنفس المساحة.'));
      noteS.textContent=''; wrapS.innerHTML=''; return;
    }
    var side=Math.sqrt(area), perSq=4*side, costSq=fenceCost(perSq,s.sp,s.post,s.fence);
    var r=Math.sqrt(area/Math.PI), circ=2*Math.PI*r, costC=fenceCost(circ,s.sp,s.post,s.fence);
    var cost=costOf(s,per);
    outS.innerHTML = verdict('v-ok', T('The shape','الشكل'),
        T('A square of the same '+m2U(area)+' would need '+mU(perSq)+' of fence against your '+mU(per)+', and a circle '+mU(circ)+'.',
          'مربع بنفس الـ'+m2U(area)+' كان هياخد '+mU(perSq)+' سور مقابل '+mU(per)+' بتوعك، والدايرة '+mU(circ)+'.'),
        T('A circle is the least edge for an area, a square next, and a long thin plot the most. The difference here is '+mA(cost-costC)+' between your plot and a circle of the same ground: that is what the shape costs you before anyone builds anything.',
          'الدايرة أقل محيط لأي مساحة، والمربع بعدها، والأرض الطويلة الرفيعة أكترهم. والفرق هنا '+mA(cost-costC)+' بين أرضك ودايرة بنفس المساحة: ده اللي شكلك بيكلفه قبل ما حد يبني حاجة.'))
      + kpis([
        [T('Your plot','أرضك'), mU(per), m2U(area)],
        [T('As a square','كمربع'), mU(perSq), mA(costSq)],
        [T('As a circle','كدايرة'), mU(circ), mA(costC)],
        [T('What the shape costs','الشكل بيكلفك'), mA(cost-costC), T('against a circle','مقابل الدايرة')]
      ]);
    noteS.textContent = T('With your numbers: the square side is the square root of '+q(area,2)+' = '+q(side,2)+' m, so '+q(perSq,2)+' m of edge. The circle radius is the square root of '+q(area,2)+' ÷ π = '+q(r,2)+' m, so '+q(circ,2)+' m. Both fenced at the same prices as your plot.',
      'بأرقامك: ضلع المربع جذر '+q(area,2)+' = '+q(side,2)+' م، يعني '+q(perSq,2)+' م محيط. ونصف قطر الدايرة جذر '+q(area,2)+' ÷ π = '+q(r,2)+' م، يعني '+q(circ,2)+' م. والاتنين بسعر السور بتاعك.');
    var rows=[
      [{t:T('Your plot','أرضك'),hl:true},{t:m2U(area),n:1},{t:mU(per),n:1},{t:mA(cost),n:1}],
      [{t:T('A square','مربع')},{t:m2U(area),n:1},{t:mU(perSq),n:1},{t:mA(costSq),n:1}],
      [{t:T('A circle','دايرة')},{t:m2U(area),n:1},{t:mU(circ),n:1},{t:mA(costC),n:1}]
    ];
    wrapS.innerHTML = table([T('Shape','الشكل'),T('Area','المساحة'),T('Edge','المحيط'),T('Fence','السور')],rows);
  }

  function costOf(s,per){ return fenceCost(per,s.sp,s.post,s.fence); }

  function render(){
    var s=read();
    renderPlot(s); renderFence(s); renderShape(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['plot','fence','shape'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elA,elB,elC,elD,elE,elSp,elPost,elFence].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['plot','fence','shape'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
