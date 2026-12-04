(() => {
  const STORAGE_KEY = "animo_especial_v1";

  const DEFAULT_NOTES = [
    "No tienes que hacer nada productivo hoy. Tu único trabajo es descansar y dejarte cuidar.",
    "Incluso los días nublados pasan. Mañana será un poquito más ligero que hoy.",
    "Tu sonrisa vale oro, pero hoy tienes permiso total de solo descansar bajo la cobija.",
    "Si hoy solo pudiste dar el 20%, eso ya fue tu 100% de hoy. ¡Y está perfecto!",
    "Eres una de las personas más fuertes y bonitas que conozco, aunque hoy te sientas sin pilas.",
    "Un pasito a la vez: toma agüita, respira hondo y suelta cualquier pendiente.",
    "Estoy aquí para lo que necesites, aunque sea para hacerte compañía en silencio.",
    "Recuerda que el cuerpo también pide pausas para recargarse. Abrázate mucho.",
    "Pronto vas a volver a reírte a carcajadas como siempre. Mientras tanto, a consentirte.",
    "Eres muy importante para mí. Ojalá este mensajito te saque al menos media sonrisa."
  ];

  const MOOD_RESPONSES = {
    cansado: {
      icon: "🧸",
      headline: "Modo descanso activado",
      message: "Cierra los ojos un ratito, suelta el celular si te pesa y deja que la almohada haga su magia. Hoy nadie te apura."
    },
    frio: {
      icon: "☕",
      headline: "Operación cobija y té calientito",
      message: "Ponte tus calcetines más suavecitos, prepárate algo tibio y envuélvete como burrito. ¡Aquí va un abrazo extra calientito!"
    },
    aburrido: {
      icon: "🫧",
      headline: "Un poco de distracción ligera",
      message: "Prueba reventar unas burbujas en la sección de abajo o pon tu peli de confort favorita de fondo sin presión."
    },
    triste: {
      icon: "💛",
      headline: "Está bien no sentirse al 100%",
      message: "Cuando el cuerpo se siente mal, el ánimo también baja un poco. No estás sol@: aquí tienes un abrazo enorme y muchas notas en el frasco."
    },
    mejorando: {
      icon: "🌻",
      headline: "¡Qué alegría saber eso!",
      message: "Paso a pasito vas recuperando tu energía. Celebra cada pequeña mejoría y sigue cuidándote con mucha paciencia."
    }
  };

  const DEFAULT_COUPONS = [
    {
      id: "te",
      emoji: "🍵",
      title: "Té o caldito calientito",
      desc: "Preparado especialmente para apapacharte."
    },
    {
      id: "peli",
      emoji: "🎬",
      title: "Maratón sin culpas",
      desc: "Tú eliges la peli o serie y nadie opina."
    },
    {
      id: "abrazo",
      emoji: "🤗",
      title: "Abrazo largo sin prisa",
      desc: "Canjeable en cuanto nos veamos (o doble virtual hoy)."
    },
    {
      id: "cero",
      emoji: "🛋️",
      title: "Día de cero pendientes",
      desc: "Permiso oficial para descansar todo el día."
    }
  ];

  const BUBBLE_WORDS = ["Calma", "Fuerza", "Abrazo", "Sonrisa", "Luz", "Paciencia", "Ánimo", "Descanso", "Cariño"];
  const BUBBLE_COLORS = ["#ffd6cc", "#ffe8b3", "#d4f5dd", "#e3dcff", "#cfeaff"];

  let state = {
    recipientName: "persona especial",
    senderName: "quien te quiere mucho",
    hugs: 0,
    notes: [...DEFAULT_NOTES],
    currentNoteIdx: 0,
    redeemedCoupons: [],
    bubbleScore: 0,
    soundEnabled: true
  };

  let audioCtx = null;
  let breatheInterval = null;
  let breatheRunning = false;
  let toastTimeout = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state = {
          ...state,
          ...parsed,
          notes: Array.isArray(parsed.notes) && parsed.notes.length ? parsed.notes : [...DEFAULT_NOTES],
          redeemedCoupons: Array.isArray(parsed.redeemedCoupons) ? parsed.redeemedCoupons : []
        };
      }
    } catch (_) {
      // Ignorar si localStorage no está disponible
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignorar si localStorage no está disponible
    }
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  function playChime(freq = 520) {
    if (!state.soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, audioCtx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.19);
    } catch (_) {
      // Silencio seguro si el navegador bloquea audio
    }
  }

  function fireConfetti(particleCount = 45) {
    if (typeof window.confetti === "function") {
      window.confetti({
        particleCount,
        spread: 65,
        origin: { y: 0.7 },
        colors: ["#f06a5b", "#f5b73b", "#4fb477", "#8b74e8"]
      });
    }
  }

  function renderIdentity() {
    document.getElementById("recipient-name").textContent = state.recipientName;
    document.getElementById("sender-name").textContent = state.senderName;
    document.getElementById("hug-count").textContent = String(state.hugs);
    document.getElementById("bubble-score").textContent = String(state.bubbleScore);
    const soundBtn = document.getElementById("btn-sound-toggle");
    soundBtn.textContent = state.soundEnabled ? "🔊" : "🔇";
    soundBtn.title = state.soundEnabled ? "Sonido activado" : "Sonido silenciado";
  }

  function renderNote() {
    const idx = Math.max(0, Math.min(state.currentNoteIdx, state.notes.length - 1));
    state.currentNoteIdx = idx;
    document.getElementById("note-text").textContent = `"${state.notes[idx]}"`;
    document.getElementById("note-progress").textContent = `${idx + 1} / ${state.notes.length}`;
  }

  function renderCoupons() {
    const grid = document.getElementById("coupons-grid");
    grid.innerHTML = "";
    DEFAULT_COUPONS.forEach((coupon) => {
      const isRedeemed = state.redeemedCoupons.includes(coupon.id);
      const card = document.createElement("div");
      card.className = `coupon-card${isRedeemed ? " redeemed" : ""}`;
      card.innerHTML = `
        <div>
          <div class="coupon-emoji">${coupon.emoji}</div>
          <h3 class="coupon-title">${coupon.title}</h3>
          <p class="coupon-desc">${coupon.desc}</p>
        </div>
        <button class="coupon-btn" type="button" data-coupon-id="${coupon.id}">
          ${isRedeemed ? "✓ Canjeado" : "Canjear cupón"}
        </button>
      `;
      grid.appendChild(card);
    });
    document.getElementById("coupons-count").textContent =
      `${state.redeemedCoupons.length} / ${DEFAULT_COUPONS.length} canjeados`;
  }

  function spawnBubbles(count = 7) {
    const arena = document.getElementById("bubble-arena");
    if (!arena) return;
    const width = arena.clientWidth || 320;
    const height = arena.clientHeight || 250;

    for (let i = 0; i < count; i++) {
      const size = 62 + Math.floor(Math.random() * 24);
      const x = Math.max(8, Math.floor(Math.random() * (width - size - 16)));
      const y = Math.max(8, Math.floor(Math.random() * (height - size - 16)));
      const word = BUBBLE_WORDS[Math.floor(Math.random() * BUBBLE_WORDS.length)];
      const color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bubble-item";
      btn.textContent = word;
      btn.style.width = `${size}px`;
      btn.style.height = `${size}px`;
      btn.style.left = `${x}px`;
      btn.style.top = `${y}px`;
      btn.style.backgroundColor = color;
      btn.style.animationDelay = `${(Math.random() * 1.5).toFixed(2)}s`;

      btn.addEventListener("click", () => {
        playChime(480 + Math.random() * 240);
        state.bubbleScore += 1;
        saveState();
        document.getElementById("bubble-score").textContent = String(state.bubbleScore);
        btn.style.transform = "scale(1.25)";
        btn.style.opacity = "0";
        setTimeout(() => {
          btn.remove();
          if (arena.querySelectorAll(".bubble-item").length < 4) {
            spawnBubbles(4);
          }
        }, 140);
      });

      arena.appendChild(btn);
    }
  }

  function stopBreathing() {
    clearInterval(breatheInterval);
    breatheInterval = null;
    breatheRunning = false;
    const circle = document.getElementById("breathe-circle");
    circle.classList.remove("inhale", "hold", "exhale");
    document.getElementById("breathe-phase").textContent = "Listo";
    document.getElementById("breathe-timer").textContent = "4s";
    document.getElementById("btn-toggle-breathe").textContent = "Iniciar respiración";
  }

  function startBreathing() {
    clearInterval(breatheInterval);
    breatheRunning = true;
    document.getElementById("btn-toggle-breathe").textContent = "Pausar respiración";

    const phases = [
      { key: "inhale", label: "Inhala", seconds: 4 },
      { key: "hold", label: "Sostén", seconds: 4 },
      { key: "exhale", label: "Exhala", seconds: 4 }
    ];

    let phaseIdx = 0;
    let remaining = phases[0].seconds;
    const circle = document.getElementById("breathe-circle");
    const phaseEl = document.getElementById("breathe-phase");
    const timerEl = document.getElementById("breathe-timer");

    function applyPhase() {
      const p = phases[phaseIdx];
      circle.classList.remove("inhale", "hold", "exhale");
      circle.classList.add(p.key);
      phaseEl.textContent = p.label;
      timerEl.textContent = `${remaining}s`;
    }

    applyPhase();
    breatheInterval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        phaseIdx = (phaseIdx + 1) % phases.length;
        remaining = phases[phaseIdx].seconds;
        playChime(phaseIdx === 0 ? 440 : phaseIdx === 1 ? 520 : 390);
      }
      applyPhase();
    }, 1000);
  }

  function bindEvents() {
    document.getElementById("btn-send-hug").addEventListener("click", () => {
      state.hugs += 1;
      saveState();
      renderIdentity();
      playChime(587);
      fireConfetti(50);
      showToast("¡Abrazo virtual enviado con mucho cariño! 🤗");
    });

    document.getElementById("btn-sound-toggle").addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      saveState();
      renderIdentity();
      if (state.soundEnabled) playChime(520);
    });

    document.querySelectorAll(".mood-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".mood-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const mood = MOOD_RESPONSES[btn.dataset.mood];
        if (!mood) return;
        document.getElementById("mood-icon").textContent = mood.icon;
        document.getElementById("mood-headline").textContent = mood.headline;
        document.getElementById("mood-message").textContent = mood.message;
        playChime(490);
      });
    });

    document.getElementById("btn-next-note").addEventListener("click", () => {
      if (state.notes.length > 1) {
        let next = state.currentNoteIdx;
        while (next === state.currentNoteIdx) {
          next = Math.floor(Math.random() * state.notes.length);
        }
        state.currentNoteIdx = next;
      }
      saveState();
      renderNote();
      playChime(540);
    });

    document.getElementById("note-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("custom-note-input");
      const text = input.value.trim();
      if (!text) return;
      state.notes.push(text);
      state.currentNoteIdx = state.notes.length - 1;
      input.value = "";
      saveState();
      renderNote();
      playChime(620);
      showToast("¡Nota guardada en el frasco! ✨");
    });

    document.getElementById("coupons-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-coupon-id]");
      if (!btn) return;
      const id = btn.dataset.couponId;
      if (state.redeemedCoupons.includes(id)) {
        state.redeemedCoupons = state.redeemedCoupons.filter((item) => item !== id);
      } else {
        state.redeemedCoupons.push(id);
        fireConfetti(30);
        playChime(650);
        showToast("¡Cupón canjeado! Toca disfrutarlo 💛");
      }
      saveState();
      renderCoupons();
    });

    document.getElementById("btn-reset-coupons").addEventListener("click", () => {
      state.redeemedCoupons = [];
      saveState();
      renderCoupons();
      showToast("Cupones listos para volver a usar");
    });

    document.querySelectorAll(".tab-btn").forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        document.querySelectorAll(".tab-btn").forEach((t) => {
          const active = t.dataset.tab === target;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        document.getElementById("panel-breathe").hidden = target !== "breathe";
        document.getElementById("panel-bubbles").hidden = target !== "bubbles";
        if (target !== "breathe" && breatheRunning) stopBreathing();
        if (target === "bubbles" && document.getElementById("bubble-arena").children.length === 0) {
          spawnBubbles(7);
        }
      });
    });

    document.getElementById("btn-toggle-breathe").addEventListener("click", () => {
      if (breatheRunning) stopBreathing();
      else startBreathing();
    });

    document.getElementById("btn-spawn-bubbles").addEventListener("click", () => {
      spawnBubbles(5);
      playChime(500);
    });

    const modal = document.getElementById("customize-modal");
    const openModal = () => {
      document.getElementById("input-recipient").value = state.recipientName;
      document.getElementById("input-sender").value = state.senderName;
      modal.hidden = false;
    };
    const closeModal = () => {
      modal.hidden = true;
    };

    document.getElementById("btn-open-customize").addEventListener("click", openModal);
    document.getElementById("btn-close-modal").addEventListener("click", closeModal);
    document.getElementById("btn-cancel-modal").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    document.getElementById("customize-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const rec = document.getElementById("input-recipient").value.trim();
      const snd = document.getElementById("input-sender").value.trim();
      if (rec) state.recipientName = rec;
      if (snd) state.senderName = snd;
      saveState();
      renderIdentity();
      closeModal();
      showToast("¡Página personalizada! ☀️");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    renderIdentity();
    renderNote();
    renderCoupons();
    bindEvents();
  });
})();
