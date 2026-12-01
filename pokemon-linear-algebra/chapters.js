window.PokeLA = window.PokeLA || {};

(function () {
  function fmtMatHTML(a, b, c, d) {
    return `<span class="inline-mat">
      <span class="txt-e1">${a}</span><span class="txt-e2">${b}</span>
      <span class="txt-e1">${c}</span><span class="txt-e2">${d}</span>
    </span>`;
  }

  function fmtVecHTML(x, y, cls = "") {
    return `<span class="inline-vec ${cls}"><span>${x}</span><span>${y}</span></span>`;
  }

  const CHAPTERS = [
    {
      id: 1,
      shortTitle: "變換機器與線性檢驗",
      title: "第 1 章｜變換機器與「線性必過原點」",
      subtitle: "矩陣不只是靜態數字表格，而是一台吃進向量、吐出新向量的「空間變形機器」。",
      sprites: ["assets/pokemon/0004.webp", "assets/pokemon/0005.webp", "assets/pokemon/0006.webp"],
      sourcesTag: "整合來源：Bosh Kuo (Ch2-7)、Uedu 優物理、Varsity Tutors",
      theoryHTML: `
        <div class="concept-block">
          <h3>🔥 從「函數」進化成「線性變換」</h3>
          <p>在國中數學裡，函數 f(x) 吃進一個數字、吐出一個數字。在線性代數中，<strong>變換 (Transformation)</strong> 則是吃進一個<strong>向量</strong>（例如小火龍在地圖上的位置 ${fmtVecHTML("x", "y")}），吐出一個新向量 T(<strong>v</strong>)。</p>
          <ul>
            <li><strong>定義域 (Domain)</strong>：所有可輸入的向量空間（例如 2D 平面 ℝ²）。</li>
            <li><strong>對應域 (Codomain)</strong>：輸出所屬的空間；若從 ℝ² 映回 ℝ²，特稱為<strong>運算子 (Operator)</strong>。</li>
            <li><strong>值域 / 像 (Range / Image)</strong>：所有「真正走得到」的輸出向量集合。</li>
          </ul>
        </div>

        <div class="concept-block">
          <h3>⚖️ 兩大黃金守則：什麼才算「線性」？</h3>
          <p>並非所有變換都叫線性變換！一個變換 T 必須像誠實的寶可夢一樣「保持結構」，滿足兩條規則：</p>
          <div class="math-formula">① 加法保持性：T(u + v) = T(u) + T(v)</div><br/>
          <div class="math-formula">② 純量乘法保持性：T(c · u) = c · T(u)</div>
          <p>幾何直覺上，這代表變換後<strong>「原本的直線必須依然筆直，而且網格線要保持平行與等距」</strong>！</p>
          <div class="callout-box">
            <strong>⚡ 初學者必背排雷口訣：「線性必過原點」</strong><br/>
            只要將零向量 <strong>0</strong> = ${fmtVecHTML(0, 0)} 代入，線性變換必定滿足 <strong>T(0) = 0</strong>。<br/>
            如果規則裡出現<strong>常數平移</strong>（例如 (x + 2, y)），或是<strong>次方 / 三角函數</strong>（如 x²、sin(x)），它就<strong>不是</strong>線性變換！
          </div>
        </div>

        <div class="concept-block">
          <h3>🎯 小試身手：抓出非線性陷阱！</h3>
          <p>以下哪一個變換規則<strong>是合法的線性變換</strong>？</p>
          <div class="mini-check-box" id="ch1-mini-check">
            <div class="mini-check-options">
              <button class="chip-btn" data-ans="wrong" data-msg="❌ (x + 1, y) 把原點 (0,0) 搬到了 (1,0)，違反「線性必過原點」！">A. T(x, y) = (x + 1, y)</button>
              <button class="chip-btn" data-ans="wrong" data-msg="❌ 出現了 x² 平方項，會把直線網格掰彎，不滿足純量乘法保持性！">B. T(x, y) = (x², 2y)</button>
              <button class="chip-btn" data-ans="correct" data-msg="✅ 正確！每一項都是輸入座標的常數倍數相加，且 T(0,0)=(0,0)！">C. T(x, y) = (2x - y, x + 3y)</button>
            </div>
            <p id="ch1-mini-feedback" class="muted-text" style="margin:8px 0 0;"></p>
          </div>
        </div>
      `,
      labTitle: "🔬 互動實驗 1：線性變換檢驗機",
      labControlsHTML: `
        <p class="muted-text" style="margin:0 0 8px;">點擊不同規則，觀察藍色網格是否依然筆直等距，以及原點與「加法保持性 T(v+u₂) = T(v)+T(u₂)」是否成立：</p>
        <div class="chip-row" id="ch1-rule-btns">
          <button class="chip-btn active" data-rule="scale">① 合法伸縮 (1.5x, 0.8y)</button>
          <button class="chip-btn" data-rule="mix">② 合法混合 (x-0.5y, 0.5x+y)</button>
          <button class="chip-btn" data-rule="shift">③ 陷阱：平移 (x+1.5, y+0.6)</button>
          <button class="chip-btn" data-rule="bend">④ 陷阱：彎曲 (x+0.25y², y)</button>
          <button class="chip-btn" data-rule="square">⑤ 陷阱：平方 (0.4x², y)</button>
        </div>
        <div id="ch1-status" class="status-readout status-ok"></div>
      `,
      mountLab(canvasEl) {
        const lab = new window.PokeLA.MatrixLabCanvas(canvasEl, {
          scale: 58,
          mat: { a: 1.5, b: 0, c: 0, d: 0.8 },
          vec: { x: 1.5, y: 1.0 },
          vec2: { x: 0.5, y: 1.2 },
          spriteSrc: "assets/pokemon/0004.webp",
          draggableBasis: false,
          draggableVec: true
        });

        const rules = {
          scale: {
            linear: true,
            mat: { a: 1.5, b: 0, c: 0, d: 0.8 },
            fn: null,
            desc: "✅ <strong>線性變換成立！</strong> 原點停在 (0,0)，網格保持筆直平行，黃色圈 T(v)+T(u₂) 與粉紅箭頭 T(v+u₂) 完全重合。"
          },
          mix: {
            linear: true,
            mat: { a: 1, b: -0.5, c: 0.5, d: 1 },
            fn: null,
            desc: "✅ <strong>線性變換成立！</strong> 旋轉加上放大依然保持原點不動與直線平行，是標準的 2×2 矩陣線性運算。"
          },
          shift: {
            linear: false,
            fn: (x, y) => ({ x: x + 1.5, y: y + 0.6 }),
            desc: "❌ <strong>非線性變換！</strong> 這是「平移 (Translation)」，原點 (0,0) 被移到了 (1.5, 0.6)，而且 T(v+u₂) ≠ T(v)+T(u₂)！"
          },
          bend: {
            linear: false,
            fn: (x, y) => ({ x: x + 0.25 * y * y, y }),
            desc: "❌ <strong>非線性變換！</strong> 因為出現 y²，原本筆直的網格線被掰彎了！加法保持性與純量倍數性都被破壞。"
          },
          square: {
            linear: false,
            fn: (x, y) => ({ x: 0.4 * x * x, y }),
            desc: "❌ <strong>非線性變換！</strong> 出現 x² 讓左右座標折疊在一起，直線間距不再等距，無法寫成單一矩陣乘法。"
          }
        };

        const statusEl = document.getElementById("ch1-status");
        const setRule = (key) => {
          const r = rules[key];
          if (r.fn) {
            lab.customTransform = r.fn;
          } else {
            lab.customTransform = null;
            lab.mat = { ...r.mat };
          }
          lab.render();
          statusEl.className = `status-readout ${r.linear ? "status-ok" : "status-bad"}`;
          statusEl.innerHTML = r.desc;
        };

        setRule("scale");
        document.querySelectorAll("#ch1-rule-btns .chip-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            document.querySelectorAll("#ch1-rule-btns .chip-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            setRule(btn.dataset.rule);
          });
        });

        document.querySelectorAll("#ch1-mini-check .chip-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const fb = document.getElementById("ch1-mini-feedback");
            fb.textContent = btn.dataset.msg;
            fb.style.color = btn.dataset.ans === "correct" ? "#059669" : "#e11d48";
            fb.style.fontWeight = "700";
          });
        });
      }
    },
    {
      id: 2,
      shortTitle: "標準矩陣與基底的秘密",
      title: "第 2 章｜標準矩陣的秘密：只要看兩個基底向量！",
      subtitle: "為什麼區區 4 個數字，就能完全掌控二維平面上無限多個點的去向？",
      sprites: ["assets/pokemon/0001.webp", "assets/pokemon/0002.webp", "assets/pokemon/0003.webp"],
      sourcesTag: "整合來源：Matthew N. Bernstein、Bosh Kuo、Varsity Tutors",
      theoryHTML: `
        <div class="concept-block">
          <h3>🌱 妙蛙種子的座標分解術</h3>
          <p>平面上的任何位置向量 ${fmtVecHTML("x", "y")}，其實都可以拆成兩個「標準積木（標準基底向量）」的線性組合：</p>
          <div class="math-formula">
            ${fmtVecHTML("x", "y")} = x · <span class="txt-e1">${fmtVecHTML(1, 0)}</span> + y · <span class="txt-e2">${fmtVecHTML(0, 1)}</span>
          </div>
          <p>其中 <strong class="txt-e1">e₁ = (1, 0)</strong> 是向右 1 格的藍箭頭，<strong class="txt-e2">e₂ = (0, 1)</strong> 是向上 1 格的橘箭頭。</p>
        </div>

        <div class="concept-block">
          <h3>🧩 矩陣＝線性變換的唯一藍圖</h3>
          <p>因為線性變換會保持加法與乘法，只要對上面那條式子兩邊同時套用 T：</p>
          <div class="math-formula">
            T(${fmtVecHTML("x", "y")}) = x · <span class="txt-e1">T(e₁)</span> + y · <span class="txt-e2">T(e₂)</span>
          </div>
          <p>這就是 Matthew Bernstein 文章的核心結論：<strong>你不需要記住平面上所有點去哪裡，只要記住 T(e₁) 和 T(e₂) 飛去哪裡就夠了！</strong></p>
          <div class="callout-box callout-blue">
            <strong>📌 標準矩陣建構公式：</strong><br/>
            把 <span class="txt-e1">T(e₁)</span> 當作矩陣的<strong>第一行（左欄）</strong>，把 <span class="txt-e2">T(e₂)</span> 當作矩陣的<strong>第二行（右欄）</strong>：<br/>
            <div style="margin-top:6px;">A = ${fmtMatHTML("T(e₁)ₓ", "T(e₂)ₓ", "T(e₁)ᵧ", "T(e₂)ᵧ")} &nbsp;⇒&nbsp; T(v) = A v</div>
          </div>
        </div>

        <div class="concept-block">
          <h3>✨ 經典範例：沿著 y = x 鏡射</h3>
          <p>想像把 x 軸與 y 軸互換：<span class="txt-e1">e₁=(1,0)</span> 變成 <span class="txt-e1">(0,1)</span>，<span class="txt-e2">e₂=(0,1)</span> 變成 <span class="txt-e2">(1,0)</span>。</p>
          <p>把兩者直直放進矩陣的兩行，立刻得到鏡射矩陣 ${fmtMatHTML(0, 1, 1, 0)}！試著在右邊點選「Bernstein 鏡射範例」看看吧！</p>
        </div>
      `,
      labTitle: "🔬 互動實驗 2：拖曳藍橘基底向量，即時拼出標準矩陣",
      labControlsHTML: `
        <div class="chip-row">
          <button class="chip-btn" id="ch2-preset-id">重設單位矩陣</button>
          <button class="chip-btn" id="ch2-preset-bernstein">Bernstein 鏡射範例 [[0,1],[1,0]]</button>
          <button class="chip-btn" id="ch2-preset-vt">Varsity Tutors 例題 [[-2,4],[5,-1]]</button>
        </div>
        <div id="ch2-live-readout" class="status-readout"></div>
      `,
      mountLab(canvasEl) {
        const readout = document.getElementById("ch2-live-readout");
        const updateReadout = (mat, vec) => {
          const outX = mat.a * vec.x + mat.b * vec.y;
          const outY = mat.c * vec.x + mat.d * vec.y;
          readout.innerHTML = `
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
              <span>標準矩陣 A = ${fmtMatHTML(mat.a.toFixed(1), mat.b.toFixed(1), mat.c.toFixed(1), mat.d.toFixed(1))}</span>
              <span>× ${fmtVecHTML(vec.x.toFixed(1), vec.y.toFixed(1), "txt-v")}</span>
              <span>= ${vec.x.toFixed(1)}·<span class="txt-e1">${fmtVecHTML(mat.a.toFixed(1), mat.c.toFixed(1))}</span> + ${vec.y.toFixed(1)}·<span class="txt-e2">${fmtVecHTML(mat.b.toFixed(1), mat.d.toFixed(1))}</span></span>
              <span>= <strong class="txt-v">${fmtVecHTML(outX.toFixed(2), outY.toFixed(2))}</strong></span>
            </div>
            <div style="margin-top:6px; font-size:0.8rem; color:#475569;">💡 直接拖曳畫布上的藍圈（e₁）、橘圈（e₂）或灰圈（v），按住 Shift 可對齊 0.5 格！</div>
          `;
        };

        const lab = new window.PokeLA.MatrixLabCanvas(canvasEl, {
          scale: 58,
          mat: { a: 1.2, b: 0.5, c: 0.2, d: 1.1 },
          vec: { x: 1.5, y: 1.0 },
          spriteSrc: "assets/pokemon/0003.webp",
          onChange: updateReadout
        });
        updateReadout(lab.mat, lab.vec);

        document.getElementById("ch2-preset-id").addEventListener("click", () => lab.setMatrix(1, 0, 0, 1, true));
        document.getElementById("ch2-preset-bernstein").addEventListener("click", () => lab.setMatrix(0, 1, 1, 0, true));
        document.getElementById("ch2-preset-vt").addEventListener("click", () => lab.setMatrix(-2, 4, 5, -1, true));
      }
    },
    {
      id: 3,
      shortTitle: "五大幾何變換與圖形矩陣",
      title: "第 3 章｜五大幾何變換圖鑑＆一次變形整張圖！",
      subtitle: "三聖鳥與噴火龍聯手示範：縮放、旋轉、鏡射、錯切與 2×n 多頂點同時運算。",
      sprites: ["assets/pokemon/0144.webp", "assets/pokemon/0145.webp", "assets/pokemon/0146.webp", "assets/pokemon/0006-3.webp"],
      sourcesTag: "整合來源：Uedu 優物理（旋轉矩陣）、Varsity Tutors（2×n 圖形矩陣）",
      theoryHTML: `
        <div class="concept-block">
          <h3>🦅 幾何變換五大招式表</h3>
          <ul>
            <li><strong>超極巨化縮放 (Scaling)</strong>：${fmtMatHTML("kₓ", 0, 0, "kᵧ")} —— 對角線決定 x、y 軸各自的伸縮倍率（如 kₓ=2, kᵧ=3）。</li>
            <li><strong>火焰鳥旋轉 (Rotation θ)</strong>：${fmtMatHTML("cosθ", "-sinθ", "sinθ", "cosθ")} —— 第一行是轉過 θ 度的 (cosθ, sinθ)，第二行是 (-sinθ, cosθ)。</li>
            <li><strong>急凍鳥鏡射 (Reflection)</strong>：對 y 軸鏡射 ${fmtMatHTML(-1, 0, 0, 1)}；對 x 軸鏡射 ${fmtMatHTML(1, 0, 0, -1)}。</li>
            <li><strong>閃電鳥錯切 (Shear)</strong>：${fmtMatHTML(1, "k", 0, 1)} —— 保持底邊不動，把頂部往水平推斜，像高速衝刺殘影！</li>
            <li><strong>正交投影 (Projection)</strong>：${fmtMatHTML(1, 0, 0, 0)} —— 把整個 2D 世界壓平到 x 軸上。</li>
          </ul>
        </div>

        <div class="concept-block">
          <h3>🖼️ 一次變換多個點（2×n 頂點矩陣）</h3>
          <p>在遊戲引擎或 AP Precalculus 中，我們常把一個圖形的 n 個頂點並排成一個 <strong>2 × n 矩陣 P</strong>，例如單位正方形的四個頂點：</p>
          <div class="math-formula">
            P = <span class="inline-mat" style="grid-template-columns: repeat(4, auto);"><span>0</span><span>1</span><span>1</span><span>0</span><span>0</span><span>0</span><span>1</span><span>1</span></span>
          </div>
          <p>只要算一次矩陣乘法 <strong>A · P</strong>，就能同時算出整張寶可夢圖片與外框的新座標！</p>
        </div>
      `,
      labTitle: "🔬 互動實驗 3：三聖鳥＆噴火龍幾何變換舞台",
      labControlsHTML: `
        <div class="chip-row" id="ch3-presets">
          <button class="chip-btn active" data-sprite="assets/pokemon/0006-3.webp" data-mat="1.6,0,0,1.6">🔥 超極巨化縮放 (1.6×)</button>
          <button class="chip-btn" data-sprite="assets/pokemon/0146.webp" data-mat="0.707,-0.707,0.707,0.707">☀️ 火焰鳥旋轉 45°</button>
          <button class="chip-btn" data-sprite="assets/pokemon/0144.webp" data-mat="-1,0,0,1">❄️ 急凍鳥 Y 軸鏡射</button>
          <button class="chip-btn" data-sprite="assets/pokemon/0145.webp" data-mat="1,0.9,0,1">⚡ 閃電鳥水平錯切</button>
          <button class="chip-btn" data-sprite="assets/pokemon/0006-1.webp" data-mat="1,0,0,0">📉 投影到 X 軸</button>
        </div>
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px; flex-wrap:wrap;">
          <label style="font-size:0.85rem; font-weight:700;">旋轉角度 θ = <span id="ch3-deg">0°</span></label>
          <input id="ch3-angle" type="range" min="-180" max="180" step="5" value="0" style="flex:1; min-width:160px;" />
          <button id="ch3-anim-btn" class="btn btn-primary btn-sm">▶ 播放變換動畫</button>
        </div>
        <div id="ch3-matrix-readout" class="status-readout"></div>
      `,
      mountLab(canvasEl) {
        const readout = document.getElementById("ch3-matrix-readout");
        const lab = new window.PokeLA.MatrixLabCanvas(canvasEl, {
          scale: 56,
          mat: { a: 1.6, b: 0, c: 0, d: 1.6 },
          vec: { x: 1, y: 1 },
          spriteSrc: "assets/pokemon/0006-3.webp"
        });

        const refreshInfo = () => {
          const { a, b, c, d } = lab.mat;
          const det = a * d - b * c;
          const p10 = `(${a.toFixed(1)}, ${c.toFixed(1)})`;
          const p11 = `(${(a + b).toFixed(1)}, ${(c + d).toFixed(1)})`;
          const p01 = `(${b.toFixed(1)}, ${d.toFixed(1)})`;
          readout.innerHTML = `
            <div>當前矩陣 A = ${fmtMatHTML(a.toFixed(2), b.toFixed(2), c.toFixed(2), d.toFixed(2))} &nbsp;|&nbsp; 單位正方形面積倍率 |det(A)| = <strong>${Math.abs(det).toFixed(2)}</strong></div>
            <div style="font-size:0.81rem; color:#475569; margin-top:4px;">2×4 頂點變換 AP 結果：(0,0) → ${p10} → ${p11} → ${p01}</div>
          `;
        };
        lab.onChange = refreshInfo;
        refreshInfo();

        document.querySelectorAll("#ch3-presets .chip-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            document.querySelectorAll("#ch3-presets .chip-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            const [a, b, c, d] = btn.dataset.mat.split(",").map(Number);
            lab.spriteSrc = btn.dataset.sprite;
            lab.animateToMatrix({ a, b, c, d });
          });
        });

        const angleSlider = document.getElementById("ch3-angle");
        const degLabel = document.getElementById("ch3-deg");
        angleSlider.addEventListener("input", () => {
          const deg = Number(angleSlider.value);
          degLabel.textContent = `${deg}°`;
          const rad = (deg * Math.PI) / 180;
          lab.spriteSrc = "assets/pokemon/0146.webp";
          lab.setMatrix(Math.cos(rad), -Math.sin(rad), Math.sin(rad), Math.cos(rad), true);
        });

        document.getElementById("ch3-anim-btn").addEventListener("click", () => {
          lab.animateToMatrix({ ...lab.mat });
        });
      }
    },
    {
      id: 4,
      shortTitle: "核空間 (Kernel) 與值域",
      title: "第 4 章｜降維打擊！核空間 (Kernel) 與值域 (Range)",
      subtitle: "如果把整個 2D 世界壓扁成一條線，哪些向量會「消失在原點」？",
      sprites: ["assets/pokemon/0150.webp", "assets/pokemon/0004-1.webp", "assets/pokemon/0005-1.webp"],
      sourcesTag: "整合來源：Scribd 講義 (#296020907)、Bosh Kuo",
      theoryHTML: `
        <div class="concept-block">
          <h3>🕳️ 核空間 (Kernel / Null Space)</h3>
          <p>某些矩陣會把空間「壓扁」。所有在變換後<strong>剛好跌進原點 0</strong> 的輸入向量，所組成的集合叫做<strong>核空間</strong>：</p>
          <div class="math-formula">ker(T) = { v ∈ ℝ² ｜ A v = 0 }</div>
          <ul>
            <li>當 <strong>det(A) ≠ 0</strong>（可逆矩陣）：空間依然保持 2 維，只有零向量本身留在原點 ⇒ <strong>ker(T) = { 0 }</strong>。</li>
            <li>當 <strong>det(A) = 0</strong>（奇異矩陣）：兩條基底向量被壓成平行（甚至重合），會有一整條線上的向量被壓成 <strong>0</strong>！</li>
          </ul>
        </div>

        <div class="concept-block">
          <h3>📐 值域 (Range) 與「秩—零度定理」</h3>
          <p><strong>值域 Im(T)</strong> 就是矩陣行向量張成的空間（Column Space）——所有「輸出點能到達的地方」。</p>
          <div class="callout-box callout-purple">
            <strong>⚖️ 維度守恆法則（Rank-Nullity Theorem）：</strong><br/>
            <code>dim(Kernel 被壓扁的維度) + dim(Range 留下的維度) = 輸入總維度 (2)</code><br/>
            ・留下 2D 平面 (Rank 2) → 壓扁 0 維 (Nullity 0)<br/>
            ・壓成 1D 直線 (Rank 1) → 壓扁 1 條線 (Nullity 1)<br/>
            ・塌縮成 1 個點 (Rank 0) → 壓扁整個 2D 平面 (Nullity 2)
          </div>
        </div>
      `,
      labTitle: "🔬 互動實驗 4：超夢的維度壓縮實驗",
      labControlsHTML: `
        <div class="chip-row" id="ch4-presets">
          <button class="chip-btn active" data-mode="rank2">Rank 2｜完整 2D 空間 (det ≠ 0)</button>
          <button class="chip-btn" data-mode="rank1">Rank 1｜壓成 1D 直線 (顯示紅色 Kernel)</button>
          <button class="chip-btn" data-mode="proj">Rank 1｜垂直投影到 x 軸 (Kernel = y 軸)</button>
          <button class="chip-btn" data-mode="rank0">Rank 0｜零矩陣塌縮 (全部吸進原點!)</button>
        </div>
        <div id="ch4-status" class="status-readout"></div>
      `,
      mountLab(canvasEl) {
        const statusEl = document.getElementById("ch4-status");
        const lab = new window.PokeLA.MatrixLabCanvas(canvasEl, {
          scale: 56,
          mat: { a: 1.2, b: 0.4, c: 0.3, d: 1.1 },
          vec: { x: -1, y: 2 },
          spriteSrc: "assets/pokemon/0150.webp",
          showKernel: true
        });

        const updateInfo = () => {
          const { a, b, c, d } = lab.mat;
          const det = a * d - b * c;
          const isZeroMat = Math.hypot(a, b, c, d) < 0.05;
          let rank = 2;
          if (isZeroMat) rank = 0;
          else if (Math.abs(det) < 0.04) rank = 1;
          const nullity = 2 - rank;
          const tvx = a * lab.vec.x + b * lab.vec.y;
          const tvy = c * lab.vec.x + d * lab.vec.y;

          statusEl.className = `status-readout ${rank === 2 ? "status-ok" : ""}`;
          statusEl.innerHTML = `
            <strong>det(A) = ${det.toFixed(2)}</strong> &nbsp;|&nbsp;
            Rank (值域維度) = <strong>${rank}</strong> &nbsp;|&nbsp;
            Nullity (核空間維度) = <strong>${nullity}</strong><br/>
            <span>當前測試向量 v = (${lab.vec.x.toFixed(1)}, ${lab.vec.y.toFixed(1)}) → Av = (${tvx.toFixed(2)}, ${tvy.toFixed(2)})。${rank === 1 ? "試著把灰點 v 拖到紅色虛線上，觀察 Av 變成 (0, 0)！" : ""}</span>
          `;
        };
        lab.onChange = updateInfo;
        updateInfo();

        const modes = {
          rank2: { a: 1.2, b: 0.4, c: 0.3, d: 1.1 },
          rank1: { a: 1.0, b: 0.5, c: 1.0, d: 0.5 },
          proj: { a: 1.0, b: 0.0, c: 0.0, d: 0.0 },
          rank0: { a: 0.0, b: 0.0, c: 0.0, d: 0.0 }
        };

        document.querySelectorAll("#ch4-presets .chip-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            document.querySelectorAll("#ch4-presets .chip-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            lab.animateToMatrix(modes[btn.dataset.mode]);
          });
        });
      }
    },
    {
      id: 5,
      shortTitle: "特徵向量與換基直覺",
      title: "第 5 章｜誰在變換中堅持方向？特徵向量與換基概念",
      subtitle: "面對空間大洗牌，只有少數「特徵方向」不偏不倚；換個基底看世界，複雜問題瞬間變簡單！",
      sprites: ["assets/pokemon/0150-X.webp", "assets/pokemon/0150-Y.webp", "assets/pokemon/0150.webp"],
      sourcesTag: "整合來源：Uedu 優物理（特徵向量、換基）、Scribd 講義",
      theoryHTML: `
        <div class="concept-block">
          <h3>🧭 特徵向量 (Eigenvectors) 的物理意義</h3>
          <p>大部分向量經過矩陣 A 變換後，方向都會歪掉。但某些特殊的非零向量 <strong>v</strong>，被 A 作用後<strong>「方向完全不變（或剛好反向），只發生伸縮」</strong>：</p>
          <div class="math-formula">A v = λ v</div>
          <p>這裡的 <strong>v</strong> 就是<strong>特徵向量</strong>（圖中的金色虛線軸），伸縮倍率 <strong>λ</strong> 則是<strong>特徵值 (Eigenvalue)</strong>。在物理學中，這正是剛體轉動的主軸與系統最穩定的振動模態！</p>
        </div>

        <div class="concept-block">
          <h3>🔄 換基 (Change of Basis) 的威力</h3>
          <p>正如 Uedu 與 Scribd 文章所強調：空間中的向量本身沒有改變，改變的是我們用來描述它的<strong>座標軸（基底）</strong>。</p>
          <p>如果我們改用超級超夢 X 與 Y 所在的兩條<strong>特徵向量</strong>作為新基底，原本在直角座標裡糾纏不清的矩陣，在新視角下就會變成乾淨的「純縮放對角矩陣」！</p>
          <div style="margin-top:12px;">
            <button id="ch5-goto-quiz" class="btn btn-primary">🏆 準備好了！前往道館實戰測驗 →</button>
          </div>
        </div>
      `,
      labTitle: "🔬 互動實驗 5：旋轉測試向量 v，尋找金色特徵軸！",
      labControlsHTML: `
        <div class="chip-row" id="ch5-presets">
          <button class="chip-btn active" data-mat="1.5,0.6,0.6,1.5">對稱伸縮矩陣 (2 條正交特徵軸)</button>
          <button class="chip-btn" data-mat="1.0,1.0,0.0,1.0">錯切矩陣 (僅剩 1 條特徵軸)</button>
          <button class="chip-btn" data-mat="0.6,-0.8,0.8,0.6">純旋轉矩陣 (無實數特徵軸!)</button>
        </div>
        <div id="ch5-status" class="status-readout"></div>
      `,
      mountLab(canvasEl) {
        const statusEl = document.getElementById("ch5-status");
        const lab = new window.PokeLA.MatrixLabCanvas(canvasEl, {
          scale: 56,
          mat: { a: 1.5, b: 0.6, c: 0.6, d: 1.5 },
          vec: { x: 1.8, y: 0.6 },
          spriteSrc: "assets/pokemon/0150-X.webp",
          showEigen: true
        });

        const updateInfo = () => {
          const { a, b, c, d } = lab.mat;
          const eig = window.PokeLA.computeEigen2x2(a, b, c, d);
          const tvx = a * lab.vec.x + b * lab.vec.y;
          const tvy = c * lab.vec.x + d * lab.vec.y;
          const cross = Math.abs(lab.vec.x * tvy - lab.vec.y * tvx);
          const aligned = cross < 0.14 && Math.hypot(lab.vec.x, lab.vec.y) > 0.2;

          let eigSummary = "";
          if (eig.complex) {
            eigSummary = "🌀 此矩陣讓所有向量都在旋轉，<strong>沒有實數特徵向量</strong>！";
          } else if (eig.allDirections) {
            eigSummary = `✨ 各方向等比例縮放，每個方向都是特徵向量 (λ=${eig.lambda.toFixed(2)})！`;
          } else {
            eigSummary = `找到 ${eig.vectors.length} 條金色特徵軸：` + eig.vectors.map((ev, i) => `λ${i + 1}=${ev.lambda.toFixed(2)}`).join("、");
          }

          statusEl.className = `status-readout ${aligned ? "status-ok" : ""}`;
          statusEl.innerHTML = `
            <div>${eigSummary}</div>
            <div style="margin-top:4px;">${aligned ? "🎯 <strong>命中特徵軸！</strong> 看！灰箭頭 v 與紫箭頭 T(v) 重疊在同一條線上！" : "拖曳灰點 v 繞圓圈移動，試著讓紫箭頭 T(v) 與灰箭頭 v 重疊在同一條直線上！"}</div>
          `;
        };
        lab.onChange = updateInfo;
        updateInfo();

        document.querySelectorAll("#ch5-presets .chip-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            document.querySelectorAll("#ch5-presets .chip-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            const [a, b, c, d] = btn.dataset.mat.split(",").map(Number);
            lab.spriteSrc = a === 0.6 ? "assets/pokemon/0150-Y.webp" : "assets/pokemon/0150-X.webp";
            lab.animateToMatrix({ a, b, c, d });
          });
        });

        const gotoQuizBtn = document.getElementById("ch5-goto-quiz");
        if (gotoQuizBtn) {
          gotoQuizBtn.addEventListener("click", () => {
            window.PokeLA.switchView("quiz");
          });
        }
      }
    }
  ];

  window.PokeLA.CHAPTERS = CHAPTERS;
})();
