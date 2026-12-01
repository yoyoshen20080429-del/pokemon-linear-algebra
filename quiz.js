window.PokeLA = window.PokeLA || {};

(function () {
  const QUESTIONS = [
    {
      id: 1,
      sprite: "assets/pokemon/0004.webp",
      pokemonName: "道館考官：小火龍",
      tag: "第 1 關｜線性變換判斷（Varsity Tutors / Bosh Kuo）",
      prompt: "下列哪一個從 ℝ² 映射到 ℝ² 的函數 T(x, y)，是一個合法的「線性變換」？",
      options: [
        "A. T(x, y) = (x + 2, y - 1)",
        "B. T(x, y) = (3x², y)",
        "C. T(x, y) = (2x - y, x + 4y)",
        "D. T(x, y) = (sin(x), y)"
      ],
      answerIndex: 2,
      explain: "正確答案是 C！線性變換的每個輸出分量都只能是輸入變數的「常數倍相加」，且必須過原點 T(0,0)=(0,0)。選項 A 含有常數平移 (+2, -1)，原點跑掉了；B 含平方項 x²；D 含非線性函數 sin(x)。"
    },
    {
      id: 2,
      sprite: "assets/pokemon/0001.webp",
      pokemonName: "道館考官：妙蛙種子",
      tag: "第 2 關｜從基底向量拼出標準矩陣（Matthew Bernstein）",
      prompt: "已知線性變換 T 把標準基底 e₁ = [1, 0]ᵀ 送到 [-2, 5]ᵀ，把 e₂ = [0, 1]ᵀ 送到 [4, -1]ᵀ。請問 T 的標準矩陣 A 是哪一個？",
      options: [
        "A. [ -2   5 ;  4  -1 ]",
        "B. [ -2   4 ;  5  -1 ]",
        "C. [  4  -2 ; -1   5 ]",
        "D. [  1   0 ;  0   1 ]"
      ],
      answerIndex: 1,
      explain: "正確答案是 B！標準矩陣的「第一行（左欄）」就是 T(e₁) = [-2, 5]ᵀ，「第二行（右欄）」就是 T(e₂) = [4, -1]ᵀ。注意是直直放進每一行（Column），不是橫著放！"
    },
    {
      id: 3,
      sprite: "assets/pokemon/0005.webp",
      pokemonName: "道館考官：火恐龍",
      tag: "第 3 關｜計算矩陣作用後的輸出向量（Varsity Tutors）",
      prompt: "若矩陣 A = [ 1  2 ; 0  1 ] 作用在向量 v = [ 3, -2 ]ᵀ 上，輸出向量 Av 是多少？",
      options: [
        "A. [ -1, -2 ]ᵀ",
        "B. [  7, -2 ]ᵀ",
        "C. [  3, -4 ]ᵀ",
        "D. [ -1,  3 ]ᵀ"
      ],
      answerIndex: 0,
      explain: "正確答案是 A！利用矩陣乘法展開：第一列 1×3 + 2×(-2) = 3 - 4 = -1；第二列 0×3 + 1×(-2) = -2。用基底理解就是 3·[1,0]ᵀ + (-2)·[2,1]ᵀ = [-1, -2]ᵀ。"
    },
    {
      id: 4,
      sprite: "assets/pokemon/0006-3.webp",
      pokemonName: "道館考官：超極巨化噴火龍",
      tag: "第 4 關｜幾何伸縮與面積倍率（Varsity Tutors）",
      prompt: "矩陣 B = [ 2  0 ; 0  3 ] 同時作用在單位正方形的四個頂點（2×4 矩陣）上，圖形會有什麼幾何變化？",
      options: [
        "A. 逆時針旋轉 90 度，面積不變",
        "B. 水平放大 2 倍、垂直放大 3 倍，面積變成原本的 6 倍",
        "C. 水平向右平移 2 格、垂直向上平移 3 格",
        "D. 沿著 y = x 直線鏡射"
      ],
      answerIndex: 1,
      explain: "正確答案是 B！對角矩陣 [ k₁  0 ; 0  k₂ ] 會讓 x 座標伸縮 k₁ 倍、y 座標伸縮 k₂ 倍。面積倍率等於行列式 |det(B)| = |2×3 - 0| = 6 倍！"
    },
    {
      id: 5,
      sprite: "assets/pokemon/0146.webp",
      pokemonName: "道館考官：火焰鳥",
      tag: "第 5 關｜旋轉矩陣辨識（Uedu 優物理）",
      prompt: "在二維平面上，將所有向量逆時針旋轉 90° 的標準矩陣是哪一個？（提示：想想看 e₁=(1,0) 和 e₂=(0,1) 轉 90° 後去哪裡！）",
      options: [
        "A. [  0  1 ; -1  0 ]",
        "B. [ -1  0 ;  0 -1 ]",
        "C. [  0 -1 ;  1  0 ]",
        "D. [  1  0 ;  0 -1 ]"
      ],
      answerIndex: 2,
      explain: "正確答案是 C！e₁=(1,0) 逆時針轉 90° 變成 (0,1)（第一行）；e₂=(0,1) 逆時針轉 90° 變成 (-1,0)（第二行），組起來就是 [ 0 -1 ; 1 0 ]，也符合旋轉矩陣公式 θ=90°。"
    },
    {
      id: 6,
      sprite: "assets/pokemon/0144.webp",
      pokemonName: "道館考官：急凍鳥",
      tag: "第 6 關｜鏡射變換（Matthew Bernstein）",
      prompt: "矩陣 R = [ 0  1 ; 1  0 ] 作用在任意向量 [x, y]ᵀ 上會產生什麼效果？",
      options: [
        "A. 沿著直線 y = x 做鏡射（x 與 y 座標互換）",
        "B. 把整個平面投影到 x 軸",
        "C. 順時針旋轉 45 度",
        "D. 水平方向錯切 (Shear)"
      ],
      answerIndex: 0,
      explain: "正確答案是 A！計算 [ 0 1 ; 1 0 ][ x, y ]ᵀ = [ y, x ]ᵀ，正好把每個點的 x 與 y 座標交換，幾何上就是沿著 45° 對角線 y = x 做鏡射！"
    },
    {
      id: 7,
      sprite: "assets/pokemon/0150.webp",
      pokemonName: "道館考官：超夢",
      tag: "第 7 關｜核空間 Kernel 與降維（Scribd 講義）",
      prompt: "考慮矩陣 A = [ 1  2 ; 2  4 ]，它的兩個行向量彼此平行（det(A) = 0）。請問下列哪一個非零向量位在它的核空間 ker(T) 裡（滿足 Av = 0）？",
      options: [
        "A. v = [ 1, 2 ]ᵀ",
        "B. v = [ -2, 1 ]ᵀ",
        "C. v = [ 2, 1 ]ᵀ",
        "D. 沒有任何非零向量滿足 Av = 0"
      ],
      answerIndex: 1,
      explain: "正確答案是 B！將 v = [-2, 1]ᵀ 代入計算：[ 1 2 ; 2 4 ][ -2, 1 ]ᵀ = [ 1(-2)+2(1), 2(-2)+4(1) ]ᵀ = [ 0, 0 ]ᵀ！因為空間被壓扁成 1 維直線，所以核空間是一整條穿過原點的直線。"
    },
    {
      id: 8,
      sprite: "assets/pokemon/0150-X.webp",
      pokemonName: "最終考官：超級超夢 X",
      tag: "第 8 關｜特徵向量概念（Uedu 優物理）",
      prompt: "當一個非零向量 v 滿足 Av = 3v 時，代表幾何上發生了什麼事？",
      options: [
        "A. 向量 v 被矩陣 A 壓扁成零向量",
        "B. 向量 v 的方向被旋轉了 3 弧度",
        "C. 向量 v 方向不變，長度純粹伸長成原本的 3 倍（它是特徵值 λ=3 的特徵向量）",
        "D. 矩陣 A 一定是平移變換"
      ],
      answerIndex: 2,
      explain: "正確答案是 C！Av = λv 正是特徵向量與特徵值的定義。向量 v 在變換後完全不偏轉，只被純量 λ=3 拉長成 3 倍！"
    }
  ];

  function createQuizController(containerEl, dotsEl, scoreBadgeEl, restartBtn) {
    let currentIdx = 0;
    const userAnswers = new Array(QUESTIONS.length).fill(null);

    function updateScoreAndDots() {
      const score = userAnswers.reduce((acc, ans, idx) => acc + (ans === QUESTIONS[idx].answerIndex ? 1 : 0), 0);
      scoreBadgeEl.textContent = `得分：${score} / ${QUESTIONS.length}`;

      dotsEl.innerHTML = "";
      QUESTIONS.forEach((q, idx) => {
        const dot = document.createElement("button");
        dot.className = "quiz-dot";
        if (idx === currentIdx) dot.classList.add("current");
        if (userAnswers[idx] !== null) {
          dot.classList.add(userAnswers[idx] === q.answerIndex ? "correct" : "wrong");
        }
        dot.textContent = String(idx + 1);
        dot.addEventListener("click", () => {
          currentIdx = idx;
          render();
        });
        dotsEl.appendChild(dot);
      });
    }

    function render() {
      updateScoreAndDots();
      const q = QUESTIONS[currentIdx];
      const chosen = userAnswers[currentIdx];
      const answered = chosen !== null;
      const allAnswered = userAnswers.every((a) => a !== null);

      containerEl.innerHTML = `
        <div class="quiz-q-header">
          <img src="${q.sprite}" alt="${q.pokemonName}" />
          <div>
            <div class="lesson-hero-tag">${q.tag}</div>
            <div style="font-size:0.86rem; color:#475569; font-weight:700;">${q.pokemonName}</div>
            <h3 style="margin:4px 0 0; font-size:1.12rem;">${q.prompt}</h3>
          </div>
        </div>
        <div class="quiz-options-grid">
          ${q.options
            .map((opt, idx) => {
              let cls = "quiz-opt-btn";
              if (answered) {
                if (idx === q.answerIndex) cls += " opt-correct";
                else if (idx === chosen) cls += " opt-wrong";
              }
              return `<button class="${cls}" data-idx="${idx}" ${answered ? "disabled" : ""}>${opt}</button>`;
            })
            .join("")}
        </div>
        ${
          answered
            ? `<div class="quiz-explanation ${chosen === q.answerIndex ? "status-ok" : "status-bad"}">
                <strong>${chosen === q.answerIndex ? "🎉 答對了！" : "💡 再想一下！"}</strong> ${q.explain}
              </div>`
            : ""
        }
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px; flex-wrap:wrap; gap:10px;">
          <button class="btn btn-secondary btn-sm" id="q-prev-btn" ${currentIdx === 0 ? "disabled" : ""}>← 上一題</button>
          <span class="muted-text" style="margin:0;">第 ${currentIdx + 1} / ${QUESTIONS.length} 題</span>
          <button class="btn btn-primary btn-sm" id="q-next-btn" ${currentIdx === QUESTIONS.length - 1 ? "disabled" : ""}>下一題 →</button>
        </div>
        ${
          allAnswered
            ? `<div class="callout-box callout-blue" style="margin-top:14px;">
                <strong>🏅 道館總結完成！</strong> 你總共答對了 <strong>${userAnswers.reduce((acc, a, i) => acc + (a === QUESTIONS[i].answerIndex ? 1 : 0), 0)} / ${QUESTIONS.length}</strong> 題！可以點擊上方數字球重看解析，或到「自由矩陣實驗室」親自實驗每一題的矩陣喔！
              </div>`
            : ""
        }
      `;

      containerEl.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          userAnswers[currentIdx] = Number(btn.dataset.idx);
          render();
        });
      });

      const prevBtn = document.getElementById("q-prev-btn");
      const nextBtn = document.getElementById("q-next-btn");
      if (prevBtn) prevBtn.addEventListener("click", () => { currentIdx--; render(); });
      if (nextBtn) nextBtn.addEventListener("click", () => { currentIdx++; render(); });
    }

    restartBtn.addEventListener("click", () => {
      userAnswers.fill(null);
      currentIdx = 0;
      render();
    });

    render();
  }

  window.PokeLA.createQuizController = createQuizController;
})();
