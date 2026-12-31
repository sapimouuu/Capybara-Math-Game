const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Gunakan 32 (sesuai ukuran asli pixel player.png kamu)
const tileSize = 32;
const cols = 10; // Jumlah kotak ke samping
const rows = 7;  // Jumlah kotak ke bawah

// Atur ukuran resolusi asli canvas otomatis (320 x 224)
canvas.width = cols * tileSize;
canvas.height = rows * tileSize;

ctx.imageSmoothingEnabled = false;

const playerImg = new Image();
playerImg.src = "player.png";

const itemImg = new Image();
itemImg.src = "item.png";

let player = { col: 4, row: 3 };
let item = { col: 1, row: 1 };
let score = 0;

// Variabel untuk status kuis
let isQuizOpen = false;
let currentAnswer = 0;

function spawnItem() {
  do {
    item.col = Math.floor(Math.random() * cols);
    item.row = Math.floor(Math.random() * rows);
  } while (item.col === player.col && item.row === player.row);
}

function openQuiz() {
  isQuizOpen = true;
  const level = Math.floor(score / 5) + 1;
  let questionText = "";

  if (level === 1) {
    // Skor 0 - 4: Penjumlahan sederhana
    const x = Math.floor(Math.random() * 8) + 2;
    if (Math.random() < 0.5) {
      questionText = `[Level ${level}]\nX + X = ${x + x}\nX = ?`;
    } else {
      const a = Math.floor(Math.random() * 6) + 1;
      questionText = `[Level ${level}]\nX + ${a} = ${x + a}\nX = ?`;
    }
    currentAnswer = x;

  } else if (level === 2) {
    // Skor 5 - 9: Dua langkah (2X + a / 3X - a)
    const x = Math.floor(Math.random() * 9) + 2;
    const a = Math.floor(Math.random() * 7) + 1;
    if (Math.random() < 0.5) {
      questionText = `[Level ${level}]\n2X + ${a} = ${2 * x + a}\nX = ?`;
    } else {
      questionText = `[Level ${level}]\n3X - ${a} = ${3 * x - a}\nX = ?`;
    }
    currentAnswer = x;

  } else if (level === 3) {
    // Skor 10 - 14: 2 Variabel (X & Y), pertanyaan bervariasi
    const x = Math.floor(Math.random() * 9) + 3;
    const y = Math.floor(Math.random() * (x - 1)) + 1;
    const mode = Math.floor(Math.random() * 3);

    if (mode === 0) {
      questionText = `[Level ${level}]\nX + Y = ${x + y}\nX - Y = ${x - y}\nX = ?`;
      currentAnswer = x;
    } else if (mode === 1) {
      questionText = `[Level ${level}]\nX + Y = ${x + y}\nX - Y = ${x - y}\nY = ?`;
      currentAnswer = y;
    } else {
      questionText = `[Level ${level}]\nX + Y = ${x + y}\nX - Y = ${x - y}\nX × Y = ?`;
      currentAnswer = x * y;
    }

  } else if (level === 4) {
    // Skor 15 - 19: Perkalian & Pembagian
    const x = Math.floor(Math.random() * 10) + 2;
    const a = Math.floor(Math.random() * 5) + 2;
    const mode = Math.floor(Math.random() * 3);

    if (mode === 0) {
      questionText = `[Level ${level}]\nX × ${a} = ${x * a}\nX = ?`;
      currentAnswer = x;
    } else if (mode === 1) {
      const hasil = x * a;
      questionText = `[Level ${level}]\n${hasil} ÷ X = ${a}\nX = ?`;
      currentAnswer = x;
    } else {
      const y = Math.floor(Math.random() * 6) + 2;
      questionText = `[Level ${level}]\nX × Y = ${x * y}\nX + ${a} = ${x + a}\nY = ?`;
      currentAnswer = y;
    }

  } else {
    // Skor 20+: Pangkat & Akar (+ kombinasi)
    const x = Math.floor(Math.random() * 10) + 2;
    const mode = Math.floor(Math.random() * 3);

    if (mode === 0) {
      // Pangkat dua
      questionText = `[Level ${level}]\nX² = ${x * x}\nX = ?`;
      currentAnswer = x;
    } else if (mode === 1) {
      // Akar kuadrat
      const xKecil = Math.floor(Math.random() * 8) + 2;
      questionText = `[Level ${level}]\n√X = ${xKecil}\nX = ?`;
      currentAnswer = xKecil * xKecil;
    } else {
      // Kombinasi X² + Y
      const y = Math.floor(Math.random() * 9) + 1;
      const xKecil = Math.floor(Math.random() * 7) + 2;
      questionText = `[Level ${level}]\nX² = ${xKecil * xKecil}\nX + Y = ${xKecil + y}\nY = ?`;
      currentAnswer = y;
    }
  }

  document.getElementById("quizQuestion").innerText = questionText;
  document.getElementById("quizInput").value = "";
  document.getElementById("quizFeedback").innerText = "";
  document.getElementById("quizOverlay").style.display = "flex";
  document.getElementById("quizInput").focus();
}

// Fungsi mengecek jawaban
function checkAnswer() {
  const userAnswer = parseInt(document.getElementById("quizInput").value, 10);
  if (userAnswer === currentAnswer) {
    score++;
    document.getElementById("score").innerText = score;
    document.getElementById("quizOverlay").style.display = "none";
    isQuizOpen = false;
    clearScratchpad();
    spawnItem();
  } else {
    document.getElementById("quizFeedback").innerText = "Kurang tepat, coba lagi!";
    document.getElementById("quizInput").value = "";
    document.getElementById("quizInput").focus();
  }
}

// Biar bisa langsung tekan Enter di kolom jawaban
document.getElementById("quizInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") checkAnswer();
});

// Gerakan kapibara
// Fungsi gerak utama (dipakai keyboard & D-Pad HP)
function movePlayer(dCol, dRow) {
  if (isQuizOpen) return;

  player.col += dCol;
  player.row += dRow;

  player.col = Math.max(0, Math.min(cols - 1, player.col));
  player.row = Math.max(0, Math.min(rows - 1, player.row));

  if (player.col === item.col && player.row === item.row) {
    openQuiz();
  }
}

// Gerakan kapibara lewat keyboard
window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "w", "W"].includes(e.key)) movePlayer(0, -1);
  if (["ArrowDown", "s", "S"].includes(e.key)) movePlayer(0, 1);
  if (["ArrowLeft", "a", "A"].includes(e.key)) movePlayer(-1, 0);
  if (["ArrowRight", "d", "D"].includes(e.key)) movePlayer(1, 0);
});

function drawBackground() {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? "#b7e4c7" : "#95d5b2";
      ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  ctx.drawImage(itemImg, item.col * tileSize, item.row * tileSize, tileSize, tileSize);
  ctx.drawImage(playerImg, player.col * tileSize, player.row * tileSize, tileSize, tileSize);
}

function gameLoop() {
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();

// --- FUNGSI NYERAH ---
function giveUp() {
  const feedback = document.getElementById("quizFeedback");
  feedback.style.color = "#ffe066";
  feedback.innerText = `Yah! Jawabannya adalah ${currentAnswer}`;

  // Tunggu 1.5 detik supaya sempat baca jawabannya, lalu tutup kuis
  setTimeout(() => {
    document.getElementById("quizOverlay").style.display = "none";
    isQuizOpen = false;
    feedback.style.color = "#ffadad"; // Kembalikan warna merah untuk salah
    clearScratchpad();
    spawnItem();
  }, 1500);
}

// --- FUNGSI CORET-CORET (SCRATCHPAD) ---
const pad = document.getElementById("scratchpad");
const pCtx = pad.getContext("2d");
let isDrawing = false;
let isErasing = false;

pCtx.lineWidth = 2;
pCtx.lineCap = "round";
pCtx.strokeStyle = "#2b2d42";

function toggleEraser() {
  isErasing = !isErasing;
  const eraserBtn = document.getElementById("eraserBtn");

  if (isErasing) {
    pCtx.strokeStyle = "#fdfcdc"; // Warna kertas krem
    pCtx.lineWidth = 14;
    eraserBtn.innerText = "✏️";   // Ikon pena untuk balik menulis
    eraserBtn.title = "Pena";
    eraserBtn.classList.add("active");
  } else {
    pCtx.strokeStyle = "#2b2d42"; // Warna pena
    pCtx.lineWidth = 2;
    eraserBtn.innerText = "🧹";   // Ikon penghapus
    eraserBtn.title = "Penghapus";
    eraserBtn.classList.remove("active");
  }
}

function getPadPos(e) {
  const rect = pad.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}

pad.addEventListener("mousedown", (e) => {
  isDrawing = true;
  const pos = getPadPos(e);
  pCtx.beginPath();
  pCtx.moveTo(pos.x, pos.y);
});

pad.addEventListener("mousemove", (e) => {
  if (!isDrawing) return;
  const pos = getPadPos(e);
  pCtx.lineTo(pos.x, pos.y);
  pCtx.stroke();
});

pad.addEventListener("mouseup", () => (isDrawing = false));
pad.addEventListener("mouseleave", () => (isDrawing = false));

function clearScratchpad() {
  pCtx.clearRect(0, 0, pad.width, pad.height);
}

// Dukungan sentuhan jari (HP) di papan coret-coret
function getTouchPos(e) {
  const rect = pad.getBoundingClientRect();
  const touch = e.touches[0];
  return {
    x: touch.clientX - rect.left,
    y: touch.clientY - rect.top
  };
}

pad.addEventListener("touchstart", (e) => {
  e.preventDefault();
  isDrawing = true;
  const pos = getTouchPos(e);
  pCtx.beginPath();
  pCtx.moveTo(pos.x, pos.y);
}, { passive: false });

pad.addEventListener("touchmove", (e) => {
  e.preventDefault();
  if (!isDrawing) return;
  const pos = getTouchPos(e);
  pCtx.lineTo(pos.x, pos.y);
  pCtx.stroke();
}, { passive: false });

pad.addEventListener("touchend", () => (isDrawing = false));