(function () {
  let current = 0;
  const slides = Array.from(document.querySelectorAll(".slide"));
  const counterEl = document.getElementById("slide-counter");
  const prevBtn = document.getElementById("prev-slide-btn");
  const nextBtn = document.getElementById("next-slide-btn");
  const thumbStrip = document.getElementById("thumb-strip");
  const overviewModal = document.getElementById("overview-modal");
  const overviewGrid = document.getElementById("overview-grid");

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function showSlide(idx) {
    current = Math.max(0, Math.min(slides.length - 1, idx));
    slides.forEach((s, i) => s.classList.toggle("active", i === current));
    counterEl.textContent = `${pad2(current + 1)} / ${pad2(slides.length)}`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === slides.length - 1;

    thumbStrip.querySelectorAll(".thumb-pill").forEach((pill, i) => {
      pill.classList.toggle("active", i === current);
      if (i === current) {
        pill.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });

    overviewGrid.querySelectorAll(".ov-card").forEach((card, i) => {
      card.classList.toggle("active", i === current);
    });
  }

  function buildNavigation() {
    slides.forEach((s, i) => {
      const title = s.dataset.title || `第 ${i + 1} 頁`;
      const pill = document.createElement("button");
      pill.className = "thumb-pill";
      pill.textContent = `${pad2(i + 1)}. ${title}`;
      pill.addEventListener("click", () => showSlide(i));
      thumbStrip.appendChild(pill);

      const ov = document.createElement("button");
      ov.className = "ov-card";
      ov.innerHTML = `<small>投影片 ${pad2(i + 1)}</small><div>${title}</div>`;
      ov.addEventListener("click", () => {
        overviewModal.classList.add("hidden");
        showSlide(i);
      });
      overviewGrid.appendChild(ov);
    });
  }

  prevBtn.addEventListener("click", () => showSlide(current - 1));
  nextBtn.addEventListener("click", () => showSlide(current + 1));

  document.getElementById("toggle-grid-overview").addEventListener("click", () => {
    overviewModal.classList.toggle("hidden");
  });
  document.getElementById("close-overview").addEventListener("click", () => {
    overviewModal.classList.add("hidden");
  });

  document.getElementById("toggle-fullscreen").addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      showSlide(current + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      showSlide(current - 1);
    } else if (e.key === "g" || e.key === "G") {
      overviewModal.classList.toggle("hidden");
    } else if (e.key === "f" || e.key === "F") {
      document.getElementById("toggle-fullscreen").click();
    } else if (e.key === "Escape") {
      overviewModal.classList.add("hidden");
    }
  });

  // Slide 4: Interactive Linearity Checker
  function initSlide4() {
    const canvas = document.getElementById("slide4-canvas");
    if (!canvas) return;
    const lab = new window.PokeLA.MatrixLabCanvas(canvas, {
      scale: 50,
      mat: { a: 1.5, b: 0, c: 0, d: 0.8 },
      vec: { x: 1.5, y: 1.0 },
      vec2: { x: 0.5, y: 1.2 },
      spriteSrc: "assets/pokemon/0005-1.webp",
      draggableBasis: false,
      draggableVec: true
    });

    const status = document.getElementById("s4-status");
    const rules = {
      scale: {
        fn: null,
        mat: { a: 1.5, b: 0, c: 0, d: 0.8 },
        msg: "✅ 線性成立！原點不動、網格保持筆直等距，黃圈與粉紅箭頭重合。"
      },
      shift: {
        fn: (x, y) => ({ x: x + 1.5, y: y + 0.6 }),
        msg: "❌ 平移陷阱！原點跑到了 (1.5, 0.6)，違反「線性必過原點」！"
      },
      bend: {
        fn: (x, y) => ({ x: x + 0.25 * y * y, y }),
        msg: "❌ 彎曲陷阱！出現 y² 把直線網格掰彎了，不是線性變換！"
      }
    };

    const apply = (k) => {
      const r = rules[k];
      if (r.fn) lab.customTransform = r.fn;
      else {
        lab.customTransform = null;
        lab.mat = { ...r.mat };
      }
      lab.render();
      status.innerHTML = r.msg;
    };
    apply("scale");

    document.querySelectorAll("#s4-rule-btns .slide-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#s4-rule-btns .slide-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        apply(btn.dataset.rule);
      });
    });
  }

  // Slide 6: Interactive Basis-to-Matrix Blackboard
  function initSlide6() {
    const canvas = document.getElementById("slide6-canvas");
    if (!canvas) return;
    const matDisplay = document.getElementById("s6-matrix-display");
    const calcBox = document.getElementById("s6-vec-calc");

    const updateBoard = (mat, vec) => {
      matDisplay.innerHTML = `
        <span class="c-e1-light">${mat.a.toFixed(1)}</span>
        <span class="c-e2-light">${mat.b.toFixed(1)}</span>
        <span class="c-e1-light">${mat.c.toFixed(1)}</span>
        <span class="c-e2-light">${mat.d.toFixed(1)}</span>
      `;
      const tx = mat.a * vec.x + mat.b * vec.y;
      const ty = mat.c * vec.x + mat.d * vec.y;
      calcBox.innerHTML = `
        測試向量 v = [${vec.x.toFixed(1)}, ${vec.y.toFixed(1)}]ᵀ<br/>
        T(v) = ${vec.x.toFixed(1)}·[${mat.a.toFixed(1)}, ${mat.c.toFixed(1)}]ᵀ + ${vec.y.toFixed(1)}·[${mat.b.toFixed(1)}, ${mat.d.toFixed(1)}]ᵀ = <strong>[${tx.toFixed(2)}, ${ty.toFixed(2)}]ᵀ</strong>
      `;
    };

    const lab = new window.PokeLA.MatrixLabCanvas(canvas, {
      scale: 50,
      mat: { a: 1.2, b: 0.4, c: 0.2, d: 1.1 },
      vec: { x: 1.5, y: 1.0 },
      spriteSrc: "assets/pokemon/0002.webp",
      onChange: updateBoard
    });
    updateBoard(lab.mat, lab.vec);

    document.getElementById("s6-btn-id").addEventListener("click", () => lab.setMatrix(1, 0, 0, 1, true));
    document.getElementById("s6-btn-reflect").addEventListener("click", () => lab.setMatrix(0, 1, 1, 0, true));
    document.getElementById("s6-btn-vt").addEventListener("click", () => lab.setMatrix(-2, 4, 5, -1, true));
  }

  // Slide 7: 5 Geometric Moves + Angle Slider
  function initSlide7() {
    const canvas = document.getElementById("slide7-canvas");
    if (!canvas) return;
    const detInfo = document.getElementById("s7-det-info");
    const lab = new window.PokeLA.MatrixLabCanvas(canvas, {
      scale: 48,
      mat: { a: 1.5, b: 0, c: 0, d: 1.5 },
      vec: { x: 1, y: 1 },
      spriteSrc: "assets/pokemon/0006-3.webp"
    });

    const refresh = () => {
      const { a, b, c, d } = lab.mat;
      const det = a * d - b * c;
      detInfo.innerHTML = `當前矩陣 <code>[ ${a.toFixed(2)}  ${b.toFixed(2)} ; ${c.toFixed(2)}  ${d.toFixed(2)} ]</code> ｜ 面積倍率 |det(A)| = <strong>${Math.abs(det).toFixed(2)}</strong>`;
    };
    lab.onChange = refresh;
    refresh();

    document.querySelectorAll("#s7-presets .slide-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#s7-presets .slide-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const [a, b, c, d] = btn.dataset.mat.split(",").map(Number);
        lab.spriteSrc = btn.dataset.sprite;
        lab.animateToMatrix({ a, b, c, d });
      });
    });

    const slider = document.getElementById("s7-angle");
    const degEl = document.getElementById("s7-deg");
    slider.addEventListener("input", () => {
      const deg = Number(slider.value);
      degEl.textContent = `${deg}°`;
      const rad = (deg * Math.PI) / 180;
      lab.spriteSrc = "assets/pokemon/0146.webp";
      lab.setMatrix(Math.cos(rad), -Math.sin(rad), Math.sin(rad), Math.cos(rad), true);
    });
  }

  // Slide 8: Kernel & Rank-Nullity
  function initSlide8() {
    const canvas = document.getElementById("slide8-canvas");
    if (!canvas) return;
    const status = document.getElementById("s8-status");
    const lab = new window.PokeLA.MatrixLabCanvas(canvas, {
      scale: 48,
      mat: { a: 1.2, b: 0.4, c: 0.3, d: 1.1 },
      vec: { x: -1, y: 2 },
      spriteSrc: "assets/pokemon/0150.webp",
      showKernel: true
    });

    const refresh = () => {
      const { a, b, c, d } = lab.mat;
      const det = a * d - b * c;
      const isZero = Math.hypot(a, b, c, d) < 0.05;
      const rank = isZero ? 0 : Math.abs(det) < 0.04 ? 1 : 2;
      status.innerHTML = `Rank = <strong>${rank}</strong> ｜ Nullity (核空間維度) = <strong>${2 - rank}</strong> ｜ det(A) = ${det.toFixed(2)}`;
    };
    lab.onChange = refresh;
    refresh();

    const modes = {
      rank2: { a: 1.2, b: 0.4, c: 0.3, d: 1.1 },
      rank1: { a: 1.0, b: 0.5, c: 1.0, d: 0.5 },
      rank0: { a: 0, b: 0, c: 0, d: 0 }
    };

    document.querySelectorAll("#s8-modes .slide-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#s8-modes .slide-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        lab.animateToMatrix(modes[btn.dataset.mode]);
      });
    });
  }

  // Slide 9: Eigenvectors
  function initSlide9() {
    const canvas = document.getElementById("slide9-canvas");
    if (!canvas) return;
    const lab = new window.PokeLA.MatrixLabCanvas(canvas, {
      scale: 48,
      mat: { a: 1.5, b: 0.6, c: 0.6, d: 1.5 },
      vec: { x: 1.8, y: 0.6 },
      spriteSrc: "assets/pokemon/0150-X.webp",
      showEigen: true
    });

    document.querySelectorAll("#s9-presets .slide-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#s9-presets .slide-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const [a, b, c, d] = btn.dataset.mat.split(",").map(Number);
        lab.spriteSrc = a === 0.6 ? "assets/pokemon/0150-Y.webp" : "assets/pokemon/0150-X.webp";
        lab.animateToMatrix({ a, b, c, d });
      });
    });
  }

  // Slide 11: Quick Quiz
  function initSlide11Quiz() {
    document.querySelectorAll("#slide11-quiz .sq-card").forEach((card) => {
      const ans = Number(card.dataset.ans);
      const fb = card.querySelector(".sq-fb");
      const opts = card.querySelectorAll(".sq-opt");
      opts.forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = Number(btn.dataset.i);
          opts.forEach((o, idx) => {
            o.disabled = true;
            if (idx === ans) o.classList.add("ok");
            else if (idx === picked) o.classList.add("bad");
          });
          fb.style.color = picked === ans ? "#059669" : "#dc2626";
          fb.textContent = `${picked === ans ? "🎉 答對！" : "💡 答錯了～"} ${fb.dataset.explain}`;
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    buildNavigation();
    showSlide(0);
    initSlide4();
    initSlide6();
    initSlide7();
    initSlide8();
    initSlide9();
    initSlide11Quiz();
  });
})();
