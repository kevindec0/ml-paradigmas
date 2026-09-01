/* ═══════════════════════════════════════════════
   collaborative.js — Ejercicio colaborativo
   Firebase Realtime Database + modo local

   ► Para activar Firebase:
     1. Crea un proyecto en console.firebase.google.com
     2. Activa Realtime Database (modo "prueba")
     3. Reemplaza el objeto FIREBASE_CONFIG abajo
        con tus propias credenciales
═══════════════════════════════════════════════ */

'use strict';

/* ── Firebase config — REEMPLAZA CON TUS CREDENCIALES ── */
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSyC1MJ8CreYltqP1pTrKB1RE7ey-Rq5f4rE",
  authDomain:        "ml-paradigmas-collab.firebaseapp.com",
  databaseURL:       "https://ml-paradigmas-collab-default-rtdb.firebaseio.com",
  projectId:         "ml-paradigmas-collab",
  storageBucket:     "ml-paradigmas-collab.firebasestorage.app",
  messagingSenderId: "323232742631",
  appId:             "1:323232742631:web:de047fd367885e580c7642"
};

const FIREBASE_CONFIGURED = !FIREBASE_CONFIG.apiKey.startsWith('TU_');

/* ── Exercise data — 5 pair-classification questions ── */
const EXERCISE_QUESTIONS = [
  {
    id: 0,
    itemA: '"Un perro corriendo en el parque"',
    itemB: '"El mismo perro saltando en el jardín"',
    correct: 'positivo',
    explanation: 'PAR POSITIVO ✅ — Ambas describen el mismo objeto (mismo perro) en contextos similares. En aprendizaje contrastivo, estas son "augmentaciones" del mismo dato: deben tener embeddings similares (cercanos).'
  },
  {
    id: 1,
    itemA: '"Una manzana roja y brillante"',
    itemB: '"Un automóvil azul en la carretera"',
    correct: 'negativo',
    explanation: 'PAR NEGATIVO ✅ — Son objetos completamente distintos. Sus embeddings deben estar MUY alejados en el espacio vectorial para que el modelo aprenda representaciones discriminativas.'
  },
  {
    id: 2,
    itemA: 'Oración: "El gato duerme en el sofá"',
    itemB: 'La misma oración con algunas palabras en orden diferente: "El sofá en el gato duerme"',
    correct: 'negativo',
    explanation: 'PAR NEGATIVO ✅ — Aunque las palabras son las mismas, el orden cambia el significado completamente. Los modelos de lenguaje aprenden que el orden es semántico. Esta sería una augmentación inadecuada.'
  },
  {
    id: 3,
    itemA: 'Imagen de un gato con filtro de brillo aumentado',
    itemB: 'La misma imagen del gato con escala de grises',
    correct: 'positivo',
    explanation: 'PAR POSITIVO ✅ — Ambas son augmentaciones del mismo dato (mismo gato). SimCLR usa exactamente este tipo de transformaciones: cambio de brillo, color y escala de grises son augmentaciones válidas que preservan la identidad semántica.'
  },
  {
    id: 4,
    itemA: '"La Torre Eiffel iluminada por la noche en París"',
    itemB: '"Un barco de pesca navegando en el océano Atlántico"',
    correct: 'negativo',
    explanation: 'PAR NEGATIVO ✅ — Contextos, objetos y semánticas completamente distintas. En el espacio de embeddings entrenado contrastivamente, estos vectores deben estar muy alejados.'
  }
];

/* ══════════════════════════════════════════════
   LOCAL MODE (sin Firebase)
══════════════════════════════════════════════ */
function initLocalMode() {
  const lobby = document.getElementById('collabLobby');
  const room  = document.getElementById('collabRoom');
  const warning = document.getElementById('firebaseWarning');

  if (warning) warning.style.display = 'none';
  if (lobby) lobby.style.display = 'block';

  const fakeRoomCode = generateCode();
  let myName = '';
  let currentQIdx = 0;
  let userAnswers = {};

  document.getElementById('btnCreateRoom')?.addEventListener('click', () => {
    myName = document.getElementById('creatorName')?.value.trim() || 'Tú';
    if (!myName) { alert('Por favor escribe tu nombre.'); return; }
    startLocalSession(fakeRoomCode, myName);
  });

  document.getElementById('btnJoinRoom')?.addEventListener('click', () => {
    const code = document.getElementById('joinCode')?.value.trim().toUpperCase() || fakeRoomCode;
    myName = document.getElementById('joinerName')?.value.trim() || 'Estudiante';
    if (!myName) { alert('Por favor escribe tu nombre.'); return; }
    startLocalSession(code, myName);
  });

  function startLocalSession(code, name) {
    if (lobby) lobby.style.display = 'none';
    if (room) room.style.display = 'block';

    const codeEl = document.getElementById('displayRoomCode');
    if (codeEl) codeEl.textContent = code;

    const partList = document.getElementById('participantsList');
    if (partList) {
      partList.innerHTML = `<span class="participant-chip">👤 ${name} (tú)</span>
                             <span class="participant-chip" style="opacity:0.5">+ Comparte el enlace para que otros se unan</span>`;
    }

    document.getElementById('btnCopyLink')?.addEventListener('click', () => {
      const url = `${window.location.origin}${window.location.pathname}?sala=${code}`;
      navigator.clipboard.writeText(url).then(() => {
        const btn = document.getElementById('btnCopyLink');
        btn.textContent = '✅ Copiado';
        setTimeout(() => { btn.textContent = '📋 Copiar enlace'; }, 2000);
      }).catch(() => {
        prompt('Copia este enlace manualmente:', `${window.location.href}?sala=${code}`);
      });
    });

    showQuestion(0);
  }

  function showQuestion(idx) {
    currentQIdx = idx;
    const q = EXERCISE_QUESTIONS[idx];
    const totalQ = EXERCISE_QUESTIONS.length;

    document.getElementById('currentQ').textContent = idx + 1;
    document.getElementById('totalQ').textContent = totalQ;

    const fill = document.getElementById('progressFill');
    if (fill) fill.style.width = `${((idx) / totalQ) * 100}%`;

    document.getElementById('pairItemA').textContent = q.itemA;
    document.getElementById('pairItemB').textContent = q.itemB;

    const liveResults = document.getElementById('liveResults');
    if (liveResults) liveResults.innerHTML = '';

    // Enable buttons
    const posBtn = document.getElementById('btnPositive');
    const negBtn = document.getElementById('btnNegative');
    if (posBtn) { posBtn.disabled = false; posBtn.style.opacity = '1'; }
    if (negBtn) { negBtn.disabled = false; negBtn.style.opacity = '1'; }
  }

  function handleAnswer(answer) {
    const q = EXERCISE_QUESTIONS[currentQIdx];
    userAnswers[currentQIdx] = answer;
    const isCorrect = answer === q.correct;

    const posBtn = document.getElementById('btnPositive');
    const negBtn = document.getElementById('btnNegative');
    if (posBtn) { posBtn.disabled = true; posBtn.style.opacity = '0.6'; }
    if (negBtn) { negBtn.disabled = true; negBtn.style.opacity = '0.6'; }

    const liveResults = document.getElementById('liveResults');
    if (liveResults) {
      liveResults.innerHTML = `
        <div style="padding:12px;border-radius:8px;margin-bottom:12px;background:${isCorrect ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)'};border:1px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}">
          <strong style="color:${isCorrect ? 'var(--success)' : 'var(--danger)'}">${isCorrect ? '✅ ¡Correcto!' : '❌ Incorrecto'}</strong><br>
          <span style="font-size:0.85rem;color:var(--text2)">${q.explanation}</span>
        </div>
      `;
    }

    // Auto-advance or show results
    setTimeout(() => {
      if (currentQIdx < EXERCISE_QUESTIONS.length - 1) {
        showQuestion(currentQIdx + 1);
      } else {
        showFinalResults();
      }
    }, 2800);
  }

  function showFinalResults() {
    const exerciseEl = document.getElementById('collabExercise');
    const resultsEl  = document.getElementById('collabResults');
    if (exerciseEl) exerciseEl.style.display = 'none';
    if (resultsEl) resultsEl.style.display = 'block';

    const fill = document.getElementById('progressFill');
    if (fill) fill.style.width = '100%';

    let correct = 0;
    const content = document.getElementById('resultsContent');
    if (!content) return;

    let html = '';
    EXERCISE_QUESTIONS.forEach((q, i) => {
      const ans = userAnswers[i];
      const ok = ans === q.correct;
      if (ok) correct++;
      html += `
        <div class="result-item">
          <strong>Pregunta ${i + 1}</strong>: ${q.itemA.substring(0, 40)}... VS ${q.itemB.substring(0, 40)}...<br>
          Tu respuesta: <span style="color:${ok ? 'var(--success)' : 'var(--danger)'}">${ans || 'sin respuesta'}</span>
          — <span class="correct-answer">Correcta: ${q.correct}</span><br>
          <span style="font-size:0.82rem;color:var(--text2)">${q.explanation}</span>
        </div>`;
    });

    const score = Math.round((correct / EXERCISE_QUESTIONS.length) * 100);
    const scoreColor = score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--gold)' : 'var(--danger)';

    content.innerHTML = `
      <div style="text-align:center;padding:20px;background:var(--bg3);border-radius:12px;margin-bottom:20px">
        <div style="font-size:3rem;font-weight:900;color:${scoreColor}">${score}%</div>
        <div style="color:var(--text2)">${correct}/${EXERCISE_QUESTIONS.length} respuestas correctas</div>
        <div style="margin-top:8px;font-size:0.9rem;color:var(--text3)">
          ${score === 100 ? '🏆 ¡Excelente! Dominas la clasificación contrastiva.' :
            score >= 80  ? '🌟 ¡Muy bien! Entiendes bien el aprendizaje contrastivo.' :
            score >= 60  ? '📚 Bien, revisa las explicaciones para reforzar.' :
                           '💡 Revisa la sección de aprendizaje contrastivo para entender mejor.'}
        </div>
      </div>
      ${html}`;

    document.getElementById('btnNewGame')?.addEventListener('click', () => {
      userAnswers = {};
      currentQIdx = 0;
      if (exerciseEl) exerciseEl.style.display = 'block';
      if (resultsEl) resultsEl.style.display = 'none';
      showQuestion(0);
    });
  }

  document.getElementById('btnPositive')?.addEventListener('click', () => handleAnswer('positivo'));
  document.getElementById('btnNegative')?.addEventListener('click', () => handleAnswer('negativo'));
}

/* ══════════════════════════════════════════════
   FIREBASE MODE (con Firebase configurado)
══════════════════════════════════════════════ */
function initFirebaseMode() {
  let db;
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    db = firebase.database();
  } catch (e) {
    console.warn('Firebase init failed, falling back to local mode:', e);
    initLocalMode();
    return;
  }

  const lobby   = document.getElementById('collabLobby');
  const room    = document.getElementById('collabRoom');
  const warning = document.getElementById('firebaseWarning');

  if (warning) warning.style.display = 'none';
  if (lobby)   lobby.style.display = 'block';

  let roomCode = '';
  let userId = 'user_' + Math.random().toString(36).slice(2, 9);
  let myName = '';
  let currentQIdx = 0;
  let roomRef = null;

  document.getElementById('btnCreateRoom')?.addEventListener('click', async () => {
    myName = document.getElementById('creatorName')?.value.trim();
    if (!myName) { alert('Por favor escribe tu nombre.'); return; }
    roomCode = generateCode();

    try {
      await db.ref(`rooms/${roomCode}`).set({
        createdAt: Date.now(),
        phase: 'playing',
        currentQ: 0,
        participants: {
          [userId]: { name: myName, joinedAt: Date.now(), answers: {} }
        }
      });
      joinRoom(roomCode);
    } catch (e) {
      alert('Error creando sala. Verifica la configuración de Firebase.');
      console.error(e);
    }
  });

  document.getElementById('btnJoinRoom')?.addEventListener('click', async () => {
    const code = document.getElementById('joinCode')?.value.trim().toUpperCase();
    myName = document.getElementById('joinerName')?.value.trim();
    if (!code || !myName) { alert('Escribe el código de sala y tu nombre.'); return; }

    try {
      const snap = await db.ref(`rooms/${code}`).get();
      if (!snap.exists()) { alert('Sala no encontrada. Verifica el código.'); return; }

      await db.ref(`rooms/${code}/participants/${userId}`).set({
        name: myName, joinedAt: Date.now(), answers: {}
      });
      joinRoom(code);
    } catch (e) {
      alert('Error al unirse. Verifica el código o la conexión.');
      console.error(e);
    }
  });

  function joinRoom(code) {
    roomCode = code;
    roomRef = db.ref(`rooms/${code}`);
    if (lobby) lobby.style.display = 'none';
    if (room)  room.style.display = 'block';

    document.getElementById('displayRoomCode').textContent = code;

    // Copy link
    document.getElementById('btnCopyLink')?.addEventListener('click', () => {
      const url = `${window.location.origin}${window.location.pathname}?sala=${code}`;
      navigator.clipboard.writeText(url).then(() => {
        const btn = document.getElementById('btnCopyLink');
        btn.textContent = '✅ Copiado';
        setTimeout(() => { btn.textContent = '📋 Copiar enlace'; }, 2000);
      });
    });

    // Listen to participants
    roomRef.child('participants').on('value', snap => {
      const parts = snap.val() || {};
      const list = document.getElementById('participantsList');
      if (list) {
        list.innerHTML = Object.values(parts)
          .map(p => `<span class="participant-chip">👤 ${p.name}</span>`)
          .join('');
      }
    });

    // Listen to current question
    roomRef.child('currentQ').on('value', snap => {
      const q = snap.val() || 0;
      showQuestion(q);
    });

    // Listen for results phase
    roomRef.child('phase').on('value', snap => {
      if (snap.val() === 'results') showFinalResults();
    });
  }

  function showQuestion(idx) {
    currentQIdx = idx;
    const q = EXERCISE_QUESTIONS[idx];

    document.getElementById('currentQ').textContent = idx + 1;
    document.getElementById('totalQ').textContent = EXERCISE_QUESTIONS.length;
    const fill = document.getElementById('progressFill');
    if (fill) fill.style.width = `${(idx / EXERCISE_QUESTIONS.length) * 100}%`;

    document.getElementById('pairItemA').textContent = q.itemA;
    document.getElementById('pairItemB').textContent = q.itemB;

    const posBtn = document.getElementById('btnPositive');
    const negBtn = document.getElementById('btnNegative');
    if (posBtn) { posBtn.disabled = false; posBtn.style.opacity = '1'; }
    if (negBtn) { negBtn.disabled = false; negBtn.style.opacity = '1'; }

    // Live results for this question
    const liveResults = document.getElementById('liveResults');
    if (liveResults) liveResults.innerHTML = '';

    roomRef.child('participants').on('value', snap => {
      const parts = snap.val() || {};
      let pos = 0, neg = 0, total = Object.keys(parts).length;
      Object.values(parts).forEach(p => {
        const ans = p.answers?.[idx];
        if (ans === 'positivo') pos++;
        if (ans === 'negativo') neg++;
      });
      if (liveResults && (pos + neg) > 0) {
        liveResults.innerHTML = `
          <div style="font-size:0.85rem;color:var(--text2);margin-top:12px">
            <strong>Respuestas en vivo:</strong>
            Par Positivo: <strong style="color:var(--success)">${pos}</strong> &nbsp;|&nbsp;
            Par Negativo: <strong style="color:var(--danger)">${neg}</strong>
            &nbsp;(de ${total} participantes)
          </div>`;
      }
    });
  }

  async function handleAnswer(answer) {
    const q = EXERCISE_QUESTIONS[currentQIdx];
    const posBtn = document.getElementById('btnPositive');
    const negBtn = document.getElementById('btnNegative');
    if (posBtn) { posBtn.disabled = true; posBtn.style.opacity = '0.6'; }
    if (negBtn) { negBtn.disabled = true; negBtn.style.opacity = '0.6'; }

    await roomRef.child(`participants/${userId}/answers/${currentQIdx}`).set(answer);

    const isCorrect = answer === q.correct;
    const liveResults = document.getElementById('liveResults');
    if (liveResults) {
      const prev = liveResults.innerHTML;
      liveResults.innerHTML = prev + `
        <div style="padding:10px;border-radius:8px;background:${isCorrect ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)'};border:1px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'};margin-top:10px">
          <strong style="color:${isCorrect ? 'var(--success)' : 'var(--danger)'}">${isCorrect ? '✅ ¡Correcto!' : '❌ Incorrecto'}</strong><br>
          <span style="font-size:0.82rem;color:var(--text2)">${q.explanation}</span>
        </div>`;
    }

    // Check if we should advance (creator role: first participant advances)
    setTimeout(async () => {
      if (currentQIdx < EXERCISE_QUESTIONS.length - 1) {
        await roomRef.child('currentQ').set(currentQIdx + 1);
      } else {
        await roomRef.child('phase').set('results');
      }
    }, 3000);
  }

  function showFinalResults() {
    const exerciseEl = document.getElementById('collabExercise');
    const resultsEl  = document.getElementById('collabResults');
    if (exerciseEl) exerciseEl.style.display = 'none';
    if (resultsEl)  resultsEl.style.display = 'block';

    roomRef.child('participants').once('value', snap => {
      const parts = snap.val() || {};
      const content = document.getElementById('resultsContent');
      if (!content) return;

      let html = '<h4 style="margin-bottom:12px">Respuestas del grupo:</h4>';
      EXERCISE_QUESTIONS.forEach((q, i) => {
        let pos = 0, neg = 0, names = { positivo: [], negativo: [] };
        Object.values(parts).forEach(p => {
          const ans = p.answers?.[i];
          if (ans === 'positivo') { pos++; names.positivo.push(p.name); }
          if (ans === 'negativo') { neg++; names.negativo.push(p.name); }
        });
        html += `
          <div class="result-item">
            <strong>Pregunta ${i + 1}</strong>: ${q.itemA.substring(0, 50)}...<br>
            ✅ Par Positivo: ${pos} votos (${names.positivo.join(', ') || 'ninguno'})<br>
            ❌ Par Negativo: ${neg} votos (${names.negativo.join(', ') || 'ninguno'})<br>
            <span class="correct-answer">Respuesta correcta: ${q.correct.toUpperCase()}</span><br>
            <span style="font-size:0.82rem;color:var(--text2)">${q.explanation}</span>
          </div>`;
      });
      content.innerHTML = html;
    });

    document.getElementById('btnNewGame')?.addEventListener('click', async () => {
      await roomRef.set({
        createdAt: Date.now(),
        phase: 'playing',
        currentQ: 0,
        participants: { [userId]: { name: myName, joinedAt: Date.now(), answers: {} } }
      });
    });
  }

  document.getElementById('btnPositive')?.addEventListener('click', () => handleAnswer('positivo'));
  document.getElementById('btnNegative')?.addEventListener('click', () => handleAnswer('negativo'));

  // Check URL for room code
  const urlParams = new URLSearchParams(window.location.search);
  const roomFromURL = urlParams.get('sala');
  if (roomFromURL) {
    const joinCode = document.getElementById('joinCode');
    if (joinCode) joinCode.value = roomFromURL;
  }
}

/* ── Helper: generate 6-char uppercase code ── */
function generateCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

/* ── INIT ── */
const warningEl = document.getElementById('firebaseWarning');
const localBtn  = document.getElementById('btnLocalMode');

if (FIREBASE_CONFIGURED) {
  initFirebaseMode();
} else {
  // Show warning with local mode option
  if (warningEl) warningEl.style.display = 'block';
  localBtn?.addEventListener('click', () => {
    initLocalMode();
  });
}
