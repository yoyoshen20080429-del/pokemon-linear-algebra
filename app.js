window.PokeLA = window.PokeLA || {};

(function () {
  const STORAGE_KEY = "poke_la_completed_chapters_v1";
  let currentChapterIdx = 0;
  let completedSet = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) completedSet = new Set(saved);
  } catch (_) {
    completedSet = new Set();
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...completedSet]));
    } catch (_) {}
  }

  function updateProgressUI() {
    const total = window.PokeLA.CHAPTERS.length;
    const done = completedSet.size;
    document.getElementById("progress-text").textContent = `進度 ${done}/${total}`;
    document.getElementById("progress-bar-fill").style.width = `${(done / total) * 100}%`;
  }

  function switchView(viewName) {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".view-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `view-${viewName}`);
    });
  }

  function renderSidebar() {
    const listEl = document.getElementById("chapter-list");
    listEl.innerHTML = "";
    window.PokeLA.CHAPTERS.forEach((ch, idx) => {
      const btn = document.createElement("button");
      btn.className = `chapter-item ${idx === currentChapterIdx ? "active" : ""}`;
      btn.innerHTML = `
        <img src="${ch.sprites[0]}" alt="" />
        <div class="chapter-item-meta">
          <div class="chapter-item-num">Chapter ${ch.id}</div>
          <div class="chapter-item-title">${ch.shortTitle}</div>
        </div>
        <span class="chapter-done-badge">${completedSet.has(ch.id) ? "✓" : ""}</span>
      `;
      btn.addEventListener("click", () => {
        currentChapterIdx = idx;
        renderLesson();
      });
      listEl.appendChild(btn);
    });
  }

  function renderLesson() {
    renderSidebar();
    updateProgressUI();

    const ch = window.PokeLA.CHAPTERS[currentChapterIdx];
    const heroEl = document.getElementById("lesson-hero");
    heroEl.innerHTML = `
      <div>
        <span class="lesson-hero-tag">${ch.sourcesTag}</span>
        <h1>${ch.title}</h1>
        <p>${ch.subtitle}</p>
      </div>
      <div class="hero-sprites">
        ${ch.sprites.map((s) => `<img src="${s}" alt="寶可夢教材素材" />`).join("")}
      </div>
    `;

    const bodyEl = document.getElementById("lesson-body");
    bodyEl.innerHTML = `
      <div class="theory-column">${ch.theoryHTML}</div>
      <div class="lab-column">
        <div class="lab-card">
          <div class="lab-card-header">
            <h3>${ch.labTitle}</h3>
          </div>
          <canvas id="lesson-canvas" width="600" height="450"></canvas>
          <div class="lab-controls-panel">${ch.labControlsHTML}</div>
        </div>
      </div>
    `;

    const canvasEl = document.getElementById("lesson-canvas");
    ch.mountLab(canvasEl);

    const prevBtn = document.getElementById("prev-chapter-btn");
    const nextBtn = document.getElementById("next-chapter-btn");
    const completeBtn = document.getElementById("complete-chapter-btn");

    prevBtn.disabled = currentChapterIdx === 0;
    nextBtn.disabled = currentChapterIdx === window.PokeLA.CHAPTERS.length - 1;
    completeBtn.textContent = completedSet.has(ch.id) ? "✓ 本章已掌握（點擊取消）" : "✓ 標記本章已掌握";
  }

  function initLessonNavButtons() {
    document.getElementById("prev-chapter-btn").addEventListener("click", () => {
      if (currentChapterIdx > 0) {
        currentChapterIdx--;
        renderLesson();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    document.getElementById("next-chapter-btn").addEventListener("click", () => {
      if (currentChapterIdx < window.PokeLA.CHAPTERS.length - 1) {
        currentChapterIdx++;
        renderLesson();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    document.getElementById("complete-chapter-btn").addEventListener("click", () => {
      const ch = window.PokeLA.CHAPTERS[currentChapterIdx];
      if (completedSet.has(ch.id)) completedSet.delete(ch.id);
      else completedSet.add(ch.id);
      saveProgress();
      renderLesson();
    });
  }

  function initSandbox() {
    const pickerEl = document.getElementById("sb-pokemon-picker");
    const canvasEl = document.getElementById("sandbox-canvas");
    const inA = document.getElementById("sb-a");
    const inB = document.getElementById("sb-b");
    const inC = document.getElementById("sb-c");
    const inD = document.getElementById("sb-d");
    const inVx = document.getElementById("sb-vx");
    const inVy = document.getElementById("sb-vy");
    const angleSlider = document.getElementById("sb-angle-slider");
    const angleLabel = document.getElementById("sb-angle-label");
    const detVal = document.getElementById("sb-det-val");
    const rankVal = document.getElementById("sb-rank-val");
    const calcBox = document.getElementById("sb-calc-box");
    const hoverCoords = document.getElementById("sb-hover-coords");

    const lab = new window.PokeLA.MatrixLabCanvas(canvasEl, {
      scale: 66,
      mat: { a: 1, b: 0, c: 0, d: 1 },
      vec: { x: 2, y: 1 },
      spriteSrc: window.PokeLA.POKEMON[0].file,
      onHover: (mx, my) => {
        hoverCoords.textContent = `座標: (${mx.toFixed(1)}, ${my.toFixed(1)})`;
      }
    });

    function syncUIFromLab() {
      const { a, b, c, d } = lab.mat;
      const { x, y } = lab.vec;
      inA.value = Number(a.toFixed(2));
      inB.value = Number(b.toFixed(2));
      inC.value = Number(c.toFixed(2));
      inD.value = Number(d.toFixed(2));
      inVx.value = Number(x.toFixed(2));
      inVy.value = Number(y.toFixed(2));

      const det = a * d - b * c;
      const isZero = Math.hypot(a, b, c, d) < 0.04;
      const rank = isZero ? 0 : Math.abs(det) < 0.03 ? 1 : 2;
      detVal.textContent = `det(A) = ${det.toFixed(2)}`;
      rankVal.textContent =
        rank === 2
          ? "Rank = 2（保留 2D 面積）"
          : rank === 1
          ? "Rank = 1（壓扁成 1D 直線！）"
          : "Rank = 0（全部吸進原點！）";

      const tx = a * x + b * y;
      const ty = c * x + d * y;
      calcBox.innerHTML = `
        T(v) = A v = x·T(e₁) + y·T(e₂)<br/>
        = ${x.toFixed(1)}·[${a.toFixed(2)}, ${c.toFixed(2)}]ᵀ + ${y.toFixed(1)}·[${b.toFixed(2)}, ${d.toFixed(2)}]ᵀ<br/>
        = <strong>[${tx.toFixed(2)}, ${ty.toFixed(2)}]ᵀ</strong>
      `;
    }

    lab.onChange = syncUIFromLab;
    syncUIFromLab();

    // Pokemon Picker (all 17 images)
    window.PokeLA.POKEMON.forEach((p, idx) => {
      const btn = document.createElement("button");
      btn.className = `poke-thumb-btn ${idx === 0 ? "active" : ""}`;
      btn.title = `${p.name} (${p.en}) - ${p.role}`;
      btn.innerHTML = `<img src="${p.file}" alt="${p.name}" /><span>${p.name}</span>`;
      btn.addEventListener("click", () => {
        pickerEl.querySelectorAll(".poke-thumb-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        lab.setSprite(p.file);
      });
      pickerEl.appendChild(btn);
    });

    const onMatInput = () => {
      lab.setMatrix(
        parseFloat(inA.value) || 0,
        parseFloat(inB.value) || 0,
        parseFloat(inC.value) || 0,
        parseFloat(inD.value) || 0,
        true
      );
    };
    [inA, inB, inC, inD].forEach((el) => el.addEventListener("input", onMatInput));

    const onVecInput = () => {
      lab.vec.x = parseFloat(inVx.value) || 0;
      lab.vec.y = parseFloat(inVy.value) || 0;
      lab.render();
      syncUIFromLab();
    };
    [inVx, inVy].forEach((el) => el.addEventListener("input", onVecInput));

    document.querySelectorAll("#sb-presets .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [a, b, c, d] = btn.dataset.mat.split(",").map(Number);
        lab.animateToMatrix({ a, b, c, d });
      });
    });

    angleSlider.addEventListener("input", () => {
      const deg = Number(angleSlider.value);
      angleLabel.textContent = `${deg}°`;
      const rad = (deg * Math.PI) / 180;
      lab.setMatrix(Math.cos(rad), -Math.sin(rad), Math.sin(rad), Math.cos(rad), true);
    });

    document.getElementById("sb-reset-btn").addEventListener("click", () => {
      angleSlider.value = "0";
      angleLabel.textContent = "0°";
      lab.vec = { x: 2, y: 1 };
      lab.animateToMatrix({ a: 1, b: 0, c: 0, d: 1 });
    });

    document.getElementById("sb-animate-btn").addEventListener("click", () => {
      lab.animateToMatrix({ ...lab.mat });
    });

    document.getElementById("sb-show-grid").addEventListener("change", (e) => {
      lab.showGrid = e.target.checked;
      lab.render();
    });
    document.getElementById("sb-show-sprite").addEventListener("change", (e) => {
      lab.showSprite = e.target.checked;
      lab.render();
    });
    document.getElementById("sb-show-eigen").addEventListener("change", (e) => {
      lab.showEigen = e.target.checked;
      lab.render();
    });
  }

  function initSources() {
    const grid = document.getElementById("sources-grid");
    grid.innerHTML = window.PokeLA.SOURCES.map(
      (s) => `
      <article class="source-card">
        <div class="source-card-top">
          <img src="${s.sprite}" alt="" />
          <div>
            <div class="source-tag">${s.tag}</div>
            <h3>${s.title}</h3>
          </div>
        </div>
        <p>${s.summary}</p>
        <div style="font-size:0.8rem; font-weight:700; color:#0f172a;">${s.chapters}</div>
        <a class="source-link" href="${s.url}" target="_blank" rel="noopener noreferrer">${s.url} ↗</a>
      </article>
    `
    ).join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.PokeLA.switchView = switchView;

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    initLessonNavButtons();
    renderLesson();
    initSandbox();
    initSources();
    window.PokeLA.createQuizController(
      document.getElementById("quiz-card-area"),
      document.getElementById("quiz-progress-dots"),
      document.getElementById("quiz-score-badge"),
      document.getElementById("quiz-restart-btn")
    );
  });
})();
