/* ═══ SOPA DE LETRAS (max 10x10) ═══ */
function gameWordSearch(){
    const words=App.words.map(w=>w.toUpperCase().replace(/\s/g,''));
    if(words.length<2){$('#game-container').innerHTML='<p style="text-align:center;padding:2rem">Necesitas al menos 2 palabras.</p>';return;}
    const size=Math.min(Math.max(Math.max(...words.map(w=>w.length))+3,8),10);
    const grid=Array.from({length:size},()=>Array(size).fill(''));
    const placed=[],dirs=[[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,-1],[-1,1]];
    [...words].sort((a,b)=>b.length-a.length).forEach(word=>{
        let ok=false;
        for(let att=0;att<300&&!ok;att++){
            const d=dirs[Math.floor(Math.random()*dirs.length)];
            const sr=Math.floor(Math.random()*size),sc=Math.floor(Math.random()*size);
            let fits=true;
            for(let i=0;i<word.length;i++){const r=sr+i*d[0],c=sc+i*d[1];if(r<0||r>=size||c<0||c>=size){fits=false;break;}if(grid[r][c]!==''&&grid[r][c]!==word[i]){fits=false;break;}}
            if(fits){for(let i=0;i<word.length;i++)grid[sr+i*d[0]][sc+i*d[1]]=word[i];placed.push({word,sr,sc,dr:d[0],dc:d[1],found:false});ok=true;}
        }
    });
    const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(grid[r][c]==='')grid[r][c]=L[Math.floor(Math.random()*26)];
    const ct=$('#game-container');
    ct.innerHTML='<div class="ws-layout"><div><div class="ws-grid" id="ws-grid" style="grid-template-columns:repeat('+size+',1fr)"></div></div><div class="ws-word-list"><h3>📜 Palabras</h3><div id="ws-words"></div></div></div>';
    const gEl=$('#ws-grid'),cells=[];
    for(let r=0;r<size;r++){cells[r]=[];for(let c=0;c<size;c++){const d=document.createElement('div');d.className='ws-cell';d.textContent=grid[r][c];d.dataset.r=r;d.dataset.c=c;cells[r][c]=d;gEl.appendChild(d);}}
    const wDiv=$('#ws-words'),wEls={};
    placed.forEach(p=>{const d=document.createElement('div');d.className='ws-word-item';d.textContent=p.word;wDiv.appendChild(d);wEls[p.word]=d;});
    let fc=0,sel=false,sR=-1,sC=-1;
    function line(r1,c1,r2,c2){const dr=Math.sign(r2-r1),dc=Math.sign(c2-c1),dist=Math.max(Math.abs(r2-r1),Math.abs(c2-c1));if(dist===0)return[{r:r1,c:c1}];if(r1!==r2&&c1!==c2&&Math.abs(r2-r1)!==Math.abs(c2-c1))return[];const res=[];for(let i=0;i<=dist;i++)res.push({r:r1+i*dr,c:c1+i*dc});return res;}
    function clrSel(){$$('.ws-cell.selecting').forEach(c=>c.classList.remove('selecting'));}
    function hStart(r,c){sel=true;sR=r;sC=c;clrSel();cells[r][c].classList.add('selecting');}
    function hMove(r,c){if(!sel)return;clrSel();line(sR,sC,r,c).forEach(p=>{if(p.r>=0&&p.r<size&&p.c>=0&&p.c<size)cells[p.r][p.c].classList.add('selecting');});}
    function hEnd(r,c){if(!sel)return;sel=false;const ln=line(sR,sC,r,c),s=ln.map(p=>grid[p.r][p.c]).join(''),rv=s.split('').reverse().join('');
        let f=null;placed.forEach(p=>{if(!p.found&&(p.word===s||p.word===rv))f=p;});
        if(f){f.found=true;ln.forEach(p=>cells[p.r][p.c].classList.add('found'));wEls[f.word].classList.add('found');fc++;setScore(fc*10);if(fc===placed.length)setTimeout(()=>showWin('¡Encontraste todas!'),500);}
        clrSel();}
    gEl.addEventListener('mousedown',e=>{const c=e.target.closest('.ws-cell');if(c)hStart(+c.dataset.r,+c.dataset.c);});
    gEl.addEventListener('mousemove',e=>{const c=e.target.closest('.ws-cell');if(c)hMove(+c.dataset.r,+c.dataset.c);});
    gEl.addEventListener('mouseup',e=>{const c=e.target.closest('.ws-cell');if(c)hEnd(+c.dataset.r,+c.dataset.c);});
    gEl.addEventListener('mouseleave',()=>{if(sel){sel=false;clrSel();}});
    gEl.addEventListener('touchstart',e=>{const t=e.touches[0],c=document.elementFromPoint(t.clientX,t.clientY);if(c&&c.classList.contains('ws-cell')){e.preventDefault();hStart(+c.dataset.r,+c.dataset.c);}},{passive:false});
    gEl.addEventListener('touchmove',e=>{const t=e.touches[0],c=document.elementFromPoint(t.clientX,t.clientY);if(c&&c.classList.contains('ws-cell')){e.preventDefault();hMove(+c.dataset.r,+c.dataset.c);}},{passive:false});
    gEl.addEventListener('touchend',e=>{const t=e.changedTouches[0],c=document.elementFromPoint(t.clientX,t.clientY);if(c&&c.classList.contains('ws-cell'))hEnd(+c.dataset.r,+c.dataset.c);else{sel=false;clrSel();}});
    startTimer();
}

/* ═══ MEMORIA ═══ */
function gameMemory(){
    const pairs=App.pairs;
    if(pairs.length<3){$('#game-container').innerHTML='<p style="text-align:center;padding:2rem">Necesitas al menos 3 parejas.</p>';return;}
    const use=shuffle(pairs).slice(0,8),cards=[];
    use.forEach((p,i)=>{cards.push({type:'term',text:p.term,pid:i});cards.push({type:'def',text:p.def,pid:i});});
    const sh=shuffle(cards),ct=$('#game-container');
    ct.innerHTML='<div class="memory-grid" id="mem-grid"></div><div class="memory-moves"><span id="mem-moves">Movimientos: 0</span></div>';
    const gEl=$('#mem-grid');let flipped=[],matched=0,moves=0,locked=false;
    sh.forEach((card)=>{
        const el=document.createElement('div');el.className='memory-card';
        el.innerHTML='<div class="memory-card-inner"><div class="memory-card-back"></div><div class="memory-card-front">'+card.text+'</div></div>';
        el.addEventListener('click',()=>{
            if(locked||el.classList.contains('flipped')||el.classList.contains('matched'))return;
            el.classList.add('flipped');flipped.push({el,card});
            if(flipped.length===2){moves++;$('#mem-moves').textContent='Movimientos: '+moves;locked=true;
                const[a,b]=flipped;
                if(a.card.pid===b.card.pid&&a.card.type!==b.card.type){setTimeout(()=>{a.el.classList.add('matched');b.el.classList.add('matched');matched++;setScore(matched*15);flipped=[];locked=false;if(matched===use.length)setTimeout(()=>showWin('¡Memoria completa en '+moves+' movimientos!'),600);},400);}
                else{setTimeout(()=>{a.el.classList.add('shake');b.el.classList.add('shake');setTimeout(()=>{a.el.classList.remove('flipped','shake');b.el.classList.remove('flipped','shake');flipped=[];locked=false;},500);},800);}
            }
        });
        gEl.appendChild(el);
    });
    startTimer();
}

/* ═══ ANAGRAMAS ═══ */
function gameAnagrams(){
    const words=App.words.filter(w=>w.length>=3);
    if(!words.length){$('#game-container').innerHTML='<p style="text-align:center;padding:2rem">Necesitas palabras de 3+ letras.</p>';return;}
    let idx=0,sc=0;const ord=shuffle(words);
    function scramble(w){let s=shuffle(w.split('')).join(''),t=0;while(s===w&&t<20){s=shuffle(w.split('')).join('');t++;}return s;}
    function render(){
        if(idx>=ord.length){showWin('¡'+ord.length+' anagramas resueltos!');return;}
        const w=ord[idx],letters=scramble(w).split(''),ct=$('#game-container');
        ct.innerHTML='<div class="anagram-wrap"><p class="anagram-progress">Palabra '+(idx+1)+' de '+ord.length+'</p><div class="anagram-scrambled" id="a-src"></div><div class="anagram-arrow">⬇</div><div class="anagram-answer" id="a-dst"></div><div class="anagram-actions"><button id="a-clr" class="btn-clear">↩ Reiniciar</button><button id="a-skip" class="btn-save">⏭ Saltar</button></div><p id="a-fb" class="anagram-feedback"></p></div>';
        const src=$('#a-src'),dst=$('#a-dst');
        letters.forEach((l,i)=>{const b=document.createElement('button');b.className='anagram-letter';b.textContent=l;b.dataset.i=i;
            b.addEventListener('click',()=>{if(b.classList.contains('used'))return;b.classList.add('used');
                const p=document.createElement('span');p.className='anagram-placed';p.textContent=l;p.addEventListener('click',()=>{p.remove();b.classList.remove('used');});dst.appendChild(p);
                if(dst.children.length===w.length){const att=Array.from(dst.children).map(c=>c.textContent).join('');
                    if(att===w){sc+=10;setScore(sc);$('#a-fb').textContent='✅ ¡Correcto!';$('#a-fb').style.color='var(--green)';setTimeout(()=>{idx++;render();},800);}
                    else{$('#a-fb').textContent='❌ Intenta de nuevo';$('#a-fb').style.color='var(--red)';setTimeout(()=>{dst.innerHTML='';src.querySelectorAll('.used').forEach(b=>b.classList.remove('used'));$('#a-fb').textContent='';},1000);}
                }});src.appendChild(b);});
        $('#a-clr').addEventListener('click',()=>{dst.innerHTML='';src.querySelectorAll('.used').forEach(b=>b.classList.remove('used'));});
        $('#a-skip').addEventListener('click',()=>{idx++;render();});
    }
    render();startTimer();
}

/* ═══ DELETRÉALO ═══ */
function gameSpellIt(){
    const words=App.words.filter(w=>w.length>=3);
    if(!words.length){$('#game-container').innerHTML='<p style="text-align:center;padding:2rem">Necesitas palabras de 3+ letras.</p>';return;}
    let idx=0,sc=0;const ord=shuffle(words),KEYS='QWERTYUIOP|ASDFGHJKLÑ|ZXCVBNM'.split('|');
    function render(){
        if(idx>=ord.length){showWin('¡'+ord.length+' palabras deletreadas!');return;}
        const w=ord[idx],hidden=new Set(),cnt=Math.max(1,Math.floor(w.length*0.4));
        while(hidden.size<cnt)hidden.add(Math.floor(Math.random()*w.length));
        const ct=$('#game-container');
        ct.innerHTML='<div class="spell-wrap"><p class="spell-progress">Palabra '+(idx+1)+' de '+ord.length+'</p><div class="spell-word" id="sp-w"></div><div class="spell-keyboard" id="sp-kb"></div><p id="sp-fb" class="anagram-feedback"></p></div>';
        const wd=$('#sp-w');
        w.split('').forEach((ch,i)=>{const s=document.createElement('span');s.className='spell-char'+(hidden.has(i)?' spell-blank':'');s.textContent=hidden.has(i)?'_':ch;if(hidden.has(i))s.dataset.answer=ch;wd.appendChild(s);});
        const kb=$('#sp-kb');
        KEYS.forEach(row=>{const rd=document.createElement('div');rd.className='spell-kb-row';
            row.split('').forEach(key=>{const b=document.createElement('button');b.className='spell-key';b.textContent=key;
                b.addEventListener('click',()=>{const bl=wd.querySelector('.spell-blank:not(.spell-filled)');if(!bl)return;bl.textContent=key;bl.classList.add('spell-filled');
                    bl.classList.add(key===bl.dataset.answer?'spell-correct':'spell-wrong');
                    if(!wd.querySelector('.spell-blank:not(.spell-filled)')){const ok=!wd.querySelector('.spell-wrong');
                        if(ok){sc+=10;setScore(sc);$('#sp-fb').textContent='✅ ¡Perfecto!';$('#sp-fb').style.color='var(--green)';}
                        else{$('#sp-fb').textContent='❌ Era: '+w;$('#sp-fb').style.color='var(--red)';}
                        setTimeout(()=>{idx++;render();},1200);}
                });rd.appendChild(b);});kb.appendChild(rd);});
    }
    render();startTimer();
}

/* ═══ OPCIÓN MÚLTIPLE ═══ */
function gameQuiz(){
    const qs=App.quiz;
    if(!qs.length){$('#game-container').innerHTML='<p style="text-align:center;padding:2rem">Necesitas al menos 1 pregunta.</p>';return;}
    let idx=0,sc=0,qTimer=null;const ord=shuffle(qs),TL=15;
    function render(){
        clearInterval(qTimer);
        if(idx>=ord.length){showWin('Quiz completo: '+sc+'/'+ord.length*10+' puntos');return;}
        const q=ord[idx],opts=shuffle(q.options),ct=$('#game-container');
        ct.innerHTML='<div class="quiz-wrap"><div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:'+((idx/ord.length)*100)+'%"></div></div><p class="quiz-counter">Pregunta '+(idx+1)+' de '+ord.length+'</p><h3 class="quiz-question">'+q.question+'</h3><div class="quiz-timer-bar"><div class="quiz-timer-fill" id="qt-fill"></div></div><div class="quiz-options" id="q-opts"></div><p id="q-fb" class="anagram-feedback"></p></div>';
        const od=$('#q-opts');let ans=false;
        opts.forEach(o=>{const b=document.createElement('button');b.className='quiz-opt-btn';b.textContent=o;
            b.addEventListener('click',()=>{if(ans)return;ans=true;clearInterval(qTimer);const ok=o===q.correct;
                b.classList.add(ok?'quiz-correct':'quiz-wrong');
                if(!ok)od.querySelectorAll('.quiz-opt-btn').forEach(x=>{if(x.textContent===q.correct)x.classList.add('quiz-correct');});
                if(ok){sc+=10;setScore(sc);}
                $('#q-fb').textContent=ok?'✅ ¡Correcto!':'❌ Respuesta: '+q.correct;$('#q-fb').style.color=ok?'var(--green)':'var(--red)';
                setTimeout(()=>{idx++;render();},1500);});od.appendChild(b);});
        let tl=TL;const fill=$('#qt-fill');fill.style.width='100%';
        qTimer=setInterval(()=>{tl--;fill.style.width=((tl/TL)*100)+'%';if(tl<=3)fill.style.background='var(--red)';
            if(tl<=0){clearInterval(qTimer);if(!ans){ans=true;$('#q-fb').textContent='⏰ Tiempo! Era: '+q.correct;$('#q-fb').style.color='var(--red)';
                od.querySelectorAll('.quiz-opt-btn').forEach(x=>{if(x.textContent===q.correct)x.classList.add('quiz-correct');});
                setTimeout(()=>{idx++;render();},1500);}}},1000);
    }
    render();startTimer();
}

/* ═══ MATCH-UP ═══ */
function gameMatchUp(){
    const pairs=App.pairs;
    if(pairs.length<2){$('#game-container').innerHTML='<p style="text-align:center;padding:2rem">Necesitas al menos 2 parejas.</p>';return;}
    const use=shuffle(pairs).slice(0,8),terms=shuffle(use.map((p,i)=>({text:p.term,id:i}))),defs=shuffle(use.map((p,i)=>({text:p.def,id:i})));
    let sel=null,mt=0,sc=0;const ct=$('#game-container');
    ct.innerHTML='<div class="matchup-wrap"><div class="matchup-col" id="mu-t"></div><div class="matchup-col" id="mu-d"></div></div>';
    function pick(btn,type){
        if(btn.classList.contains('mu-matched'))return;
        if(!sel){sel={el:btn,type,id:btn.dataset.id};btn.classList.add('mu-selected');}
        else if(sel.type===type){sel.el.classList.remove('mu-selected');sel={el:btn,type,id:btn.dataset.id};btn.classList.add('mu-selected');}
        else{if(sel.id===btn.dataset.id){sel.el.classList.remove('mu-selected');sel.el.classList.add('mu-matched');btn.classList.add('mu-matched');mt++;sc+=10;setScore(sc);if(mt===use.length)setTimeout(()=>showWin('¡Todas conectadas!'),500);}
            else{sel.el.classList.add('mu-wrong');btn.classList.add('mu-wrong');const p=sel.el;setTimeout(()=>{p.classList.remove('mu-selected','mu-wrong');btn.classList.remove('mu-wrong');},600);}sel=null;}
    }
    terms.forEach(t=>{const b=document.createElement('button');b.className='mu-item mu-term';b.textContent=t.text;b.dataset.id=t.id;b.addEventListener('click',()=>pick(b,'term'));$('#mu-t').appendChild(b);});
    defs.forEach(d=>{const b=document.createElement('button');b.className='mu-item mu-def';b.textContent=d.text;b.dataset.id=d.id;b.addEventListener('click',()=>pick(b,'def'));$('#mu-d').appendChild(b);});
    startTimer();
}

/* ═══ 3 EN RAYA ═══ */
function gameTTT(){
    const pairs=App.pairs;
    if(pairs.length<3){$('#game-container').innerHTML='<p style="text-align:center;padding:2rem">Necesitas al menos 3 parejas.</p>';return;}
    const board=Array(9).fill(null);let cur='X',over=false;
    const ct=$('#game-container');
    ct.innerHTML='<div class="ttt-wrap"><p class="ttt-turn" id="ttt-t">Turno: <strong>Jugador X</strong></p><div class="ttt-board" id="ttt-b"></div><div id="ttt-ch" class="ttt-challenge hidden"></div></div>';
    const bEl=$('#ttt-b'),cls=[];
    for(let i=0;i<9;i++){const c=document.createElement('button');c.className='ttt-cell';c.addEventListener('click',()=>onCell(i));bEl.appendChild(c);cls.push(c);}
    function onCell(i){
        if(over||board[i])return;
        const p=pairs[Math.floor(Math.random()*pairs.length)],ch=$('#ttt-ch');ch.classList.remove('hidden');
        const wrong=shuffle(pairs.filter(x=>x.def!==p.def)).slice(0,2).map(x=>x.def),opts=shuffle([p.def,...wrong]);
        ch.innerHTML='<p class="ttt-q">¿Pareja de "<strong>'+p.term+'</strong>"?</p><div class="ttt-opts" id="ttt-o"></div>';
        const od=$('#ttt-o');
        opts.forEach(o=>{const b=document.createElement('button');b.className='quiz-opt-btn';b.textContent=o;
            b.addEventListener('click',()=>{ch.classList.add('hidden');
                if(o===p.def){board[i]=cur;cls[i].textContent=cur;cls[i].classList.add('ttt-'+cur.toLowerCase());
                    const w=checkWin();if(w){over=true;showWin('¡Jugador '+w+' gana!');return;}if(board.every(c=>c)){over=true;showWin('¡Empate!');return;}
                    cur=cur==='X'?'O':'X';$('#ttt-t').innerHTML='Turno: <strong>Jugador '+cur+'</strong>';}
                else{toast('Incorrecto — pierdes turno','error');cur=cur==='X'?'O':'X';$('#ttt-t').innerHTML='Turno: <strong>Jugador '+cur+'</strong>';}
            });od.appendChild(b);});
    }
    function checkWin(){const l=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];for(const[a,b,c]of l)if(board[a]&&board[a]===board[b]&&board[b]===board[c])return board[a];return null;}
    startTimer();
}

/* ═══ CRUCIGRAMA ═══ */
function gameCrossword(){
    const pairs=App.pairs;
    if(pairs.length<3){$('#game-container').innerHTML='<p style="text-align:center;padding:2rem">Necesitas al menos 3 parejas.</p>';return;}
    const use=pairs.slice(0,6).map(p=>({term:p.term.toUpperCase().replace(/\s/g,''),def:p.def}));
    const gs=15,grid=Array.from({length:gs},()=>Array(gs).fill(null)),pw=[];
    const f=use[0],sC=Math.floor((gs-f.term.length)/2),sR=Math.floor(gs/2);
    for(let i=0;i<f.term.length;i++)grid[sR][sC+i]=f.term[i];
    pw.push({term:f.term,def:f.def,r:sR,c:sC,dir:'H',num:1});
    for(let wi=1;wi<use.length;wi++){const w=use[wi];let best=null;
        for(const p of pw)for(let pi=0;pi<p.term.length;pi++)for(let ni=0;ni<w.term.length;ni++){
            if(p.term[pi]!==w.term[ni])continue;const nd=p.dir==='H'?'V':'H';
            let r,c;if(nd==='V'){r=(p.dir==='H'?p.r:p.r+pi)-ni;c=p.dir==='H'?p.c+pi:p.c;}else{r=p.dir==='V'?p.r+pi:p.r;c=(p.dir==='V'?p.c:p.c+pi)-ni;}
            let ok=true;for(let k=0;k<w.term.length;k++){const rr=nd==='V'?r+k:r,cc=nd==='H'?c+k:c;if(rr<0||rr>=gs||cc<0||cc>=gs){ok=false;break;}if(grid[rr][cc]!==null&&grid[rr][cc]!==w.term[k]){ok=false;break;}}
            if(ok&&!best)best={r,c,dir:nd};}
        if(best){for(let k=0;k<w.term.length;k++){const rr=best.dir==='V'?best.r+k:best.r,cc=best.dir==='H'?best.c+k:best.c;grid[rr][cc]=w.term[k];}pw.push({term:w.term,def:w.def,r:best.r,c:best.c,dir:best.dir,num:wi+1});}}
    let mnR=gs,mxR=0,mnC=gs,mxC=0;
    for(let r=0;r<gs;r++)for(let c=0;c<gs;c++)if(grid[r][c]){mnR=Math.min(mnR,r);mxR=Math.max(mxR,r);mnC=Math.min(mnC,c);mxC=Math.max(mxC,c);}
    const cols=mxC-mnC+1,ct=$('#game-container'),inputs={};
    ct.innerHTML='<div class="cw-wrap"><div class="cw-grid" id="cw-g" style="grid-template-columns:repeat('+cols+',1fr)"></div><div class="cw-clues" id="cw-cl"></div><button class="btn-primary" id="cw-chk">✔ Verificar</button></div>';
    const gEl=$('#cw-g');
    for(let r=mnR;r<=mxR;r++)for(let c=mnC;c<=mxC;c++){const d=document.createElement('div');
        if(grid[r][c]){d.className='cw-cell';const nl=pw.find(w=>w.r===r&&w.c===c);if(nl){const n=document.createElement('span');n.className='cw-num';n.textContent=nl.num;d.appendChild(n);}
            const inp=document.createElement('input');inp.className='cw-input';inp.maxLength=1;inp.dataset.answer=grid[r][c];inp.addEventListener('input',()=>{inp.value=inp.value.toUpperCase();});d.appendChild(inp);inputs[r+'-'+c]=inp;}
        else d.className='cw-cell cw-black';gEl.appendChild(d);}
    $('#cw-cl').innerHTML='<h4>📜 Pistas</h4>'+pw.map(w=>'<p><strong>'+w.num+'. ('+(w.dir==='H'?'→':'↓')+')</strong> '+w.def+'</p>').join('');
    $('#cw-chk').addEventListener('click',()=>{let ok=0,tot=0;Object.values(inputs).forEach(inp=>{tot++;if(inp.value===inp.dataset.answer){inp.classList.add('spell-correct');inp.classList.remove('spell-wrong');ok++;}else{inp.classList.add('spell-wrong');inp.classList.remove('spell-correct');}});
        setScore(ok*5);if(ok===tot)setTimeout(()=>showWin('¡Crucigrama completo!'),500);else toast(ok+'/'+tot+' correctas','info');});
    startTimer();
}
