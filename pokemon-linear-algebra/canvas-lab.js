window.PokeLA = window.PokeLA || {};

(function () {
  const imageCache = new Map();

  function loadSprite(src, onLoad) {
    if (!src) return null;
    if (imageCache.has(src)) {
      const entry = imageCache.get(src);
      if (entry.loaded) return entry.img;
      if (onLoad) entry.callbacks.push(onLoad);
      return null;
    }
    const img = new Image();
    const entry = { img, loaded: false, callbacks: onLoad ? [onLoad] : [] };
    imageCache.set(src, entry);
    img.onload = () => {
      entry.loaded = true;
      entry.callbacks.forEach((cb) => cb());
      entry.callbacks = [];
    };
    img.src = src;
    return null;
  }

  function computeEigen2x2(a, b, c, d) {
    const trace = a + d;
    const det = a * d - b * c;
    const disc = trace * trace - 4 * det;
    if (Math.abs(a - d) < 1e-6 && Math.abs(b) < 1e-6 && Math.abs(c) < 1e-6) {
      return { allDirections: true, lambda: a, vectors: [] };
    }
    if (disc < -1e-6) {
      return { allDirections: false, complex: true, vectors: [] };
    }
    const sqrtD = Math.sqrt(Math.max(0, disc));
    const lambdas = [0.5 * (trace + sqrtD)];
    if (sqrtD > 1e-4) lambdas.push(0.5 * (trace - sqrtD));

    const vectors = [];
    for (const lam of lambdas) {
      let vx = 0;
      let vy = 0;
      const r1x = a - lam;
      const r1y = b;
      const r2x = c;
      const r2y = d - lam;
      if (Math.hypot(r1x, r1y) >= Math.hypot(r2x, r2y)) {
        vx = -r1y;
        vy = r1x;
      } else {
        vx = -r2y;
        vy = r2x;
      }
      const len = Math.hypot(vx, vy);
      if (len > 1e-6) {
        vectors.push({ lambda: lam, x: vx / len, y: vy / len });
      }
    }
    return { allDirections: false, complex: false, vectors };
  }

  class MatrixLabCanvas {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.scale = options.scale || 64;
      this.mat = options.mat ? { ...options.mat } : { a: 1, b: 0, c: 0, d: 1 };
      this.vec = options.vec ? { ...options.vec } : { x: 2, y: 1 };
      this.vec2 = options.vec2 ? { ...options.vec2 } : null;
      this.showGrid = options.showGrid !== false;
      this.showUnitSquare = options.showUnitSquare !== false;
      this.showBasis = options.showBasis !== false;
      this.showVec = options.showVec !== false;
      this.showSprite = options.showSprite !== false;
      this.showEigen = Boolean(options.showEigen);
      this.showKernel = Boolean(options.showKernel);
      this.draggableBasis = options.draggableBasis !== false;
      this.draggableVec = options.draggableVec !== false;
      this.customTransform = options.customTransform || null;
      this.spriteSrc = options.spriteSrc || "assets/pokemon/0001.webp";
      this.onChange = options.onChange || null;
      this.onHover = options.onHover || null;

      this.dragging = null;
      this.animFrame = null;

      this._setupHiDPI();
      this._bindEvents();
      this.render();
    }

    _setupHiDPI() {
      const dpr = window.devicePixelRatio || 1;
      const w = parseInt(this.canvas.getAttribute("width"), 10) || 640;
      const h = parseInt(this.canvas.getAttribute("height"), 10) || 480;
      this.logicalW = w;
      this.logicalH = h;
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.cx = w / 2;
      this.cy = h / 2;
    }

    toPx(x, y) {
      return {
        px: this.cx + x * this.scale,
        py: this.cy - y * this.scale
      };
    }

    toMath(px, py) {
      return {
        x: (px - this.cx) / this.scale,
        y: (this.cy - py) / this.scale
      };
    }

    applyRule(x, y) {
      if (this.customTransform) {
        return this.customTransform(x, y);
      }
      const { a, b, c, d } = this.mat;
      return { x: a * x + b * y, y: c * x + d * y };
    }

    setMatrix(a, b, c, d, notify = false) {
      this.mat = { a, b, c, d };
      this.customTransform = null;
      this.render();
      if (notify && this.onChange) this.onChange(this.mat, this.vec);
    }

    setSprite(src) {
      this.spriteSrc = src;
      this.render();
    }

    animateToMatrix(target, duration = 650) {
      if (this.animFrame) cancelAnimationFrame(this.animFrame);
      const startMat = { a: 1, b: 0, c: 0, d: 1 };
      const startTime = performance.now();
      const step = (now) => {
        const rawT = Math.min(1, (now - startTime) / duration);
        const t = 1 - Math.pow(1 - rawT, 3);
        this.mat = {
          a: startMat.a + (target.a - startMat.a) * t,
          b: startMat.b + (target.b - startMat.b) * t,
          c: startMat.c + (target.c - startMat.c) * t,
          d: startMat.d + (target.d - startMat.d) * t
        };
        this.render();
        if (this.onChange) this.onChange(this.mat, this.vec);
        if (rawT < 1) {
          this.animFrame = requestAnimationFrame(step);
        } else {
          this.animFrame = null;
        }
      };
      this.animFrame = requestAnimationFrame(step);
    }

    _getPointerPos(evt) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = this.logicalW / rect.width;
      const sy = this.logicalH / rect.height;
      return {
        px: (evt.clientX - rect.left) * sx,
        py: (evt.clientY - rect.top) * sy
      };
    }

    _bindEvents() {
      this.canvas.addEventListener("pointerdown", (evt) => {
        const { px, py } = this._getPointerPos(evt);
        const candidates = [];

        if (this.draggableVec && this.showVec) {
          const vp = this.toPx(this.vec.x, this.vec.y);
          candidates.push({ type: "vec", dist: Math.hypot(px - vp.px, py - vp.py) });
        }
        if (this.draggableBasis && this.showBasis && !this.customTransform) {
          const e1p = this.toPx(this.mat.a, this.mat.c);
          const e2p = this.toPx(this.mat.b, this.mat.d);
          candidates.push({ type: "e1", dist: Math.hypot(px - e1p.px, py - e1p.py) });
          candidates.push({ type: "e2", dist: Math.hypot(px - e2p.px, py - e2p.py) });
        }
        candidates.sort((u, v) => u.dist - v.dist);
        if (candidates.length && candidates[0].dist <= 22) {
          this.dragging = candidates[0].type;
          this.canvas.setPointerCapture(evt.pointerId);
        }
      });

      this.canvas.addEventListener("pointermove", (evt) => {
        const { px, py } = this._getPointerPos(evt);
        const m = this.toMath(px, py);
        if (this.onHover) this.onHover(m.x, m.y);
        if (!this.dragging) return;

        const snap = evt.shiftKey ? 0.5 : 0.1;
        const sx = Math.round(m.x / snap) * snap;
        const sy = Math.round(m.y / snap) * snap;
        const clampedX = Math.max(-4.5, Math.min(4.5, Number(sx.toFixed(2))));
        const clampedY = Math.max(-3.8, Math.min(3.8, Number(sy.toFixed(2))));

        if (this.dragging === "e1") {
          this.mat.a = clampedX;
          this.mat.c = clampedY;
        } else if (this.dragging === "e2") {
          this.mat.b = clampedX;
          this.mat.d = clampedY;
        } else if (this.dragging === "vec") {
          this.vec.x = clampedX;
          this.vec.y = clampedY;
        }
        this.render();
        if (this.onChange) this.onChange(this.mat, this.vec);
      });

      const stopDrag = () => {
        this.dragging = null;
      };
      this.canvas.addEventListener("pointerup", stopDrag);
      this.canvas.addEventListener("pointercancel", stopDrag);
    }

    _drawArrow(x1, y1, x2, y2, color, width = 3, label = "", dashed = false) {
      const ctx = this.ctx;
      const p1 = this.toPx(x1, y1);
      const p2 = this.toPx(x2, y2);
      const dx = p2.px - p1.px;
      const dy = p2.py - p1.py;
      const len = Math.hypot(dx, dy);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      if (dashed) ctx.setLineDash([6, 5]);

      ctx.beginPath();
      ctx.moveTo(p1.px, p1.py);
      ctx.lineTo(p2.px, p2.py);
      ctx.stroke();

      if (len > 8) {
        const ang = Math.atan2(dy, dx);
        const head = 11;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(p2.px, p2.py);
        ctx.lineTo(p2.px - head * Math.cos(ang - Math.PI / 7), p2.py - head * Math.sin(ang - Math.PI / 7));
        ctx.lineTo(p2.px - head * Math.cos(ang + Math.PI / 7), p2.py - head * Math.sin(ang + Math.PI / 7));
        ctx.closePath();
        ctx.fill();
      }

      if (label) {
        ctx.font = "bold 13px 'Segoe UI', sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        const lx = p2.px + 8;
        const ly = p2.py - 8;
        ctx.strokeText(label, lx, ly);
        ctx.fillStyle = color;
        ctx.fillText(label, lx, ly);
      }
      ctx.restore();
    }

    _drawHandle(x, y, color) {
      const ctx = this.ctx;
      const p = this.toPx(x, y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.px, p.py, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      const w = this.logicalW;
      const h = this.logicalH;
      ctx.clearRect(0, 0, w, h);

      // 1. Background fixed reference grid
      ctx.save();
      ctx.strokeStyle = "#eef2f7";
      ctx.lineWidth = 1;
      for (let gx = -8; gx <= 8; gx++) {
        const p = this.toPx(gx, 0);
        ctx.beginPath();
        ctx.moveTo(p.px, 0);
        ctx.lineTo(p.px, h);
        ctx.stroke();
      }
      for (let gy = -6; gy <= 6; gy++) {
        const p = this.toPx(0, gy);
        ctx.beginPath();
        ctx.moveTo(0, p.py);
        ctx.lineTo(w, p.py);
        ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, this.cy);
      ctx.lineTo(w, this.cy);
      ctx.moveTo(this.cx, 0);
      ctx.lineTo(this.cx, h);
      ctx.stroke();

      // Axis labels
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px Consolas, monospace";
      for (let gx = -4; gx <= 4; gx++) {
        if (gx === 0) continue;
        const p = this.toPx(gx, 0);
        ctx.fillText(String(gx), p.px - 4, this.cy + 14);
      }
      for (let gy = -3; gy <= 3; gy++) {
        if (gy === 0) continue;
        const p = this.toPx(0, gy);
        ctx.fillText(String(gy), this.cx + 6, p.py + 4);
      }
      ctx.restore();

      // 2. Transformed grid (curved or straight depending on applyRule!)
      if (this.showGrid) {
        ctx.save();
        for (let i = -5; i <= 5; i++) {
          ctx.strokeStyle = i === 0 ? "rgba(14, 165, 233, 0.55)" : "rgba(56, 189, 248, 0.28)";
          ctx.lineWidth = i === 0 ? 1.8 : 1.1;

          // Vertical line x = i
          ctx.beginPath();
          for (let s = -5; s <= 5; s += 0.25) {
            const tp = this.applyRule(i, s);
            const px = this.toPx(tp.x, tp.y);
            if (s === -5) ctx.moveTo(px.px, px.py);
            else ctx.lineTo(px.px, px.py);
          }
          ctx.stroke();

          // Horizontal line y = i
          ctx.beginPath();
          for (let s = -5; s <= 5; s += 0.25) {
            const tp = this.applyRule(s, i);
            const px = this.toPx(tp.x, tp.y);
            if (s === -5) ctx.moveTo(px.px, px.py);
            else ctx.lineTo(px.px, px.py);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Transformed unit square [0,1]x[0,1]
      if (this.showUnitSquare) {
        const p00 = this.applyRule(0, 0);
        const p10 = this.applyRule(1, 0);
        const p11 = this.applyRule(1, 1);
        const p01 = this.applyRule(0, 1);
        const c00 = this.toPx(p00.x, p00.y);
        const c10 = this.toPx(p10.x, p10.y);
        const c11 = this.toPx(p11.x, p11.y);
        const c01 = this.toPx(p01.x, p01.y);

        ctx.save();
        ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
        ctx.strokeStyle = "rgba(5, 150, 105, 0.65)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(c00.px, c00.py);
        ctx.lineTo(c10.px, c10.py);
        ctx.lineTo(c11.px, c11.py);
        ctx.lineTo(c01.px, c01.py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 4. Transformed Pokemon Sprite inside unit square / around origin
      if (this.showSprite && this.spriteSrc) {
        const img = loadSprite(this.spriteSrc, () => this.render());
        if (img) {
          ctx.save();
          if (this.customTransform) {
            // For non-linear visual demo, place sprite at transformed (0.8, 0.8)
            const pt = this.applyRule(0.65, 0.65);
            const px = this.toPx(pt.x, pt.y);
            ctx.globalAlpha = 0.9;
            ctx.drawImage(img, px.px - 36, px.py - 36, 72, 72);
          } else {
            const { a, b, c, d } = this.mat;
            const det = a * d - b * c;
            ctx.translate(this.cx, this.cy);
            ctx.transform(a, -c, -b, d, 0, 0);
            ctx.globalAlpha = Math.abs(det) < 0.02 ? 0.45 : 0.88;
            // Draw in unit square [0, 1.3] x [0, 1.3] anchored near origin
            const size = this.scale * 1.15;
            ctx.drawImage(img, 4, -size - 4, size, size);
          }
          ctx.restore();
        }
      }

      // 5. Eigenvectors (if enabled and linear)
      if (this.showEigen && !this.customTransform) {
        const eig = computeEigen2x2(this.mat.a, this.mat.b, this.mat.c, this.mat.d);
        if (!eig.allDirections && !eig.complex) {
          ctx.save();
          for (const ev of eig.vectors) {
            const pA = this.toPx(-ev.x * 6, -ev.y * 6);
            const pB = this.toPx(ev.x * 6, ev.y * 6);
            ctx.strokeStyle = "rgba(234, 179, 8, 0.85)";
            ctx.lineWidth = 2;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.moveTo(pA.px, pA.py);
            ctx.lineTo(pB.px, pB.py);
            ctx.stroke();
            ctx.setLineDash([]);
            this._drawArrow(0, 0, ev.x * 1.6, ev.y * 1.6, "#ca8a04", 2.5, `特徵軸 (λ=${ev.lambda.toFixed(2)})`);
          }
          ctx.restore();
        }
      }

      // 6. Kernel line (if rank === 1)
      if (this.showKernel && !this.customTransform) {
        const { a, b, c, d } = this.mat;
        const det = a * d - b * c;
        if (Math.abs(det) < 0.03) {
          let kx = 0;
          let ky = 0;
          if (Math.hypot(a, b) > 1e-4) {
            kx = -b;
            ky = a;
          } else if (Math.hypot(c, d) > 1e-4) {
            kx = -d;
            ky = c;
          }
          const klen = Math.hypot(kx, ky);
          if (klen > 1e-5) {
            kx /= klen;
            ky /= klen;
            const k1 = this.toPx(-kx * 6, -ky * 6);
            const k2 = this.toPx(kx * 6, ky * 6);
            ctx.save();
            ctx.strokeStyle = "#e11d48";
            ctx.lineWidth = 3;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(k1.px, k1.py);
            ctx.lineTo(k2.px, k2.py);
            ctx.stroke();
            ctx.fillStyle = "#e11d48";
            ctx.font = "bold 12px 'Segoe UI', sans-serif";
            const lbl = this.toPx(kx * 2.2, ky * 2.2);
            ctx.fillText("Kernel 核空間 (Av = 0)", lbl.px + 6, lbl.py - 6);
            ctx.restore();
          }
        }
      }

      // 7. Origin dot (to check "線性必過原點")
      const originOut = this.applyRule(0, 0);
      const origPx = this.toPx(originOut.x, originOut.y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(origPx.px, origPx.py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = Math.hypot(originOut.x, originOut.y) < 1e-3 ? "#0f172a" : "#e11d48";
      ctx.fill();
      if (Math.hypot(originOut.x, originOut.y) >= 1e-3) {
        ctx.font = "bold 12px 'Segoe UI', sans-serif";
        ctx.fillStyle = "#e11d48";
        ctx.fillText(`T(0) 跑掉了！(${originOut.x.toFixed(1)}, ${originOut.y.toFixed(1)})`, origPx.px + 8, origPx.py - 8);
      }
      ctx.restore();

      // 8. Basis vectors T(e1), T(e2)
      if (this.showBasis) {
        const te1 = this.applyRule(1, 0);
        const te2 = this.applyRule(0, 1);
        this._drawArrow(0, 0, te1.x, te1.y, "#0284c7", 3.2, `T(e₁) (${te1.x.toFixed(1)}, ${te1.y.toFixed(1)})`);
        this._drawArrow(0, 0, te2.x, te2.y, "#ea580c", 3.2, `T(e₂) (${te2.x.toFixed(1)}, ${te2.y.toFixed(1)})`);
        if (this.draggableBasis && !this.customTransform) {
          this._drawHandle(te1.x, te1.y, "#0284c7");
          this._drawHandle(te2.x, te2.y, "#ea580c");
        }
      }

      // 9. Test vector v -> T(v)
      if (this.showVec) {
        const tv = this.applyRule(this.vec.x, this.vec.y);
        this._drawArrow(0, 0, this.vec.x, this.vec.y, "#94a3b8", 2.2, `v (${this.vec.x.toFixed(1)}, ${this.vec.y.toFixed(1)})`, true);
        this._drawArrow(0, 0, tv.x, tv.y, "#7c3aed", 3.2, `T(v) (${tv.x.toFixed(1)}, ${tv.y.toFixed(1)})`);
        if (this.draggableVec) {
          this._drawHandle(this.vec.x, this.vec.y, "#94a3b8");
        }
      }

      // Optional vec2 (for additivity demo T(u+v) = T(u)+T(v))
      if (this.vec2) {
        const u = this.vec;
        const v = this.vec2;
        const sum = { x: u.x + v.x, y: u.y + v.y };
        const tu = this.applyRule(u.x, u.y);
        const tv = this.applyRule(v.x, v.y);
        const tsum = this.applyRule(sum.x, sum.y);
        this._drawArrow(0, 0, v.x, v.y, "#64748b", 2, `u₂`, true);
        this._drawArrow(0, 0, tv.x, tv.y, "#059669", 2.8, `T(u₂)`);
        this._drawArrow(0, 0, tsum.x, tsum.y, "#db2777", 3, `T(v+u₂)`);
        // Draw T(v) + T(u2) tip
        const expectedSum = { x: tu.x + tv.x, y: tu.y + tv.y };
        const ep = this.toPx(expectedSum.x, expectedSum.y);
        ctx.save();
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ep.px, ep.py, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#b45309";
        ctx.font = "bold 11px 'Segoe UI', sans-serif";
        ctx.fillText("T(v)+T(u₂)", ep.px + 10, ep.py + 14);
        ctx.restore();
      }
    }
  }

  window.PokeLA.MatrixLabCanvas = MatrixLabCanvas;
  window.PokeLA.computeEigen2x2 = computeEigen2x2;
})();
