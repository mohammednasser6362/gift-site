/* ==========================================================================
   هدية — سكريبت الموقع
   كل حاجة بتتعدل من الـ CONFIG اللي تحت ده وبس. مفيش داعي تلمس أي كود تاني.
   ========================================================================== */

const CONFIG = {
  /* ---- الأسماء ---- */
  herName: "بسملة",            // ← اسم البنت (اللي الهدية ليها)
  hisName: "محمد",             // ← اسمك

  /* ---- تاريخ بداية القصة (العداد بيعد من هنا) ----
     الشكل: سنة-شهر-يوم T ساعة:دقيقة:ثانية   (ساعة 24)
     مثال: "2024-02-14T21:00:00"  = 14 فبراير 2024 الساعة 9 بالليل
     لو حبيت تغيّر الساعة (مثلاً 21:00 بدل 00:00) غيّرها هنا وبس.            */
  startDate: "2026-12-10T00:00:00",

  /* ---- الباسورد ----
     بيتكتب بأي شكل: 10/12/2026 أو 10-12-2026 أو 10122026 أو ١٠/١٢/٢٠٢٦   */
  password: "10/12/2026",

  /* ---- تواريخ الميلاد (محفوظة هنا للمستقبل — مش ظاهرة في الصفحة) ---- */
  herBirthday: "2008-09-29",   // ميلاد بسملة
  hisBirthday: "2006-03-19",   // ميلادك

  /* ---- اسم الموقع في الفوتر + التوقيع تحت الرسالة ---- */
  siteName: "حكايتنا",
  signature: "مع حبي، محمد",   // ← التوقيع في آخر الرسالة (سيبه "" لو مش عايزه)

  /* ---- الأغنية ---- */
  songTitle: "تملي معاك",
  songFile: "assets/song.mp3", // ← حط ملف الأغنية في فولدر assets بنفس الاسم ده

  /* ---- الرسالة: من 4 لـ 6 سطور قصيرة ---- */
  letter: [
    "من أول يوم عرفتك فيه، حسّيت إن الدنيا بقى ليها طعم تاني.",
    "ضحكتك بقت أحلى حاجة بسمعها، وحتى سكوتك معاك بيريّح.",
    "بشكرك على كل مرة وقفتِ جنبي فيها من غير ما أطلب.",
    "وعد مني: مهما الدنيا لفّت، هفضل جنبك بنفس الحب ده.",
    "كل سنة وأنتِ أقرب لقلبي، وأنا محظوظ إنك في حياتي."
  ],

  /* ---- الصور: 4 صور، كل واحدة باسمها ووصف قصير تحتها ----
     ★ الصور اللي موجودة دلوقتي رسومات مؤقتة (SVG) — استبدلها بصوركم:
       حط صوركم في فولدر assets (مثلاً photo-1.jpg) وغيّر اسم الملف هنا.
     ★ والوصف تحت كل صورة عدّله زي ما تحب.                                    */
  photos: [
    { file: "assets/photo-1.svg", caption: "أول مرة اتقابلنا" },
    { file: "assets/photo-2.svg", caption: "ضحكنا لحد ما الدموع نزلت" },
    { file: "assets/photo-3.svg", caption: "أحلى يوم في السنة" },
    { file: "assets/photo-4.svg", caption: "وعد إننا نفضل كده" }
  ],

  /* ---- زرار الفوتر ---- */
  ctaText: "اعمل هدية زيها",
  ctaUrl: "https://heartlinkeg.com"
};

/* ==========================================================================
   من هنا لتحت مفيش حاجة محتاجة تعديل
   ========================================================================== */

(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  /* ------------------------------------------------------------------
     خلفية القلوب والنجوم
     ------------------------------------------------------------------ */
  function buildBackground() {
    var bg = $("bg");
    var frag = document.createDocumentFragment();

    for (var i = 0; i < 30; i++) {
      var el = document.createElement("span");
      var isStar = Math.random() < 0.45;

      el.className = "float " + (isStar ? "star" : "heart");
      el.textContent = isStar ? "\u2726" : "\u2665\uFE0E";

      var size = isStar ? 8 + Math.random() * 7 : 10 + Math.random() * 13;
      el.style.left = (Math.random() * 96).toFixed(2) + "%";
      el.style.fontSize = size.toFixed(1) + "px";
      el.style.setProperty("--o", (0.22 + Math.random() * 0.45).toFixed(2));
      el.style.setProperty("--dx", Math.round(Math.random() * 90 - 45) + "px");
      el.style.setProperty("--rot", Math.round(Math.random() * 140 - 70) + "deg");
      el.style.animationDuration = (15 + Math.random() * 18).toFixed(1) + "s";
      el.style.animationDelay = (-Math.random() * 33).toFixed(1) + "s";

      frag.appendChild(el);
    }

    bg.appendChild(frag);
  }

  /* ------------------------------------------------------------------
     بوابة الباسورد
     ------------------------------------------------------------------ */
  var UNLOCK_KEY = "gift-unlocked";

  function normalizePassword(value) {
    // بيسيب الحروف والأرقام بس (بيشيل المسافات و / و - و .)
    // وبيوحّد الأرقام العربي (٠١٢٣) مع الإنجليزي، والكبير مع الصغير.
    // يعني 29/9/2008 = 29-9-2008 = 2992008 = ٢٩/٩/٢٠٠٨
    var arabicDigits = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669";
    var persianDigits = "\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9";
    var out = "";
    var v = String(value || "").toLowerCase();

    for (var i = 0; i < v.length; i++) {
      var ch = v.charAt(i);
      var idx = arabicDigits.indexOf(ch);
      if (idx < 0) { idx = persianDigits.indexOf(ch); }

      if (idx > -1) { out += String(idx); }
      else if (/[a-z0-9\u0600-\u06ff]/.test(ch)) { out += ch; }
    }

    return out;
  }

  var passwordOk = normalizePassword(CONFIG.password);

  function unlock() {
    $("gate").classList.add("hide");
    $("site").hidden = false;
    document.body.classList.remove("locked");

    try { sessionStorage.setItem(UNLOCK_KEY, "1"); } catch (e) {}

    window.setTimeout(observeReveals, 60);
  }

  function initGate() {
    var form = $("gate-form");
    var input = $("gate-input");
    var msg = $("gate-msg");
    var card = $("gate-card");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (normalizePassword(input.value) === passwordOk) {
        msg.textContent = "";
        unlock();
        return;
      }

      msg.textContent = "الباسورد مش صح.. جرّب تاني";
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
      input.value = "";
      input.focus();
    });

    input.addEventListener("input", function () { msg.textContent = ""; });

    var remembered = false;
    try { remembered = sessionStorage.getItem(UNLOCK_KEY) === "1"; } catch (e) {}
    if (remembered) { unlock(); }
  }

  /* ------------------------------------------------------------------
     الهيرو + فتح باقي الصفحة
     ------------------------------------------------------------------ */
  function initHero() {
    $("name-him").textContent = CONFIG.hisName;
    $("name-her").textContent = CONFIG.herName;
    document.title = CONFIG.hisName + " \u2665 " + CONFIG.herName;

    var heartBtn = $("heart-btn");
    var rest = $("rest");

    heartBtn.addEventListener("click", function () {
      if (rest.classList.contains("opened")) { return; }

      heartBtn.classList.add("opened");
      rest.classList.add("opened");

      // السكشن الأول يظهر فورًا، والباقي بيظهر مع السكرول
      var first = rest.querySelector(".reveal");
      if (first) { first.classList.add("in"); }

      observeReveals();

      window.setTimeout(function () {
        var counter = $("counter-section");
        if (counter && counter.scrollIntoView) {
          counter.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 280);
    });
  }

  /* ------------------------------------------------------------------
     ظهور العناصر مع السكرول
     ------------------------------------------------------------------ */
  var observer = null;

  function observeReveals() {
    var items = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < items.length; i++) { items[i].classList.add("in"); }
      return;
    }

    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    }

    for (var j = 0; j < items.length; j++) {
      if (!items[j].classList.contains("in")) { observer.observe(items[j]); }
    }
  }

  /* ------------------------------------------------------------------
     حساب مدة القصة — شهور وأيام بالتقويم، والباقي ساعات/دقايق/ثواني
     ------------------------------------------------------------------ */

  /* --- بداية دوال الحساب (من غير DOM) --- */
  var MS_PER_DAY = 86400000;

  function addMonthsClamped(date, months) {
    // بيضيف شهور وبيحافظ على نفس اليوم، ولو الشهر أقصر بيقف على آخره (31 يناير + شهر = آخر فبراير)
    var d = new Date(date.getTime());
    var day = d.getDate();

    d.setDate(1);
    d.setMonth(d.getMonth() + months);

    var lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, lastDay));

    return d;
  }

  function diffParts(from, to) {
    // بترجّع المدة بين تاريخين (from <= to) مقسّمة: سنين/شهور/أيام/ساعات/دقايق/ثواني
    var months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
    var anchor = addMonthsClamped(from, months);

    if (anchor.getTime() > to.getTime()) {
      months -= 1;
      anchor = addMonthsClamped(from, months);
    }

    // الباقي بيتحسب من الوقت الحقيقي اللي عدّى بعد آخر ذكرى شهرية،
    // عشان مجموع الوحدات يساوي المدة الفعلية بالظبط (ومفيش 60 دقيقة ولا يوم زيادة)
    var rest = to.getTime() - anchor.getTime();
    if (rest < 0) { rest = 0; }

    var days = Math.floor(rest / MS_PER_DAY);
    rest -= days * MS_PER_DAY;

    var hours = Math.floor(rest / 3600000);
    rest -= hours * 3600000;

    var mins = Math.floor(rest / 60000);
    rest -= mins * 60000;

    var secs = Math.floor(rest / 1000);

    return {
      years: Math.floor(months / 12),
      months: months % 12,
      days: days,
      hours: hours,
      mins: mins,
      secs: secs
    };
  }
  /* --- نهاية دوال الحساب --- */

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function setNum(id, value) { $(id).textContent = String(value); }

  function renderCounter() {
    var start = new Date(CONFIG.startDate);

    if (isNaN(start.getTime())) {
      $("counter-note").textContent = "تاريخ البداية في CONFIG مش مكتوب صح";
      return;
    }

    var now = new Date();
    var isFuture = now.getTime() < start.getTime();
    var parts = isFuture ? diffParts(now, start) : diffParts(start, now);

    setNum("c-years", parts.years);
    setNum("c-months", parts.months);
    setNum("c-days", parts.days);
    setNum("c-hours", pad2(parts.hours));
    setNum("c-mins", pad2(parts.mins));
    setNum("c-secs", pad2(parts.secs));

    $("counter-title").textContent = isFuture ? "باقي على البداية" : "منذ أن بدأت القصة";

    var pretty = "";
    try {
      pretty = start.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) {
      pretty = CONFIG.startDate.slice(0, 10);
    }
    $("counter-note").textContent = "بدأنا في " + pretty;
  }

  function initCounter() {
    renderCounter();
    window.setInterval(renderCounter, 1000);
  }

  /* ------------------------------------------------------------------
     مشغل الأغنية
     ------------------------------------------------------------------ */
  function initPlayer() {
    var audio = $("audio");
    var player = $("player");
    var playBtn = $("play-btn");
    var playIcon = $("play-icon");
    var sub = $("track-sub");

    $("track-title").textContent = CONFIG.songTitle;
    audio.src = CONFIG.songFile;

    function setPlaying(state) {
      player.classList.toggle("playing", state);
      playIcon.innerHTML = state ? "&#10073;&#10073;" : "&#9654;&#65038;";
      playBtn.setAttribute("aria-label", state ? "وقّف الأغنية" : "شغّل الأغنية");
    }

    playBtn.addEventListener("click", function () {
      if (audio.paused) {
        var attempt = audio.play();
        if (attempt && typeof attempt.catch === "function") {
          attempt.catch(function () {
            sub.textContent = "حط ملف الأغنية في assets باسم " + CONFIG.songFile.split("/").pop();
          });
        }
      } else {
        audio.pause();
      }
    });

    audio.addEventListener("play", function () { setPlaying(true); });
    audio.addEventListener("pause", function () { setPlaying(false); });
    audio.addEventListener("ended", function () { setPlaying(false); });
    audio.addEventListener("error", function () {
      setPlaying(false);
      sub.textContent = "حط ملف الأغنية في assets باسم " + CONFIG.songFile.split("/").pop();
    });

    setPlaying(false);
  }

  /* ------------------------------------------------------------------
     ألبوم الصور
     ------------------------------------------------------------------ */
  function buildGallery() {
    var grid = $("gallery");
    var frag = document.createDocumentFragment();

    CONFIG.photos.forEach(function (photo, index) {
      var fig = document.createElement("figure");
      fig.className = "photo";

      var frame = document.createElement("div");
      frame.className = "photo-frame";

      var img = document.createElement("img");
      img.src = photo.file;
      img.alt = photo.caption || "صورة " + (index + 1);
      img.loading = "lazy";
      img.addEventListener("error", function () { fig.classList.add("missing"); });

      var placeholder = document.createElement("span");
      placeholder.className = "ph";
      placeholder.textContent = "\u2665\uFE0E";

      var caption = document.createElement("figcaption");
      caption.textContent = photo.caption || "";

      frame.appendChild(img);
      frame.appendChild(placeholder);
   هدية — سكريبت الموقع
   كل حاجة بتتعدل من الـ CONFIG اللي تحت ده وبس. مفيش داعي تلمس أي كود تاني.
   ========================================================================== */

const CONFIG = {
  /* ---- الأسماء ---- */
  herName: "بسملة",            // ← اسم البنت (اللي الهدية ليها)
  hisName: "محمد",             // ← اسمك

  /* ---- تاريخ بداية القصة (العداد بيعد من هنا) ----
     الشكل: سنة-شهر-يوم T ساعة:دقيقة:ثانية   (ساعة 24)
     مثال: "2024-02-14T21:00:00"  = 14 فبراير 2024 الساعة 9 بالليل
     لو حبيت تغيّر الساعة (مثلاً 21:00 بدل 00:00) غيّرها هنا وبس.            */
  startDate: "2026-12-10T00:00:00",

  /* ---- الباسورد ----
     بيتكتب بأي شكل: 10/12/2026 أو 10-12-2026 أو 10122026 أو ١٠/١٢/٢٠٢٦   */
  password: "10/12/2026",

  /* ---- تواريخ الميلاد (محفوظة هنا للمستقبل — مش ظاهرة في الصفحة) ---- */
  herBirthday: "2008-09-29",   // ميلاد بسملة
  hisBirthday: "2006-03-19",   // ميلادك

  /* ---- اسم الموقع في الفوتر + التوقيع تحت الرسالة ---- */
  siteName: "حكايتنا",
  signature: "مع حبي، محمد",   // ← التوقيع في آخر الرسالة (سيبه "" لو مش عايزه)

  /* ---- الأغنية ---- */
  songTitle: "تملي معاك",
  songFile: "assets/song.mp3", // ← حط ملف الأغنية في فولدر assets بنفس الاسم ده

  /* ---- الرسالة: من 4 لـ 6 سطور قصيرة ---- */
  letter: [
    "من أول يوم عرفتك فيه، حسّيت إن الدنيا بقى ليها طعم تاني.",
    "ضحكتك بقت أحلى حاجة بسمعها، وحتى سكوتك معاك بيريّح.",
    "بشكرك على كل مرة وقفتِ جنبي فيها من غير ما أطلب.",
    "وعد مني: مهما الدنيا لفّت، هفضل جنبك بنفس الحب ده.",
    "كل سنة وأنتِ أقرب لقلبي، وأنا محظوظ إنك في حياتي."
  ],

  /* ---- الصور: 4 صور، كل واحدة باسمها ووصف قصير تحتها ----
     ★ الصور اللي موجودة دلوقتي رسومات مؤقتة (SVG) — استبدلها بصوركم:
       حط صوركم في فولدر assets (مثلاً photo-1.jpg) وغيّر اسم الملف هنا.
     ★ والوصف تحت كل صورة عدّله زي ما تحب.                                    */
  photos: [
    { file: "assets/photo-1.svg", caption: "أول مرة اتقابلنا" },
    { file: "assets/photo-2.svg", caption: "ضحكنا لحد ما الدموع نزلت" },
    { file: "assets/photo-3.svg", caption: "أحلى يوم في السنة" },
    { file: "assets/photo-4.svg", caption: "وعد إننا نفضل كده" }
  ],

  /* ---- زرار الفوتر ---- */
  ctaText: "اعمل هدية زيها",
  ctaUrl: "https://heartlinkeg.com"
};

/* ==========================================================================
   من هنا لتحت مفيش حاجة محتاجة تعديل
   ========================================================================== */

(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  /* ------------------------------------------------------------------
     خلفية القلوب والنجوم
     ------------------------------------------------------------------ */
  function buildBackground() {
    var bg = $("bg");
    var frag = document.createDocumentFragment();

    for (var i = 0; i < 30; i++) {
      var el = document.createElement("span");
      var isStar = Math.random() < 0.45;

      el.className = "float " + (isStar ? "star" : "heart");
      el.textContent = isStar ? "\u2726" : "\u2665\uFE0E";

      var size = isStar ? 8 + Math.random() * 7 : 10 + Math.random() * 13;
      el.style.left = (Math.random() * 96).toFixed(2) + "%";
      el.style.fontSize = size.toFixed(1) + "px";
      el.style.setProperty("--o", (0.22 + Math.random() * 0.45).toFixed(2));
      el.style.setProperty("--dx", Math.round(Math.random() * 90 - 45) + "px");
      el.style.setProperty("--rot", Math.round(Math.random() * 140 - 70) + "deg");
      el.style.animationDuration = (15 + Math.random() * 18).toFixed(1) + "s";
      el.style.animationDelay = (-Math.random() * 33).toFixed(1) + "s";

      frag.appendChild(el);
    }

    bg.appendChild(frag);
  }

  /* ------------------------------------------------------------------
     بوابة الباسورد
     ------------------------------------------------------------------ */
  var UNLOCK_KEY = "gift-unlocked";

  function normalizePassword(value) {
    // بيسيب الحروف والأرقام بس (بيشيل المسافات و / و - و .)
    // وبيوحّد الأرقام العربي (٠١٢٣) مع الإنجليزي، والكبير مع الصغير.
    // يعني 29/9/2008 = 29-9-2008 = 2992008 = ٢٩/٩/٢٠٠٨
    var arabicDigits = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669";
    var persianDigits = "\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9";
    var out = "";
    var v = String(value || "").toLowerCase();

    for (var i = 0; i < v.length; i++) {
      var ch = v.charAt(i);
      var idx = arabicDigits.indexOf(ch);
      if (idx < 0) { idx = persianDigits.indexOf(ch); }

      if (idx > -1) { out += String(idx); }
      else if (/[a-z0-9\u0600-\u06ff]/.test(ch)) { out += ch; }
    }

    return out;
  }

  var passwordOk = normalizePassword(CONFIG.password);

  function unlock() {
    $("gate").classList.add("hide");
    $("site").hidden = false;
    document.body.classList.remove("locked");

    try { sessionStorage.setItem(UNLOCK_KEY, "1"); } catch (e) {}

    window.setTimeout(observeReveals, 60);
  }

  function initGate() {
    var form = $("gate-form");
    var input = $("gate-input");
    var msg = $("gate-msg");
    var card = $("gate-card");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (normalizePassword(input.value) === passwordOk) {
        msg.textContent = "";
        unlock();
        return;
      }

      msg.textContent = "الباسورد مش صح.. جرّب تاني";
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
      input.value = "";
      input.focus();
    });

    input.addEventListener("input", function () { msg.textContent = ""; });

    var remembered = false;
    try { remembered = sessionStorage.getItem(UNLOCK_KEY) === "1"; } catch (e) {}
    if (remembered) { unlock(); }
  }

  /* ------------------------------------------------------------------
     الهيرو + فتح باقي الصفحة
     ------------------------------------------------------------------ */
  function initHero() {
    $("name-him").textContent = CONFIG.hisName;
    $("name-her").textContent = CONFIG.herName;
    document.title = CONFIG.hisName + " \u2665 " + CONFIG.herName;

    var heartBtn = $("heart-btn");
    var rest = $("rest");

    heartBtn.addEventListener("click", function () {
      if (rest.classList.contains("opened")) { return; }

      heartBtn.classList.add("opened");
      rest.classList.add("opened");

      // السكشن الأول يظهر فورًا، والباقي بيظهر مع السكرول
      var first = rest.querySelector(".reveal");
      if (first) { first.classList.add("in"); }

      observeReveals();

      window.setTimeout(function () {
        var counter = $("counter-section");
        if (counter && counter.scrollIntoView) {
          counter.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 280);
    });
  }

  /* ------------------------------------------------------------------
     ظهور العناصر مع السكرول
     ------------------------------------------------------------------ */
  var observer = null;

  function observeReveals() {
    var items = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < items.length; i++) { items[i].classList.add("in"); }
      return;
    }

    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    }

    for (var j = 0; j < items.length; j++) {
      if (!items[j].classList.contains("in")) { observer.observe(items[j]); }
    }
  }

  /* ------------------------------------------------------------------
     حساب مدة القصة — شهور وأيام بالتقويم، والباقي ساعات/دقايق/ثواني
     ------------------------------------------------------------------ */

  /* --- بداية دوال الحساب (من غير DOM) --- */
  var MS_PER_DAY = 86400000;

  function addMonthsClamped(date, months) {
    // بيضيف شهور وبيحافظ على نفس اليوم، ولو الشهر أقصر بيقف على آخره (31 يناير + شهر = آخر فبراير)
    var d = new Date(date.getTime());
    var day = d.getDate();

    d.setDate(1);
    d.setMonth(d.getMonth() + months);

    var lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, lastDay));

    return d;
  }

  function diffParts(from, to) {
    // بترجّع المدة بين تاريخين (from <= to) مقسّمة: سنين/شهور/أيام/ساعات/دقايق/ثواني
    var months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
    var anchor = addMonthsClamped(from, months);

    if (anchor.getTime() > to.getTime()) {
      months -= 1;
      anchor = addMonthsClamped(from, months);
    }

    // الباقي بيتحسب من الوقت الحقيقي اللي عدّى بعد آخر ذكرى شهرية،
    // عشان مجموع الوحدات يساوي المدة الفعلية بالظبط (ومفيش 60 دقيقة ولا يوم زيادة)
    var rest = to.getTime() - anchor.getTime();
    if (rest < 0) { rest = 0; }

    var days = Math.floor(rest / MS_PER_DAY);
    rest -= days * MS_PER_DAY;

    var hours = Math.floor(rest / 3600000);
    rest -= hours * 3600000;

    var mins = Math.floor(rest / 60000);
    rest -= mins * 60000;

    var secs = Math.floor(rest / 1000);

    return {
      years: Math.floor(months / 12),
      months: months % 12,
      days: days,
      hours: hours,
      mins: mins,
      secs: secs
    };
  }
  /* --- نهاية دوال الحساب --- */

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function setNum(id, value) { $(id).textContent = String(value); }

  function renderCounter() {
    var start = new Date(CONFIG.startDate);

    if (isNaN(start.getTime())) {
      $("counter-note").textContent = "تاريخ البداية في CONFIG مش مكتوب صح";
      return;
    }

    var now = new Date();
    var isFuture = now.getTime() < start.getTime();
    var parts = isFuture ? diffParts(now, start) : diffParts(start, now);

    setNum("c-years", parts.years);
    setNum("c-months", parts.months);
    setNum("c-days", parts.days);
    setNum("c-hours", pad2(parts.hours));
    setNum("c-mins", pad2(parts.mins));
    setNum("c-secs", pad2(parts.secs));

    $("counter-title").textContent = isFuture ? "باقي على البداية" : "منذ أن بدأت القصة";

    var pretty = "";
    try {
      pretty = start.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) {
      pretty = CONFIG.startDate.slice(0, 10);
    }
    $("counter-note").textContent = "بدأنا في " + pretty;
  }

  function initCounter() {
    renderCounter();
    window.setInterval(renderCounter, 1000);
  }

  /* ------------------------------------------------------------------
     مشغل الأغنية
     ------------------------------------------------------------------ */
  function initPlayer() {
    var audio = $("audio");
    var player = $("player");
    var playBtn = $("play-btn");
    var playIcon = $("play-icon");
    var sub = $("track-sub");

    $("track-title").textContent = CONFIG.songTitle;
    audio.src = CONFIG.songFile;

    function setPlaying(state) {
      player.classList.toggle("playing", state);
      playIcon.innerHTML = state ? "&#10073;&#10073;" : "&#9654;&#65038;";
      playBtn.setAttribute("aria-label", state ? "وقّف الأغنية" : "شغّل الأغنية");
    }

    playBtn.addEventListener("click", function () {
      if (audio.paused) {
        var attempt = audio.play();
        if (attempt && typeof attempt.catch === "function") {
          attempt.catch(function () {
            sub.textContent = "حط ملف الأغنية في assets باسم " + CONFIG.songFile.split("/").pop();
          });
        }
      } else {
        audio.pause();
      }
    });

    audio.addEventListener("play", function () { setPlaying(true); });
    audio.addEventListener("pause", function () { setPlaying(false); });
    audio.addEventListener("ended", function () { setPlaying(false); });
    audio.addEventListener("error", function () {
      setPlaying(false);
      sub.textContent = "حط ملف الأغنية في assets باسم " + CONFIG.songFile.split("/").pop();
    });

    setPlaying(false);
  }

  /* ------------------------------------------------------------------
     ألبوم الصور
     ------------------------------------------------------------------ */
  function buildGallery() {
    var grid = $("gallery");
    var frag = document.createDocumentFragment();

    CONFIG.photos.forEach(function (photo, index) {
      var fig = document.createElement("figure");
      fig.className = "photo";

      var frame = document.createElement("div");
      frame.className = "photo-frame";

      var img = document.createElement("img");
      img.src = photo.file;
      img.alt = photo.caption || "صورة " + (index + 1);
      img.loading = "lazy";
      img.addEventListener("error", function () { fig.classList.add("missing"); });

      var placeholder = document.createElement("span");
      placeholder.className = "ph";
      placeholder.textContent = "\u2665\uFE0E";

      var caption = document.createElement("figcaption");
      caption.textContent = photo.caption || "";

      frame.appendChild(img);
      frame.appendChild(placeholder);
      fig.appendChild(frame);
      fig.appendChild(caption);
      frag.appendChild(fig);
    });

    grid.appendChild(frag);
  }

  /* ------------------------------------------------------------------
     الرسالة والفوتر
     ------------------------------------------------------------------ */
  function buildLetter() {
    var box = $("letter");
    var frag = document.createDocumentFragment();

    CONFIG.letter.forEach(function (line) {
      var p = document.createElement("p");
      p.textContent = line;
      frag.appendChild(p);
    });

    if (CONFIG.signature) {
      var sign = document.createElement("p");
      sign.className = "sign";
      sign.textContent = CONFIG.signature;
      frag.appendChild(sign);
    }

    box.appendChild(frag);
  }

  function buildFooter() {
    $("footer-name").textContent = CONFIG.siteName;

    var cta = $("footer-cta");
    cta.textContent = CONFIG.ctaText;
    cta.href = CONFIG.ctaUrl;
  }

  /* ------------------------------------------------------------------
     التشغيل
     ------------------------------------------------------------------ */
  buildBackground();
  initGate();
  initHero();
  buildGallery();
  buildLetter();
  buildFooter();
  initPlayer();
  initCounter();
})();
