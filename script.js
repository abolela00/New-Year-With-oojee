
const $ = (selector) => document.querySelector(selector);

// بيانات مشروع Supabase القديم
const SUPABASE_URL = "https://wzaoimbbdhbeoneafuao.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_qbxPd5wl8YR4RH2z63ywwA_hs7zTLSN";

let db = null;
let player = null;
let musicOn = false;

// تهيئة Supabase
if (window.supabase?.createClient) {
  db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );
  console.log("Supabase client initialized");
} else {
  console.error("Supabase library was not loaded.");
}

// YouTube Player
window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player("ytFrame", {
    events: {
      onReady: () => console.log("YouTube ready")
    },
    playerVars: {
      playsinline: 1
    }
  });
};

function playMusic() {
  if (!player?.playVideo) {
    toast("الأغنية لسه بتحمّل… جربي تاني بعد لحظات 🎵");
    return;
  }

  player.unMute();
  player.setVolume(55);
  player.playVideo();
  musicOn = true;
  updateMusicButtons();
}

function pauseMusic() {
  if (player?.pauseVideo) {
    player.pauseVideo();
  }

  musicOn = false;
  updateMusicButtons();
}

function toggleMusic() {
  musicOn ? pauseMusic() : playMusic();
}

function updateMusicButtons() {
  const musicToggle = $("#musicToggle span");
  const dockPlay = $("#dockPlay");

  if (musicToggle) {
    musicToggle.textContent = musicOn
      ? "إيقاف الموسيقى"
      : "تشغيل الموسيقى";
  }

  if (dockPlay) {
    dockPlay.textContent = musicOn ? "Ⅱ" : "▶";
  }
}

$("#musicToggle")?.addEventListener("click", toggleMusic);
$("#dockPlay")?.addEventListener("click", toggleMusic);

$("#enterBtn")?.addEventListener("click", () => {
  $("#home")?.classList.add("entered");
  playMusic();

  $("#wish")?.scrollIntoView({ behavior: "smooth" });
  toast("أهلًا بيكي في سنتك الجديدة يا جنى ♡");
});

// رسائل التنبيه
function toast(message) {
  const el = $("#toast");
  if (!el) return;

  el.textContent = message;
  el.classList.add("show");

  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    el.classList.remove("show");
  }, 3000);
}

// التخزين المحلي كنسخة احتياطية
const localKey = "jana_2027_wishes_preview";

function getLocalWishes() {
  try {
    return JSON.parse(localStorage.getItem(localKey) || "[]");
  } catch {
    return [];
  }
}

function renderWish(wish, date) {
  const wall = $("#wishesWall");
  if (!wall) return;

  const card = document.createElement("article");
  card.className = "wish-item";

  const small = document.createElement("small");
  small.textContent = date || "أمنية جديدة ✦";

  const body = document.createElement("div");
  body.textContent = wish;

  card.append(small, body);
  wall.prepend(card);
}

// عرض الأمنيات المحفوظة على الجهاز الحالي
async function loadWishes() {
  const items = getLocalWishes();

  items.forEach((item) => {
    renderWish(item.wish, item.date);
  });

  const count = $("#wishCount");
  if (count) count.textContent = items.length;
}

// عداد الحروف
$("#wishInput")?.addEventListener("input", (event) => {
  const counter = $("#charCount");

  if (counter) {
    counter.textContent = `${event.target.value.length} / 500`;
  }
});

// حفظ الأمنية في Supabase
$("#sendWish")?.addEventListener("click", async () => {
  const input = $("#wishInput");
  const status = $("#wishStatus");
  const button = $("#sendWish");

  if (!input || !status || !button) return;

  const wish = input.value.trim();

  if (!wish) {
    status.textContent = "اكتبي أمنيتك الأول يا جنى ✨";
    return;
  }

  if (wish.length > 500) {
    status.textContent = "الأمنية لازم تكون أقل من 500 حرف.";
    return;
  }

  button.disabled = true;
  status.textContent = "بنحفظ أمنيتك…";

  let savedOnline = false;

  try {
    if (!db) {
      throw new Error("Supabase is not initialized");
    }

    const { error } = await db
      .from("jana_wishes")
      .insert([{ wish }]);

    if (error) throw error;

    savedOnline = true;
    console.log("Wish saved successfully in Supabase");
  } catch (error) {
    console.error("Supabase save error:", error);

    // لو الحفظ أونلاين فشل، نحفظ على الجهاز
    const items = getLocalWishes();

    items.push({
      wish,
      date: new Date().toLocaleDateString("ar-EG")
    });

    localStorage.setItem(localKey, JSON.stringify(items));
  }

  const date = new Date().toLocaleDateString("ar-EG");

  renderWish(wish, date);

  const count = $("#wishCount");
  if (count) {
    count.textContent = Number(count.textContent || 0) + 1;
  }

  input.value = "";

  const charCount = $("#charCount");
  if (charCount) charCount.textContent = "0 / 500";

  status.textContent = savedOnline
    ? "أمنيتك اتحفظت ووصلت للمكان الصح ♡"
    : "اتحفظت على الجهاز ده. حاولي تاني لما الاتصال يرجع.";

  button.disabled = false;
});

// المفاجأة
$("#surpriseBtn")?.addEventListener("click", () => {
  const surpriseText = $("#surpriseText");
  const surpriseBtn = $("#surpriseBtn");

  if (surpriseText) {
    surpriseText.hidden = false;
    surpriseText.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  if (surpriseBtn) {
    surpriseBtn.textContent = "المفاجأة ليكي دايمًا ♡";
  }
});

// تأثير ظهور العناصر
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => {
  observer.observe(element);
});

// تشغيل الموقع
loadWishes();
