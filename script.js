// script.js (yangilangan: umumiy 3 ta xato bo'lsa o'yin boshidan boshlanadi)
document.addEventListener("DOMContentLoaded", () => {
  const imageFolder = ""; // "" yoki "images/" — sizning rasm joyingizga qarab sozlang
  const allImages = Array.from({ length: 20 }, (_, i) => `moto${i + 1}.jpg`);
  const totalLevels = 4; // nechta level bo'ladi
  const totalPieces = 9; // 3x3

  // DOM elementlar
  const overlay = document.querySelector(".overlay");
  const puzzleContainer = document.querySelector(".puzzle-container");
  const taskEl = document.getElementById("task");
  const buttons = Array.from(document.querySelectorAll(".ans-btn"));
  const levelMsg = document.getElementById("level-message");
  const statusEl = document.getElementById("status");

  // O'yin holati
  let level = 1;
  let openedCount = 0;
  let correctAnswer = null;
  let mistakeCount = 0; // umumiy xatolar soni (ketma-ket bo'lishi shart emas)
  const mistakeLimit = 3;

  // Tasodifiy 4 ta rasmni tanlab olamiz (har sahifa yuklanganda yangilanadi)
  let selectedImages = shuffle(allImages).slice(0, totalLevels).map(name => imageFolder + name);

  // ---------------- Helper funksiyalar ----------------
  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // Statusni yangilash (hozir level, ochilgan bo'lak va xatolar)
  function updateStatus() {
    statusEl.textContent = `${level}-bosqich · ${openedCount}/${totalPieces} bo'lak ochildi · ${mistakeCount}/${mistakeLimit} xato`;
  }

  // Bosqich xabarini ko'rsatish (2 soniyaga)
  let levelMsgTimer = null;
  function showLevelMessage(txt) {
    if (levelMsgTimer) {
      clearTimeout(levelMsgTimer);
      levelMsgTimer = null;
    }
    levelMsg.textContent = txt;
    levelMsg.style.opacity = "1";
    levelMsgTimer = setTimeout(() => {
      levelMsg.style.opacity = "0";
      setTimeout(() => { levelMsg.textContent = ""; }, 200);
    }, 2000);
  }

  // ---------------- Puzzle bo'laklarini yaratish ----------------
  function createPieces() {
    overlay.innerHTML = "";
    for (let i = 0; i < totalPieces; i++) {
      const div = document.createElement("div");
      div.className = "piece";
      overlay.appendChild(div);
    }
    openedCount = 0;
    updateStatus();
  }

  // ---------------- Savol yaratish: levelga qarab qiyinlashadi ----------------
  function generateQuestionForLevel(lvl) {
    let a, b, ans, qText;

    if (lvl === 1) {
      a = randInt(1, 8);
      b = randInt(1, 9 - a + 1);
      ans = a + b;
      qText = `${a} + ${b}`;
    } else if (lvl === 2) {
      if (Math.random() < 0.5) {
        a = randInt(1, 10);
        b = randInt(1, 10);
        ans = a + b;
        qText = `${a} + ${b}`;
      } else {
        a = randInt(3, 12);
        b = randInt(1, a);
        ans = a - b;
        qText = `${a} - ${b}`;
      }
    } else if (lvl === 3) {
      const choice = randInt(0, 2);
      if (choice === 0) {
        a = randInt(2, 15);
        b = randInt(1, 9);
        ans = a + b;
        qText = `${a} + ${b}`;
      } else if (choice === 1) {
        a = randInt(6, 18);
        b = randInt(1, Math.min(9, a));
        ans = a - b;
        qText = `${a} - ${b}`;
      } else {
        a = randInt(2, 9);
        b = randInt(2, 9);
        ans = a * b;
        qText = `${a} × ${b}`;
      }
    } else {
      const choice = randInt(0, 2);
      if (choice === 0) {
        a = randInt(10, 30);
        b = randInt(5, 18);
        ans = a + b;
        qText = `${a} + ${b}`;
      } else if (choice === 1) {
        a = randInt(10, 30);
        b = randInt(1, Math.min(12, a));
        ans = a - b;
        qText = `${a} - ${b}`;
      } else {
        a = randInt(3, 15);
        b = randInt(2, 12);
        ans = a * b;
        qText = `${a} × ${b}`;
      }
    }

    return { qText, ans };
  }

  // ---------------- Variantlar (3 ta) hosil qilish ----------------
  function makeOptions(correct) {
    const opts = new Set([correct]);
    while (opts.size < 3) {
      const spread = Math.max(2, Math.floor(Math.abs(correct) / 6) + 2);
      let delta = randInt(1, spread);
      if (Math.random() < 0.5) delta = -delta;
      let candidate = correct + delta;
      if (Math.random() < 0.08) candidate = correct + randInt(2, Math.max(3, spread + 2));
      if (candidate < 0) candidate = Math.abs(candidate) + 1;
      opts.add(candidate);
    }
    const arr = Array.from(opts);
    return arr.sort(() => Math.random() - 0.5);
  }

  // ---------------- Yangi savol chiqarish ----------------
  function newQuestion() {
    const { qText, ans } = generateQuestionForLevel(level);
    correctAnswer = ans;
    taskEl.textContent = "Savol: " + qText;

    const options = makeOptions(correctAnswer);
    buttons.forEach((btn, i) => {
      btn.textContent = options[i];
      btn.dataset.value = options[i];
      btn.classList.remove("wrong");
    });
  }

  // ---------------- Javob tekshirish ----------------
  function onAnswerClick(e) {
    const btn = e.currentTarget;
    const chosen = Number(btn.dataset.value);
    if (Number.isNaN(chosen)) return;

    if (chosen === correctAnswer) {
      // To'g'ri javob → xatolar soni o'zgarmaydi (umumiy hisob)
      revealRandomPiece();
      if (openedCount < totalPieces) {
        setTimeout(newQuestion, 120);
      }
    } else {
      // Noto'g'ri javob (umumiy xatolar soni oshadi)
      mistakeCount++;
      btn.classList.add("wrong");
      setTimeout(() => btn.classList.remove("wrong"), 400);
      updateStatus();

      // Agar umumiy xato 3 taga yetgan bo'lsa — o'yinni qayta boshlash
      if (mistakeCount >= mistakeLimit) {
        restartGame();
      }
    }
  }

  // ---------------- Random yopiq bo'lakni ochish ----------------
  function revealRandomPiece() {
    const pieces = Array.from(overlay.querySelectorAll("div"));
    const closed = pieces.filter(p => !p.classList.contains("hidden"));

    if (closed.length === 0) return;

    const pick = closed[Math.floor(Math.random() * closed.length)];
    pick.classList.add("hidden");
    openedCount++;
    updateStatus();

    // Agar rasm to'liq ochilgan bo'lsa — level tugadi
    if (openedCount >= totalPieces) {
      if (level < totalLevels) {
        showLevelMessage(`🎉 ${level}-bosqich tugadi! Keyingi bosqich boshlanmoqda...`);
        level++;
        setTimeout(startLevel, 1000);
      } else {
        taskEl.textContent = "🏆 Ajoyib! Barcha bosqichlarni tugatdingiz!";
        showLevelMessage("🎊 Baraka topdingiz!");
      }
    }
  }

  // ---------------- O'yinni qayta boshlash (umumiy 3 xatodan so'ng) ----------------
  function restartGame() {
    showLevelMessage("⚠️ 3 ta xato! O'yin boshidan boshlanmoqda...");
    // Tozalash
    mistakeCount = 0;
    level = 1;
    // Rasmlarni qaytadan tanlab olamiz (random)
    selectedImages = shuffle(allImages).slice(0, totalLevels).map(name => imageFolder + name);
    // kichik kechikish bilan boshlash
    setTimeout(() => {
      startLevel();
    }, 1200);
  }

  // ---------------- Boshlash / Levelni ishga tushirish ----------------
  function startLevel() {
    const imgUrl = selectedImages[level - 1] || (imageFolder + allImages[level - 1] || "");
    puzzleContainer.style.backgroundImage = imgUrl ? `url(${imgUrl})` : "none";
    createPieces();
    showLevelMessage(`🚀 ${level}-bosqich boshlanmoqda!`);
    setTimeout(newQuestion, 300);
  }

  // ---------------- Event listenerlarni bir martada biriktirish ----------------
  buttons.forEach(btn => btn.addEventListener("click", onAnswerClick));

  // ---------------- O'yinni boshlash ----------------
  startLevel();
});
