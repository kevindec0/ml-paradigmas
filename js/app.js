/* ═══════════════════════════════════════════════
   app.js — Navigation, Quizzes, Theme
═══════════════════════════════════════════════ */

'use strict';

/* ── THEME ── */
const themeKey = 'ml-theme';
const savedTheme = localStorage.getItem(themeKey) || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

function updateThemeIcons(theme) {
  const icon = theme === 'dark' ? '☀️' : '🌙';
  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    const iconEl = btn.querySelector('#themeIcon');
    if (iconEl) iconEl.textContent = icon;
    else btn.textContent = icon;
  });
}
updateThemeIcons(savedTheme);

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(themeKey, next);
  updateThemeIcons(next);
}

document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
document.getElementById('themeToggleMobile')?.addEventListener('click', toggleTheme);

/* ── MOBILE SIDEBAR ── */
const sidebar = document.getElementById('sidebar');
const hamburger = document.getElementById('hamburger');
const overlay = document.getElementById('sidebarOverlay');

function openSidebar() {
  sidebar.classList.add('open');
  overlay.classList.add('active');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
}
function closeSidebar() {
  sidebar.classList.remove('open');
  overlay.classList.remove('active');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
}

hamburger?.addEventListener('click', () => {
  sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
});
overlay?.addEventListener('click', closeSidebar);

/* Close sidebar when a nav link is clicked on mobile */
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    if (window.innerWidth <= 900) closeSidebar();
  });
});

/* ── SMOOTH SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const id = anchor.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const offset = window.innerWidth <= 900 ? 70 : 0;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - offset,
      behavior: 'smooth'
    });
  });
});

/* ── ACTIVE NAV LINK — IntersectionObserver ── */
const sections = document.querySelectorAll('.paradigm-section[id]');
const navLinks = document.querySelectorAll('.nav-link[data-target]');

const observerOptions = {
  root: null,
  rootMargin: '-20% 0px -50% 0px',
  threshold: 0
};

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.target === id);
      });
    }
  });
}, observerOptions);

sections.forEach(sec => observer.observe(sec));

/* ── QUIZZES ── */
const quizData = {
  q1: {
    correct: 'b',
    feedback: {
      a: '❌ Incorrecto. Agrupar clientes sin etiquetas es aprendizaje <strong>no supervisado</strong> (clustering).',
      b: '✅ ¡Correcto! Predecir spam usa correos previamente etiquetados como spam/no-spam — eso es aprendizaje supervisado: el modelo aprende de pares (entrada, etiqueta).',
      c: '❌ Incorrecto. Un robot aprendiendo por recompensas es aprendizaje por <strong>refuerzo</strong>.'
    }
  },
  q2: {
    correct: 'c',
    feedback: {
      a: '❌ Incorrecto. La regresión logística aprende de datos etiquetados — es supervisado.',
      b: '❌ Incorrecto. Una red con fotos etiquetadas de perros y gatos es aprendizaje supervisado.',
      c: '✅ ¡Correcto! K-means agrupa datos sin conocer las etiquetas — descubre la estructura por sí solo, sin ninguna respuesta correcta proporcionada. Eso es no supervisado.'
    }
  },
  q3: {
    correct: 'a',
    feedback: {
      a: '✅ ¡Correcto! El semisupervisado es valioso porque aprovecha la abundancia de datos no etiquetados (baratos) junto con pocos datos etiquetados (caros), reduciendo enormemente el costo de anotación.',
      b: '❌ Incorrecto. No siempre supera al supervisado; depende de la calidad y cantidad de datos etiquetados.',
      c: '❌ Incorrecto. Sí necesita algunos datos etiquetados para funcionar correctamente.'
    }
  },
  q4: {
    correct: 'b',
    feedback: {
      a: '❌ Incorrecto. El aprendizaje autosupervisado no requiere etiquetas humanas.',
      b: '✅ ¡Correcto! El modelo genera sus propias "pseudo-etiquetas" ocultando partes de los datos (palabras, parches de imagen) y aprendiendo a predecirlas. El "examen" y la "respuesta" provienen del mismo dato crudo.',
      c: '❌ Incorrecto. El autosupervisado no usa etiquetas de otros modelos supervisados; genera las suyas propias desde la estructura de los datos.'
    }
  },
  q5: {
    correct: 'b',
    feedback: {
      a: '❌ Incorrecto. Sigue necesitando algunos datos de la tarea destino para el fine-tuning.',
      b: '✅ ¡Correcto! El modelo base ya sabe "cómo funciona el mundo" — al fine-tunearlo para tu tarea específica, necesitas muchos menos datos porque parte de un conocimiento rico ya adquirido.',
      c: '❌ Incorrecto. El Transfer Learning no garantiza modelos más pequeños; el tamaño depende de la arquitectura.'
    }
  },
  q6: {
    correct: 'c',
    feedback: {
      a: '❌ Incorrecto. El aprendizaje por refuerzo no usa datos etiquetados por humanos.',
      b: '❌ Incorrecto. No hay una función de pérdida sobre datos de entrenamiento prefijados — el agente aprende interactuando.',
      c: '✅ ¡Correcto! La recompensa del entorno (positiva o negativa tras cada acción) es la única señal de aprendizaje. El agente aprende a maximizarla con el tiempo.'
    }
  },
  q7: {
    correct: 'b',
    feedback: {
      a: '❌ Incorrecto. El RLHF no tiene como objetivo primario la longitud de las respuestas.',
      b: '✅ ¡Correcto! RLHF alinea el comportamiento del modelo con lo que los humanos consideran útil, seguro y honesto, haciendo que el modelo maximice recompensas basadas en preferencias humanas.',
      c: '❌ Incorrecto. RLHF no reduce el número de parámetros.'
    }
  },
  q8: {
    correct: 'a',
    feedback: {
      a: '✅ ¡Correcto! En el in-context learning, los pesos del modelo no cambian en absoluto. El modelo usa los ejemplos del prompt como contexto y generaliza el patrón. Es una propiedad emergente del preentrenamiento masivo.',
      b: '❌ Incorrecto. Los pesos no se ajustan durante la inferencia en el in-context learning.',
      c: '❌ Incorrecto. Ninguna capa del modelo se ajusta; todo funciona a través del mecanismo de atención sobre el contexto.'
    }
  },
  q9: {
    correct: 'c',
    feedback: {
      a: '❌ Incorrecto. Los World Models son más eficientes en datos, no menos.',
      b: '❌ Incorrecto. DreamerV3 funciona en robótica y control, no solo en videojuegos.',
      c: '✅ ¡Correcto! El World Model actúa como un simulador interno: el agente puede imaginar miles de trayectorias posibles y elegir la mejor sin interactuar con el mundo real, siendo mucho más eficiente.'
    }
  }
};

document.querySelectorAll('.quiz-options').forEach(container => {
  const quizId = container.dataset.quiz;
  const data = quizData[quizId];
  if (!data) return;

  const feedbackEl = document.getElementById(`fb-${quizId}`);
  const buttons = container.querySelectorAll('.quiz-opt');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const val = btn.dataset.val;
      const isCorrect = val === data.correct;

      // Mark visual states
      buttons.forEach(b => {
        b.disabled = true;
        if (b.dataset.val === data.correct) b.classList.add('correct');
        else if (b === btn && !isCorrect) b.classList.add('incorrect');
      });

      // Show feedback
      if (feedbackEl) {
        feedbackEl.innerHTML = data.feedback[val] || '';
        feedbackEl.className = `quiz-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
      }

      // Scroll feedback into view on mobile
      if (feedbackEl && window.innerWidth <= 900) {
        feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  });
});

/* ── TABS (autosupervisado section) ── */
document.querySelectorAll('.tabs-nav').forEach(nav => {
  const tabBtns = nav.querySelectorAll('.tab-btn');
  const container = nav.closest('.tabs-container');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;
      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      container.querySelectorAll('.tab-content').forEach(tc => {
        tc.classList.toggle('active', tc.id === `tab-${tabId}`);
      });
    });
  });
});
