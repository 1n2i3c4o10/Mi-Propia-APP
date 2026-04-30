/* ═══════════════════════════════════════
   BiblioCandy — Lógica Principal
   ═══════════════════════════════════════ */

// ── Estado Global ──
const App = {
    words: JSON.parse(localStorage.getItem('bc_words') || '[]'),
    pairs: JSON.parse(localStorage.getItem('bc_pairs') || '[]'),
    quiz: JSON.parse(localStorage.getItem('bc_quiz') || '[]'),
    currentGame: null,
    timerInterval: null,
    timerSeconds: 0,
    score: 0
};

// ── Utilidades ──
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
function save(k, d) { localStorage.setItem('bc_' + k, JSON.stringify(d)); }
function shuffle(a) { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];} return b; }

function toast(msg, type='info') {
    document.querySelectorAll('.toast').forEach(t=>t.remove());
    const t=document.createElement('div'); t.className='toast '+type; t.textContent=msg;
    document.body.appendChild(t); setTimeout(()=>t.remove(),2600);
}

function startTimer() {
    App.timerSeconds=0; clearInterval(App.timerInterval); tickTimer();
    App.timerInterval=setInterval(()=>{App.timerSeconds++;tickTimer();},1000);
}
function stopTimer(){clearInterval(App.timerInterval);}
function tickTimer(){
    const m=String(Math.floor(App.timerSeconds/60)).padStart(2,'0');
    const s=String(App.timerSeconds%60).padStart(2,'0');
    $('#game-timer').textContent='⏱ '+m+':'+s;
}
function setScore(v){ App.score=v; $('#game-score').textContent='⭐ '+v; }

function showWin(msg){
    stopTimer();
    const m=String(Math.floor(App.timerSeconds/60)).padStart(2,'0');
    const s=String(App.timerSeconds%60).padStart(2,'0');
    $('#win-message').textContent=msg;
    $('#win-score').textContent='⭐ Puntos: '+App.score;
    $('#win-time').textContent='⏱ '+m+':'+s;
    $('#game-win-overlay').classList.remove('hidden');
}

// ── Navegación de vistas ──
function showView(id){
    $$('.view').forEach(v=>v.classList.remove('active'));
    $('#'+id).classList.add('active');
    // Mostrar botón volver solo en editor y juego
    $('#global-back').classList.toggle('hidden', id==='landing-page');
    if(id==='landing-page'){ stopTimer(); updateGameCards(); }
}

function updateGameCards(){
    $$('.game-card').forEach(c=>{
        const r=c.dataset.requires;
        const has=App[r]&&App[r].length>0;
        c.classList.toggle('disabled',!has);
        c.title=has?'':'Necesitas datos — pide el código a tu profesor';
    });
}

// ══════════ INICIALIZACIÓN ══════════
document.addEventListener('DOMContentLoaded', () => {
    document.title = 'JUEGOS! :D';

    // Vista inicial: Landing
    showView('landing-page');

    // Acceso secreto al editor
    $('#secret-toggle').addEventListener('click', () => {
        const ed=$('#editor-mode');
        if(ed.classList.contains('active')) showView('landing-page');
        else showView('editor-mode');
    });

    // Botón volver global
    $('#global-back').addEventListener('click', () => showView('landing-page'));

    // Pestañas del editor
    $$('.tab-btn').forEach(btn=>{
        btn.addEventListener('click',()=>{
            $$('.tab-btn').forEach(b=>b.classList.remove('active'));
            $$('.tab-content').forEach(c=>c.classList.remove('active'));
            btn.classList.add('active');
            $('#tab-'+btn.dataset.tab).classList.add('active');
        });
    });

    // Lanzar juegos
    $$('.game-card').forEach(c=>{
        c.addEventListener('click',()=>{
            if(c.classList.contains('disabled')) return;
            launchGame(c.dataset.game);
        });
    });

    // Victoria: volver / reiniciar
    $('#play-again-btn').addEventListener('click',()=>{
        $('#game-win-overlay').classList.add('hidden');
        launchGame(App.currentGame);
    });
    $('#back-from-win').addEventListener('click',()=>showView('landing-page'));

    initEditors();
    initExportImport();
    initDarkMode();
    initPWA();
});

// ══════════ EDITORES ══════════
function initEditors(){
    // Palabras
    const wi=$('#word-input');
    function addW(){
        const v=wi.value.trim().toUpperCase();
        if(!v)return toast('Escribe una palabra','error');
        if(v.length<2)return toast('Mínimo 2 letras','error');
        if(App.words.includes(v))return toast('Ya existe','error');
        App.words.push(v); wi.value=''; renderWords(); wi.focus();
    }
    $('#add-word-btn').addEventListener('click',addW);
    wi.addEventListener('keydown',e=>{if(e.key==='Enter')addW();});
    $('#save-words-btn').addEventListener('click',()=>{save('words',App.words);toast('¡Guardado!','success');});
    $('#clear-words-btn').addEventListener('click',()=>{if(!confirm('¿Borrar todo?'))return;App.words=[];save('words',[]);renderWords();});
    renderWords();

    // Parejas
    const pt=$('#pair-term'),pd=$('#pair-def');
    function addP(){
        const t=pt.value.trim(),d=pd.value.trim();
        if(!t||!d)return toast('Completa ambos campos','error');
        App.pairs.push({term:t,def:d}); pt.value='';pd.value=''; renderPairs(); pt.focus();
    }
    $('#add-pair-btn').addEventListener('click',addP);
    pd.addEventListener('keydown',e=>{if(e.key==='Enter')addP();});
    $('#save-pairs-btn').addEventListener('click',()=>{save('pairs',App.pairs);toast('¡Guardado!','success');});
    $('#clear-pairs-btn').addEventListener('click',()=>{if(!confirm('¿Borrar todo?'))return;App.pairs=[];save('pairs',[]);renderPairs();});
    renderPairs();

    // Quiz
    function addQ(){
        const q=$('#quiz-question').value.trim(),a=$('#quiz-opt-a').value.trim(),
              b=$('#quiz-opt-b').value.trim(),c=$('#quiz-opt-c').value.trim(),d=$('#quiz-opt-d').value.trim();
        if(!q||!a||!b||!c||!d)return toast('Completa todo','error');
        App.quiz.push({question:q,correct:a,options:[a,b,c,d]});
        ['#quiz-question','#quiz-opt-a','#quiz-opt-b','#quiz-opt-c','#quiz-opt-d'].forEach(s=>$(s).value='');
        renderQuiz(); $('#quiz-question').focus();
    }
    $('#add-quiz-btn').addEventListener('click',addQ);
    $('#save-quiz-btn').addEventListener('click',()=>{save('quiz',App.quiz);toast('¡Guardado!','success');});
    $('#clear-quiz-btn').addEventListener('click',()=>{if(!confirm('¿Borrar todo?'))return;App.quiz=[];save('quiz',[]);renderQuiz();});
    renderQuiz();
}

function renderWords(){
    const ul=$('#words-list');ul.innerHTML='';
    App.words.forEach((w,i)=>{
        const li=document.createElement('li');
        li.innerHTML='<span class="item-text">'+w+'</span>';
        const b=document.createElement('button');b.className='btn-delete';b.textContent='✕';
        b.onclick=()=>{App.words.splice(i,1);renderWords();};
        li.appendChild(b);ul.appendChild(li);
    });
}
function renderPairs(){
    const ul=$('#pairs-list');ul.innerHTML='';
    App.pairs.forEach((p,i)=>{
        const li=document.createElement('li');
        li.innerHTML='<span class="item-text">'+p.term+'<span class="pair-sep">↔</span>'+p.def+'</span>';
        const b=document.createElement('button');b.className='btn-delete';b.textContent='✕';
        b.onclick=()=>{App.pairs.splice(i,1);renderPairs();};
        li.appendChild(b);ul.appendChild(li);
    });
}
function renderQuiz(){
    const ul=$('#quiz-list');ul.innerHTML='';
    App.quiz.forEach((q,i)=>{
        const li=document.createElement('li');
        li.innerHTML='<span class="item-text"><strong>'+q.question+'</strong> — ✔ '+q.correct+'</span>';
        const b=document.createElement('button');b.className='btn-delete';b.textContent='✕';
        b.onclick=()=>{App.quiz.splice(i,1);renderQuiz();};
        li.appendChild(b);ul.appendChild(li);
    });
}

// ══════════ EXPORTAR / IMPORTAR ══════════
function initExportImport(){
    // Exportar — genera Base64 completo
    $('#export-btn').addEventListener('click',()=>{
        const data={words:App.words,pairs:App.pairs,quiz:App.quiz};
        if(!data.words.length&&!data.pairs.length&&!data.quiz.length)return toast('No hay datos','error');
        const code=btoa(unescape(encodeURIComponent(JSON.stringify(data))));
        $('#game-code').value=code;
        $('#export-display').classList.remove('hidden');
        toast('¡Código generado!','success');
    });
    $('#copy-code-btn').addEventListener('click',()=>{
        $('#game-code').select();
        navigator.clipboard.writeText($('#game-code').value).then(()=>toast('Copiado','success'));
    });

    // Importar — decodificar Base64
    $('#import-btn').addEventListener('click',()=>{
        const raw=$('#import-code-input').value.trim();
        if(!raw)return toast('Pega un código primero','error');
        try{
            const data=JSON.parse(decodeURIComponent(escape(atob(raw))));
            if(data.words) { App.words=data.words; save('words',data.words); }
            if(data.pairs) { App.pairs=data.pairs; save('pairs',data.pairs); }
            if(data.quiz)  { App.quiz=data.quiz;   save('quiz',data.quiz); }
            updateGameCards();
            toast('¡Juego cargado!','success');
            $('#import-code-input').value='';
        }catch(e){
            toast('Código inválido','error');
        }
    });
}

// ══════════ DARK MODE ══════════
function initDarkMode(){
    const isDark=localStorage.getItem('bc_dark')==='true';
    if(isDark) document.body.classList.add('dark-mode');
    updateThemeUI(isDark);

    $('#theme-toggle').addEventListener('click',()=>{
        const dark=document.body.classList.toggle('dark-mode');
        localStorage.setItem('bc_dark',dark);
        updateThemeUI(dark);
    });
}
function updateThemeUI(dark){
    $('#theme-icon').textContent=dark?'☀️':'🌙';
    $('#theme-label').textContent=dark?'Modo Día':'Modo Noche';
}

// ══════════ PWA INSTALL ══════════
function initPWA(){
    let deferredPrompt=null;
    window.addEventListener('beforeinstallprompt',e=>{
        e.preventDefault();
        deferredPrompt=e;
        $('#install-btn').classList.remove('hidden');
    });
    $('#install-btn').addEventListener('click',()=>{
        if(!deferredPrompt)return;
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(()=>{deferredPrompt=null;$('#install-btn').classList.add('hidden');});
    });
}

// ══════════ LANZAR JUEGOS ══════════
function launchGame(id){
    App.currentGame=id;
    showView('game-area');
    $('#game-win-overlay').classList.add('hidden');
    $('#game-container').innerHTML='';
    setScore(0);

    const titles={wordsearch:'🔍 Sopa de Letras',anagrams:'🔀 Anagramas',spellit:'⌨️ Deletréalo',
        memory:'🃏 Memoria',matchup:'🔗 Match-up',crossword:'✏️ Crucigrama',
        tictactoe:'⭕ 3 en Raya',multiplechoice:'📋 Opción Múltiple'};
    $('#game-title').textContent=titles[id]||id;

    switch(id){
        case 'wordsearch': gameWordSearch(); break;
        case 'memory': gameMemory(); break;
        case 'anagrams': gameAnagrams(); break;
        case 'spellit': gameSpellIt(); break;
        case 'multiplechoice': gameQuiz(); break;
        case 'matchup': gameMatchUp(); break;
        case 'tictactoe': gameTTT(); break;
        case 'crossword': gameCrossword(); break;
    }
}
