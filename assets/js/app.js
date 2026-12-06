/* 비밀번호 스튜디오 — 생성 엔진 (직접 작성)
   모든 난수는 crypto.getRandomValues()만 사용합니다. 입력값은 어디로도 전송하지 않습니다. */
(function () {
  "use strict";

  var LANG = (document.documentElement.lang || "ko").toLowerCase().indexOf("en") === 0 ? "en" : "ko";

  var UI = {
    ko: {
      levels: ["매우 약함", "약함", "보통", "강함", "매우 강함"],
      bits: "엔트로피 약 {n}비트",
      crack: "오프라인 공격(초당 100억 회 추정) 기준 {t}",
      crackNote: "무작위 생성을 가정한 이론값입니다.",
      copy: "복사",
      copied: "복사됨",
      copyAllDone: "5개를 모두 복사했습니다.",
      copyFail: "복사가 막혔습니다. 비밀번호를 길게 눌러 직접 복사해 주세요.",
      copyOk: "비밀번호를 복사했습니다.",
      checks: {
        len8: "8자 이상", len12: "12자 이상", len16: "16자 이상",
        upper: "대문자 포함", lower: "소문자 포함", digit: "숫자 포함", symbol: "특수문자 포함",
        allowed: "허용된 특수문자만 사용", noambig: "혼동 문자 없음", norepeat: "연속 중복 없음",
        words: "단어 4개 이상", syl: "음절 4개 이상", caps: "첫 글자 대문자"
      },
      errLength: "선택한 문자 유형을 모두 넣으려면 길이가 최소 {n}자 필요합니다.",
      errCustom: "허용할 특수문자를 1자 이상 입력해 주세요. (영문·숫자·기호만)",
      errSymbols: "특수문자를 포함하려면 허용 문자를 하나 이상 선택해 주세요.",
      errNoChars: "문자 유형을 하나 이상 선택해 주세요.",
      sec: "1초 미만", secS: "{n}초", min: "{n}분", hour: "{n}시간", day: "{n}일", year: "{n}년", long: "수십억 년 이상"
    },
    en: {
      levels: ["Very weak", "Weak", "Fair", "Strong", "Very strong"],
      bits: "about {n} bits of entropy",
      crack: "{t} at 10 billion guesses per second (offline estimate)",
      crackNote: "Theoretical, assuming random generation.",
      copy: "Copy",
      copied: "Copied",
      copyAllDone: "Copied all five passwords.",
      copyFail: "Copying is blocked. Press and hold a password to copy it manually.",
      copyOk: "Password copied.",
      checks: {
        len8: "At least 8 characters", len12: "At least 12 characters", len16: "At least 16 characters",
        upper: "Has an uppercase letter", lower: "Has a lowercase letter", digit: "Has a digit", symbol: "Has a symbol",
        allowed: "Allowed symbols only", noambig: "No ambiguous characters", norepeat: "No repeated neighbours",
        words: "At least 4 words", syl: "At least 4 syllables", caps: "Starts with a capital"
      },
      errLength: "You need at least {n} characters to include every selected type.",
      errCustom: "Enter at least one allowed symbol (letters, digits and punctuation only).",
      errSymbols: "To include symbols, pick at least one allowed symbol.",
      errNoChars: "Select at least one character type.",
      sec: "under a second", secS: "{n} seconds", min: "{n} minutes", hour: "{n} hours", day: "{n} days", year: "{n} years", long: "billions of years"
    }
  };
  var T = UI[LANG];

  var SETS = {
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lower: "abcdefghijklmnopqrstuvwxyz",
    digit: "0123456789",
    full: "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~",
    bank: "!@#$%^&*",
    common: "!@#$%^&*()-_=+"
  };
  var AMBIGUOUS = "0Oo1Il|";

  /* 단어 목록: 외우기 쉬운 짧은 영어 단어와 로마자 표기 한국어 단어로 직접 구성 */
  var WORDS = ("amber anchor apple arrow autumn badge bagel baker bamboo banana basket beacon beetle berry bicycle " +
    "blanket blossom bottle boulder branch breeze bridge broom bucket buffalo butter button cabin cactus camel candle " +
    "candy canoe canyon carpet carrot castle cattle celery chalk cherry chess chicken chimney circle city clover cobalt " +
    "coconut comet copper coral cotton cougar crayon cricket crown crystal daisy dancer dolphin donkey dragon dream " +
    "drum eagle earth ember engine falcon feather fence ferry field firefly flame flute forest fossil fountain galaxy " +
    "garden garlic gecko ginger glacier globe glove grape gravel guitar hammer harbor hazel helmet heron honey horizon " +
    "horse hotel island ivory jacket jaguar jasmine jelly jungle kettle kiwi koala ladder lagoon lantern lemon leopard " +
    "lettuce library lilac lily lizard lobster lotus lunar magnet mango maple marble market meadow melon meteor mint " +
    "mirror monkey moon moss mountain mouse muffin museum mushroom needle nickel night noodle north nutmeg ocean olive " +
    "onion orange orchid otter owl oyster paddle panda paper parrot peach peanut pear pebble pelican pencil pepper petal " +
    "piano picnic pigeon pillow pine planet plum pocket pond poppy potato prairie pretzel pumpkin puzzle quartz quill " +
    "rabbit radish rainbow raven ribbon river robin rocket rose ruby saddle salmon sandal satin scarf school scooter " +
    "shadow shell ship silver singer sketch sled snail snow sparrow spider spoon spring spruce squash squirrel star " +
    "stone storm sugar summer sunset swallow sweater table teapot temple tent thistle thunder tiger timber tomato " +
    "torch tortoise tower train tulip turtle umbrella valley vanilla velvet vessel violet violin volcano wagon walnut " +
    "walrus water weasel whale wheat willow window winter wizard wolf wonder wood wool yellow zebra zephyr " +
    "bada haneul nara sarang gureum baram byeol haetsal norae maeum saebyeok mulsae gilbit").split(/\s+/);

  var CONS = "bcdfghjklmnprstvz".split("");
  var VOWS = "aeiou".split("");
  var CODAS = ["", "n", "r", "k", "m", "s"];

  /* ---------- cryptographic randomness ---------- */
  function randInt(n) {
    var buf = new Uint32Array(1);
    var limit = Math.floor(4294967296 / n) * n;
    var v;
    do { crypto.getRandomValues(buf); v = buf[0]; } while (v >= limit);
    return v % n;
  }
  function pick(arr) { return arr[randInt(arr.length)]; }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = randInt(i + 1);
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    len: $("len"), lenOut: $("len-out"),
    upper: $("use-upper"), lower: $("use-lower"), digit: $("use-digit"), symbol: $("use-symbol"),
    symPreset: $("sym-preset"), symCustom: $("sym-custom"), symPreview: $("sym-preview"),
    requireEach: $("require-each"), noAmbig: $("no-ambiguous"), noRepeat: $("no-repeat"),
    words: $("words"), wordsOut: $("words-out"), sep: $("sep"),
    phraseCap: $("phrase-cap"), phraseDigit: $("phrase-digit"), phraseSymbol: $("phrase-symbol"),
    syl: $("syl"), sylOut: $("syl-out"), sylCap: $("syl-cap"), sylDigit: $("syl-digit"), sylSymbol: $("syl-symbol"),
    list: $("pw-list"), err: $("tool-error"),
    strength: $("strength"), strengthLabel: $("strength-label"), strengthFill: $("strength-fill"),
    strengthMeta: $("strength-meta"), strengthBar: document.querySelector(".strength-bar"),
    checks: $("check-list"), copyAll: $("btn-copy-all"),
    tabs: document.querySelectorAll(".tool-tab"), panels: document.querySelectorAll(".panel")
  };
  var mode = "random";
  var current = [];

  if (!window.crypto || !crypto.getRandomValues) {
    el.err.hidden = false;
    el.err.textContent = LANG === "ko"
      ? "이 브라우저는 암호학적 난수를 지원하지 않습니다. 최신 브라우저를 사용해 주세요."
      : "This browser does not support cryptographic randomness. Please use a current browser.";
    return;
  }

  /* ---------- helpers ---------- */
  function symbolPool() {
    var v = el.symPreset.value;
    if (v === "custom") {
      return uniq((el.symCustom.value || "").replace(/[A-Za-z0-9\s]/g, ""));
    }
    return SETS[v] ? SETS[v].split("") : SETS.full.split("");
  }
  function uniq(arr) {
    var seen = {}, out = [];
    for (var i = 0; i < arr.length; i++) { if (!seen[arr[i]]) { seen[arr[i]] = 1; out.push(arr[i]); } }
    return out;
  }
  function stripAmbig(chars) {
    return chars.filter(function (c) { return AMBIGUOUS.indexOf(c) === -1; });
  }
  function poolOf(base) {
    var chars = base.split("");
    return el.noAmbig.checked ? stripAmbig(chars) : chars;
  }

  function classes() {
    var out = [];
    if (el.upper.checked) out.push(poolOf(SETS.upper));
    if (el.lower.checked) out.push(poolOf(SETS.lower));
    if (el.digit.checked) out.push(poolOf(SETS.digit));
    if (el.symbol.checked) out.push(poolOf(symbolPool().join("")));
    return out.filter(function (c) { return c.length > 0; });
  }

  function fail(msg) {
    el.err.hidden = false;
    el.err.textContent = msg;
  }
  function clearErr() { el.err.hidden = true; el.err.textContent = ""; }

  /* ---------- generators ---------- */
  function genRandom(len) {
    var cls = classes();
    if (!cls.length) { fail(T.errNoChars); return null; }
    if (el.requireEach.checked && len < cls.length) {
      fail(T.errLength.replace("{n}", cls.length));
      return null;
    }
    if (el.symbol.checked && symbolPool().length === 0) { fail(T.errCustom); return null; }

    var all = [];
    cls.forEach(function (c) { all = all.concat(c); });
    var chars = [];
    var prev = "";
    function take(pool) {
      var c = pick(pool), tries = 0;
      if (el.noRepeat.checked) {
        while (c === prev && tries < 40) { c = pick(pool); tries++; }
      }
      prev = c;
      return c;
    }
    for (var attempt = 0; attempt < 300; attempt++) {
      chars = [];
      prev = "";
      if (el.requireEach.checked) {
        shuffle(cls.slice()).forEach(function (pool) { chars.push(take(pool)); });
      }
      while (chars.length < len) { chars.push(take(all)); }
      var out = shuffle(chars.slice()).join("");
      if (!el.noRepeat.checked || !/(.)\1/.test(out)) return out;
    }
    return shuffle(chars).join("");
  }

  function genPhrase(count) {
    var picked = [];
    var used = {};
    while (picked.length < count) {
      var w = pick(WORDS);
      if (used[w]) continue;
      used[w] = 1;
      picked.push(w);
    }
    if (el.phraseCap.checked) {
      picked = picked.map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); });
    }
    var sep = el.sep.value;
    var joiner = { dash: "-", dot: ".", underscore: "_", space: " ", none: "", digit: "" }[sep];
    var s = picked.join(joiner);
    if (sep === "digit") {
      var parts = [];
      for (var i = 0; i < picked.length; i++) {
        parts.push(picked[i]);
        if (i < picked.length - 1) parts.push(String(randInt(10)));
      }
      s = parts.join("");
    }
    if (el.phraseSymbol.checked) {
      s += pick(symbolPool().length ? symbolPool() : SETS.bank.split(""));
    }
    if (el.phraseDigit.checked) {
      s += String(randInt(10));
    }
    return s;
  }

  function genSyllable(n) {
    var s = "";
    for (var i = 0; i < n; i++) {
      s += pick(CONS) + pick(VOWS) + pick(CODAS);
    }
    if (el.sylCap.checked) s = s.charAt(0).toUpperCase() + s.slice(1);
    if (el.sylSymbol.checked) s += pick(symbolPool().length ? symbolPool() : SETS.bank.split(""));
    if (el.sylDigit.checked) s += String(randInt(10));
    return s;
  }

  /* ---------- strength ---------- */
  function log2(n) { return Math.log(n) / Math.LN2; }

  function entropy() {
    if (mode === "random") {
      var cls = classes();
      var all = [];
      cls.forEach(function (c) { all = all.concat(c); });
      if (!all.length) return 0;
      var bits = parseInt(el.len.value, 10) * log2(uniq(all).length);
      return bits;
    }
    if (mode === "phrase") {
      var b = parseInt(el.words.value, 10) * log2(WORDS.length);
      if (el.phraseDigit.checked) b += log2(10);
      if (el.phraseSymbol.checked) b += log2(32);
      if (el.sep.value === "digit") b += Math.max(0, parseInt(el.words.value, 10) - 1) * log2(10);
      return b;
    }
    var sylPool = CONS.length * VOWS.length * CODAS.length;
    var s = parseInt(el.syl.value, 10) * log2(sylPool);
    if (el.sylDigit.checked) s += log2(10);
    if (el.sylSymbol.checked) s += log2(32);
    return s;
  }

  function levelOf(bits) {
    if (bits < 35) return 0;
    if (bits < 50) return 1;
    if (bits < 65) return 2;
    if (bits < 85) return 3;
    return 4;
  }

  function humanTime(seconds) {
    if (!isFinite(seconds) || seconds > 3.15e16) return T.long;
    if (seconds < 1) return T.sec;
    if (seconds < 60) return T.secS.replace("{n}", Math.round(seconds));
    if (seconds < 3600) return T.min.replace("{n}", Math.round(seconds / 60));
    if (seconds < 86400) return T.hour.replace("{n}", Math.round(seconds / 3600));
    if (seconds < 31557600) return T.day.replace("{n}", Math.round(seconds / 86400));
    var years = seconds / 31557600;
    if (years > 1e9) return T.long;
    if (years > 1e4) return Math.round(years / 1e4) + "만 년";
    if (years > 100) return Math.round(years / 10) * 10 + "년";
    return Math.round(years) + "년";
  }

  function humanTimeEn(seconds) {
    if (!isFinite(seconds) || seconds > 3.15e16) return T.long;
    if (seconds < 1) return T.sec;
    if (seconds < 60) return T.secS.replace("{n}", Math.round(seconds));
    if (seconds < 3600) return T.min.replace("{n}", Math.round(seconds / 60));
    if (seconds < 86400) return T.hour.replace("{n}", Math.round(seconds / 3600));
    if (seconds < 31557600) return T.day.replace("{n}", Math.round(seconds / 86400));
    var years = seconds / 31557600;
    if (years > 1e9) return T.long;
    if (years > 1e6) return T.year.replace("{n}", (Math.round(years / 1e5) / 10) + " million");
    if (years > 1e4) return T.year.replace("{n}", Math.round(years / 1000) + ",000");
    if (years > 100) return T.year.replace("{n}", Math.round(years / 10) * 10);
    return T.year.replace("{n}", Math.round(years));
  }

  function fmt(n) { return n.toLocaleString(LANG === "ko" ? "ko-KR" : "en-US"); }

  /* ---------- render ---------- */
  function svgIcon(name) {
    if (name === "copy") {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 5.5v-1a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    }
    if (name === "check") {
      return '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  }

  function render() {
    var bits = entropy();
    var lv = levelOf(bits);
    el.list.innerHTML = "";
    current.forEach(function (pw, i) {
      var li = document.createElement("li");
      li.className = "pw-item";
      var itemBits = bits;
      var itemLv = levelOf(itemBits);
      li.innerHTML =
        '<div class="pw-line"><code class="pw-text"></code>' +
        '<button type="button" class="pw-copy" aria-label="' + T.copy + '" title="' + T.copy + '">' + svgIcon("copy") + "</button></div>" +
        '<div class="pw-score"><span class="pw-bar"><i style="width:' + Math.min(100, Math.max(6, (itemLv + 1) * 20)) + '%"></i></span>' +
        '<span class="pw-level">' + T.levels[itemLv] + "</span></div>";
      li.querySelector(".pw-text").textContent = pw;
      li.querySelector(".pw-copy").addEventListener("click", function (ev) {
        copyText(pw, ev.currentTarget);
      });
      el.list.appendChild(li);
    });

    el.strength.setAttribute("data-level", String(lv));
    el.strengthLabel.textContent = T.levels[lv];
    el.strengthFill.style.width = Math.min(100, Math.max(3, (lv + 1) * 20)) + "%";
    el.strengthBar.setAttribute("aria-valuenow", String((lv + 1) * 20));
    var secs = Math.pow(2, Math.max(0, bits - 1)) / 1e10;
    var time = LANG === "ko" ? humanTime(secs) : humanTimeEn(secs);
    el.strengthMeta.textContent = T.bits.replace("{n}", Math.round(bits)) + " · " + T.crack.replace("{t}", time);

    renderChecks();
  }

  function renderChecks() {
    var pw = current[0] || "";
    var items = [];
    function add(ok, label) { items.push({ ok: ok, label: label }); }

    add(pw.length >= 8, T.checks.len8);
    add(pw.length >= 12, T.checks.len12);
    add(pw.length >= 16, T.checks.len16);

    if (mode === "random") {
      if (el.upper.checked) add(/[A-Z]/.test(pw), T.checks.upper);
      if (el.lower.checked) add(/[a-z]/.test(pw), T.checks.lower);
      if (el.digit.checked) add(/[0-9]/.test(pw), T.checks.digit);
      if (el.symbol.checked) add(/[^A-Za-z0-9]/.test(pw), T.checks.symbol);
      if (el.noAmbig.checked) add(!/[0Oo1Il|]/.test(pw), T.checks.noambig);
      if (el.noRepeat.checked) add(!/(.)\1/.test(pw), T.checks.norepeat);
      if (el.symbol.checked) {
        var allowed = symbolPool().join("");
        var syms = pw.split("").filter(function (c) { return /[^A-Za-z0-9]/.test(c); });
        add(syms.every(function (c) { return allowed.indexOf(c) !== -1; }), T.checks.allowed);
      }
    } else if (mode === "phrase") {
      add(parseInt(el.words.value, 10) >= 4, T.checks.words);
      if (el.phraseDigit.checked) add(/[0-9]/.test(pw), T.checks.digit);
      if (el.phraseSymbol.checked) add(/[^A-Za-z0-9]/.test(pw), T.checks.symbol);
      if (el.phraseCap.checked) add(/^[A-Z]/.test(pw), T.checks.caps);
    } else {
      add(parseInt(el.syl.value, 10) >= 4, T.checks.syl);
      if (el.sylDigit.checked) add(/[0-9]/.test(pw), T.checks.digit);
      if (el.sylSymbol.checked) add(/[^A-Za-z0-9]/.test(pw), T.checks.symbol);
      if (el.sylCap.checked) add(/^[A-Z]/.test(pw), T.checks.caps);
    }

    el.checks.innerHTML = "";
    items.forEach(function (it) {
      var li = document.createElement("li");
      li.className = "ck " + (it.ok ? "ok" : "no");
      li.innerHTML = '<span class="ck-icon">' + svgIcon(it.ok ? "check" : "x") + "</span><span></span>";
      li.lastChild.textContent = it.label;
      el.checks.appendChild(li);
    });
  }

  /* ---------- copy ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast"; t.className = "toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 1900);
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, btn) {
    function done() {
      if (btn) {
        btn.classList.add("is-done");
        btn.innerHTML = svgIcon("check");
        setTimeout(function () { btn.classList.remove("is-done"); btn.innerHTML = svgIcon("copy"); }, 1400);
      }
      toast(T.copyOk);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        if (legacyCopy(text)) done(); else toast(T.copyFail);
      });
    } else if (legacyCopy(text)) {
      done();
    } else {
      toast(T.copyFail);
    }
  }

  /* ---------- run ---------- */
  function updateOutputs() {
    el.lenOut.textContent = el.len.value + (LANG === "ko" ? "자" : " chars");
    el.wordsOut.textContent = el.words.value + (LANG === "ko" ? "개" : " words");
    el.sylOut.textContent = el.syl.value + (LANG === "ko" ? "음절" : " syl");
    [el.len, el.words, el.syl].forEach(function (r) {
      var pct = ((r.value - r.min) / (r.max - r.min)) * 100;
      r.style.setProperty("--fill", pct + "%");
    });
    var p = symbolPool();
    el.symPreview.textContent = p.length ? (LANG === "ko" ? "사용 문자: " : "Using: ") + p.join(" ") : "";
  }

  function generate() {
    clearErr();
    updateOutputs();
    var out = [];
    if (mode === "random") {
      var len = parseInt(el.len.value, 10);
      for (var i = 0; i < 5; i++) {
        var pw = genRandom(len);
        if (pw === null) { return; }
        out.push(pw);
      }
    } else if (mode === "phrase") {
      var n = parseInt(el.words.value, 10);
      for (var j = 0; j < 5; j++) out.push(genPhrase(n));
    } else {
      var k = parseInt(el.syl.value, 10);
      for (var m = 0; m < 5; m++) out.push(genSyllable(k));
    }
    current = out;
    render();
  }

  function setMode(next) {
    mode = next;
    el.tabs.forEach(function (b) {
      var on = b.getAttribute("data-mode") === next;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    el.panels.forEach(function (p) {
      var on = p.id === "panel-" + next;
      p.classList.toggle("is-active", on);
      if (on) { p.removeAttribute("hidden"); } else { p.setAttribute("hidden", ""); }
    });
    generate();
  }

  /* presets */
  var PRESETS = {
    bank:    { len: 12, upper: true, lower: true, digit: true, symbol: true, sym: "bank", each: true, amb: true, rep: false },
    alnum:   { len: 12, upper: true, lower: true, digit: true, symbol: false, sym: "full", each: true, amb: true, rep: false },
    short16: { len: 16, upper: true, lower: true, digit: true, symbol: true, sym: "full", each: true, amb: true, rep: false },
    noambig: { len: 16, upper: true, lower: true, digit: true, symbol: true, sym: "full", each: true, amb: true, rep: false },
    admin:   { len: 20, upper: true, lower: true, digit: true, symbol: true, sym: "full", each: true, amb: false, rep: true }
  };
  function applyPreset(name) {
    var p = PRESETS[name];
    if (!p) return;
    setMode("random");
    el.len.value = p.len;
    el.upper.checked = p.upper;
    el.lower.checked = p.lower;
    el.digit.checked = p.digit;
    el.symbol.checked = p.symbol;
    el.symPreset.value = p.sym;
    el.symCustom.hidden = p.sym !== "custom";
    el.requireEach.checked = p.each;
    el.noAmbig.checked = p.amb;
    el.noRepeat.checked = p.rep;
    document.querySelectorAll(".chip").forEach(function (c) {
      c.classList.toggle("is-active", c.getAttribute("data-preset") === name);
    });
    generate();
  }

  /* events */
  el.tabs.forEach(function (b) {
    b.addEventListener("click", function () { setMode(b.getAttribute("data-mode")); });
  });
  document.querySelectorAll(".chip").forEach(function (c) {
    c.addEventListener("click", function () { applyPreset(c.getAttribute("data-preset")); });
  });
  el.symPreset.addEventListener("change", function () {
    el.symCustom.hidden = el.symPreset.value !== "custom";
    if (el.symPreset.value === "custom") el.symCustom.focus();
    generate();
  });

  var debounce = null;
  function onInput() {
    clearTimeout(debounce);
    debounce = setTimeout(function () {
      updateOutputs();
      if (mode === "random" && el.symbol.checked && el.symPreset.value === "custom" && symbolPool().length === 0) {
        fail(T.errCustom);
        return;
      }
      generate();
    }, 90);
  }
  ["len", "words", "syl"].forEach(function (id) { $(id).addEventListener("input", onInput); });
  ["use-upper", "use-lower", "use-digit", "use-symbol", "require-each", "no-ambiguous", "no-repeat",
   "phrase-cap", "phrase-digit", "phrase-symbol", "syl-cap", "syl-digit", "syl-symbol", "sep"].forEach(function (id) {
    $(id).addEventListener("change", onInput);
  });
  el.symCustom.addEventListener("input", onInput);

  $("btn-generate").addEventListener("click", generate);
  $("btn-regen").addEventListener("click", generate);
  el.copyAll.addEventListener("click", function () {
    if (!current.length) return;
    copyText(current.join("\n"), null);
    toast(T.copyAllDone);
  });

  /* URL 파라미터: 프리셋·모드·길이로 설정을 바로 열 수 있게 */
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("preset") && PRESETS[q.get("preset")]) {
      applyPreset(q.get("preset"));
    } else {
      var m = q.get("mode");
      if (m === "phrase" || m === "syllable") setMode(m);
      if (q.get("len")) {
        var L = Math.min(64, Math.max(8, parseInt(q.get("len"), 10) || 16));
        el.len.value = L;
      }
      if (q.get("sym") && SETS[q.get("sym")]) el.symPreset.value = q.get("sym");
      if (q.get("words")) el.words.value = Math.min(8, Math.max(3, parseInt(q.get("words"), 10) || 4));
      generate();
    }
  } catch (e) {
    generate();
  }

  updateOutputs();
  if (!current.length) generate();
})();
