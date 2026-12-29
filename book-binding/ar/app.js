(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var TURN=15;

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
  function mmU(v,d){ return uv(v, L()==='ar'?'مم':'mm', d==null?1:d); }
  function pgU(v,d){ return uv(v, L()==='ar'?'صفحة':'pages', d==null?0:d); }
  function shU(v,d){ return uv(v, L()==='ar'?'فرخ':'sheets', d==null?0:d); }
  function m2U(v,d){ return uv(v, L()==='ar'?'م²':'m²', d==null?4:d); }
  function sz(w,h){ return ISOc+fmt(w,0)+' × '+fmt(h,0)+' mm'+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?2:d)+'%'+ISOE; }

  /*MATH-START*/
  function leavesOf(pages){ return pages/2; }
  function sheetsPerBook(pages){ return Math.ceil(pages/4); }
  function sectionsOf(pages, pps){ return Math.ceil(pages/pps); }
  function fullSections(pages, pps){ return Math.floor(pages/pps); }
  function textBlock(leaves, cal){ return leaves*cal; }
  function caseSpine(block, board){ return block + 2*board; }
  function boardW(trimW, sq){ return trimW + 2*sq; }
  function boardH(trimH, sq){ return trimH + 2*sq; }
  function clothPerBook(spine, bw, bh, turn){ return ((2*bw + spine + 2*turn)*(bh + 2*turn))/1000000; }
  function sheetsRun(copies, perBook, waste){ return Math.ceil(copies*perBook*(1+waste/100)); }
  /*MATH-END*/

  var elPages=document.getElementById('pages'), elPps=document.getElementById('pps'), elTrimW=document.getElementById('trimw');
  var elTrimH=document.getElementById('trimh'), elCal=document.getElementById('cal'), elSq=document.getElementById('squares');
  var elBoard=document.getElementById('board'), elSheetP=document.getElementById('sheetprice'), elCoverM=document.getElementById('coverm2');
  var elCopies=document.getElementById('copies'), elWaste=document.getElementById('waste'), elMins=document.getElementById('mins'), elRate=document.getElementById('rate');
  var outS=document.getElementById('out-sigs'), noteS=document.getElementById('note-sigs'), wrapS=document.getElementById('wrap-sigs');
  var outC=document.getElementById('out-case'), noteC=document.getElementById('note-case'), wrapC=document.getElementById('wrap-case');
  var outR=document.getElementById('out-run'), noteR=document.getElementById('note-run'), wrapR=document.getElementById('wrap-run');
  var state={tab:'sigs'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      pages:n(elPages,200,8,2000), pps:n(elPps,16,4,64), trimW:n(elTrimW,148,50,500), trimH:n(elTrimH,210,50,500),
      cal:n(elCal,0.1,0.03,0.5), sq:n(elSq,3,0,12), board:n(elBoard,2,0.5,6),
      sheetP:n(elSheetP,3,0,500), coverM:n(elCoverM,250,0,20000),
      copies:n(elCopies,10,1,5000), waste:n(elWaste,5,0,40), mins:n(elMins,45,0,1000), rate:n(elRate,60,0,2000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var leaves=leavesOf(s.pages), perBook=sheetsPerBook(s.pages);
    var block=textBlock(leaves,s.cal), spine=caseSpine(block,s.board);
    var bw=boardW(s.trimW,s.sq), bh=boardH(s.trimH,s.sq);
    var cloth=clothPerBook(spine,bw,bh,TURN);
    var sheets=sheetsRun(s.copies,perBook,s.waste);
    var paper=sheets*s.sheetP, cover=s.copies*cloth*s.coverM, lab=s.copies*s.mins/60*s.rate;
    var total=paper+cover+lab;
    return {leaves:leaves, perBook:perBook, full:fullSections(s.pages,s.pps), last:s.pages-fullSections(s.pages,s.pps)*s.pps,
      sections:sectionsOf(s.pages,s.pps), block:block, spine:spine, bw:bw, bh:bh, cloth:cloth,
      sheets:sheets, paper:paper, cover:cover, lab:lab, total:total, perCopy:s.copies>0?total/s.copies:0};
  }

  function renderSigs(s){
    var c=calc(s);
    var lastTxt = c.last===0 ? T('even','مظبوط') : pgU(c.last,0);
    outS.innerHTML = verdict('v-ok', T('The signatures','الملازم'),
        T(q(s.pages,0)+' pages is '+q(c.leaves,0)+' leaves and '+shU(c.perBook,0)+', and at '+pgU(s.pps,0)+' a section it folds into '+q(c.full,0)+' full sections and one of '+pgU(c.last,0)+'.',
          q(s.pages,0)+' صفحة يعني '+q(c.leaves,0)+' ورقة و'+shU(c.perBook,0)+'، وعلى '+pgU(s.pps,0)+' للملزمة بتتطوى '+q(c.full,0)+' ملزمة كاملة وواحدة بـ'+pgU(c.last,0)+'.'),
        T('The odd section is normal and not a mistake: a folded section only gives pages in fours, so the last one is either trimmed to 4 or 8 pages or padded out to a full one, and it is the section that carries the endpaper.',
          'الملزمة الناقصة عادية ومش غلطة: الملزمة المطوية بتدي صفحات بالرباعي بس، فالأخيرة بتتقص لـ4 أو 8 صفحات أو بتتزود لملزمة كاملة، وهي الملزمة اللي بتحمل ورقة الغلاف الداخلية.'))
      + kpis([
        [T('Sections','الملازم'), q(c.sections,0), q(c.full,0)+T(' full',' كاملة')],
        [T('The last section','آخر ملزمة'), pgU(c.last,0), T('the rest','الباقي')],
        [T('Leaves','الأوراق'), q(c.leaves,0), T('two pages a leaf','صفحتين للورقة')],
        [T('Sheets','الأفرخ'), shU(c.perBook,0), T('four pages a sheet','أربع صفحات للفرخ')]
      ]);
    noteS.textContent = T('With your numbers: '+q(s.pages,0)+' ÷ 4 = '+q(c.perBook,0)+' sheets and '+q(s.pages,0)+' ÷ 2 = '+q(c.leaves,0)+' leaves. '+q(s.pages,0)+' ÷ '+q(s.pps,0)+' = '+q(s.pages/s.pps,2)+' sections, so '+q(c.full,0)+' full ones and '+q(c.last,0)+' pages in the last.',
      'بأرقامك: '+q(s.pages,0)+' ÷ 4 = '+q(c.perBook,0)+' فرخ و'+q(s.pages,0)+' ÷ 2 = '+q(c.leaves,0)+' ورقة. و'+q(s.pages,0)+' ÷ '+q(s.pps,0)+' = '+q(s.pages/s.pps,2)+' ملزمة، يعني '+q(c.full,0)+' كاملة و'+q(c.last,0)+' صفحة في الأخيرة.');
    var rows=[
      [{t:T('Pages','الصفحات'),hl:true},{t:pgU(s.pages,0),n:1}],
      [{t:T('Leaves','الأوراق')},{t:q(c.leaves,0),n:1}],
      [{t:T('Sheets','الأفرخ')},{t:shU(c.perBook,0),n:1}],
      [{t:T('Pages a section','صفحات الملزمة')},{t:pgU(s.pps,0),n:1}],
      [{t:T('Sections','الملازم')},{t:q(c.sections,0),n:1}],
      [{t:T('The last section','آخر ملزمة')},{t:lastTxt,n:1}]
    ];
    var ladders=[8,16,24,32,48], lr=[];
    ladders.forEach(function(p){
      var full=Math.floor(s.pages/p), last=s.pages-full*p;
      lr.push([{t:pgU(p,0),hl:Math.abs(p-s.pps)<0.01},{t:q(Math.ceil(s.pages/p),0),n:1},{t:q(full,0),n:1},{t:last===0?T('even','مظبوط'):pgU(last,0),n:1},{t:shU(c.perBook,0),n:1}]);
    });
    wrapS.innerHTML = table([T('What','إيه'),T('Value','القيمة')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('Pages a section','صفحات الملزمة'),T('Sections','الملازم'),T('Full','كاملة'),T('The last one','الأخيرة'),T('Sheets','الأفرخ')],lr);
  }

  function renderCase(s){
    var c=calc(s);
    outC.innerHTML = verdict('v-ok', T('The case','الغلاف'),
        T('The text block is '+mmU(c.block,1)+' and the case spine is '+mmU(c.spine,1)+': boards of '+sz(c.bw,c.bh)+' and '+m2U(c.cloth,4)+' of cloth a book.',
          'الكتلة '+mmU(c.block,1)+' وكعب الغلاف '+mmU(c.spine,1)+': ألواح '+sz(c.bw,c.bh)+' و'+m2U(c.cloth,4)+' قماش للكتاب.'),
        T('The caliper does all the work: '+q(c.leaves,0)+' leaves at '+mmU(s.cal,2)+' is '+mmU(c.block,1)+', and the same pages on thicker paper are a different book. The cloth is bigger than it looks because it wraps both boards, the spine and a '+mmU(TURN,0)+' turn-in all round.',
          'الوسم هو اللي بيعمل الشغل كله: '+q(c.leaves,0)+' ورقة على '+mmU(s.cal,2)+' يعني '+mmU(c.block,1)+'، ونفس الصفحات على ورق أتخن تبقى كتاب تاني. والقماش أكبر من اللي باين لأنه بيلف اللوحين والكعب و'+mmU(TURN,0)+' داخلة حوالين.'))
      + kpis([
        [T('Text block','الكتلة'), mmU(c.block,1), q(c.leaves,0)+T(' leaves',' ورقة')],
        [T('Case spine','كعب الغلاف'), mmU(c.spine,1), uv(s.board,'boards',1)],
        [T('Boards','الألواح'), sz(c.bw,c.bh), mmU(s.sq,1)+T(' squares',' زيادة')],
        [T('Cloth a book','قماش الكتاب'), m2U(c.cloth,4), mmU(TURN,0)+T(' turn-in',' داخلة')]
      ]);
    noteC.textContent = T('With your numbers: '+q(c.leaves,0)+' leaves × '+q(s.cal,2)+' mm = '+q(c.block,2)+' mm block. Case spine '+q(c.block,2)+' + 2 × '+q(s.board,1)+' = '+q(c.spine,2)+' mm. Boards '+q(s.trimW,0)+' + 2 × '+q(s.sq,1)+' = '+q(c.bw,1)+' and '+q(s.trimH,0)+' + 2 × '+q(s.sq,1)+' = '+q(c.bh,1)+' mm. Cloth (2 × '+q(c.bw,1)+' + '+q(c.spine,2)+' + '+q(2*TURN,0)+') × ('+q(c.bh,1)+' + '+q(2*TURN,0)+') = '+q(c.cloth*1000000,0)+' mm².',
      'بأرقامك: '+q(c.leaves,0)+' ورقة × '+q(s.cal,2)+' مم = '+q(c.block,2)+' مم كتلة. وكعب الغلاف '+q(c.block,2)+' + 2 × '+q(s.board,1)+' = '+q(c.spine,2)+' مم. والألواح '+q(s.trimW,0)+' + 2 × '+q(s.sq,1)+' = '+q(c.bw,1)+' و'+q(s.trimH,0)+' + 2 × '+q(s.sq,1)+' = '+q(c.bh,1)+' مم. والقماش (2 × '+q(c.bw,1)+' + '+q(c.spine,2)+' + '+q(2*TURN,0)+') × ('+q(c.bh,1)+' + '+q(2*TURN,0)+') = '+q(c.cloth*1000000,0)+' مم².');
    var rows=[
      [{t:T('Leaves','الأوراق'),hl:true},{t:q(c.leaves,0),n:1}],
      [{t:T('Paper a leaf','وسم الورقة')},{t:mmU(s.cal,2),n:1}],
      [{t:T('Text block','الكتلة')},{t:mmU(c.block,1),n:1}],
      [{t:T('Board','اللوح')},{t:mmU(s.board,1),n:1}],
      [{t:T('Case spine','كعب الغلاف')},{t:mmU(c.spine,1),n:1}],
      [{t:T('Board width','عرض اللوح')},{t:mmU(c.bw,0),n:1}],
      [{t:T('Board height','طول اللوح')},{t:mmU(c.bh,0),n:1}],
      [{t:T('Cloth a book','قماش الكتاب')},{t:m2U(c.cloth,4),n:1}]
    ];
    var cals=[0.07,0.08,0.09,0.1,0.12,0.14], cr=[];
    cals.forEach(function(k){
      var b=textBlock(c.leaves,k), sp=caseSpine(b,s.board);
      cr.push([{t:mmU(k,2),hl:Math.abs(k-s.cal)<0.001},{t:mmU(b,1),n:1},{t:mmU(sp,1),n:1},{t:m2U(clothPerBook(sp,c.bw,c.bh,TURN),4),n:1}]);
    });
    wrapC.innerHTML = table([T('What','إيه'),T('Value','القيمة')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('Paper a leaf','وسم الورقة'),T('Text block','الكتلة'),T('Case spine','كعب الغلاف'),T('Cloth a book','قماش الكتاب')],cr);
  }

  function renderRun(s){
    var c=calc(s);
    var paperShare=c.total>0?c.paper/c.total*100:0, labShare=c.total>0?c.lab/c.total*100:0;
    outR.innerHTML = verdict('v-ok', T('The run','الدفعة'),
        T(q(s.copies,0)+' copies is '+shU(c.sheets,0)+' with '+pc(s.waste,0)+' waste: '+mA(c.paper)+' of paper, '+mA(c.cover)+' of cloth and '+mA(c.lab)+' of your time, '+mA(c.total)+' in all, or '+mA(c.perCopy)+' a copy.',
          q(s.copies,0)+' نسخة يعني '+shU(c.sheets,0)+' على '+pc(s.waste,0)+' هالك: '+mA(c.paper)+' ورق و'+mA(c.cover)+' قماش و'+mA(c.lab)+' وقتك، '+mA(c.total)+' الإجمالي، يعني '+mA(c.perCopy)+' للنسخة.'),
        T('Paper is '+pc(paperShare,0)+' of the bill and your time '+pc(labShare,0)+'. Nothing here gets cheaper with a bigger run: every copy takes its own sheets, its own cloth and its own '+q(s.mins,0)+' minutes, so the only thing a run changes is the waste, and that barely moves.',
          'الورق '+pc(paperShare,0)+' من الفاتورة ووقتك '+pc(labShare,0)+'. ومفيش حاجة هنا بترخص مع دفعة أكبر: كل نسخة بتاخد أفرخها وقماشها و'+q(s.mins,0)+' دقيقة بتاعتها، فالحاجة الوحيدة اللي الدفعة بتغيرها هي الهالك، وهو بالعافية بيتحرك.'))
      + kpis([
        [T('The run','الدفعة'), mA(c.total), q(s.copies,0)+T(' copies',' نسخة')],
        [T('A copy','النسخة'), mA(c.perCopy), T('bound','مجلدة')],
        [T('Sheets','الأفرخ'), shU(c.sheets,0), pc(s.waste,0)+T(' waste',' هالك')],
        [T('Your time','وقتك'), mA(c.lab), q(s.mins,0)+T(' minutes a book',' دقيقة للكتاب')]
      ]);
    noteR.textContent = T('With your numbers: '+q(s.copies,0)+' × '+q(c.perBook,0)+' sheets × (1 + '+q(s.waste,0)+' ÷ 100) = '+q(c.sheets,0)+' sheets. Paper '+q(c.sheets,0)+' × '+q(s.sheetP,2)+' = '+q(c.paper,2)+'. Cloth '+q(s.copies,0)+' × '+q(c.cloth,4)+' m² × '+q(s.coverM,0)+' = '+q(c.cover,2)+'. Time '+q(s.copies,0)+' × '+q(s.mins,0)+' ÷ 60 × '+q(s.rate,0)+' = '+q(c.lab,2)+'. Total '+q(c.total,2)+', ÷ '+q(s.copies,0)+' = '+q(c.perCopy,2)+' a copy.',
      'بأرقامك: '+q(s.copies,0)+' × '+q(c.perBook,0)+' فرخ × (1 + '+q(s.waste,0)+' ÷ 100) = '+q(c.sheets,0)+' فرخ. والورق '+q(c.sheets,0)+' × '+q(s.sheetP,2)+' = '+q(c.paper,2)+'. والقماش '+q(s.copies,0)+' × '+q(c.cloth,4)+' م² × '+q(s.coverM,0)+' = '+q(c.cover,2)+'. والوقت '+q(s.copies,0)+' × '+q(s.mins,0)+' ÷ 60 × '+q(s.rate,0)+' = '+q(c.lab,2)+'. والإجمالي '+q(c.total,2)+'، ÷ '+q(s.copies,0)+' = '+q(c.perCopy,2)+' للنسخة.');
    var rows=[
      [{t:T('Paper','الورق'),hl:true},{t:mA(c.paper),n:1},{t:pc(paperShare,0),n:1}],
      [{t:T('Cloth','القماش')},{t:mA(c.cover),n:1},{t:pc(c.total>0?c.cover/c.total*100:0,0),n:1}],
      [{t:T('Your time','وقتك')},{t:mA(c.lab),n:1},{t:pc(labShare,0),n:1}],
      [{t:T('The run','الدفعة')},{t:mA(c.total),n:1},{t:pc(100,0),n:1}],
      [{t:T('A copy','النسخة')},{t:mA(c.perCopy),n:1},{t:'—',n:1}]
    ];
    var wastes=[0,3,5,8,12], wr=[];
    wastes.forEach(function(w){
      var sh=sheetsRun(s.copies,c.perBook,w), pa=sh*s.sheetP, tt=pa+c.cover+c.lab;
      wr.push([{t:pc(w,0),hl:Math.abs(w-s.waste)<0.01},{t:shU(sh,0),n:1},{t:mA(pa),n:1},{t:mA(tt),n:1},{t:mA(s.copies>0?tt/s.copies:0),n:1}]);
    });
    wrapR.innerHTML = table([T('Line','السطر'),T('Money','الفلوس'),T('Share','النصيب')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('Waste','الهالك'),T('Sheets','الأفرخ'),T('Paper','الورق'),T('The run','الدفعة'),T('A copy','النسخة')],wr);
  }

  function render(){
    var s=read();
    renderSigs(s); renderCase(s); renderRun(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['sigs','case','run'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elPages,elPps,elTrimW,elTrimH,elCal,elSq,elBoard,elSheetP,elCoverM,elCopies,elWaste,elMins,elRate].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['sigs','case','run'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
