/* =========================================================================
   ENGINE môn Tiếng Việt (window.VietEngine) — sinh câu hỏi + vẽ câu hỏi +
   lời giải thích. NỘI DUNG nằm ở js/vi-data.js (window.VIET_DATA).
   Cùng giao diện với MathEngine: buildBank(topic), render(question, topic,
   playArea, ui) → trả về câu để đọc to.
   -------------------------------------------------------------------------
   Kiểu hỏi:
     Mẫu giáo (topic.letters = các chữ cái của chủ đề):
       "listen-letter"  : nghe tên chữ → chọn đúng chữ (3 chữ, chữ nhiễu dễ nhầm)
       "letter-picture" : xem 1 chữ → chọn hình có tiếng chứa chữ đó
       "find-letter"    : xem hình + từ (đọc to) → chọn chữ có trong từ
     Lớp 1 (topic.sounds = các âm/vần của chủ đề):
       "pick-word"         : xem hình → chọn từ viết đúng (nhầm dấu thanh / âm / vần)
       "listen-pick-image" : nghe từ → chọn đúng hình
       "missing-sound"     : từ thiếu âm đầu hoặc vần → chọn phần còn thiếu
       "listen-pick-word"  : nghe từ → chọn từ viết đúng (không có hình)
     Lớp 2 (nội dung soạn sẵn — xem khối "LỚP 2" bên dưới):
       "spell-fill"      : cụm từ có chỗ trống → chọn chữ/vần/tiếng đúng chính tả
       "find-word-class" : "Từ nào chỉ hoạt động?" → chọn 1 trong 3 từ
       "classify-word"   : 1 từ → chọn từ chỉ sự vật / hoạt động / đặc điểm
       "sentence-type"   : 1 câu → Ai là gì? / Ai làm gì? / Ai thế nào?
       "pick-sentence"   : "Câu nào là câu giới thiệu?" → chọn 1 trong 3 câu
       "punctuation"     : câu có chỗ trống → chọn dấu . ? ! ,
       "alphabet"        : chữ nào đứng ngay sau chữ này trong bảng chữ cái
     Lớp 3 (dùng lại spell-fill, find-word-class, classify-word, punctuation + khối "LỚP 3"):
       "sentence-purpose": 1 câu → câu kể / câu hỏi / câu cảm / câu khiến
       "comparison"      : câu so sánh → "A được so sánh với gì?"
       "pick-comparison" : "Câu nào có hình ảnh so sánh?" → chọn 1 trong 3 câu
       "word-meaning"    : từ đồng nghĩa / trái nghĩa
       "question-part"   : bộ phận in đậm trả lời câu hỏi Ở đâu? Khi nào? Bằng gì?…
   Lựa chọn sai do engine tự sinh: đổi dấu thanh, đổi sang âm/vần khác trong
   chủ đề (hoặc chủ đề trước). Không đổi giữa các âm đọc giống nhau
   (c/k/q, g/gh, ng/ngh, d/gi/r, s/x, ch/tr) — trừ chủ đề có
   `spellingRules: true` (bài chính tả c/k, g/gh, ng/ngh).
   Dấu thanh đặt theo kiểu sách mới: hoà, khoẻ, thuỷ. `tones` của chủ đề =
   các dấu bé đã học (lựa chọn sai chỉ dùng các dấu đó).
   ========================================================================= */
(function () {
  "use strict";

  /** @type {any} */
  let ui = null; // hàm dùng chung do game.js truyền vào (shuffle, emojiHtml, speak, answerQuestion)

  /* ---------- Chữ, âm, vần, dấu thanh ---------- */
  const TONE_MARKS = ["", "\u0300", "\u0301", "\u0309", "\u0303", "\u0323"];
  /** @type {Record<string, string>} */
  const TONE_NAMES = { "": "ngang", "\u0300": "huyền", "\u0301": "sắc", "\u0309": "hỏi", "\u0303": "ngã", "\u0323": "nặng" };
  const TONE_RE = /[\u0300\u0301\u0309\u0303\u0323]/;
  const VOWELS = "aăâeêioôơuưy";
  const MODIFIED_VOWELS = "ăâêôơư";
  // Âm đầu, dài trước ngắn (để "ngh" không bị đọc thành "ng" + "h")
  const INITIALS = ["ngh", "ng", "gh", "gi", "ch", "kh", "nh", "ph", "qu", "th", "tr",
    "b", "c", "d", "đ", "g", "h", "k", "l", "m", "n", "p", "r", "s", "t", "v", "x"];
  // Các âm đọc giống nhau — không dùng làm lựa chọn sai cho nhau (bé không thể
  // phân biệt bằng tai), trừ bài chính tả
  const SAME_SOUND_GROUPS = [["c", "k", "q"], ["g", "gh"], ["ng", "ngh"], ["d", "gi", "r"], ["s", "x"], ["ch", "tr"]];

  // Tên âm theo cách đánh vần của sách Tiếng Việt 1 (bờ, cờ…)
  /** @type {Record<string, string>} */
  const INITIAL_NAMES = {
    b: "bờ", c: "cờ", ch: "chờ", d: "dờ", "đ": "đờ", g: "gờ", gh: "gờ", gi: "di", h: "hờ", k: "ca", kh: "khờ",
    l: "lờ", m: "mờ", n: "nờ", ng: "ngờ", ngh: "ngờ", nh: "nhờ", p: "pờ", ph: "phờ", qu: "quờ", r: "rờ",
    s: "sờ", t: "tờ", th: "thờ", tr: "trờ", v: "vờ", x: "xờ"
  };
  // Tên chữ cái (Mẫu giáo đọc theo âm: bờ, cờ…; ă đọc "á", â đọc "ớ", y đọc "i dài")
  /** @type {Record<string, string>} */
  const LETTER_NAMES = {
    a: "a", "ă": "á", "â": "ớ", b: "bờ", c: "cờ", d: "dờ", "đ": "đờ", e: "e", "ê": "ê", g: "gờ", h: "hờ",
    i: "i", k: "ca", l: "lờ", m: "mờ", n: "nờ", o: "o", "ô": "ô", "ơ": "ơ", p: "pờ", q: "quy", r: "rờ",
    s: "sờ", t: "tờ", u: "u", "ư": "ư", v: "vờ", x: "xờ", y: "i dài"
  };
  // Hình dạng chữ — giúp bé phân biệt chữ dễ nhầm (lời giải thích Mẫu giáo)
  /** @type {Record<string, string>} */
  const LETTER_SHAPES = {
    a: "nét cong tròn và một nét móc bên phải", "ă": "chữ a đội cái mũ ngửa (như cái bát)", "â": "chữ a đội cái mũ nhọn",
    b: "nét khuyết cao ở bên trái, bụng tròn ở dưới", c: "nét cong hở bên phải", d: "bụng tròn bên trái, nét dọc cao bên phải",
    "đ": "chữ d có thêm nét gạch ngang", e: "nét ngang rồi cong tròn, hở bên phải", "ê": "chữ e đội cái mũ nhọn",
    g: "bụng tròn, nét khuyết kéo xuống dưới", h: "nét khuyết cao và nét móc như cái ghế", i: "nét móc ngắn, có dấu chấm ở trên",
    k: "nét khuyết cao và nét thắt ở giữa", l: "một nét khuyết cao", m: "ba nét móc như hai cái cầu",
    n: "hai nét móc như một cái cầu", o: "tròn như quả trứng", "ô": "chữ o đội cái mũ nhọn", "ơ": "chữ o có cái râu bên phải",
    p: "nét dọc kéo xuống dưới, bụng tròn ở trên bên phải", q: "bụng tròn bên trái, nét dọc kéo xuống dưới bên phải",
    r: "nét thắt nhỏ và nét móc", s: "nét cong như con rắn uốn mình", t: "nét dọc có gạch ngang ở trên",
    u: "hai nét móc như cái cốc", "ư": "chữ u có cái râu bên phải", v: "hai nét như hình cái phễu nhọn",
    x: "hai nét cong quay lưng vào nhau", y: "chữ u có nét khuyết kéo dài xuống dưới"
  };
  // Chữ dễ nhầm với nhau (làm lựa chọn sai ở Mẫu giáo)
  /** @type {Record<string, string[]>} */
  const LOOK_ALIKE = {
    a: ["ă", "â", "o", "d"], "ă": ["a", "â"], "â": ["a", "ă"], b: ["d", "đ", "p"], c: ["e", "o"], d: ["b", "đ", "q"],
    "đ": ["d", "b"], e: ["ê", "c"], "ê": ["e", "ô"], g: ["q", "y"], h: ["k", "n"], i: ["l", "t"], k: ["h", "l"],
    l: ["i", "t", "h"], m: ["n", "u"], n: ["m", "u", "h"], o: ["ô", "ơ", "a"], "ô": ["o", "ơ", "ê"], "ơ": ["o", "ô"],
    p: ["q", "b"], q: ["p", "g"], r: ["n", "v"], s: ["x", "c"], t: ["l", "i"], u: ["ư", "n"], "ư": ["u", "ơ"],
    v: ["u", "y"], x: ["s", "v"], y: ["v", "g"]
  };

  // Tiếng tục / không hợp với trẻ — engine KHÔNG BAO GIỜ đưa ra làm lựa chọn
  // (đổi dấu / đổi vần có thể vô tình tạo ra). Thêm vào đây nếu gặp từ mới.
  const BLOCKED_SYLLABLES = new Set(["địt", "đụ", "đù", "lồn", "buồi", "cặc", "đéo", "đếch", "cứt", "đái", "ỉa", "dái",
    "đĩ", "đít", "lìn", "nứng", "chịch", "cu", "ngu", "đần", "lol", "đỉ", "đểu", "khốn", "chết", "hiếp", "dâm", "bựa",
    "đâm", "chém", "giết", "vú", "bú", "điên", "tát", "đập"]);
  /** Có tiếng nào bị cấm không @param {string} word */
  function isBlocked(word) {
    return syllablesOf(word.toLowerCase()).some((syllable) => BLOCKED_SYLLABLES.has(syllable.normalize("NFC")));
  }

  /** @param {string} text @returns {string} */
  function escapeHtml(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /** Dấu thanh của 1 tiếng ("" = ngang) @param {string} syllable @returns {string} */
  function toneOf(syllable) {
    const match = syllable.normalize("NFD").match(TONE_RE);
    return match ? match[0] : "";
  }
  /** Bỏ dấu thanh, giữ dấu mũ/râu (bàn → ban, ướt → ươt) @param {string} text @returns {string} */
  function stripTone(text) {
    return text.normalize("NFD").replace(new RegExp(TONE_RE.source, "g"), "").normalize("NFC");
  }

  /**
   * Tách 1 tiếng thành âm đầu + vần (chưa có dấu) + dấu thanh.
   * "gì" → g + i (gi không có nguyên âm theo sau thì "i" là vần).
   * @param {string} syllable @returns {{ initial: string, rime: string, tone: string }}
   */
  function parseSyllable(syllable) {
    const base = stripTone(syllable.toLowerCase());
    let initial = INITIALS.find((candidate) => base.startsWith(candidate)) || "";
    if (initial === "gi" && !(base.length > 2 && VOWELS.includes(base.charAt(2)))) initial = "g";
    return { initial: initial, rime: base.slice(initial.length), tone: toneOf(syllable) };
  }

  /**
   * Đặt dấu thanh lên vần (kiểu sách mới: hoà, khoẻ, thuỷ).
   * @param {string} rime vần chưa có dấu @param {string} mark dấu ("" = ngang) @returns {string}
   */
  function applyTone(rime, mark) {
    if (!mark) return rime;
    const chars = Array.from(rime);
    const vowelIndexes = chars.map((char, index) => VOWELS.includes(char) ? index : -1).filter((index) => index >= 0);
    if (!vowelIndexes.length) return rime;
    const modified = vowelIndexes.filter((index) => MODIFIED_VOWELS.includes(chars[index]));
    const lastVowel = vowelIndexes[vowelIndexes.length - 1];
    let target;
    if (modified.length) target = modified[modified.length - 1];
    else if (lastVowel < chars.length - 1) target = lastVowel;                // có âm cuối: toán, hoàn
    else if (vowelIndexes.length === 1) target = vowelIndexes[0];
    else if (vowelIndexes.length === 2) {
      const pair = chars[vowelIndexes[0]] + chars[vowelIndexes[1]];
      target = ["oa", "oe", "uy"].includes(pair) ? vowelIndexes[1] : vowelIndexes[0]; // hoà, mía, múa
    } else target = vowelIndexes[1];                                          // khoái, ngoáy
    chars[target] = (chars[target] + mark).normalize("NFC");
    return chars.join("");
  }

  /** Dấu thanh bé đã học (topic.tones = ["ngang", "huyền", "sắc"]…; không ghi = cả 6)
   *  @param {any} topic @returns {string[]} */
  function topicToneMarks(topic) {
    if (!topic.tones) return TONE_MARKS;
    return TONE_MARKS.filter((mark) => topic.tones.includes(TONE_NAMES[mark]));
  }
  /** Vần tắc (âm cuối p, t, c, ch) chỉ đi với dấu sắc, nặng @param {string} rime */
  function isStopRime(rime) { return /(p|t|c|ch)$/.test(rime); }
  /** @param {string} rime @param {string} mark */
  function toneFitsRime(rime, mark) {
    return !isStopRime(rime) || mark === "\u0301" || mark === "\u0323";
  }
  /** Ghép âm đầu + vần có đúng luật chính tả không (k, gh, ngh trước e ê i; c, g, ng thì không)
   *  @param {string} initial @param {string} rime */
  function spellingOk(initial, rime) {
    const frontVowel = /^[eêiy]/.test(rime);
    if (["k", "gh", "ngh"].includes(initial)) return frontVowel;
    if (["c", "g", "ng"].includes(initial)) return !frontVowel;
    if (initial === "q") return false;
    if (initial === "gi" && rime.startsWith("i")) return false;
    return true;
  }
  /** @param {string} first @param {string} second */
  function soundAlike(first, second) {
    return SAME_SOUND_GROUPS.some((group) => group.includes(first) && group.includes(second));
  }
  /** Âm/vần trong topic.sounds: bắt đầu bằng nguyên âm = vần, còn lại = âm đầu @param {string} sound */
  function isRimeSound(sound) { return VOWELS.includes(sound.charAt(0)); }

  /* ---------- Từ của chủ đề ---------- */
  /** @param {string} word @returns {string[]} */
  function syllablesOf(word) { return word.trim().split(/\s+/); }

  /** @type {any} */
  let viData = null;
  /** Chủ đề cùng cấp với topic (để mượn âm/vần, hình) @param {any} topic @returns {{ level: any, index: number }} */
  function levelOf(topic) {
    viData = viData || /** @type {any} */ (window).VIET_DATA || {};
    for (const levelKey of Object.keys(viData)) {
      const topics = Object.values(viData[levelKey].topics);
      const index = topics.indexOf(topic);
      if (index >= 0) return { level: viData[levelKey], index: index };
    }
    return { level: { topics: {} }, index: 0 };
  }
  /** Mọi từ có hình trong cấp (để lấy hình nhiễu) @param {any} topic @returns {any[]} */
  function picturedItemsOfLevel(topic) {
    /** @type {Map<string, any>} */
    const byWord = new Map();
    Object.values(levelOf(topic).level.topics).forEach((/** @type {any} */ other) =>
      (other.items || []).forEach((/** @type {any} */ item) => { if (item.emoji && !byWord.has(item.word)) byWord.set(item.word, item); }));
    return Array.from(byWord.values());
  }
  /** Âm/vần của chủ đề + các chủ đề trước nó (gần nhất trước) @param {any} topic @returns {string[]} */
  function knownSounds(topic) {
    const { level, index } = levelOf(topic);
    const topics = Object.values(level.topics);
    /** @type {string[]} */
    const sounds = (topic.sounds || []).slice();
    for (let i = index - 1; i >= 0; i--) {
      (/** @type {any} */ (topics[i]).sounds || []).forEach((/** @type {string} */ sound) => { if (!sounds.includes(sound)) sounds.push(sound); });
    }
    return sounds;
  }

  /**
   * Phần trọng tâm của 1 từ: tiếng nào, che âm đầu hay vần.
   * item.sound ghi rõ thì dùng; không thì tìm tiếng có vần/âm thuộc chủ đề
   * (ưu tiên vần nhiều chữ, vd "an"; vần 1 chữ thì xen kẽ âm đầu/vần theo mã băm).
   * @param {any} item @param {any} topic
   * @returns {{ index: number, kind: "initial" | "rime", sound: string, parts: { initial: string, rime: string, tone: string } } | null}
   */
  function focusOf(item, topic) {
    const syllables = syllablesOf(item.word);
    const sounds = item.sound ? [item.sound] : (topic.sounds || []);
    /** @type {any} */
    let fallback = null;
    for (let index = 0; index < syllables.length; index++) {
      const parts = parseSyllable(syllables[index]);
      const rimeHit = sounds.includes(parts.rime);
      const initialHit = parts.initial !== "" && sounds.includes(parts.initial);
      if (rimeHit && (parts.rime.length > 1 || !initialHit)) return { index, kind: "rime", sound: parts.rime, parts };
      if (rimeHit && initialHit) {
        const kind = hashText(item.word) % 2 ? "rime" : "initial";
        return { index, kind, sound: kind === "rime" ? parts.rime : parts.initial, parts };
      }
      if (initialHit && !fallback) fallback = { index, kind: "initial", sound: parts.initial, parts };
    }
    return fallback;
  }

  /** @param {string} text @returns {number} */
  function hashText(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    return hash;
  }

  /**
   * Các cách viết SAI gần giống của 1 từ (chỉ đổi tiếng trọng tâm).
   * @param {any} item @param {any} topic
   * @returns {{ tone: string[], sound: string[] }}  tone = đổi dấu thanh; sound = đổi âm/vần
   */
  function misspellings(item, topic) {
    const focus = focusOf(item, topic);
    const syllables = syllablesOf(item.word);
    const index = focus ? focus.index : 0;
    const parts = focus ? focus.parts : parseSyllable(syllables[0]);
    /** @param {string} syllable */
    const rebuild = (syllable) => syllables.map((s, i) => i === index ? syllable : s).join(" ");
    const tone = topicToneMarks(topic).filter((mark) => mark !== parts.tone && toneFitsRime(parts.rime, mark))
      .map((mark) => rebuild(parts.initial + applyTone(parts.rime, mark)));
    /** @type {string[]} */
    let sound = [];
    if (focus) {
      sound = soundSiblings(focus.kind, focus.sound, topic, parts)
        .map((sibling) => focus.kind === "rime"
          ? rebuild(parts.initial + applyTone(sibling, parts.tone))
          : rebuild(sibling + applyTone(parts.rime, parts.tone)));
    }
    const original = item.word;
    /** @param {string[]} list */
    const clean = (list) => list.filter((word, i) => word !== original && list.indexOf(word) === i && !isBlocked(word));
    return { tone: clean(tone), sound: clean(sound) };
  }

  /**
   * Âm/vần khác để thay vào (lựa chọn sai), gần nhất trước: cùng chủ đề rồi chủ đề trước.
   * @param {"initial" | "rime"} kind @param {string} sound @param {any} topic
   * @param {{ initial: string, rime: string, tone: string }} parts @returns {string[]}
   */
  function soundSiblings(kind, sound, topic, parts) {
    const pool = knownSounds(topic).concat(kind === "rime" ? ["a", "o", "e", "an", "at", "ai"] : ["b", "m", "t", "h"]);
    /** @type {string[]} */
    const result = [];
    pool.forEach((candidate) => {
      if (candidate === sound || result.includes(candidate)) return;
      if (isRimeSound(candidate) !== (kind === "rime")) return;
      if (kind === "rime") {
        if (!toneFitsRime(candidate, parts.tone)) return;
        if (!topic.spellingRules && !spellingOk(parts.initial, candidate)) return;
      } else {
        if (candidate === "q") return;
        if (!topic.spellingRules && (soundAlike(candidate, sound) || !spellingOk(candidate, parts.rime))) return;
        if (candidate === "gi" && parts.rime.startsWith("i")) return;
      }
      result.push(candidate);
    });
    // bài chính tả: đưa âm cùng nhóm (c/k, g/gh, ng/ngh) lên đầu
    if (topic.spellingRules && kind === "initial") {
      result.sort((first, second) => Number(soundAlike(second, sound)) - Number(soundAlike(first, sound)));
    }
    return result;
  }

  /** 2 lựa chọn sai: 1 đổi dấu + 1 đổi âm/vần (thiếu loại nào thì lấy loại kia)
   *  @param {any} item @param {any} topic @returns {string[]} */
  function wrongWords(item, topic) {
    const { tone, sound } = misspellings(item, topic);
    /** @type {string[]} */
    const toneList = ui.shuffle(tone);
    // âm/vần gần nhất (cùng chủ đề) hay gặp hơn: lấy ngẫu nhiên trong 3 cái đầu
    /** @type {string[]} */
    const soundList = ui.shuffle(sound.slice(0, 3)).concat(sound.slice(3));
    /** @type {string[]} */
    const picked = [];
    if (toneList.length) picked.push(toneList[0]);
    if (soundList.length) picked.push(soundList[0]);
    toneList.concat(soundList).forEach((/** @type {string} */ word) => { if (picked.length < 2 && !picked.includes(word)) picked.push(word); });
    return picked.slice(0, 2);
  }

  /* ---------- Đánh vần + lời giải thích ---------- */
  /** "bờ – an – ban – huyền – bàn" @param {string} syllable @returns {string} */
  function spellOut(syllable) {
    const parts = parseSyllable(syllable);
    const steps = [];
    if (parts.initial) {
      steps.push(INITIAL_NAMES[parts.initial] || parts.initial, parts.rime);
      if (parts.tone) steps.push(parts.initial + parts.rime);
    } else steps.push(parts.rime);
    if (parts.tone) steps.push(TONE_NAMES[parts.tone]);
    steps.push("<b>" + escapeHtml(syllable.toLowerCase()) + "</b>");
    return steps.map((step) => step.startsWith("<b>") ? step : escapeHtml(step)).join(" – ");
  }

  /** Quy tắc chính tả c/k, g/gh, ng/ngh — khi bé nhầm @param {string} right @param {string} chosen @returns {string} */
  function spellingRuleNote(right, chosen) {
    const pairs = [["c", "k", "cờ"], ["g", "gh", "gờ"], ["ng", "ngh", "ngờ"]];
    const pair = pairs.find(([plain, front]) => [plain, front].includes(right) && [plain, front].includes(chosen));
    if (!pair) return "";
    const [plain, front, name] = pair;
    return " Nhớ nhé: âm “" + name + "” đứng trước <b>e, ê, i</b> viết là <b>" + front + "</b>; đứng trước các chữ khác viết là <b>" +
      plain + "</b>.";
  }

  /**
   * Bé chọn sai 1 cách viết: chỉ ra chỗ khác (dấu thanh, âm đầu, vần) + đánh vần từ đúng.
   * @param {string} right @param {string} chosen @returns {string}
   */
  function explainWord(right, chosen) {
    const rightSyllables = syllablesOf(right);
    const chosenSyllables = syllablesOf(chosen);
    const index = rightSyllables.findIndex((syllable, i) => syllable !== chosenSyllables[i]);
    const spot = index >= 0 ? index : 0;
    const a = parseSyllable(rightSyllables[spot]);
    const b = parseSyllable(chosenSyllables[spot] || "");
    /** @type {string[]} */
    const notes = [];
    if (a.initial !== b.initial) {
      notes.push("Âm đầu là <b>" + escapeHtml(a.initial || "(không có)") + "</b>, không phải " + escapeHtml(b.initial || "(không có)") + "." +
        spellingRuleNote(a.initial, b.initial));
    }
    if (a.rime !== b.rime) notes.push("Vần là <b>" + escapeHtml(a.rime) + "</b>, không phải " + escapeHtml(b.rime) + ".");
    if (a.tone !== b.tone) {
      notes.push((a.tone ? "Tiếng này có <b>dấu " + TONE_NAMES[a.tone] + "</b>" : "Tiếng này <b>không có dấu</b> (thanh ngang)") +
        ", bé chọn " + (b.tone ? "dấu " + TONE_NAMES[b.tone] : "tiếng không có dấu") + ".");
    }
    return "Đánh vần: " + spellOut(rightSyllables[spot]) + ". " + notes.join(" ") +
      (rightSyllables.length > 1 ? " Từ đúng: <b>" + escapeHtml(right) + "</b>." : "");
  }

  /* ---------- Vẽ câu hỏi ---------- */
  /** @param {HTMLElement} playArea @param {string} promptHtml @returns {HTMLElement} */
  function makeCard(playArea, promptHtml) {
    const card = document.createElement("div");
    card.className = "q-card";
    card.innerHTML = '<div class="q-prompt">' + promptHtml + "</div>";
    playArea.appendChild(card);
    return card;
  }
  /** @param {HTMLElement} card @param {string} html @param {string} className */
  function addBlock(card, html, className) {
    const block = document.createElement("div");
    block.className = className;
    block.innerHTML = html;
    card.appendChild(block);
    return block;
  }
  /** Nút loa to (đọc lại) @param {HTMLElement} card @param {string} text */
  function addListenButton(card, text) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "big-listen";
    button.title = "Nghe lại";
    button.textContent = "🔊";
    button.addEventListener("click", () => ui.speak(text));
    card.appendChild(button);
  }
  /** Hình của 1 từ @param {any} item */
  function pictureHtml(item) { return ui.emojiHtml(item.emoji, item.image); }

  /**
   * Các nút lựa chọn. choices: [{ value, html }]; đáp án = value === answer.
   * @param {HTMLElement} card @param {Array<{ value: string, html: string }>} choices @param {string} answer
   * @param {"text" | "letter" | "picture" | "sentence"} kind @param {(chosen: string) => string} explain
   */
  function addChoices(card, choices, answer, kind, explain) {
    const list = document.createElement("div");
    list.className = kind === "picture" ? "pick-images"
      : "match-options" + (kind === "letter" ? " vi-letters" : kind === "sentence" ? " vi-sentences" : " vi-words");
    /** @type {Array<{ value: string, html: string }>} */
    const shuffled = ui.shuffle(choices);
    const entries = shuffled.map((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = kind === "picture" ? "pick-image" : "match-option" + (kind === "letter" ? " vi-letter-option" : "");
      button.innerHTML = choice.html;
      list.appendChild(button);
      return { choice, button };
    });
    const answerEntry = entries.find((entry) => entry.choice.value === answer);
    entries.forEach(({ choice, button }) => button.addEventListener("click", () => {
      const correct = choice.value === answer;
      ui.answerQuestion({
        correct: correct, chosen: button, answer: answerEntry ? answerEntry.button : null,
        explanation: correct ? "" : explain(choice.value)
      });
    }));
    card.appendChild(list);
  }

  /** Từ có chứa chữ cái này không (so cả dấu mũ/râu, bỏ dấu thanh: "cá" có a, "cân" không có a)
   *  @param {string} word @param {string} letter */
  function wordHasLetter(word, letter) { return Array.from(stripTone(word.toLowerCase())).includes(letter); }
  /** Tô đậm chữ cái trong từ @param {string} word @param {string} letter */
  function markLetter(word, letter) {
    return Array.from(word).map((char) => stripTone(char.toLowerCase()) === letter
      ? "<b class=\"vi-mark\">" + escapeHtml(char) + "</b>" : escapeHtml(char)).join("");
  }
  /** "chữ ô (đọc là ô)" @param {string} letter */
  function letterWithName(letter) {
    const name = LETTER_NAMES[letter] || letter;
    return "chữ <b>" + escapeHtml(letter) + "</b>" + (name !== letter ? " (đọc là “" + escapeHtml(name) + "”)" : "");
  }

  /** 2 chữ nhiễu cho 1 chữ: chữ dễ nhầm trước, rồi chữ khác trong chủ đề
   *  @param {string} letter @param {any} topic @param {number} variant @param {string} [avoidWord] */
  function distractorLetters(letter, topic, variant, avoidWord) {
    const pool = (LOOK_ALIKE[letter] || []).concat(topic.letters || [], Object.keys(LETTER_NAMES));
    /** @type {string[]} */
    const unique = [];
    pool.forEach((candidate) => {
      if (candidate !== letter && !unique.includes(candidate) && !(avoidWord && wordHasLetter(avoidWord, candidate))) unique.push(candidate);
    });
    // mỗi biến thể của câu lấy 1 cặp chữ nhiễu khác nhau
    const start = (variant * 2) % Math.max(1, Math.min(unique.length, 6));
    return [unique[start % unique.length], unique[(start + 1) % unique.length]];
  }

  /* ---------- Sinh câu hỏi + vẽ câu hỏi (theo kiểu) ---------- */
  /** @type {Record<string, (topic: any) => any[]>} */
  const GENERATORS = {
    // mỗi chữ 3 biến thể (chữ nhiễu khác nhau)
    "listen-letter": (topic) => (topic.letters || []).flatMap((/** @type {string} */ letter) =>
      [0, 1, 2].map((variant) => ({ key: letter + ":" + variant, word: letter, letter, variant }))),
    "letter-picture": (topic) => (topic.items || []).filter((/** @type {any} */ item) => item.emoji && letterOfItem(item, topic))
      .map((/** @type {any} */ item) => ({ key: item.word, word: item.word, item, letter: letterOfItem(item, topic) })),
    "find-letter": (topic) => (topic.items || []).filter((/** @type {any} */ item) => letterOfItem(item, topic))
      .map((/** @type {any} */ item) => ({ key: item.word, word: item.word, item, letter: letterOfItem(item, topic) })),
    "pick-word": (topic) => wordProblems(topic, true),
    "listen-pick-image": (topic) => wordProblems(topic, true),
    "missing-sound": (topic) => wordProblems(topic, false).filter((/** @type {any} */ problem) => focusOf(problem.item, topic)),
    "listen-pick-word": (topic) => wordProblems(topic, false)
  };
  /** @param {any} topic @param {boolean} needsPicture */
  function wordProblems(topic, needsPicture) {
    return (topic.items || []).filter((/** @type {any} */ item) => !needsPicture || item.emoji)
      .map((/** @type {any} */ item) => ({ key: item.word, word: item.word, item }));
  }
  /** Chữ cái của chủ đề có trong từ (item.letter ghi rõ thì dùng) @param {any} item @param {any} topic @returns {string} */
  function letterOfItem(item, topic) {
    if (item.letter) return item.letter;
    return (topic.letters || []).find((/** @type {string} */ letter) => wordHasLetter(item.word, letter)) || "";
  }

  /** @type {Record<string, (playArea: HTMLElement, p: any, topic: any) => string>} */
  const RENDERERS = {
    "listen-letter": (playArea, p, topic) => {
      const name = LETTER_NAMES[p.letter] || p.letter;
      const card = makeCard(playArea, "Nghe và chọn đúng chữ");
      addListenButton(card, name);
      const choices = [p.letter].concat(distractorLetters(p.letter, topic, p.variant))
        .map((letter) => ({ value: letter, html: escapeHtml(letter) }));
      addChoices(card, choices, p.letter, "letter", (chosen) =>
        "Bé nghe “" + escapeHtml(name) + "” là " + letterWithName(p.letter) + ": " + LETTER_SHAPES[p.letter] + ". " +
        "Bé chọn " + letterWithName(chosen) + ": " + LETTER_SHAPES[chosen] + ".");
      return name;
    },

    "letter-picture": (playArea, p, topic) => {
      const name = LETTER_NAMES[p.letter] || p.letter;
      const card = makeCard(playArea, "Hình nào có chữ này?");
      addBlock(card, escapeHtml(p.letter), "vi-big-letter");
      const others = ui.shuffle(picturedItemsOfLevel(topic).filter((other) =>
        !wordHasLetter(other.word, p.letter) && other.emoji !== p.item.emoji)).slice(0, 2);
      const choices = [p.item].concat(others).map((/** @type {any} */ item) => ({ value: item.word, html: pictureHtml(item) }));
      addChoices(card, choices, p.item.word, "picture", (chosen) =>
        "Hình đúng là " + pictureHtml(p.item) + " <b>" + markLetter(p.item.word, p.letter) + "</b> — có " + letterWithName(p.letter) +
        ". Hình bé chọn là “" + escapeHtml(chosen) + "”, không có chữ " + escapeHtml(p.letter) + ".");
      return "Hình nào có chữ " + name + "?";
    },

    "find-letter": (playArea, p, topic) => {
      const card = makeCard(playArea, "Từ này có chữ nào?");
      if (p.item.emoji) addBlock(card, pictureHtml(p.item), "q-emoji q-emoji--small");
      addBlock(card, escapeHtml(p.item.word), "q-word");
      const variant = hashText(p.item.word) % 3;
      const choices = [p.letter].concat(distractorLetters(p.letter, topic, variant, p.item.word))
        .map((letter) => ({ value: letter, html: escapeHtml(letter) }));
      addChoices(card, choices, p.letter, "letter", (chosen) =>
        "Từ “<b>" + markLetter(p.item.word, p.letter) + "</b>” có " + letterWithName(p.letter) + ". " +
        "Bé chọn " + letterWithName(chosen) + " — chữ này không có trong từ “" + escapeHtml(p.item.word) + "”.");
      return p.item.word;
    },

    "pick-word": (playArea, p, topic) => {
      const card = makeCard(playArea, "Từ nào đúng với hình?");
      addBlock(card, pictureHtml(p.item), "q-emoji");
      addChoices(card, [p.item.word].concat(wrongWords(p.item, topic)).map((word) => ({ value: word, html: escapeHtml(word) })),
        p.item.word, "text", (chosen) => explainWord(p.item.word, chosen));
      return "Từ nào đúng với hình?";
    },

    "listen-pick-image": (playArea, p, topic) => {
      const card = makeCard(playArea, "Nghe và chọn hình đúng");
      addListenButton(card, p.item.word);
      // hình nhiễu: từ gần giống (cùng vần / cùng âm đầu) trước
      const focus = focusOf(p.item, topic);
      const pool = (topic.items || []).filter((/** @type {any} */ other) => other.emoji && other.word !== p.item.word && other.emoji !== p.item.emoji);
      const similar = pool.filter((/** @type {any} */ other) => {
        const otherFocus = focusOf(other, topic);
        return focus && otherFocus && (otherFocus.parts.rime === focus.parts.rime || otherFocus.parts.initial === focus.parts.initial);
      });
      /** @type {any[]} */
      const candidates = ui.shuffle(similar).concat(ui.shuffle(pool));
      const others = candidates.filter((other, i) => candidates.indexOf(other) === i).slice(0, 2);
      const choices = [p.item].concat(others).map((/** @type {any} */ item) => ({ value: item.word, html: pictureHtml(item) }));
      addChoices(card, choices, p.item.word, "picture", (chosen) =>
        "Bé nghe “<b>" + escapeHtml(p.item.word) + "</b>” — là hình " + pictureHtml(p.item) + ". Hình bé chọn là “" +
        escapeHtml(chosen) + "”. Đánh vần: " + spellOut(syllablesOf(p.item.word)[focus ? focus.index : 0]) + ".");
      return p.item.word;
    },

    "missing-sound": (playArea, p, topic) => {
      const focus = /** @type {any} */ (focusOf(p.item, topic));
      const syllables = syllablesOf(p.item.word);
      const parts = focus.parts;
      const rimeWithTone = applyTone(parts.rime, parts.tone);
      const isRime = focus.kind === "rime";
      const hiddenPart = isRime ? rimeWithTone : parts.initial;
      const shown = syllables.map((syllable, i) => {
        if (i !== focus.index) return escapeHtml(syllable);
        return isRime ? escapeHtml(parts.initial) + '<span class="vi-blank">?</span>'
          : '<span class="vi-blank">?</span>' + escapeHtml(rimeWithTone);
      }).join(" ");
      const card = makeCard(playArea, isRime ? "Chọn vần còn thiếu" : "Chọn âm còn thiếu");
      if (p.item.emoji) addBlock(card, pictureHtml(p.item), "q-emoji q-emoji--small");
      else addListenButton(card, p.item.word);
      addBlock(card, shown, "q-word vi-word");
      /** @param {string} part */
      const wordWith = (part) => syllables.map((s, i) => i === focus.index ? (isRime ? parts.initial + part : part + rimeWithTone) : s).join(" ");
      /** @type {string[]} */
      const siblings = ui.shuffle(soundSiblings(focus.kind, focus.sound, topic, parts)
        .filter((sibling) => !isBlocked(wordWith(isRime ? applyTone(sibling, parts.tone) : sibling))).slice(0, 4)).slice(0, 2);
      const wrongParts = siblings.map((sibling) => isRime ? applyTone(sibling, parts.tone) : sibling);
      // thiếu âm/vần anh em thì thêm cách đổi dấu thanh (chỉ với vần)
      if (isRime) {
        topicToneMarks(topic).forEach((mark) => {
          const candidate = applyTone(parts.rime, mark);
          if (wrongParts.length < 2 && mark !== parts.tone && toneFitsRime(parts.rime, mark) && !wrongParts.includes(candidate) &&
            !isBlocked(wordWith(candidate))) wrongParts.push(candidate);
        });
      }
      const choices = [hiddenPart].concat(wrongParts.slice(0, 2)).map((part) => ({ value: part, html: escapeHtml(part) }));
      addChoices(card, choices, hiddenPart, "text", (chosen) => explainWord(p.item.word, wordWith(chosen)));
      return p.item.word;
    },

    "listen-pick-word": (playArea, p, topic) => {
      const card = makeCard(playArea, "Nghe và chọn từ viết đúng");
      addListenButton(card, p.item.word);
      addChoices(card, [p.item.word].concat(wrongWords(p.item, topic)).map((word) => ({ value: word, html: escapeHtml(word) })),
        p.item.word, "text", (chosen) => explainWord(p.item.word, chosen));
      return p.item.word;
    }
  };

  /* =======================================================================
     LỚP 2 (📗 Tiếng Việt 2 – KNTT): chính tả, từ loại, kiểu câu, dấu câu,
     bảng chữ cái. Nội dung soạn sẵn trong vi-data.js (không tự sinh từ):
       spelling    : ["quả {x|s|ch}oài", { t: "{sữa|sửa|sứa} bò", why: "…" }]
                     {đúng|sai|sai} = chỗ trống; lựa chọn đầu tiên là đáp án
       words       : { sv: [từ chỉ sự vật], hd: [hoạt động], dd: [đặc điểm] }
       sentences   : { gt: ["Mẹ em | là bác sĩ."], hd: […], dd: […] }
                     "|" tách bộ phận Ai? với bộ phận còn lại
       punctuation : ["Bạn tên là gì{?}", "Em thích ô tô{,} máy bay."]
       marks       : dấu câu đã học (lựa chọn sai lấy các dấu này trước)
       alphabet    : ["a", "i"] = đoạn bảng chữ cái để hỏi "chữ nào đứng sau"
     ======================================================================= */
  const ALPHABET = ["a", "ă", "â", "b", "c", "d", "đ", "e", "ê", "g", "h", "i", "k", "l", "m", "n",
    "o", "ô", "ơ", "p", "q", "r", "s", "t", "u", "ư", "v", "x", "y"];
  /** @type {Record<string, { name: string, note: string }>} */
  const WORD_CLASSES = {
    sv: { name: "sự vật", note: "chỉ người, con vật, đồ vật, cây cối… (trả lời câu hỏi “ai? cái gì? con gì?”)" },
    hd: { name: "hoạt động", note: "chỉ việc làm, cử động của người hay con vật (trả lời câu hỏi “làm gì?”)" },
    dd: { name: "đặc điểm", note: "chỉ màu sắc, hình dáng, tính nết… (trả lời câu hỏi “thế nào?”)" }
  };
  /** @type {Record<string, { name: string, pattern: string, rest: string, note: string }>} */
  const SENTENCE_TYPES = {
    gt: { name: "câu giới thiệu", pattern: "Ai là gì?", rest: "Là gì?", note: "bộ phận sau có từ <b>là</b>, giới thiệu người hay vật đó là gì" },
    hd: { name: "câu nêu hoạt động", pattern: "Ai làm gì?", rest: "Làm gì?", note: "bộ phận sau kể việc người hay con vật đang làm" },
    dd: { name: "câu nêu đặc điểm", pattern: "Ai thế nào?", rest: "Thế nào?", note: "bộ phận sau tả người hay vật đó trông như thế nào" }
  };
  /** @type {Record<string, { name: string, note: string }>} */
  const MARKS = {
    ".": { name: "dấu chấm", note: "câu kể lại một việc, cuối câu đặt <b>dấu chấm</b>" },
    "?": { name: "dấu chấm hỏi", note: "câu dùng để hỏi, cuối câu đặt <b>dấu chấm hỏi</b>" },
    "!": { name: "dấu chấm than", note: "câu bộc lộ cảm xúc (vui, ngạc nhiên…) hoặc lời gọi, lời đề nghị, cuối câu đặt <b>dấu chấm than</b>" },
    ",": { name: "dấu phẩy", note: "các từ cùng loại đứng liền nhau thì ngăn cách bằng <b>dấu phẩy</b>" }
  };

  /** "quả {x|s}oài" → phần trước, các lựa chọn, phần sau @param {any} entry */
  function parseBlank(entry) {
    const text = typeof entry === "string" ? entry : entry.t;
    const match = /^(.*?)\{([^}]+)\}(.*)$/.exec(text) || ["", text, "", ""];
    return { before: match[1], options: match[2].split("|"), after: match[3], why: typeof entry === "string" ? "" : (entry.why || "") };
  }
  /** Bỏ "|" trong câu @param {string} sentence */
  function plainSentence(sentence) { return sentence.replace(/\s*\|\s*/, " "); }
  /** Danh sách [lớp, từ] của chủ đề @param {any} topic @returns {Array<[string, string]>} */
  function classWords(topic) {
    /** @type {Array<[string, string]>} */
    const list = [];
    Object.keys(topic.words || {}).forEach((cls) => topic.words[cls].forEach((/** @type {string} */ word) => list.push([cls, word])));
    return list;
  }
  /** Câu của chủ đề (thiếu loại nào thì mượn cả cấp) @param {any} topic @returns {Array<[string, string]>} */
  function sentencePool(topic, wholeLevel = false) {
    const topics = wholeLevel ? Object.values(levelOf(topic).level.topics) : [topic];
    /** @type {Array<[string, string]>} */
    const list = [];
    topics.forEach((/** @type {any} */ t) => Object.keys(t.sentences || {}).forEach((type) =>
      t.sentences[type].forEach((/** @type {string} */ s) => list.push([type, s]))));
    return list;
  }
  /** Chọn ổn định n phần tử theo mã băm @template T @param {T[]} list @param {string} seed @param {number} n @returns {T[]} */
  function pickBy(list, seed, n) {
    return list.slice().sort((a, b) => hashText(seed + JSON.stringify(a)) - hashText(seed + JSON.stringify(b))).slice(0, n);
  }
  /** Lời giải thích từ loại @param {string} word @param {string} cls */
  function classNote(word, cls) {
    return "<b>" + escapeHtml(word) + "</b> là từ chỉ <b>" + WORD_CLASSES[cls].name + "</b>: " + WORD_CLASSES[cls].note + ".";
  }
  /** Lời giải thích kiểu câu @param {string} sentence @param {string} type */
  function sentenceNote(sentence, type) {
    const [who, rest] = sentence.split(/\s*\|\s*/);
    const info = SENTENCE_TYPES[type];
    return "Ai? → <b>" + escapeHtml(who) + "</b>. " + info.rest + " → <b>" + escapeHtml((rest || "").replace(/[.!?]$/, "")) +
      "</b>. Đây là <b>" + info.name + "</b> (" + info.pattern + "): " + info.note + ".";
  }

  Object.assign(GENERATORS, {
    "spell-fill": (/** @type {any} */ topic) => (topic.spelling || []).map((/** @type {any} */ entry) => {
      const blank = parseBlank(entry);
      const word = blank.before + blank.options[0] + blank.after;
      return { key: word, word, blank, emoji: typeof entry === "string" ? "" : (entry.emoji || "") };
    }),
    "find-word-class": (/** @type {any} */ topic) => classWords(topic).map(([cls, word]) => ({ key: cls + ":" + word, word, cls })),
    "classify-word": (/** @type {any} */ topic) => classWords(topic).map(([cls, word]) => ({ key: word, word, cls })),
    "sentence-type": (/** @type {any} */ topic) => sentencePool(topic).map(([type, s]) => ({ key: plainSentence(s), word: plainSentence(s), type, sentence: s })),
    "pick-sentence": (/** @type {any} */ topic) => sentencePool(topic).filter(([type]) => !topic.pickTypes || topic.pickTypes.includes(type))
      .map(([type, s]) => ({ key: "pick:" + plainSentence(s), word: plainSentence(s), type, sentence: s })),
    "punctuation": (/** @type {any} */ topic) => (topic.punctuation || []).map((/** @type {any} */ entry) => {
      const blank = parseBlank(entry);
      const word = blank.before + blank.options[0] + blank.after;
      return { key: word, word, blank };
    }),
    "alphabet": (/** @type {any} */ topic) => {
      const range = topic.alphabet || ["a", "x"];
      const from = ALPHABET.indexOf(range[0]);
      const to = Math.min(ALPHABET.indexOf(range[1]), ALPHABET.length - 2);
      return ALPHABET.slice(from, to + 1).map((letter) => ({ key: letter, word: "abc:" + letter, letter }));
    }
  });

  Object.assign(RENDERERS, {
    "spell-fill": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p) => {
      const { before, options, after, why } = p.blank;
      const card = makeCard(playArea, "Chọn chữ đúng điền vào chỗ trống");
      if (p.emoji) addBlock(card, ui.emojiHtml(p.emoji), "q-emoji q-emoji--small");
      addListenButton(card, p.word);
      addBlock(card, escapeHtml(before) + '<span class="vi-blank">?</span>' + escapeHtml(after), "q-word vi-word vi-phrase");
      const short = options.every((/** @type {string} */ option) => Array.from(option).length <= 3);
      addChoices(card, options.map((/** @type {string} */ option) => ({ value: option, html: escapeHtml(option) })), options[0],
        short ? "letter" : "text", (chosen) => explainWord(p.word, before + chosen + after) + (why ? " " + why : ""));
      return p.word;
    },
    "find-word-class": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p, /** @type {any} */ topic) => {
      const prompt = "Từ nào chỉ " + WORD_CLASSES[p.cls].name + "?";
      const card = makeCard(playArea, prompt);
      const others = classWords(topic).filter(([cls]) => cls !== p.cls);
      // ưu tiên 1 từ mỗi loại khác; chủ đề chỉ có 2 loại thì lấy 2 từ loại kia
      const byClass = Object.keys(WORD_CLASSES).filter((cls) => cls !== p.cls)
        .map((cls) => pickBy(others.filter(([c]) => c === cls), p.word, 2)).filter((list) => list.length);
      /** @type {Array<[string, string]>} */
      let wrong = byClass.length >= 2 ? [byClass[0][0], byClass[1][0]] : (byClass[0] || []).slice(0, 2);
      const choices = [[p.cls, p.word]].concat(wrong).map(([, word]) => ({ value: word, html: escapeHtml(word) }));
      addChoices(card, choices, p.word, "text", (chosen) => {
        const chosenEntry = others.find(([, word]) => word === chosen);
        return classNote(p.word, p.cls) + (chosenEntry ? " Còn " + classNote(chosen, chosenEntry[0]) : "");
      });
      return prompt;
    },
    "classify-word": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p) => {
      const card = makeCard(playArea, "Từ này chỉ gì?");
      addListenButton(card, p.word);
      addBlock(card, escapeHtml(p.word), "q-word vi-word");
      const choices = Object.keys(WORD_CLASSES).map((cls) => ({ value: cls, html: "Từ chỉ " + WORD_CLASSES[cls].name }));
      addChoices(card, choices, p.cls, "text", () => classNote(p.word, p.cls));
      return p.word;
    },
    "sentence-type": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p) => {
      const card = makeCard(playArea, "Câu này là kiểu câu nào?");
      addListenButton(card, p.word);
      addBlock(card, escapeHtml(p.word), "vi-sentence");
      const choices = Object.keys(SENTENCE_TYPES).map((type) => ({ value: type, html: escapeHtml(SENTENCE_TYPES[type].pattern) }));
      addChoices(card, choices, p.type, "text", () => sentenceNote(p.sentence, p.type));
      return p.word;
    },
    "pick-sentence": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p, /** @type {any} */ topic) => {
      const info = SENTENCE_TYPES[p.type];
      const prompt = "Câu nào là " + info.name + "?";
      const card = makeCard(playArea, prompt + " <small>(" + escapeHtml(info.pattern) + ")</small>");
      let others = sentencePool(topic).filter(([type]) => type !== p.type);
      if (others.length < 2) others = sentencePool(topic, true).filter(([type]) => type !== p.type);
      const wrong = pickBy(others, p.word, 2);
      const choices = [[p.type, p.sentence]].concat(wrong).map(([, s]) => ({ value: plainSentence(s), html: escapeHtml(plainSentence(s)) }));
      addChoices(card, choices, p.word, "sentence", (chosen) => {
        const chosenEntry = wrong.find(([, s]) => plainSentence(s) === chosen);
        return sentenceNote(p.sentence, p.type) + (chosenEntry ? " Câu bé chọn là " + SENTENCE_TYPES[chosenEntry[0]].name +
          " (" + SENTENCE_TYPES[chosenEntry[0]].pattern + ")." : "");
      });
      return prompt;
    },
    "punctuation": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p, /** @type {any} */ topic) => {
      const { before, options, after, why } = p.blank;
      const answer = options[0];
      const card = makeCard(playArea, "Chọn dấu câu điền vào chỗ trống");
      addBlock(card, escapeHtml(before) + '<span class="vi-blank">?</span>' + escapeHtml(after), "vi-sentence");
      /** @type {string[]} */
      const pool = [];
      options.concat(topic.marks || [], [".", "?", "!", ",", ":"]).forEach((/** @type {string} */ mark) => { if (!pool.includes(mark)) pool.push(mark); });
      const choices = pool.slice(0, 3).map((mark) => ({ value: mark, html: mark === "," ? "," : mark }));
      addChoices(card, choices, answer, "letter", (chosen) => "Ở đây " + MARKS[answer].note + "." + (why ? " " + why : "") +
        (MARKS[chosen] ? " Không dùng " + MARKS[chosen].name + "." : "") + " Câu đúng: <b>" + escapeHtml(p.word) + "</b>");
      return (before + after).replace(/\s+/g, " ").trim();
    },
    "alphabet": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p) => {
      const index = ALPHABET.indexOf(p.letter);
      const answer = ALPHABET[index + 1];
      const card = makeCard(playArea, "Trong bảng chữ cái, chữ nào đứng ngay sau chữ này?");
      addBlock(card, escapeHtml(p.letter), "vi-big-letter");
      /** @type {string[]} */
      const wrong = [ALPHABET[index - 1], ALPHABET[index + 2], ALPHABET[index + 3], ALPHABET[index - 2]]
        .filter((letter) => letter && letter !== answer).slice(0, 2);
      const choices = [answer].concat(wrong).map((letter) => ({ value: letter, html: escapeHtml(letter) }));
      addChoices(card, choices, answer, "letter", () => {
        const around = ALPHABET.slice(Math.max(0, index - 2), index + 3)
          .map((letter) => letter === answer ? "<b class=\"vi-mark\">" + letter + "</b>" : letter).join(", ");
        return "Bảng chữ cái: … " + around + " … Sau " + letterWithName(p.letter) + " là " + letterWithName(answer) + ".";
      });
      return LETTER_NAMES[p.letter] || p.letter;
    }
  });

  /* =======================================================================
     LỚP 3 (📗 Tiếng Việt 3 – KNTT): thêm 5 kiểu soạn sẵn (dùng chung
     spell-fill, find-word-class, classify-word, punctuation của Lớp 2):
       purposes    : { ke: [câu kể], hoi: [câu hỏi], cam: [câu cảm], khien: [câu khiến] }
       comparisons : ["{Trăng} tròn như {quả bưởi}."] — {sự vật được so sánh} … {sự vật so sánh với}
       synonyms    : [["chăm chỉ", "siêng năng"]] · antonyms: [["cao", "thấp"]]
                     (lựa chọn sai lấy từ các cặp khác của chủ đề → các cặp phải khác nghĩa hẳn nhau)
       questionParts : { "Ở đâu?": ["Gấu uống nước [ở suối]."], "Khi nào?": […], … }
                     [ ] = bộ phận trả lời câu hỏi
     ======================================================================= */
  /** @type {Record<string, { name: string, note: string }>} */
  const PURPOSES = {
    ke: { name: "Câu kể", note: "dùng để kể, tả hoặc giới thiệu về sự vật, sự việc; cuối câu có dấu chấm" },
    hoi: { name: "Câu hỏi", note: "dùng để hỏi, thường có từ để hỏi (gì, ai, nào, sao, đâu, mấy, không…); cuối câu có dấu chấm hỏi" },
    cam: { name: "Câu cảm", note: "dùng để bộc lộ cảm xúc (vui, mừng, ngạc nhiên…), thường có từ ôi, chao ôi, quá, lắm, thật, thế; cuối câu có dấu chấm than" },
    khien: { name: "Câu khiến", note: "dùng để yêu cầu, đề nghị, nhờ người khác làm gì, thường có từ hãy, đừng, chớ, đi, nào, nhé; cuối câu có dấu chấm than hoặc dấu chấm" }
  };
  /** @type {Record<string, string>} */
  const QUESTION_NOTES = {
    "Ở đâu?": "chỉ nơi chốn",
    "Khi nào?": "chỉ thời gian",
    "Bằng gì?": "chỉ đồ vật, cách thức hoặc chất liệu dùng để làm việc đó",
    "Để làm gì?": "chỉ mục đích của việc làm",
    "Vì sao?": "chỉ nguyên nhân",
    "Như thế nào?": "chỉ cách thức, dáng vẻ của hoạt động"
  };
  const COMPARE_WORDS = ["giống như", "như là", "tựa như", "y như", "như", "tựa", "là", "hơn", "chẳng bằng", "bằng"];

  /** "{Trăng} tròn như {quả bưởi}." → { a, b, middle, plain } @param {string} text */
  function parseComparison(text) {
    const match = /^(.*?)\{([^}]+)\}(.*?)\{([^}]+)\}(.*)$/.exec(text) || ["", "", text, "", "", ""];
    return { before: match[1], a: match[2], middle: match[3], b: match[4], after: match[5], plain: text.replace(/[{}]/g, "") };
  }
  /** Từ so sánh trong đoạn giữa 2 sự vật @param {string} middle */
  function compareWord(middle) {
    const words = " " + middle.trim().toLowerCase() + " ";
    return COMPARE_WORDS.find((word) => words.includes(" " + word + " ")) || "";
  }
  /** @param {any} comparison */
  function comparisonNote(comparison) {
    const word = compareWord(comparison.middle);
    return "<b>" + escapeHtml(comparison.a) + "</b> được so sánh với <b>" + escapeHtml(comparison.b) + "</b>" +
      (word ? " (từ so sánh: “" + escapeHtml(word) + "”)" : "") + ".";
  }
  /** Mọi câu mục đích của chủ đề @param {any} topic @returns {Array<[string, string]>} */
  function purposePool(topic) {
    /** @type {Array<[string, string]>} */
    const list = [];
    Object.keys(topic.purposes || {}).forEach((type) => topic.purposes[type].forEach((/** @type {string} */ s) => list.push([type, s])));
    return list;
  }
  /** "Gấu uống nước [ở suối]." → phần trước, phần in đậm, phần sau @param {string} text */
  function parseBracket(text) {
    const match = /^(.*?)\[([^\]]+)\](.*)$/.exec(text) || ["", text, "", ""];
    return { before: match[1], part: match[2], after: match[3], plain: match[1] + match[2] + match[3] };
  }
  /** Từ của các cặp đồng nghĩa / trái nghĩa trong chủ đề @param {any} topic @returns {string[]} */
  function pairWords(topic) {
    /** @type {string[]} */
    const words = [];
    (topic.synonyms || []).concat(topic.antonyms || []).flat().forEach((/** @type {string} */ w) => { if (!words.includes(w)) words.push(w); });
    return words;
  }

  Object.assign(MARKS, {
    ":": { name: "dấu hai chấm", note: "phía sau là phần liệt kê hoặc giải thích cho ý đứng trước, đặt <b>dấu hai chấm</b>" }
  });

  Object.assign(GENERATORS, {
    "sentence-purpose": (/** @type {any} */ topic) => purposePool(topic).map(([type, s]) => ({ key: s, word: s, type })),
    "comparison": (/** @type {any} */ topic) => (topic.comparisons || []).map((/** @type {string} */ text) => {
      const comparison = parseComparison(text);
      return { key: comparison.plain, word: comparison.plain, comparison };
    }),
    "pick-comparison": (/** @type {any} */ topic) => (topic.comparisons || []).map((/** @type {string} */ text) => {
      const comparison = parseComparison(text);
      return { key: "pick:" + comparison.plain, word: comparison.plain, comparison };
    }),
    "word-meaning": (/** @type {any} */ topic) => {
      /** @type {any[]} */
      const list = [];
      [["syn", topic.synonyms || []], ["ant", topic.antonyms || []]].forEach(([kind, pairs]) =>
        /** @type {string[][]} */ (pairs).forEach(([a, b]) => {
          list.push({ key: kind + ":" + a, word: a, kind, answer: b });
          list.push({ key: kind + ":" + b, word: b, kind, answer: a });
        }));
      return list;
    },
    "question-part": (/** @type {any} */ topic) => Object.keys(topic.questionParts || {}).flatMap((question) =>
      topic.questionParts[question].map((/** @type {string} */ text) => {
        const parsed = parseBracket(text);
        return { key: parsed.plain, word: parsed.plain, question, parsed };
      }))
  });

  Object.assign(RENDERERS, {
    "sentence-purpose": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p, /** @type {any} */ topic) => {
      const card = makeCard(playArea, "Đây là kiểu câu gì?");
      addListenButton(card, p.word);
      addBlock(card, escapeHtml(p.word), "vi-sentence");
      /** @type {string[]} */
      const pool = [p.type];
      Object.keys(topic.purposes || {}).concat(Object.keys(PURPOSES)).forEach((type) => { if (!pool.includes(type)) pool.push(type); });
      const others = pickBy(pool.slice(1, Math.max(3, Object.keys(topic.purposes || {}).length)), p.word, 2);
      const choices = [p.type].concat(others).map((type) => ({ value: type, html: PURPOSES[type].name }));
      addChoices(card, choices, p.type, "text", (chosen) => "Đây là <b>" + PURPOSES[p.type].name.toLowerCase() + "</b>: " +
        PURPOSES[p.type].note + "." + (PURPOSES[chosen] ? " " + PURPOSES[chosen].name + " thì " + PURPOSES[chosen].note + "." : ""));
      return p.word;
    },
    "comparison": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p, /** @type {any} */ topic) => {
      const c = p.comparison;
      const card = makeCard(playArea, "Trong câu, <b>" + escapeHtml(c.a) + "</b> được so sánh với gì?");
      addListenButton(card, p.word);
      addBlock(card, escapeHtml(c.before) + "<b>" + escapeHtml(c.a) + "</b>" + escapeHtml(c.middle + c.b + c.after), "vi-sentence");
      /** @type {string[]} */
      const others = [];
      (topic.comparisons || []).map(parseComparison).forEach((/** @type {any} */ other) => {
        if (other.b !== c.b && other.b !== c.a && !others.includes(other.b)) others.push(other.b);
      });
      const choices = [c.b].concat(pickBy(others, p.word, 2)).map((b) => ({ value: b, html: escapeHtml(b) }));
      addChoices(card, choices, c.b, "text", () => comparisonNote(c));
      return p.word;
    },
    "pick-comparison": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p, /** @type {any} */ topic) => {
      const prompt = "Câu nào có hình ảnh so sánh?";
      const card = makeCard(playArea, prompt);
      // câu không so sánh: lấy câu kể của chủ đề (thiếu thì cả cấp)
      let plain = (topic.purposes && topic.purposes.ke) || [];
      if (plain.length < 2) plain = Object.values(levelOf(topic).level.topics).flatMap((/** @type {any} */ t) => (t.purposes && t.purposes.ke) || []);
      const choices = [p.word].concat(pickBy(plain, p.word, 2)).map((s) => ({ value: s, html: escapeHtml(s) }));
      addChoices(card, choices, p.word, "sentence", () => "Câu <b>" + escapeHtml(p.word) + "</b> có so sánh: " + comparisonNote(p.comparison) +
        " Các câu kia chỉ kể hoặc tả, không có từ so sánh.");
      return prompt;
    },
    "word-meaning": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p, /** @type {any} */ topic) => {
      const relation = p.kind === "syn" ? "cùng nghĩa (đồng nghĩa)" : "trái nghĩa";
      const prompt = "Từ nào " + (p.kind === "syn" ? "cùng nghĩa" : "trái nghĩa") + " với “" + p.word + "”?";
      const card = makeCard(playArea, "Từ nào <b>" + relation + "</b> với từ này?");
      addListenButton(card, prompt);
      addBlock(card, escapeHtml(p.word), "q-word vi-word");
      const related = (topic.synonyms || []).concat(topic.antonyms || [])
        .filter((/** @type {string[]} */ pair) => pair.includes(p.word)).flat();
      // từ có quan hệ khác với từ đang hỏi (vd từ trái nghĩa khi hỏi đồng nghĩa) là lựa chọn sai hay nhất
      const tricky = related.filter((/** @type {string} */ w) => w !== p.word && w !== p.answer);
      const rest = pairWords(topic).filter((w) => w !== p.word && w !== p.answer && !related.includes(w));
      const wrong = tricky.slice(0, 1).concat(pickBy(rest, p.word, 2)).slice(0, 2);
      const choices = [p.answer].concat(wrong).map((w) => ({ value: w, html: escapeHtml(w) }));
      addChoices(card, choices, p.answer, "text", (chosen) => "<b>" + escapeHtml(p.word) + "</b> và <b>" + escapeHtml(p.answer) + "</b> là hai từ " +
        relation + "." + (tricky.includes(chosen) ? " Còn “" + escapeHtml(chosen) + "” " + (p.kind === "syn" ? "trái nghĩa" : "cùng nghĩa") +
          " với “" + escapeHtml(p.word) + "”." : ""));
      return prompt;
    },
    "question-part": (/** @type {HTMLElement} */ playArea, /** @type {any} */ p, /** @type {any} */ topic) => {
      const { before, part, after, plain } = p.parsed;
      const card = makeCard(playArea, "Bộ phận in đậm trả lời câu hỏi nào?");
      addListenButton(card, plain);
      addBlock(card, escapeHtml(before) + '<b class="vi-mark">' + escapeHtml(part) + "</b>" + escapeHtml(after), "vi-sentence");
      /** @type {string[]} */
      const pool = [];
      Object.keys(topic.questionParts || {}).concat(Object.keys(QUESTION_NOTES)).forEach((q) => { if (q !== p.question && !pool.includes(q)) pool.push(q); });
      const choices = [p.question].concat(pool.slice(0, 2)).map((q) => ({ value: q, html: escapeHtml(q) }));
      addChoices(card, choices, p.question, "text", () => "<b>" + escapeHtml(part) + "</b> " + (QUESTION_NOTES[p.question] || "") +
        " → trả lời câu hỏi <b>" + escapeHtml(p.question) + "</b>");
      return plain;
    }
  });

  /** @type {any} */ (window).VietEngine = {
    /** Ngân hàng câu hỏi của 1 chủ đề: mỗi từ (chữ) × mỗi kiểu hỏi, id ổn định
     *  @param {any} topic @returns {any[]} */
    buildBank(topic) {
      /** @type {any[]} */
      const bank = [];
      (topic.questionTypes || []).forEach((/** @type {string} */ type) => {
        const generate = GENERATORS[type];
        if (!generate) return;
        generate(topic).forEach((problem) => bank.push({
          id: type + ":" + problem.key,
          type: type,
          item: { word: problem.word, emoji: "" },
          problem: problem
        }));
      });
      return bank;
    },

    /** Vẽ 1 câu hỏi; trả về câu/từ để đọc to
     *  @param {any} question @param {any} topic @param {HTMLElement} playArea @param {any} sharedUi @returns {string} */
    render(question, topic, playArea, sharedUi) {
      ui = sharedUi;
      const renderer = RENDERERS[question.type];
      return renderer ? renderer(playArea, question.problem, topic) : "";
    },

    // cho công cụ kiểm tra (tools/, test) — không dùng trong game
    _internal: { isBlocked, parseSyllable, applyTone, stripTone, toneOf, misspellings, focusOf, spellOut, wordHasLetter }
  };
})();
