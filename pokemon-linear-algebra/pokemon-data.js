window.PokeLA = window.PokeLA || {};

window.PokeLA.POKEMON = [
  { id: "0001", name: "妙蛙種子", en: "Bulbasaur", type: "草 / 毒", file: "assets/pokemon/0001.webp", role: "標準基底入門" },
  { id: "0002", name: "妙蛙草", en: "Ivysaur", type: "草 / 毒", file: "assets/pokemon/0002.webp", role: "線性組合" },
  { id: "0003", name: "妙蛙花", en: "Venusaur", type: "草 / 毒", file: "assets/pokemon/0003.webp", role: "標準矩陣合成" },
  { id: "0004", name: "小火龍", en: "Charmander", type: "火", file: "assets/pokemon/0004.webp", role: "向量輸入" },
  { id: "0004-1", name: "小火龍 (動態姿態)", en: "Charmander Alt", type: "火", file: "assets/pokemon/0004-1.webp", role: "變換檢驗" },
  { id: "0005", name: "火恐龍", en: "Charmeleon", type: "火", file: "assets/pokemon/0005.webp", role: "線性變換進階" },
  { id: "0005-1", name: "火恐龍 (戰備姿態)", en: "Charmeleon Alt", type: "火", file: "assets/pokemon/0005-1.webp", role: "純量伸縮" },
  { id: "0006", name: "噴火龍", en: "Charizard", type: "火 / 飛行", file: "assets/pokemon/0006.webp", role: "幾何變換導師" },
  { id: "0006-1", name: "超級噴火龍 X", en: "Mega Charizard X", type: "火 / 龍", file: "assets/pokemon/0006-1.webp", role: "旋轉與鏡射" },
  { id: "0006-2", name: "超級噴火龍 Y", en: "Mega Charizard Y", type: "火 / 飛行", file: "assets/pokemon/0006-2.webp", role: "多向量變換" },
  { id: "0006-3", name: "超極巨化噴火龍", en: "Gigantamax Charizard", type: "火 / 飛行", file: "assets/pokemon/0006-3.webp", role: "Scaling 放大倍率" },
  { id: "0144", name: "急凍鳥", en: "Articuno", type: "冰 / 飛行", file: "assets/pokemon/0144.webp", role: "鏡射與凍結網格" },
  { id: "0145", name: "閃電鳥", en: "Zapdos", type: "電 / 飛行", file: "assets/pokemon/0145.webp", role: "錯切 Shear 衝刺" },
  { id: "0146", name: "火焰鳥", en: "Moltres", type: "火 / 飛行", file: "assets/pokemon/0146.webp", role: "旋轉 Rotation 旋風" },
  { id: "0150", name: "超夢", en: "Mewtwo", type: "超能力", file: "assets/pokemon/0150.webp", role: "核空間與值域" },
  { id: "0150-X", name: "超級超夢 X", en: "Mega Mewtwo X", type: "超能力 / 格鬥", file: "assets/pokemon/0150-X.webp", role: "特徵方向 X" },
  { id: "0150-Y", name: "超級超夢 Y", en: "Mega Mewtwo Y", type: "超能力", file: "assets/pokemon/0150-Y.webp", role: "特徵方向 Y" }
];

window.PokeLA.SOURCES = [
  {
    id: 1,
    sprite: "assets/pokemon/0004.webp",
    tag: "來源 1｜Bosh's Tech Notes (Ch2-7)",
    title: "線性變換與矩陣 (Linear Transformations and Matrices)",
    summary: "從函數 (Domain / Codomain / Image) 切入，清楚定義加法保持性與純量乘法保持性，並給出初學者必記口訣：「線性必過原點」。",
    chapters: "對應：第 1 章、第 2 章",
    url: "https://notes.boshkuo.com/docs/Linear-Algebra/Chapter2/linear-transformations-and-matrices"
  },
  {
    id: 2,
    sprite: "assets/pokemon/0146.webp",
    tag: "來源 2｜Uedu 優物理知識點",
    title: "矩陣與線性變換：旋轉、張量與座標轉換",
    summary: "用「向量機器」的物理直覺介紹旋轉矩陣、縮放、換基座標轉換，以及方向不變的特徵值與特徵向量 (Av = λv)。",
    chapters: "對應：第 3 章、第 4 章",
    url: "https://uedu.tw/physics/a/matrices-linear-transformations"
  },
  {
    id: 3,
    sprite: "assets/pokemon/0001.webp",
    tag: "來源 3｜Matthew N. Bernstein",
    title: "Matrices characterize linear transformations",
    summary: "深入淺出證明有限維度線性變換與標準矩陣之間的一對一對應關係：只需知道標準基底 e₁, e₂ 映射到哪裡，就能組出唯一矩陣 A。",
    chapters: "對應：第 2 章（標準矩陣）",
    url: "https://mbernste.github.io/posts/matrices_linear_transformations/"
  },
  {
    id: 4,
    sprite: "assets/pokemon/0150.webp",
    tag: "來源 4｜Scribd 講義 (#296020907)",
    title: "Linear Transformations and Matrices",
    summary: "系統整理 T(v) = Av 的標準矩陣建構、核空間 Kernel (Av = 0)、值域 Range / 行空間以及維度（秩—零度）概念。",
    chapters: "對應：第 4 章（核與值域）",
    url: "https://www.scribd.com/document/296020907/Linear-Transformations-and-Matrices"
  },
  {
    id: 5,
    sprite: "assets/pokemon/0006-2.webp",
    tag: "來源 5｜Varsity Tutors AP Precalculus",
    title: "Topic 4.12: Linear Transformations and Matrices",
    summary: "著重二維平面幾何直覺、原點檢驗、以 2×n 矩陣一次變換多組頂點（圖形變形），以及大量高頻率測驗題型。",
    chapters: "對應：第 3 章、第 5 章道館測驗",
    url: "https://www.varsitytutors.com/learner/subjects/ap-precalculus/quiz/linear-transformations-and-matrices"
  }
];
