const $ = (selector) => document.querySelector(selector);

// Supabase project
const SUPABASE_URL = "https://wzaoimbbdhbeoneafuao.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_qbxPd5wl8YR4RH2z63ywwA_hs7zTLSN";

let db = null;
let player = null;
let musicOn = false;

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

// Music controls
function playMusic() {
  if (!player || !player.playVideo) {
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
  $("#musicToggle span").textContent = musicOn
    ? "إيقاف الموسيقى"
    : "تشغيل الموسيقى";

  $("#dockPlay").textContent = musicOn ? "Ⅱ" : "▶";
}

$("#musicToggle").addEventListener("click", toggleMusic);
$("#dockPlay").addEventListener("click", toggleMusic);

// Enter website
$("#enterBtn").addEventListener("click", () => {
  $("#home").classList.add("entered");

  playMusic();

  $("#wish").scrollIntoView({
    behavior: "smooth"
  });

  toast("أهلًا بيكي في سنتك الجديدة يا جنى ♡");
});

// Toast messages
function toast(message) {
  const element = $("#toast");

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toast.timer);

  toast.timer = setTimeout(() => {
    element.classList.remove("show");
  }, 3000);
}

// Connect Supabase
if (window.supabase) {
  try {
    db = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY
    );

    console.log("Supabase connected");
  } catch (error) {
    console.error("Supabase connection error:", error);
  }
}

// Local storage fallback
const localKey = "jana_2027_wishes_preview";

function getLocalWishes() {
  try {
    return JSON.parse(
      localStorage.getItem(localKey) || "[]"
    );
  } catch {
    return [];
  }
}

// Display a wish
function renderWish(wish, date) {
  const card = document.createElement("article");
  card.className = "wish-item";

  const small = document.createElement("small");
  small.textContent = date || "أمنية جديدة ✦";

  const body = document.createElement("div");
  body.textContent = wish;

  card.append(small, body);

  $("#wishesWall").prepend(card);
}

// Load saved local wishes
async function loadWishes() {
  const items = getLocalWishes();

  items.forEach((item) => {
    renderWish(item.wish, item.date);
  });

  $("#wishCount").textContent = items.length;
}

// Character counter
$("#wishInput").addEventListener("input", (event) => {
  $("#charCount").textContent =
    `${event.target.value.length} / 500`;
});

// Save a wish
$("#sendWish").addEventListener("click", async () => {
  const input = $("#wishInput");
  const wish = input.value.trim();
  const status = $("#wishStatus");
  const button = $("#sendWish");

  if (!wish) {
    status.textContent = "اكتبي أمنيتك الأول يا جنى ✨";
    return;
  }

  button.disabled = true;
  status.textContent = "بنحفظ أمنيتك…";

  let savedOnline = false;

  // Save to Supabase
  if (db) {
    try {
      const { error } = await db
        .from("jana_wishes")
        .insert({ wish });

      if (!error) {
        savedOnline = true;
      } else {
        console.error("Supabase save error:", error);
      }
    } catch (error) {
      console.error("Save error:", error);
    }
  }

  // Local fallback if online saving fails
  if (!savedOnline) {
    const items = getLocalWishes();

    items.push({
      wish,
      date: new Date().toLocaleDateString("ar-EG")
    });

    localStorage.setItem(
      localKey,
      JSON.stringify(items)
    );
  }

  // Display the new wish
  renderWish(
    wish,
    new Date().toLocaleDateString("ar-EG")
  );

  $("#wishCount").textContent =
    Number($("#wishCount").textContent) + 1;

  input.value = "";
  $("#charCount").textContent = "0 / 500";

  status.textContent = savedOnline
    ? "أمنيتك اتحفظت ووصلت للمكان الصح ♡"
    : "اتحفظت على الجهاز ده. راجعي اتصال Supabase لو عايزاها تتحفظ أونلاين.";

  button.disabled = false;
});

// Surprise button
$("#surpriseBtn").addEventListener("click", () => {
  $("#surpriseText").hidden = false;

  $("#surpriseBtn").textContent =
    "المفاجأة ليكي دايمًا ♡";

  $("#surpriseText").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
});

// Scroll animations
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12
  }
);

document.querySelectorAll(".reveal").forEach((element) => {
  observer.observe(element);
});

// Initialize
loadWishes();