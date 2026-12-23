/* =========================================================================
   ENGINE + UI — dùng chung cho mọi môn/cấp/chủ đề. KHÔNG chứa nội dung.
   Game "Bé Học Vui" có 5 môn (SUBJECTS bên dưới):
     - Tiếng Anh: nội dung ở js/data.js (window.GAME_DATA), kiểu hỏi ở file này.
     - Toán: nội dung ở js/math-data.js (window.MATH_DATA), sinh đề + vẽ câu
       hỏi ở js/math.js (window.MathEngine).
     - Tiếng Việt: nội dung ở js/vi-data.js (window.VIET_DATA), sinh đề + vẽ
       câu hỏi ở js/vi.js (window.VietEngine).
     - Khám phá (Tự nhiên và Xã hội, Khoa học): nội dung ở js/science-data.js
       (window.SCIENCE_DATA), câu hỏi ở js/science.js (window.ScienceEngine).
     - An toàn giao thông: nội dung ở js/traffic-data.js (window.TRAFFIC_DATA),
       dùng chung engine với môn Khám phá (window.ScienceEngine).
   File này lo phần chung: hồ sơ bé, chọn môn/cấp/chủ đề/bộ đề, làm bài,
   nộp bài, sao, lưu điểm.
   -------------------------------------------------------------------------
   Mỗi chủ đề = 1 NGÂN HÀNG CÂU HỎI (mỗi từ × mỗi kiểu hỏi), chia cố định
   thành các BỘ ĐỀ 10 câu. Các kiểu hỏi: xem mục "MÀN 4" bên dưới.
   `mechanic` của cấp chọn bộ kiểu hỏi mặc định:
     - "match" : chọn từ, nghe → chọn hình, đọc → chọn hình.
     - "spell" : xếp chữ, điền chữ thiếu, nghe/đọc → chọn hình.
     - "jigsaw": ghép tranh (rồi chọn từ), nghe → chọn hình, chọn từ.
   Cách chơi khai báo trong data.js: `mechanic` của cấp, hoặc `mechanic`
   riêng của từng chủ đề (ghi đè cấp).
   Thêm cơ chế mới (vd "sentence") = thêm 1 hàm render... ở đây
   rồi khai báo mechanic tương ứng trong data.js.
   -------------------------------------------------------------------------
   Thuật ngữ dùng trong code:
     subjectKey: môn đang học, "english" | "math" | "viet" | "science" | "traffic"
     levelKey  : khoá của cấp trong dữ liệu của môn, vd "mau-giao", "lop-3"
     topicKey  : khoá của chủ đề trong level.topics, vd "animals"
     item      : 1 từ cần học { word, emoji, hint }
     profile   : hồ sơ 1 bé { id, name, avatar, level }
   ========================================================================= */

(function () {
  "use strict";

  /* ---------- Kiểu dữ liệu (JSDoc — chỉ để trình soạn thảo kiểm tra,
     trình duyệt bỏ qua) ---------- */
  /** @typedef {{ word: string, emoji: string, hint?: string, image?: string }} Item
   *  1 từ cần học; image = ảnh riêng trong assets/images/ (thay cho ảnh emoji) */
  /**
   * @typedef {Object} Topic  1 chủ đề
   * @property {string} label
   * @property {string} icon
   * @property {string} [source]           "gs" | "cambridge"
   * @property {string} [unit]             nhãn hiện trên thẻ, vd "Unit 9"
   * @property {string} [mechanic]         ghi đè mechanic của cấp
   * @property {string[]} [questionTypes]  ghi đè bộ kiểu hỏi
   * @property {Item[]} items
   * @property {Sentence[]} [sentences]  câu điền từ (kiểu "fill-blank")
   */
  /**
   * @typedef {Object} Sentence  1 câu điền từ vào chỗ trống
   * @property {string} text      câu có "___" ở chỗ trống
   * @property {string} answer    từ đúng
   * @property {string[]} [wrong] lựa chọn sai; bỏ trống = 2 từ khác của chủ đề
   * @property {string} [word]    từ (trong items) lấy hình; bỏ trống = answer
   */
  /**
   * @typedef {Object} Level  1 cấp (Mẫu giáo, Lớp 1…)
   * @property {string} label
   * @property {string} [color]
   * @property {string} [mechanic]
   * @property {Record<string, Topic>} topics
   */
  /** @typedef {Record<string, Level>} GameData */
  /** @typedef {{ id: string, name: string, avatar: string, level: string }} Profile */
  /** @typedef {{ id: string, type: string, item: Item, sentence?: Sentence, problem?: any }} Question
   *  id = "<kiểu hỏi>:<từ>"; câu điền từ: "fill-blank:<câu đã điền đáp án>" */
  /** @typedef {{ position: number, correct: boolean, snapshotHtml: string, explanation: string }} Answer
   *  kết quả 1 câu trong bộ đề: snapshotHtml = ảnh chụp câu hỏi (câu sai), explanation = lời giải thích */

  /** @type {GameData} */
  const GAME_DATA = /** @type {any} */ (window).GAME_DATA || {};
  /** @type {GameData} */
  const MATH_DATA = /** @type {any} */ (window).MATH_DATA || {};
  /** @type {GameData} */
  const VIET_DATA = /** @type {any} */ (window).VIET_DATA || {};
  /** Engine môn Toán (js/math.js) @type {any} */
  const MathEngine = /** @type {any} */ (window).MathEngine;
  /** Engine môn Tiếng Việt (js/vi.js) @type {any} */
  const VietEngine = /** @type {any} */ (window).VietEngine;
  /** @type {GameData} */
  const SCIENCE_DATA = /** @type {any} */ (window).SCIENCE_DATA || {};
  const TRAFFIC_DATA = /** @type {any} */ (window).TRAFFIC_DATA || {};
  /** Engine môn Khám phá (js/science.js), môn An toàn giao thông dùng chung @type {any} */
  const ScienceEngine = /** @type {any} */ (window).ScienceEngine;

  /* ---------- Các môn học ----------
     data  : dữ liệu cấp/chủ đề của môn
     lang  : giọng đọc
     storagePrefix : chèn vào khoá localStorage để sao/tiến độ mỗi môn tách riêng
                     (Tiếng Anh để trống → giữ nguyên khoá cũ, không mất sao)
     engine        : môn có engine riêng (buildBank + render) — Toán, Tiếng Việt;
                     không có = kiểu hỏi Tiếng Anh trong file này
     audioDir      : thư mục giọng thu sẵn cho câu/từ engine đọc to (assets/audio/vi/…)
     challenges    : tên biến chứa "Thử thách cùng bố mẹ" ({ byTopic, byType, general }) */
  /** @type {Record<string, { label: string, icon: string, color: string, data: GameData,
   *          lang: string, storagePrefix: string, engine?: any, audioDir?: string, challenges?: string }>} */
  const SUBJECTS = {
    english: { label: "Tiếng Anh",  icon: "🔤", color: "#4dabf7", data: GAME_DATA, lang: "en-US", storagePrefix: "" },
    math:    { label: "Toán",       icon: "🔢", color: "#51cf66", data: MATH_DATA, lang: "vi-VN", storagePrefix: "math:",
               engine: MathEngine, audioDir: "questions", challenges: "MATH_CHALLENGES" },
    viet:    { label: "Tiếng Việt", icon: "📖", color: "#ff922b", data: VIET_DATA, lang: "vi-VN", storagePrefix: "vi:",
               engine: VietEngine, audioDir: "tieng-viet", challenges: "VIET_CHALLENGES" },
    science: { label: "Khám phá",   icon: "🔍", color: "#15aabf", data: SCIENCE_DATA, lang: "vi-VN", storagePrefix: "kp:",
               engine: ScienceEngine, audioDir: "kham-pha", challenges: "SCIENCE_CHALLENGES" },
    traffic: { label: "An toàn giao thông", icon: "🚦", color: "#f06595", data: TRAFFIC_DATA, lang: "vi-VN", storagePrefix: "gt:",
               engine: ScienceEngine, audioDir: "giao-thong", challenges: "TRAFFIC_CHALLENGES" }
  };

  /* ---------- Cấu hình độ khó ---------- */

  /** Số chữ cái gây nhiễu thêm vào kho chữ (kiểu "spell"), lớp lớn khó hơn
   *  @type {Record<string, number>} */
  const DISTRACTOR_COUNT_BY_LEVEL = { "lop-2": 0, "lop-3": 1, "lop-4": 2, "lop-5": 3 };

  /** Lưới [số cột, số hàng] của tranh ghép, tăng dần theo thứ tự câu: 4 → 20 mảnh
   *  @type {Array<[number, number]>} */
  const JIGSAW_GRIDS = [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [4, 5]];

  const MAX_STARS_PER_TOPIC = 3;

  /* ---------- Trạng thái phiên chơi ---------- */
  /**
   * @type {{ profileId: string, subjectKey: string, levelKey: string, topicKey: string,
   *          sets: Question[][], setIndex: number, questions: Question[], questionIndex: number,
   *          answers: Answer[], questionAnswered: boolean }}
   */
  const state = {
    profileId: "",     // id của bé đang học ("" = chưa chọn)
    subjectKey: "english", // môn đang học (khoá trong SUBJECTS)
    levelKey: "",      // cấp đang chơi
    topicKey: "",      // chủ đề đang chơi
    sets: [],          // các bộ đề của chủ đề
    setIndex: 0,       // bộ đề đang làm (vị trí trong state.sets)
    questions: [],     // các câu của bộ đề (đã trộn thứ tự)
    questionIndex: 0,  // vị trí câu đang làm trong state.questions
    answers: [],       // kết quả từng câu đã làm
    questionAnswered: false, // câu hiện tại bé đã chọn chưa (chỉ được chọn 1 lần)
    mode: "test",      // "test" = Kiểm tra (chọn 1 lần, cuối bài mới biết đúng sai)
                       // "practice" = Luyện tập (biết ngay, sai được chọn lại)
    wrongTries: 0,     // Luyện tập: số lần đã chọn sai ở câu hiện tại
    isReview: false,   // đang làm "Ôn câu sai" (không phải bộ đề thường)
    /** @type {Record<string, number>} */
    setsDoneThisVisit: {} // số bộ đề mỗi bé đã làm từ lúc mở game (nhắc nghỉ mắt)
  };

  /* ---------- Tiện ích DOM ----------
     Trả về `any` có chủ ý: loại phần tử (input, button…) tuỳ selector, và
     mọi selector trong game đều trỏ tới phần tử có sẵn trong index.html. */
  /** @param {string} selector @param {ParentNode} [root] @returns {any} */
  const findOne = (selector, root = document) => root.querySelector(selector);
  /** @param {string} selector @param {ParentNode} [root] @returns {any[]} */
  const findAll = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Trả về MẢNG MỚI đã trộn ngẫu nhiên (Fisher–Yates), không đổi mảng gốc
  /** @template T @param {T[]} array @returns {T[]} */
  function shuffle(array) {
    const result = array.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /* ---------- Phát âm (Web Speech API) ---------- */
  // Đọc theo ngôn ngữ của môn đang học (Tiếng Anh: en-US, Toán: vi-VN).
  // Máy không có giọng hợp ngôn ngữ thì trình duyệt tự chọn giọng khác / im lặng.
  // Pre-recorded audio (vbee, voice Olivia-Premium), no file → speechSynthesis:
  // - words: assets/audio/en/words/<word>.mp3 — lowercase, spaces → "-"
  //   (vd "ice cream" → ice-cream.mp3)
  // - fill-blank sentences: assets/audio/en/sentences/<sentence>.mp3 — same
  //   rule, "___" → "blank", cut to ≤ 60 chars at a "-"
  //   (vd "Touch your ___." → touch-your-blank.mp3)
  /** @type {HTMLAudioElement | null} */
  let currentAudio = null;
  /** @type {Set<string>} paths that failed to load — don't retry */
  const missingAudio = new Set();

  /** @param {string} text @returns {string} */
  function audioFileName(text) {
    return text.trim().toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[\u0300-\u036f]/g, "") // café → cafe
      .replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  /** @param {string} text @param {string} lang @returns {string | null} */
  function recordedAudioPath(text, lang) {
    if (!lang.startsWith("en")) return null;
    const plain = text.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (!/^[A-Za-z][A-Za-z '’-]*$/.test(plain)) return null; // single word / phrase only
    return `assets/audio/en/words/${audioFileName(text)}.mp3`;
  }

  /** @param {Sentence} sentence @returns {string} */
  function sentenceAudioPath(sentence) {
    let name = audioFileName(sentence.text.replace("___", " blank "));
    if (name.length > 60) name = name.slice(0, 60).replace(/-[^-]*$/, "");
    return `assets/audio/en/sentences/${name}.mp3`;
  }

  /**
   * Recorded Vietnamese voice for a Math question / a Vietnamese word (only
   * fixed texts are recorded; others fall back to the browser voice).
   * Name = text without accents (≤ 60 chars) + 4 hex digits of the hash of the
   * exact text, because removing accents can make 2 texts look the same
   * (dứa / dừa, cá / ca).
   * @param {string} text @param {string} [dir] folder in assets/audio/vi/ @returns {string}
   */
  function viAudioPath(text, dir = "questions") {
    let name = audioFileName(text);
    if (name.length > 60) name = name.slice(0, 60).replace(/-[^-]*$/, "");
    const tag = (hashText(text.trim()) % 65536).toString(16).padStart(4, "0");
    return `assets/audio/vi/${dir}/${name}-${tag}.mp3`;
  }

  function stopAudio() {
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  }

  /** @param {string} text @param {string} [lang] @param {string | null} [audioPath] recorded file to play instead
   *  @param {(finished: boolean) => void} [onEnd] called when the voice stops; finished = false if it was cut off */
  function speak(text, lang = currentSubject().lang, audioPath = null, onEnd = () => {}) {
    if (!text) return;
    // chỉ đọc khi đang ở màn chơi / màn kết quả — tránh câu đọc hẹn giờ
    // (setTimeout) vẫn phát ra sau khi bé đã bấm quay lại
    if (!findOne("#screen-play.is-active, #screen-reward.is-active")) return;
    stopAudio();
    const path = audioPath || recordedAudioPath(text, lang);
    if (path && !missingAudio.has(path)) {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      const audio = new Audio(path);
      currentAudio = audio;
      audio.addEventListener("pause", () => onEnd(audio.ended)); // also fires at the natural end
      // file not found → remember it, read with the browser voice instead
      audio.addEventListener("error", () => {
        missingAudio.add(path);
        if (currentAudio === audio) { currentAudio = null; speakWithBrowser(text, lang, onEnd); }
      });
      audio.play().catch(() => { /* blocked autoplay / no file: handled above */ });
      return;
    }
    speakWithBrowser(text, lang, onEnd);
  }

  /** @param {string} text @param {string} lang @param {(finished: boolean) => void} onEnd */
  function speakWithBrowser(text, lang, onEnd) {
    if (!("speechSynthesis" in window)) return onEnd(true);
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      const voice = window.speechSynthesis.getVoices()
        .find((candidate) => candidate.lang.replace("_", "-").startsWith(lang.slice(0, 2)));
      if (voice) utterance.voice = voice;
      utterance.rate = lang.startsWith("vi") ? 0.95 : 0.85;
      utterance.onend = () => onEnd(true);
      utterance.onerror = (event) => onEnd(event.error !== "interrupted" && event.error !== "canceled");
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (error) { /* bỏ qua nếu trình duyệt không hỗ trợ */ }
  }

  /* ---------- Hình minh hoạ (ảnh SVG thay cho emoji) ----------
     Ảnh nằm ở assets/images/emoji/<mã emoji>.svg, vd 🐱 → 1f431.svg,
     🧑‍🚒 → 1f9d1-200d-1f692.svg (bỏ ký tự biến thể FE0F).
     Không có ảnh → tự hiện lại emoji chữ (onerror), nên thêm từ mới vào
     data.js mà chưa có ảnh vẫn chạy bình thường.
     Ảnh có kích thước 1em × 1em → to nhỏ theo font-size của chỗ chứa nó.
     Từ không có emoji phù hợp: ghi thêm `image: "clipart/<tên>.svg"` trong
     data.js → dùng ảnh assets/images/clipart/<tên>.svg (emoji vẫn là dự phòng).
  */
  const IMAGES_DIR = "assets/images/";
  const EMOJI_IMAGE_DIR = IMAGES_DIR + "emoji/";

  /** @param {string} emoji @returns {string} */
  function emojiImageUrl(emoji) {
    const codePoints = Array.from(emoji)
      .map((char) => /** @type {number} */ (char.codePointAt(0)))
      .filter((code) => code !== 0xfe0f)
      .map((code) => code.toString(16));
    return EMOJI_IMAGE_DIR + codePoints.join("-") + ".svg";
  }

  /** @param {string} text @returns {string} */
  function escapeHtmlAttribute(text) {
    return String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  // Chuỗi HTML <img> cho 1 emoji (dùng được trong innerHTML)
  /** @param {string} emoji @param {string} [image]  ảnh riêng, đường dẫn trong assets/images/
   *  @returns {string} */
  function emojiHtml(emoji, image) {
    const alt = escapeHtmlAttribute(emoji);
    const src = image ? IMAGES_DIR + escapeHtmlAttribute(image) : emojiImageUrl(emoji);
    return '<img class="emoji-img" src="' + src + '" alt="' + alt +
      '" draggable="false" onerror="this.replaceWith(this.alt)">';
  }

  // Đặt hình của 1 emoji làm toàn bộ nội dung của element
  /** @param {HTMLElement} element @param {string} emoji @param {string} [image] */
  function setEmoji(element, emoji, image) {
    element.innerHTML = emojiHtml(emoji, image);
  }

  /* ---------- Chuyển màn ---------- */
  /** @param {string} screenName  phần sau "screen-" trong id, vd "play" */
  function showScreen(screenName) {
    // đổi màn (vd bấm "Quay lại" khi đang đọc) → dừng giọng đọc ngay
    stopAudio();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    findAll(".screen").forEach((screen) => screen.classList.remove("is-active"));
    const targetScreen = findOne("#screen-" + screenName);
    if (targetScreen) targetScreen.classList.add("is-active");
    window.scrollTo(0, 0);
  }

  /* ---------- Tiếng hiệu ứng (Web Audio, tự tạo — không cần file) ----------
     Mỗi nốt: [tần số Hz, bắt đầu sau (giây), dài (giây), kiểu sóng] */
  /** @type {Record<string, Array<[number, number, number, OscillatorType]>>} */
  const SOUND_NOTES = {
    tap:     [[660, 0, 0.12, "triangle"]],
    correct: [[784, 0, 0.14, "sine"], [1047, 0.11, 0.32, "sine"]],
    wrong:   [[330, 0, 0.16, "triangle"], [262, 0.13, 0.26, "triangle"]],
    cheer:   [[523, 0, 0.18, "sine"], [659, 0.15, 0.18, "sine"], [784, 0.3, 0.4, "sine"]],
    fanfare: [[523, 0, 0.16, "square"], [659, 0.14, 0.16, "square"], [784, 0.28, 0.16, "square"],
              [1047, 0.42, 0.6, "square"], [784, 0.42, 0.6, "sine"]]
  };
  /** @type {AudioContext | null} */
  let soundContext = null;
  /** @param {string} kind */
  function playSound(kind) {
    const notes = SOUND_NOTES[kind];
    const AudioContextClass = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
    if (!notes || !AudioContextClass) return;
    try {
      soundContext = soundContext || new AudioContextClass();
      const context = /** @type {AudioContext} */ (soundContext);
      if (context.state === "suspended") context.resume();
      notes.forEach(([frequency, start, duration, wave]) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const startAt = context.currentTime + start;
        const peak = wave === "square" ? 0.06 : 0.18; // sóng vuông nghe to hơn
        oscillator.type = wave;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(peak, startAt + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + duration + 0.05);
      });
    } catch (error) { /* trình duyệt không hỗ trợ → im lặng */ }
  }

  /* ---------- Lời khen (giọng Việt thu sẵn: assets/audio/vi/praise/) ---------- */
  /** @type {Record<string, string[]>} */
  const PRAISE_PHRASES = {
    correct: ["Đúng rồi!", "Giỏi quá!", "Tuyệt vời!", "Bé giỏi lắm!", "Chính xác!"],
    retry:   ["Chưa đúng rồi, bé thử lại nhé!", "Thử lại lần nữa nào!"],
    result3: ["Hoan hô! Bé làm đúng hết rồi!"],
    result2: ["Bé làm tốt lắm!"],
    result1: ["Bé đã cố gắng rồi, mình cùng xem lại nhé!"]
  };
  /** @param {string} kind @returns {string} câu đã đọc ("" nếu không có) */
  function speakPraise(kind) {
    const phrases = PRAISE_PHRASES[kind];
    if (!phrases) return "";
    const phrase = phrases[Math.floor(Math.random() * phrases.length)];
    speak(phrase, "vi-VN", "assets/audio/vi/praise/" + audioFileName(phrase) + ".mp3");
    return phrase;
  }

  /* ---------- Bạn đồng hành ở góc màn chơi: Bé Ong 3D (js/buddy3d.js) ----------
     Máy không chạy được 3D (không có WebGL, thiếu file three.js) thì hiện
     hình đại diện của bé như trước. */
  /** @type {{ mount: (box: HTMLElement) => Promise<boolean>, react: (mood: string) => void } | undefined} */
  const buddy3d = /** @type {any} */ (window).Buddy3D;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let buddyTimer;
  /** @param {"happy" | "think" | "nod" | "wave" | ""} mood @param {string} [text] lời trong bóng nói */
  function buddyReact(mood, text = "") {
    const buddy = findOne("#buddy");
    buddy.classList.remove("is-happy", "is-think", "is-nod");
    void buddy.offsetWidth; // chạy lại hiệu ứng
    if (mood) buddy.classList.add("is-" + mood);
    if (buddy3d) buddy3d.react(mood);
    const bubble = findOne("#buddy-bubble");
    bubble.textContent = text;
    bubble.classList.toggle("is-show", Boolean(text));
    clearTimeout(buddyTimer);
    if (text) buddyTimer = setTimeout(() => bubble.classList.remove("is-show"), 1800);
  }
  function resetBuddy() {
    const profile = getProfile(state.profileId);
    if (profile) setEmoji(findOne("#buddy-face"), profile.avatar);
    buddyReact("");
    if (!buddy3d) return;
    // ẩn hình đại diện ngay, để không chớp hình cũ trong lúc chờ tải three.js
    findOne("#buddy").classList.add("buddy--3d");
    buddy3d.mount(findOne("#buddy-3d")).then((ready) => {
      findOne("#buddy").classList.toggle("buddy--3d", ready);
      if (ready) buddy3d.react("wave"); // ong vẫy tay chào khi bắt đầu bộ đề
    });
  }
  // Bé bấm vào ong → ong vẫy tay + nói 1 câu (không liên quan đúng/sai)
  const BUDDY_TAP_LINES = ["Chào bé!", "Cố lên nhé!", "Tớ ở đây nè!"];
  findOne("#buddy-3d").addEventListener("click", (event) => {
    // Ong đang che 1 nút của câu hỏi (màn nhỏ) → coi như bé bấm nút đó, ong không giành lượt bấm
    const under = document.elementsFromPoint(event.clientX, event.clientY).find((el) => !findOne("#buddy").contains(el));
    if (under && under.closest("#play-area, #practice-feedback")) {
      /** @type {HTMLElement} */ (under).click();
      return;
    }
    playSound("tap");
    buddyReact("wave", BUDDY_TAP_LINES[Math.floor(Math.random() * BUDDY_TAP_LINES.length)]);
  });

  /* ---------- Pháo giấy ở màn Kết quả (khi được từ 2 sao) ---------- */
  function launchConfetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93", "#ff924c"];
    const layer = document.createElement("div");
    layer.className = "confetti";
    for (let i = 0; i < 60; i++) {
      const piece = document.createElement("span");
      piece.style.left = Math.random() * 100 + "%";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.6).toFixed(2) + "s";
      piece.style.animationDuration = (1.8 + Math.random() * 1.4).toFixed(2) + "s";
      piece.style.setProperty("--drift", Math.round(Math.random() * 160 - 80) + "px");
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 3800);
  }

  /* ---------- Thông báo nhanh đúng/sai (toast) ---------- */
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let toastHideTimer;
  /** @param {string} text @param {"ok" | "no"} [kind]  ok = xanh, no = đỏ */
  function showToast(text, kind) {
    const toastEl = findOne("#toast");
    toastEl.textContent = text;
    toastEl.className = "toast is-show toast--" + (kind || "ok");
    clearTimeout(toastHideTimer);
    toastHideTimer = setTimeout(() => toastEl.classList.remove("is-show"), 1100);
  }

  /* ---------- Hồ sơ các bé (lưu localStorage) ----------
     ep:profiles = [{ id, name, avatar, level }]   level = levelKey trong data.js
  */
  const PROFILES_STORAGE_KEY = "ep:profiles";
  // Hình đại diện: 12 con giáp (kiểu Việt Nam, Mão = Mèo) + Sóc + Voi
  const AVATARS = [
    "🐭", // Tý   - chuột
    "🐃", // Sửu  - trâu
    "🐯", // Dần  - hổ
    "🐱", // Mão  - mèo
    "🐲", // Thìn - rồng
    "🐍", // Tỵ   - rắn
    "🐴", // Ngọ  - ngựa
    "🐐", // Mùi  - dê
    "🐵", // Thân - khỉ
    "🐔", // Dậu  - gà
    "🐶", // Tuất - chó
    "🐷", // Hợi  - lợn
    "🐿️", // sóc
    "🐘"  // voi
  ];

  /** @returns {Profile[]} */
  function getProfiles() {
    try { return JSON.parse(localStorage.getItem(PROFILES_STORAGE_KEY) || "[]") || []; }
    catch (error) { return []; }
  }
  /** @param {Profile[]} profiles */
  function saveProfiles(profiles) {
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  }
  /** @param {string | null} profileId @returns {Profile | null} */
  function getProfile(profileId) {
    return getProfiles().find((profile) => profile.id === profileId) || null;
  }

  /* ---------- Môn đang học ---------- */
  function currentSubject() {
    return SUBJECTS[state.subjectKey] || SUBJECTS.english;
  }
  /** Dữ liệu cấp/chủ đề của 1 môn @param {string} [subjectKey] @returns {GameData} */
  function subjectData(subjectKey = state.subjectKey) {
    return (SUBJECTS[subjectKey] || SUBJECTS.english).data;
  }

  /* ---------- Ngôi sao (lưu localStorage, riêng từng bé) ----------
     Tiếng Anh: stars:<profileId>:<levelKey>:<topicKey>       = số sao cao nhất (0–3)
     Toán     : stars:<profileId>:math:<levelKey>:<topicKey>
     Mặc định tính cho bé đang chọn (state.profileId) và môn đang học.
  */
  /** @param {string} levelKey @param {string} topicKey @param {string} [profileId]
   *  @param {string} [subjectKey] */
  function starStorageKey(levelKey, topicKey, profileId = state.profileId, subjectKey = state.subjectKey) {
    return "stars:" + profileId + ":" + SUBJECTS[subjectKey].storagePrefix + levelKey + ":" + topicKey;
  }
  /** @param {string} levelKey @param {string} topicKey @param {string} [profileId]
   *  @param {string} [subjectKey] @returns {number} */
  function getStars(levelKey, topicKey, profileId = state.profileId, subjectKey = state.subjectKey) {
    const saved = localStorage.getItem(starStorageKey(levelKey, topicKey, profileId, subjectKey));
    return parseInt(saved || "0", 10);
  }
  /** @param {string} levelKey @param {string} topicKey @param {number} starCount */
  function saveStarsIfBetter(levelKey, topicKey, starCount) {
    if (starCount > getStars(levelKey, topicKey)) {
      localStorage.setItem(starStorageKey(levelKey, topicKey), String(starCount));
    }
  }

  /** @param {string} levelKey @param {string} [profileId] @param {string} [subjectKey]
   *  @returns {number} */
  function totalStarsInLevel(levelKey, profileId = state.profileId, subjectKey = state.subjectKey) {
    return Object.keys(subjectData(subjectKey)[levelKey].topics)
      .reduce((sum, topicKey) => sum + getStars(levelKey, topicKey, profileId, subjectKey), 0);
  }
  /** @param {string} levelKey @returns {number} */
  function maxStarsInLevel(levelKey) {
    return Object.keys(subjectData()[levelKey].topics).length * MAX_STARS_PER_TOPIC;
  }
  /** @param {string} profileId @param {string} subjectKey @returns {number} */
  function totalStarsInSubject(profileId, subjectKey) {
    return Object.keys(subjectData(subjectKey))
      .reduce((sum, levelKey) => sum + totalStarsInLevel(levelKey, profileId, subjectKey), 0);
  }
  /** Tổng sao mọi môn @param {string} profileId @returns {number} */
  function totalStarsOfProfile(profileId) {
    return Object.keys(SUBJECTS)
      .reduce((sum, subjectKey) => sum + totalStarsInSubject(profileId, subjectKey), 0);
  }

  // 2 → "⭐⭐☆"
  /** @param {number} starCount @returns {string} */
  function starsToText(starCount) {
    return "⭐".repeat(starCount) + "☆".repeat(Math.max(0, MAX_STARS_PER_TOPIC - starCount));
  }

  /* =======================================================================
     MÀN 0 — Chọn bé
     ===================================================================== */
  function renderProfiles() {
    const profiles = getProfiles();
    if (!profiles.length) return openProfileForm(null); // lần đầu: tạo bé luôn

    const profileGrid = findOne("#profile-grid");
    profileGrid.innerHTML = "";
    profiles.forEach((profile) => {
      const level = GAME_DATA[profile.level];

      const card = document.createElement("div");
      card.className = "profile-card";

      const selectButton = document.createElement("button");
      selectButton.className = "profile-card__pick";
      selectButton.innerHTML =
        '<span class="profile-card__avatar"></span>' +
        '<span class="profile-card__name"></span>' +
        '<span class="profile-card__level"></span>' +
        '<span class="profile-card__stars"></span>';
      // dùng textContent cho dữ liệu người dùng nhập (tránh chèn HTML)
      setEmoji(findOne(".profile-card__avatar", selectButton), profile.avatar);
      findOne(".profile-card__name", selectButton).textContent = profile.name;
      findOne(".profile-card__level", selectButton).textContent = level ? level.label : "";
      findOne(".profile-card__stars", selectButton).textContent =
        "⭐ " + totalStarsOfProfile(profile.id);
      selectButton.addEventListener("click", () => selectProfile(profile.id));

      const editButton = document.createElement("button");
      editButton.className = "profile-card__edit";
      editButton.title = "Sửa";
      editButton.textContent = "✏️";
      editButton.addEventListener("click", () => openProfileForm(profile.id));

      card.appendChild(selectButton);
      card.appendChild(editButton);
      profileGrid.appendChild(card);
    });

    const addButton = document.createElement("button");
    addButton.className = "profile-card profile-card--add";
    addButton.innerHTML =
      '<span class="profile-card__avatar">➕</span>' +
      '<span class="profile-card__name">Thêm bé</span>';
    addButton.addEventListener("click", () => openProfileForm(null));
    profileGrid.appendChild(addButton);

    showScreen("profiles");
  }

  /** @param {string} profileId */
  function selectProfile(profileId) {
    state.profileId = profileId;
    renderSubjects();
  }

  /* -------- Form thêm / sửa bé -------- */
  /** @type {string | null} */
  let editingProfileId = null; // null = đang thêm bé mới

  /** @param {string | null} profileId  null = thêm bé mới */
  function openProfileForm(profileId) {
    editingProfileId = profileId;
    const profile = profileId ? getProfile(profileId) : null;
    const hasAnyProfile = getProfiles().length > 0;

    findOne("#form-title").textContent = profile ? "Sửa thông tin bé" : "Thêm bé";
    findOne("#pf-name").value = profile ? profile.name : "";
    findOne("#btn-delete-profile").hidden = !profile;
    // lần đầu chưa có bé nào thì không có màn nào để quay lại
    findOne("#btn-form-back").style.visibility = hasAnyProfile ? "visible" : "hidden";

    // nhóm chọn hình đại diện (bé mới: gợi ý hình kế tiếp chưa ai dùng)
    const avatarChoices = findOne("#pf-avatars");
    avatarChoices.innerHTML = "";
    const selectedAvatar = profile
      ? profile.avatar
      : AVATARS[getProfiles().length % AVATARS.length];
    AVATARS.forEach((avatar) => {
      const chip = makeChoiceChip(avatar, avatar, avatar === selectedAvatar, avatarChoices);
      setEmoji(chip, avatar);
      avatarChoices.appendChild(chip);
    });

    // nhóm chọn lớp (lấy danh sách cấp từ data.js)
    const levelChoices = findOne("#pf-levels");
    levelChoices.innerHTML = "";
    const levelKeys = Object.keys(GAME_DATA);
    const selectedLevelKey = profile ? profile.level : levelKeys[0];
    levelKeys.forEach((levelKey) => {
      levelChoices.appendChild(makeChoiceChip(
        GAME_DATA[levelKey].label, levelKey, levelKey === selectedLevelKey, levelChoices));
    });

    showScreen("profile-form");
  }

  // Nút chọn 1-trong-nhiều (dạng chip to, dễ chạm). Bấm chip nào thì chỉ chip
  // đó được chọn trong cùng nhóm (choiceGroup).
  /** @param {string} label @param {string} value @param {boolean} isSelected
   *  @param {HTMLElement} choiceGroup @returns {HTMLButtonElement} */
  function makeChoiceChip(label, value, isSelected, choiceGroup) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (isSelected ? " is-selected" : "");
    chip.textContent = label;
    chip.dataset.value = value;
    chip.addEventListener("click", () => {
      findAll(".chip", choiceGroup).forEach((other) => other.classList.remove("is-selected"));
      chip.classList.add("is-selected");
    });
    return chip;
  }

  /** @param {HTMLElement} choiceGroup @returns {string | null} */
  function getSelectedChipValue(choiceGroup) {
    const selectedChip = findOne(".chip.is-selected", choiceGroup);
    return selectedChip ? selectedChip.dataset.value : null;
  }

  /** @param {SubmitEvent} event */
  function submitProfileForm(event) {
    event.preventDefault();
    const nameInput = findOne("#pf-name");
    const name = nameInput.value.trim();
    if (!name) { nameInput.focus(); return; }
    const formValues = {
      name: name,
      avatar: getSelectedChipValue(findOne("#pf-avatars")) || AVATARS[0],
      level: getSelectedChipValue(findOne("#pf-levels")) || Object.keys(GAME_DATA)[0]
    };

    // Bé cũ có thể đang dùng hình không còn trong AVATARS (không chip nào được
    // chọn) → giữ nguyên hình cũ thay vì tự đổi sang AVATARS[0].
    if (!getSelectedChipValue(findOne("#pf-avatars")) && editingProfileId) {
      const editingProfile = getProfile(editingProfileId);
      if (editingProfile) formValues.avatar = editingProfile.avatar;
    }

    const profiles = getProfiles();
    if (editingProfileId) {
      const existing = profiles.find((profile) => profile.id === editingProfileId);
      if (existing) Object.assign(existing, formValues);
    } else {
      const newId = "p" + Date.now().toString(36);
      profiles.push(Object.assign({ id: newId }, formValues));
    }
    saveProfiles(profiles);
    renderProfiles();
  }

  function deleteProfile() {
    const profile = getProfile(editingProfileId);
    if (!profile) return;
    if (!window.confirm("Xoá bé \"" + profile.name + "\" và toàn bộ sao đã đạt?")) return;
    saveProfiles(getProfiles().filter((other) => other.id !== profile.id));
    // xoá luôn sao + tiến độ câu hỏi của bé này
    const keyPrefixes = ["stars:" + profile.id + ":", "sets:" + profile.id + ":", "progress:" + profile.id + ":",
      "wrong:" + profile.id + ":"];
    Object.keys(localStorage)
      .filter((storageKey) => keyPrefixes.some((prefix) => storageKey.startsWith(prefix)))
      .forEach((storageKey) => localStorage.removeItem(storageKey));
    localStorage.removeItem("mode:" + profile.id); // chế độ Luyện tập / Kiểm tra đã chọn
    localStorage.removeItem("stickers:" + profile.id); // album nhãn dán
    renderProfiles();
  }

  /* =======================================================================
     MÀN 1 — Chọn môn
     ===================================================================== */
  /** Tên + hình của bé lên thanh đầu màn @param {Profile} profile @param {string} selector */
  function showWhoName(profile, selector) {
    const whoName = findOne(selector);
    setEmoji(whoName, profile.avatar);
    whoName.appendChild(document.createTextNode(" " + profile.name));
  }

  function renderSubjects() {
    const profile = getProfile(state.profileId);
    if (!profile) return renderProfiles();
    showWhoName(profile, "#subject-who-name");

    const subjectGrid = findOne("#subject-grid");
    subjectGrid.innerHTML = "";
    Object.keys(SUBJECTS).forEach((subjectKey) => {
      const subject = SUBJECTS[subjectKey];
      const card = document.createElement("button");
      card.className = "subject-card";
      card.style.background = subject.color;
      card.innerHTML =
        '<span class="subject-card__icon">' + emojiHtml(subject.icon) + "</span>" +
        '<span class="subject-card__label">' + subject.label + "</span>" +
        '<span class="level-card__go">⭐ ' + totalStarsInSubject(profile.id, subjectKey) + "</span>";
      card.addEventListener("click", () => {
        state.subjectKey = subjectKey;
        renderLevels();
      });
      subjectGrid.appendChild(card);
    });
    findOne("#album-link-count").textContent = "(" + getStickers().length + "/" + STICKERS.length + ")";
    showScreen("subjects");
  }

  /* =======================================================================
     MÀN 2 — Chọn cấp (của môn đang học)
     ===================================================================== */
  function renderLevels() {
    const profile = getProfile(state.profileId);
    if (!profile) return renderProfiles();
    showWhoName(profile, "#who-name");
    findOne("#levels-subtitle").textContent = currentSubject().label + " — Chọn cấp để chơi";

    const levelGrid = findOne("#level-grid");
    levelGrid.innerHTML = "";
    const data = subjectData();
    Object.keys(data).forEach((levelKey) => {
      const level = data[levelKey];
      const isChildsLevel = levelKey === profile.level; // đúng lớp của bé
      const card = document.createElement("button");
      card.className = "level-card" + (isChildsLevel ? " is-mine" : "");
      card.style.background = level.color || "#ddd";
      card.innerHTML =
        (isChildsLevel ? '<span class="level-card__mine">⭐ Lớp của bé</span>' : "") +
        '<span class="level-card__label">' + level.label + "</span>" +
        '<span class="level-card__go">⭐ ' + totalStarsInLevel(levelKey) + "/" +
        maxStarsInLevel(levelKey) + "</span>";
      card.addEventListener("click", () => openLevel(levelKey));
      levelGrid.appendChild(card);
    });
    showScreen("levels");
  }

  /* =======================================================================
     MÀN 3 — Chọn chủ đề
     ===================================================================== */
  /** @param {string} levelKey */
  function openLevel(levelKey) {
    state.levelKey = levelKey;
    const level = subjectData()[levelKey];
    findOne("#topics-title").textContent = currentSubject().label + " · " + level.label;
    const topicGrid = findOne("#topic-grid");
    topicGrid.innerHTML = "";
    Object.keys(level.topics).forEach((topicKey) => {
      const topic = level.topics[topicKey];
      const setCount = buildQuestionSets(buildQuestionBank(levelKey, topicKey)).length;
      const card = document.createElement("button");
      card.className = "topic-card";
      card.innerHTML =
        sourceBadgeHtml(topic) +
        '<span class="topic-card__icon">' + emojiHtml(topic.icon) + "</span>" +
        '<span class="topic-card__label">' + topic.label + "</span>" +
        '<span class="topic-card__stars">' +
        starsToText(getStars(levelKey, topicKey)) + "</span>" +
        '<span class="topic-card__progress">📝 ' +
        doneSetCount(levelKey, topicKey, setCount) + "/" + setCount + " bộ đề</span>";
      card.addEventListener("click", () => openTopic(topicKey));
      topicGrid.appendChild(card);
    });
    showScreen("topics");
  }

  // Nhãn nguồn giáo trình trên thẻ chủ đề: 📘 sách Global Success, 🌍 Cambridge,
  // 📗 sách Toán Kết nối tri thức, 🧸 chương trình mầm non
  /** @type {Record<string, { icon: string, className: string }>} */
  const SOURCE_BADGES = {
    gs:        { icon: "📘", className: "badge--gs" },
    cambridge: { icon: "🌍", className: "badge--cambridge" },
    kntt:      { icon: "📗", className: "badge--kntt" },
    mn:        { icon: "🧸", className: "badge--mn" }
  };
  /** @param {Topic} topic @returns {string} */
  function sourceBadgeHtml(topic) {
    const badge = SOURCE_BADGES[topic.source || ""];
    if (!badge) return "";
    return '<span class="topic-card__badge ' + badge.className + '">' +
      badge.icon + " " + (topic.unit || "") + "</span>";
  }

  /* =======================================================================
     MÀN 4 — Chọn bộ đề → Làm bài
     -----------------------------------------------------------------------
     Mỗi chủ đề có 1 NGÂN HÀNG CÂU HỎI = mỗi từ × mỗi KIỂU HỎI (môn Toán:
     MathEngine.buildBank). Ngân hàng được chia CỐ ĐỊNH thành các BỘ ĐỀ, mỗi
     bộ SET_SIZE câu (buildQuestionSets). Bé chọn 1 bộ đề rồi làm lần lượt:
     mỗi câu chọn 1 lần như làm bài kiểm tra (chưa báo đúng/sai). Hết câu thì
     bấm "Nộp bài" → MÀN 5 hiện điểm, các câu sai và lời giải thích.

     Kiểu hỏi (question type):
       "pick-word"         : xem hình → chọn đúng TỪ (3 lựa chọn)
       "listen-pick-image" : nghe đọc → chọn đúng HÌNH (3 hình) — bé chưa biết đọc
       "read-pick-image"   : đọc chữ → chọn đúng HÌNH (không đọc to trước)
       "missing-letter"    : xem hình + từ thiếu 1 chữ → chọn chữ còn thiếu
       "spell"             : xem hình → xếp các chữ cái thành từ, bấm "Xong"
       "jigsaw"            : ghép tranh (không tính điểm) → rồi chọn đúng TỪ
       "fill-blank"        : đọc câu có chỗ trống → chọn từ điền vào (Lớp 3–5).
                             Lấy từ `sentences` của chủ đề, không theo questionTypes;
                             mỗi bộ đề tối đa MAX_SENTENCES_PER_SET câu.
     Chủ đề chọn kiểu hỏi qua `questionTypes` (data.js); không ghi thì theo
     DEFAULT_QUESTION_TYPES của mechanic.
     Môn Toán: ngân hàng + cách vẽ câu + lời giải thích do js/math.js lo.
     ===================================================================== */
  const SET_SIZE = 10;                // số câu mỗi bộ đề
  const MAX_SENTENCES_PER_SET = 3;    // số câu điền từ (fill-blank) tối đa mỗi bộ đề
  const NEXT_QUESTION_DELAY_MS = 400; // nghỉ ngắn sau khi bé chọn rồi sang câu sau

  /** @type {Record<string, string[]>} */
  const DEFAULT_QUESTION_TYPES = {
    jigsaw: ["jigsaw", "listen-pick-image", "pick-word"],
    match:  ["pick-word", "listen-pick-image", "read-pick-image"],
    spell:  ["spell", "missing-letter", "listen-pick-image", "read-pick-image"]
  };

  /** @returns {Topic} */
  function currentTopic() {
    return subjectData()[state.levelKey].topics[state.topicKey];
  }

  /** @param {string} levelKey @param {string} topicKey @returns {string[]} */
  function questionTypesOf(levelKey, topicKey) {
    const level = subjectData()[levelKey];
    const topic = level.topics[topicKey];
    if (topic.questionTypes) return topic.questionTypes;
    const mechanic = topic.mechanic || level.mechanic || "match";
    return DEFAULT_QUESTION_TYPES[mechanic] || DEFAULT_QUESTION_TYPES.match;
  }

  // Kiểu hỏi có dùng được với từ này không (vd "spell" chỉ cho từ đơn a–z)
  /** @param {string} type @param {string} word @returns {boolean} */
  function typeFitsWord(type, word) {
    if (type === "spell") return /^[a-z]+$/.test(word);
    if (type === "missing-letter") return (word.match(/[a-z]/gi) || []).length >= 3;
    return true;
  }

  // Ngân hàng câu hỏi của 1 chủ đề: [{ id, type, item }]
  /** @param {string} levelKey @param {string} topicKey @returns {Question[]} */
  function buildQuestionBank(levelKey, topicKey) {
    const topic = subjectData()[levelKey].topics[topicKey];
    const engine = SUBJECTS[state.subjectKey].engine;
    if (engine) return engine.buildBank(topic);
    /** @type {Question[]} */
    const bank = [];
    questionTypesOf(levelKey, topicKey).forEach((type) => {
      topic.items.forEach((item) => {
        if (typeFitsWord(type, item.word)) {
          bank.push({ id: type + ":" + item.word, type: type, item: item });
        }
      });
    });
    (topic.sentences || []).forEach((sentence) => {
      const pictureWord = sentence.word || sentence.answer;
      const item = topic.items.find((candidate) => candidate.word === pictureWord) ||
        { word: pictureWord, emoji: "" };
      bank.push({
        id: "fill-blank:" + sentence.text.replace("___", sentence.answer),
        type: "fill-blank", item: item, sentence: sentence
      });
    });
    return bank;
  }

  // Mã băm của chuỗi (FNV-1a) — để chia bộ đề "ngẫu nhiên nhưng cố định"
  /** @param {string} text @returns {number} */
  function hashText(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x85ebca6b) >>> 0;
    hash ^= hash >>> 13;
    return hash >>> 0;
  }

  /**
   * Chia ngân hàng thành các bộ đề SET_SIZE câu, cố định (theo mã băm id câu):
   * mở lại game vẫn ra đúng các bộ đề cũ (trừ khi thêm/bớt nội dung chủ đề).
   *  - Câu được rải lần lượt vào bộ đề đang ít câu nhất; cố gắng không để
   *    1 từ (1 nhóm câu Toán) xuất hiện 2 lần trong 1 bộ, tối đa
   *    MAX_SENTENCES_PER_SET câu điền từ mỗi bộ.
   *  - Bộ đề chưa đủ SET_SIZE câu thì mượn thêm câu của bộ khác cho đủ
   *    (chủ đề ít hơn SET_SIZE câu thì chỉ có 1 bộ đề, ít câu hơn).
   * @param {Question[]} bank @returns {Question[][]}
   */
  function buildQuestionSets(bank) {
    if (!bank.length) return [];
    const ordered = bank.slice().sort((first, second) => hashText(first.id) - hashText(second.id));
    /** @type {Question[][]} */
    const sets = Array.from({ length: Math.ceil(bank.length / SET_SIZE) }, () => []);
    /** @param {Question[]} set @param {Question} question @param {boolean} strict */
    const fits = (set, question, strict) => set.length < SET_SIZE && !set.includes(question) && (!strict || (
      !set.some((other) => other.item.word === question.item.word) &&
      !(question.type === "fill-blank" &&
        set.filter((other) => other.type === "fill-blank").length >= MAX_SENTENCES_PER_SET)));
    /** @param {Question} question @param {boolean} strict */
    const emptiestSetFor = (question, strict) => sets.filter((set) => fits(set, question, strict))
      .sort((first, second) => first.length - second.length)[0];
    ordered.forEach((question) => {
      const set = emptiestSetFor(question, true) || emptiestSetFor(question, false);
      if (set) set.push(question);
    });
    const targetSize = Math.min(SET_SIZE, bank.length);
    sets.forEach((set) => [true, false].forEach((strict) => ordered.forEach((question) => {
      if (set.length < targetSize && fits(set, question, strict)) set.push(question);
    })));
    return sets;
  }

  /* -------- Điểm từng bộ đề (localStorage, riêng từng bé) --------
     sets:<profileId>:<levelKey>:<topicKey> = { "<số thứ tự bộ đề, từ 0>": số câu đúng cao nhất }
     (môn Toán: sets:<profileId>:math:<levelKey>:<topicKey>)
  */
  /** @param {string} levelKey @param {string} topicKey @returns {string} */
  function setScoresStorageKey(levelKey, topicKey) {
    return "sets:" + state.profileId + ":" + currentSubject().storagePrefix + levelKey + ":" + topicKey;
  }
  /** @param {string} levelKey @param {string} topicKey @returns {Record<string, number>} */
  function getSetScores(levelKey, topicKey) {
    try {
      return JSON.parse(localStorage.getItem(setScoresStorageKey(levelKey, topicKey)) || "{}") || {};
    } catch (error) {
      return {};
    }
  }
  /** @param {number} setIndex @param {number} score */
  function saveSetScoreIfBetter(setIndex, score) {
    const scores = getSetScores(state.levelKey, state.topicKey);
    if (scores[setIndex] === undefined || score > scores[setIndex]) {
      scores[setIndex] = score;
      localStorage.setItem(setScoresStorageKey(state.levelKey, state.topicKey), JSON.stringify(scores));
    }
  }
  /** Số bộ đề đã làm (trong các bộ đề hiện có) @param {string} levelKey @param {string} topicKey
   *  @param {number} setCount @returns {number} */
  function doneSetCount(levelKey, topicKey, setCount) {
    return Object.keys(getSetScores(levelKey, topicKey)).filter((index) => Number(index) < setCount).length;
  }
  // Sao theo số câu đúng: đúng hết → 3 sao, ≥ 70% → 2 sao, làm xong bộ đề → 1 sao
  /** @param {number} correct @param {number} total @returns {number} */
  function starsForScore(correct, total) {
    const ratio = total ? correct / total : 0;
    if (ratio >= 1) return 3;
    if (ratio >= 0.7) return 2;
    return 1;
  }

  /* -------- Màn chọn bộ đề của 1 chủ đề -------- */
  /** @param {string} topicKey */
  function openTopic(topicKey) {
    state.topicKey = topicKey;
    const topic = currentTopic();
    state.sets = buildQuestionSets(buildQuestionBank(state.levelKey, topicKey));
    const title = findOne("#sets-title");
    title.innerHTML = emojiHtml(topic.icon) + " ";
    title.appendChild(document.createTextNode(topic.label));

    state.mode = getPracticeMode();
    renderModeSwitch();

    const scores = getSetScores(state.levelKey, topicKey);
    const setGrid = findOne("#set-grid");
    setGrid.innerHTML = "";
    // Thẻ "Ôn câu sai": các câu bé từng làm sai mà chưa làm đúng lại
    const wrongCount = reviewQuestions().length;
    if (wrongCount) {
      const reviewCard = document.createElement("button");
      reviewCard.className = "set-card set-card--review";
      reviewCard.innerHTML =
        '<span class="set-card__label">🔁 Ôn câu sai</span>' +
        '<span class="set-card__score">' + wrongCount + " câu cần ôn</span>";
      reviewCard.addEventListener("click", startReview);
      setGrid.appendChild(reviewCard);
    }
    state.sets.forEach((set, setIndex) => {
      const best = scores[setIndex];
      const isDone = best !== undefined;
      const card = document.createElement("button");
      card.className = "set-card" + (isDone ? " is-done" : "");
      card.innerHTML =
        '<span class="set-card__label">Bộ đề ' + (setIndex + 1) + "</span>" +
        '<span class="set-card__score">' + (isDone ? "✅ " + best + "/" + set.length + " câu" : "Chưa làm") + "</span>" +
        '<span class="set-card__stars">' + (isDone ? starsToText(starsForScore(best, set.length)) : "") + "</span>";
      card.addEventListener("click", () => startSet(setIndex));
      setGrid.appendChild(card);
    });
    showScreen("sets");
  }

  /* -------- Ôn câu sai --------
     wrong:<profileId>:[math:|vi:|kp:|gt:]<levelKey>:<topicKey> = [id câu bé đã làm sai]
     Câu sai (lần chọn đầu) được thêm vào; làm đúng ở bất kỳ đâu thì bỏ ra.
     "Ôn câu sai" = tối đa SET_SIZE câu trong danh sách, không tính sao/điểm. */
  /** @returns {string} */
  function wrongListStorageKey() {
    return "wrong:" + state.profileId + ":" + currentSubject().storagePrefix + state.levelKey + ":" + state.topicKey;
  }
  /** @returns {string[]} */
  function getWrongIds() {
    try {
      const ids = JSON.parse(localStorage.getItem(wrongListStorageKey()) || "[]");
      return Array.isArray(ids) ? ids : [];
    } catch (error) { return []; }
  }
  /** @param {string[]} ids */
  function saveWrongIds(ids) {
    if (ids.length) localStorage.setItem(wrongListStorageKey(), JSON.stringify(ids));
    else localStorage.removeItem(wrongListStorageKey());
  }
  /** @param {string} questionId @param {boolean} correct */
  function updateWrongList(questionId, correct) {
    const ids = getWrongIds().filter((id) => id !== questionId);
    if (!correct) ids.push(questionId);
    saveWrongIds(ids);
  }
  /** Câu cần ôn của chủ đề đang mở (bỏ id cũ không còn trong ngân hàng câu) @returns {Question[]} */
  function reviewQuestions() {
    const wrongIds = getWrongIds();
    if (!wrongIds.length) return [];
    const bank = buildQuestionBank(state.levelKey, state.topicKey);
    const questions = bank.filter((question) => wrongIds.includes(question.id));
    if (questions.length !== wrongIds.length) saveWrongIds(questions.map((question) => question.id));
    return questions;
  }
  function startReview() {
    const questions = reviewQuestions();
    if (!questions.length) return openTopic(state.topicKey);
    state.isReview = true;
    state.setIndex = -1;
    state.questions = shuffle(questions).slice(0, SET_SIZE);
    state.questionIndex = 0;
    state.answers = [];
    showScreen("play");
    renderCurrentQuestion();
  }

  /* -------- Album nhãn dán --------
     stickers:<profileId> = [emoji đã nhận]. Mỗi bộ đề: lần đầu được ⭐⭐ → 1
     nhãn, lần đầu được ⭐⭐⭐ → thêm 1 nhãn (lên thẳng 3 sao → 2 nhãn). Tính chung mọi môn.
     Chỉ dùng emoji đã có ảnh trong assets/images/emoji. */
  const STICKERS = [
    "🐶", "🐱", "🐭", "🐰", "🦊", "🐻", "🐼", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦",
    "🦆", "🦉", "🐴", "🐝", "🦋", "🐌", "🐞", "🐢", "🐙", "🦀", "🐠", "🐬", "🐳", "🦈", "🐊", "🦒",
    "🐘", "🦘", "🦓", "🦜", "🐿️", "🍎", "🍌", "🍉", "🍇", "🍓", "🍒", "🍑", "🍍", "🥝", "🍰", "🍦",
    "🍪", "🚀", "🚗", "🚂", "⛵", "🎈", "🎁", "⚽", "🏀", "🎨", "🎸", "🌈", "⭐", "🌙", "🌻", "🌸"
  ];
  /** @param {string} [profileId] @returns {string[]} */
  function getStickers(profileId = state.profileId) {
    try {
      const owned = JSON.parse(localStorage.getItem("stickers:" + profileId) || "[]");
      return Array.isArray(owned) ? owned.filter((emoji) => STICKERS.includes(emoji)) : [];
    } catch (error) { return []; }
  }
  /** Tặng `count` nhãn ngẫu nhiên bé chưa có @param {number} count @returns {string[]} nhãn mới */
  function awardStickers(count) {
    const owned = getStickers();
    /** @type {string[]} */
    const fresh = [];
    for (let i = 0; i < count; i++) {
      const remaining = STICKERS.filter((emoji) => !owned.includes(emoji));
      if (!remaining.length) break;
      const sticker = remaining[Math.floor(Math.random() * remaining.length)];
      owned.push(sticker);
      fresh.push(sticker);
    }
    if (fresh.length) localStorage.setItem("stickers:" + state.profileId, JSON.stringify(owned));
    return fresh;
  }
  function renderAlbum() {
    const owned = getStickers();
    findOne("#album-count").textContent = "Bé có " + owned.length + "/" + STICKERS.length +
      " nhãn dán. Làm bộ đề được ⭐⭐ hoặc ⭐⭐⭐ để nhận thêm nhé!";
    const grid = findOne("#album-grid");
    grid.innerHTML = "";
    STICKERS.forEach((emoji) => {
      const cell = document.createElement("div");
      const has = owned.includes(emoji);
      cell.className = "album-cell" + (has ? "" : " is-locked");
      if (has) setEmoji(cell, emoji);
      else cell.textContent = "?";
      grid.appendChild(cell);
    });
    showScreen("album");
  }

  /* -------- Thử thách cùng bố mẹ (màn Kết quả) --------
     Nội dung: ENGLISH_CHALLENGES (data.js), MATH_CHALLENGES (math-data.js),
     VIET_CHALLENGES (vi-data.js), SCIENCE_CHALLENGES (science-data.js),
     TRAFFIC_CHALLENGES (traffic-data.js), hoặc `challenges` riêng của chủ đề. */
  /** @returns {string} */
  function pickChallenge() {
    const topic = /** @type {any} */ (currentTopic());
    /** @param {string[]} list */
    const pick = (list) => list[Math.floor(Math.random() * list.length)] || "";
    if (Array.isArray(topic.challenges) && topic.challenges.length) return pick(topic.challenges);
    const challengesName = currentSubject().challenges;
    if (challengesName) {
      const challenges = /** @type {any} */ (window)[challengesName] || { general: [], byType: {}, byTopic: {} };
      const ownChallenges = (challenges.byTopic || {})[state.levelKey + "/" + state.topicKey];
      if (ownChallenges && ownChallenges.length) return pick(ownChallenges);
      const firstType = (topic.questionTypes || [])[0];
      return pick(((challenges.byType || {})[firstType] || []).concat(challenges.general || []));
    }
    const items = shuffle((topic.items || []).slice()).slice(0, 3);
    if (!items.length) return "";
    return pick(/** @type {any} */ (window).ENGLISH_CHALLENGES || [])
      .replace("{words}", items.map((item) => item.word).join(", "))
      .replace("{word}", items[0].word)
      .replace("{hint}", items[0].hint || items[0].word);
  }

  /* -------- Chế độ làm bài: Luyện tập / Kiểm tra (nhớ riêng từng bé) --------
     mode:<profileId> = "practice" | "test". Chưa chọn: bé Mẫu giáo, Lớp 1 →
     Luyện tập (trẻ nhỏ cần biết đúng sai ngay); lớn hơn → Kiểm tra. */
  const PRACTICE_DEFAULT_LEVELS = ["mau-giao", "lop-1"];
  /** @returns {"practice" | "test"} */
  function getPracticeMode() {
    const saved = localStorage.getItem("mode:" + state.profileId);
    if (saved === "practice" || saved === "test") return saved;
    const profile = getProfile(state.profileId);
    return profile && PRACTICE_DEFAULT_LEVELS.includes(profile.level) ? "practice" : "test";
  }
  function renderModeSwitch() {
    findAll(".mode-btn").forEach((button) =>
      button.classList.toggle("is-selected", button.dataset.mode === state.mode));
    findOne("#mode-hint").textContent = state.mode === "practice"
      ? "Chọn xong biết ngay đúng hay sai. Sai thì được chọn lại."
      : "Mỗi câu chọn 1 lần. Làm xong bấm “Nộp bài” để xem điểm.";
  }
  /** @param {string} mode */
  function setPracticeMode(mode) {
    state.mode = mode === "practice" ? "practice" : "test";
    localStorage.setItem("mode:" + state.profileId, state.mode);
    renderModeSwitch();
  }

  /** @param {number} setIndex */
  function startSet(setIndex) {
    state.isReview = false;
    state.setIndex = setIndex;
    state.questions = shuffle(state.sets[setIndex]);
    state.questionIndex = 0;
    state.answers = [];
    showScreen("play");
    renderCurrentQuestion();
  }

  // Dãy chấm tiến độ: xanh = đã làm, vàng = đang làm, xám = chưa tới
  function renderProgressDots() {
    const dotsContainer = findOne("#progress-pips");
    dotsContainer.innerHTML = "";
    state.questions.forEach((_question, position) => {
      const dot = document.createElement("span");
      dot.className = "pip" +
        (position < state.questionIndex ? " pip--done" : "") +
        (position === state.questionIndex ? " pip--now" : "");
      dotsContainer.appendChild(dot);
    });
  }

  function renderCurrentQuestion() {
    renderProgressDots();
    const playArea = findOne("#play-area");
    playArea.classList.remove("is-locked");
    state.questionAnswered = false;
    state.wrongTries = 0;
    hidePracticeFeedback();
    if (state.questionIndex === 0) resetBuddy();
    if (state.questionIndex >= state.questions.length) {
      return state.mode === "practice" ? showResults() : showSubmitPanel();
    }
    const question = state.questions[state.questionIndex];
    const item = question.item;

    if (currentSubject().engine) return renderEngineQuestion(question);

    // nút loa: nghe lại từ hiện tại (câu điền từ: đọc câu, bỏ qua chỗ trống)
    findOne("#btn-listen").onclick = question.sentence
      ? () => {
        const sentence = /** @type {Sentence} */ (question.sentence);
        speak(sentence.text.replace("___", ","), undefined, sentenceAudioPath(sentence));
      }
      : () => speak(item.word);

    playArea.innerHTML = "";
    switch (question.type) {
      case "spell":             renderSpell(playArea, item); break;
      case "missing-letter":    renderMissingLetter(playArea, item); break;
      case "listen-pick-image": renderPickImage(playArea, item, "listen"); break;
      case "read-pick-image":   renderPickImage(playArea, item, "read"); break;
      case "fill-blank":
        renderFillBlank(playArea, item, /** @type {Sentence} */ (question.sentence));
        break;
      case "jigsaw":
        renderJigsaw(playArea, item, () => {
          playArea.innerHTML = "";
          renderPickWord(playArea, item);
        });
        break;
      default:                  renderPickWord(playArea, item);
    }
    // đọc từ khi vào câu mới (giúp bé nghe trước) — trừ kiểu "đọc chữ" và
    // câu điền từ (đọc to là lộ đáp án)
    if (question.type !== "read-pick-image" && question.type !== "fill-blank") {
      setTimeout(() => speak(item.word), 250);
    }
  }

  // Môn Toán (js/math.js), Tiếng Việt (js/vi.js): engine vẽ câu hỏi, trả về
  // câu đọc to (nút loa đọc lại câu đó). Có file thu sẵn thì phát file.
  /** @param {Question} question */
  function renderEngineQuestion(question) {
    const subject = currentSubject();
    const playArea = findOne("#play-area");
    playArea.innerHTML = "";
    /** @param {string} text @param {(finished: boolean) => void} [onEnd] */
    const say = (text, onEnd) => speak(text, undefined, text ? viAudioPath(text, subject.audioDir) : null, onEnd);
    const spokenText = subject.engine.render(question, currentTopic(), playArea, {
      shuffle, emojiHtml, speak: say, answerQuestion,
      readGroups: state.levelKey === "mau-giao" // bé chưa biết đọc → đọc to tên nhóm (kiểu "sort")
    });
    findOne("#btn-listen").onclick = () => say(spokenText);
    setTimeout(() => say(spokenText), 250);
  }

  /**
   * Bé đã chọn xong câu hiện tại (chỉ 1 lần, chưa báo đúng/sai).
   * Câu sai: chụp lại câu hỏi (đánh dấu chỗ bé chọn + đáp án đúng) và lưu lời
   * giải thích để hiện ở màn kết quả. Rồi sang câu sau.
   * @param {{ correct: boolean, chosen?: Element | null, answer?: Element | null,
   *           explanation?: string }} result
   */
  function answerQuestion(result) {
    if (state.questionAnswered) return;
    state.questionAnswered = true;
    const playArea = findOne("#play-area");
    playArea.classList.add("is-locked");
    stopAudio();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (state.mode === "practice") return answerPractice(result);

    if (result.chosen) result.chosen.classList.add("is-picked");
    playSound("tap");
    buddyReact("nod");
    recordAnswer(result);
    goToNextQuestion(NEXT_QUESTION_DELAY_MS);
  }

  /**
   * Ghi kết quả 1 câu (tính điểm). Câu sai: chụp lại câu hỏi có ❌ chỗ bé
   * chọn và ✅ đáp án đúng để xem lại ở màn Kết quả.
   * @param {{ correct: boolean, chosen?: HTMLElement | null, answer?: HTMLElement | null, explanation?: string }} result
   */
  function recordAnswer(result) {
    let snapshotHtml = "";
    if (!result.correct) {
      // gắn dấu tạm để ảnh chụp có ❌ / ✅, rồi gỡ ngay
      const playArea = findOne("#play-area");
      if (result.chosen) result.chosen.classList.add("review-chosen");
      if (result.answer) result.answer.classList.add("review-answer");
      snapshotHtml = playArea.innerHTML;
      if (result.chosen) result.chosen.classList.remove("review-chosen");
      if (result.answer) result.answer.classList.remove("review-answer");
    }
    state.answers.push({
      position: state.questionIndex,
      correct: result.correct,
      snapshotHtml: snapshotHtml,
      explanation: result.explanation || ""
    });
    const question = state.questions[state.questionIndex];
    if (question) updateWrongList(question.id, result.correct);
  }

  /** @param {number} delayMs */
  function goToNextQuestion(delayMs) {
    state.questionIndex++;
    const nextIndex = state.questionIndex;
    setTimeout(() => {
      // bé đã bấm quay lại giữa chừng → không vẽ câu mới nữa
      if (findOne("#screen-play").classList.contains("is-active") && state.questionIndex === nextIndex) {
        renderCurrentQuestion();
      }
    }, delayMs);
  }

  /* -------- Chế độ Luyện tập --------
     Đúng → khen + sang câu sau. Sai lần 1 → lựa chọn đó mờ đi, bé chọn lại.
     Sai lần 2 → hiện đáp án đúng + lời giải thích, bé bấm "Câu tiếp".
     Điểm chỉ tính câu đúng ngay lần đầu (sai lần đầu đã ghi là câu sai). */
  const PRACTICE_MAX_TRIES = 2;
  const PRACTICE_NEXT_DELAY_MS = 1300; // để bé kịp nghe lời khen

  /** @param {{ correct: boolean, chosen?: HTMLElement | null, answer?: HTMLElement | null, explanation?: string }} result */
  function answerPractice(result) {
    const playArea = findOne("#play-area");
    if (result.correct) {
      if (state.wrongTries === 0) recordAnswer(result);
      if (result.chosen) result.chosen.classList.add("is-correct");
      playSound("correct");
      buddyReact("happy", speakPraise("correct"));
      goToNextQuestion(PRACTICE_NEXT_DELAY_MS);
      return;
    }
    if (state.wrongTries === 0) recordAnswer(result);
    state.wrongTries++;
    playSound("wrong");
    const chosen = result.chosen;
    if (chosen) {
      chosen.classList.remove("is-wrong");
      void chosen.offsetWidth; // chạy lại hiệu ứng lắc
      chosen.classList.add("is-wrong");
    }
    if (state.wrongTries < PRACTICE_MAX_TRIES) {
      buddyReact("think", speakPraise("retry"));
      // nút bấm sai thì khoá lại; ô xếp chữ (spell) vẫn để bé sửa
      if (chosen && chosen.tagName === "BUTTON") /** @type {HTMLButtonElement} */ (chosen).disabled = true;
      const questionIndex = state.questionIndex;
      setTimeout(() => {
        if (state.questionIndex !== questionIndex) return;
        playArea.classList.remove("is-locked");
        state.questionAnswered = false;
      }, 500);
      return;
    }
    if (result.answer) result.answer.classList.add("is-correct");
    buddyReact("think", "Mình cùng xem nhé!");
    showPracticeFeedback(result.explanation || "");
  }

  /** Sai lần 2: lời giải thích + nút nghe + nút "Câu tiếp" @param {string} explanation */
  function showPracticeFeedback(explanation) {
    const box = findOne("#practice-feedback");
    box.innerHTML =
      '<div class="practice-feedback__why">💡 ' + (explanation || "Cùng xem đáp án đúng nhé!") + "</div>" +
      '<div class="practice-feedback__actions">' +
      '<button type="button" class="btn-secondary practice-feedback__listen" title="Nghe giải thích">🔊</button>' +
      '<button type="button" class="btn-primary practice-feedback__next">Câu tiếp ▶</button></div>';
    box.hidden = false;
    const whyText = spokenText(findOne(".practice-feedback__why", box));
    findOne(".practice-feedback__listen", box).addEventListener("click", () => speak(whyText, "vi-VN"));
    findOne(".practice-feedback__next", box).addEventListener("click", () => goToNextQuestion(0));
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function hidePracticeFeedback() {
    const box = findOne("#practice-feedback");
    box.hidden = true;
    box.innerHTML = "";
  }

  // Làm hết câu → nút "Nộp bài"
  function showSubmitPanel() {
    findOne("#btn-listen").onclick = null;
    const playArea = findOne("#play-area");
    playArea.innerHTML =
      '<div class="q-card submit-card">' +
      '<div class="submit-card__emoji">📝</div>' +
      '<div class="q-prompt">Bé đã làm xong ' + state.questions.length + " câu!</div>" +
      '<button class="btn-primary btn-submit" type="button">Nộp bài</button></div>';
    findOne(".btn-submit", playArea).addEventListener("click", showResults);
  }

  /* -------- Các kiểu hỏi Tiếng Anh --------
     Mỗi lựa chọn bấm 1 lần → answerQuestion(); câu sai kèm lời giải thích
     (tiếng Việt) do các hàm explain…() bên dưới viết. */

  // 2 từ khác (cùng chủ đề) làm lựa chọn sai
  /** @param {Item} item @param {number} count @returns {Item[]} */
  function wrongChoicesFor(item, count) {
    return shuffle(currentTopic().items.filter((other) => other.word !== item.word))
      .slice(0, count);
  }

  /**
   * Gắn sự kiện bấm cho các nút lựa chọn: đúng/sai + lời giải thích khi sai.
   * @template T
   * @param {HTMLElement[]} buttons @param {T[]} choices  cùng thứ tự với buttons
   * @param {(choice: T) => boolean} isCorrect @param {(choice: T) => string} explain
   */
  function wireChoiceButtons(buttons, choices, isCorrect, explain) {
    const answerButton = buttons[choices.findIndex(isCorrect)] || null;
    buttons.forEach((button, index) => button.addEventListener("click", () => {
      const correct = isCorrect(choices[index]);
      answerQuestion({
        correct: correct, chosen: button, answer: answerButton,
        explanation: correct ? "" : explain(choices[index])
      });
    }));
  }

  /* -------- Kiểu PICK-WORD: xem hình → chọn đúng từ -------- */
  /** @param {HTMLElement} playArea @param {Item} item */
  function renderPickWord(playArea, item) {
    const choices = shuffle([item].concat(wrongChoicesFor(item, 2)));

    const card = document.createElement("div");
    card.className = "q-card";
    card.innerHTML =
      '<div class="q-prompt">Từ nào đúng với hình?</div>' +
      '<div class="q-emoji">' + emojiHtml(item.emoji, item.image) + "</div>";

    const choiceList = document.createElement("div");
    choiceList.className = "match-options";
    const buttons = choices.map((choice) => {
      const choiceButton = document.createElement("button");
      choiceButton.className = "match-option";
      choiceButton.textContent = choice.word;
      choiceList.appendChild(choiceButton);
      return choiceButton;
    });
    wireChoiceButtons(buttons, choices, (choice) => choice.word === item.word,
      (choice) => explainPickWord(item, choice));

    card.appendChild(choiceList);
    playArea.appendChild(card);
  }

  /* -------- Kiểu PICK-IMAGE: nghe (listen) hoặc đọc (read) → chọn đúng hình -------- */
  /** @param {HTMLElement} playArea @param {Item} item
   *  @param {"listen" | "read"} mode  nghe đọc / đọc chữ */
  function renderPickImage(playArea, item, mode) {
    const choices = shuffle([item].concat(wrongChoicesFor(item, 2)));

    const card = document.createElement("div");
    card.className = "q-card";
    if (mode === "listen") {
      card.innerHTML =
        '<div class="q-prompt">Nghe và chọn hình đúng</div>' +
        '<button class="big-listen" type="button" title="Nghe lại">🔊</button>';
      findOne(".big-listen", card).addEventListener("click", () => speak(item.word));
    } else {
      card.innerHTML =
        '<div class="q-prompt">Hình nào là:</div>' +
        '<div class="q-word"></div>';
      findOne(".q-word", card).textContent = item.word;
    }

    const imageList = document.createElement("div");
    imageList.className = "pick-images";
    const buttons = choices.map((choice) => {
      const imageButton = document.createElement("button");
      imageButton.className = "pick-image";
      imageButton.title = choice.word;
      setEmoji(imageButton, choice.emoji, choice.image);
      imageList.appendChild(imageButton);
      return imageButton;
    });
    wireChoiceButtons(buttons, choices, (choice) => choice.word === item.word,
      (choice) => explainPickImage(item, choice, mode));

    card.appendChild(imageList);
    playArea.appendChild(card);
  }

  /* -------- Kiểu FILL-BLANK: chọn từ điền vào chỗ trống trong câu -------- */
  /** @param {HTMLElement} playArea @param {Item} item  hình minh hoạ
   *  @param {Sentence} sentence */
  function renderFillBlank(playArea, item, sentence) {
    const wrongWords = sentence.wrong || shuffle(currentTopic().items
      .map((other) => other.word).filter((word) => word !== sentence.answer)).slice(0, 2);
    const choices = shuffle([sentence.answer].concat(wrongWords));

    const card = document.createElement("div");
    card.className = "q-card";
    card.innerHTML =
      '<div class="q-prompt">Chọn từ điền vào chỗ trống</div>' +
      (item.emoji || item.image
        ? '<div class="q-emoji q-emoji--small">' + emojiHtml(item.emoji, item.image) + "</div>"
        : "");

    const [before, after] = sentence.text.split("___");
    const sentenceRow = document.createElement("div");
    sentenceRow.className = "fill-sentence";
    const blank = document.createElement("span");
    blank.className = "fill-sentence__blank";
    blank.textContent = "?";
    sentenceRow.append(before, blank, after);

    const choiceList = document.createElement("div");
    choiceList.className = "match-options";
    const buttons = choices.map((choice) => {
      const choiceButton = document.createElement("button");
      choiceButton.className = "match-option";
      choiceButton.textContent = choice;
      choiceList.appendChild(choiceButton);
      return choiceButton;
    });
    wireChoiceButtons(buttons, choices, (choice) => choice === sentence.answer,
      (choice) => explainFillBlank(sentence, item, choice));

    card.appendChild(sentenceRow);
    card.appendChild(choiceList);
    playArea.appendChild(card);
  }

  /* -------- Kiểu MISSING-LETTER: điền chữ còn thiếu -------- */
  /** @param {HTMLElement} playArea @param {Item} item */
  function renderMissingLetter(playArea, item) {
    const word = item.word.toLowerCase();
    const letterPositions = [...word].map((char, i) => (/[a-z]/.test(char) ? i : -1))
      .filter((i) => i >= 0);
    const hiddenPosition = letterPositions[Math.floor(Math.random() * letterPositions.length)];
    const hiddenLetter = word[hiddenPosition];
    const wrongLetters = shuffle(ALPHABET.filter((letter) => letter !== hiddenLetter)).slice(0, 2);
    const choices = shuffle([hiddenLetter].concat(wrongLetters));

    const card = document.createElement("div");
    card.className = "q-card";
    card.innerHTML =
      '<div class="q-prompt">Chữ nào còn thiếu?</div>' +
      '<div class="q-emoji">' + emojiHtml(item.emoji, item.image) + "</div>";

    const wordRow = document.createElement("div");
    wordRow.className = "missing-word";
    [...word].forEach((char, i) => {
      const box = document.createElement("span");
      box.className = "missing-word__char" +
        (i === hiddenPosition ? " is-blank" : "") + (char === " " ? " is-space" : "");
      box.textContent = i === hiddenPosition ? "?" : char;
      wordRow.appendChild(box);
    });

    const letterList = document.createElement("div");
    letterList.className = "spell-bank";
    const buttons = choices.map((letter) => {
      const tile = document.createElement("button");
      tile.className = "tile";
      tile.textContent = letter;
      letterList.appendChild(tile);
      return tile;
    });
    wireChoiceButtons(buttons, choices, (letter) => letter === hiddenLetter,
      (letter) => explainMissingLetter(item, hiddenPosition, letter));

    card.appendChild(wordRow);
    card.appendChild(letterList);
    playArea.appendChild(card);
  }

  /* -------- Kiểu JIGSAW: ghép mảnh tranh, xong thì chọn từ -------- */

  // Chọn lưới theo thứ tự câu ghép tranh trong lượt: câu ghép đầu tiên dùng
  // JIGSAW_GRIDS[0] (4 mảnh), câu ghép cuối dùng lưới cuối (20 mảnh), giữa chia đều.
  /** @returns {[number, number]} [số cột, số hàng] */
  function jigsawGridForCurrentQuestion() {
    const jigsawPositions = state.questions
      .map((question, position) => (question.type === "jigsaw" ? position : -1))
      .filter((position) => position >= 0);
    const jigsawCount = jigsawPositions.length;
    const ordinal = jigsawPositions.indexOf(state.questionIndex);
    const gridIndex = jigsawCount <= 1 ? 0 :
      Math.round(ordinal * (JIGSAW_GRIDS.length - 1) / (jigsawCount - 1));
    return JIGSAW_GRIDS[gridIndex];
  }

  // Một mảnh = khung nhỏ chỉ để lộ 1 phần của hình phóng to.
  // Mảnh số pieceIndex nằm ở cột (pieceIndex % columns), hàng (pieceIndex / columns).
  /** @param {Item} item @param {number} pieceIndex @param {number} columns
   *  @returns {HTMLButtonElement} */
  function makeJigsawPiece(item, pieceIndex, columns) {
    const piece = document.createElement("button");
    piece.className = "jig-piece";
    piece.dataset.pieceIndex = String(pieceIndex);
    piece.style.setProperty("--col", String(pieceIndex % columns));
    piece.style.setProperty("--row", String(Math.floor(pieceIndex / columns)));
    const art = document.createElement("span");
    art.className = "jig-art";
    setEmoji(art, item.emoji, item.image);
    piece.appendChild(art);
    return piece;
  }

  /** @param {HTMLElement} playArea @param {Item} item
   *  @param {() => void} onComplete  gọi khi ghép xong tranh */
  function renderJigsaw(playArea, item, onComplete) {
    const [columns, rows] = jigsawGridForCurrentQuestion();
    const pieceCount = columns * rows;
    let placedCount = 0;
    /** @type {HTMLElement | null} */
    let selectedPiece = null;

    const card = document.createElement("div");
    card.className = "q-card jigsaw";
    card.style.setProperty("--cols", String(columns));
    card.style.setProperty("--rows", String(rows));
    card.innerHTML = '<div class="q-prompt">Ghép tranh nào! 🧩</div>';

    // Bàn ghép: hình mờ phía sau + các ô trống
    const board = document.createElement("div");
    board.className = "jig-board";
    const ghostImage = document.createElement("span");
    ghostImage.className = "jig-art jig-ghost";
    setEmoji(ghostImage, item.emoji, item.image);
    board.appendChild(ghostImage);

    for (let slotIndex = 0; slotIndex < pieceCount; slotIndex++) {
      const slot = document.createElement("div");
      slot.className = "jig-slot";
      slot.dataset.slotIndex = String(slotIndex);
      slot.addEventListener("click", () => tryPlaceSelectedPiece(slot));
      board.appendChild(slot);
    }

    // Chữ hiện ra khi ghép xong
    const wordLabel = document.createElement("div");
    wordLabel.className = "jig-word";

    // Khay mảnh ghép (đã trộn)
    const tray = document.createElement("div");
    tray.className = "jig-tray";
    const pieceIndexes = [...Array(pieceCount).keys()]; // [0, 1, ..., pieceCount-1]
    shuffle(pieceIndexes).forEach((pieceIndex) => {
      const piece = makeJigsawPiece(item, pieceIndex, columns);
      piece.addEventListener("click", () => toggleSelectPiece(piece));
      tray.appendChild(piece);
    });

    // Chạm mảnh để chọn; chạm lại mảnh đang chọn để bỏ chọn
    /** @param {HTMLElement} piece */
    function toggleSelectPiece(piece) {
      if (piece.classList.contains("is-placed")) return;
      if (selectedPiece) selectedPiece.classList.remove("is-selected");
      selectedPiece = selectedPiece === piece ? null : piece;
      if (selectedPiece) selectedPiece.classList.add("is-selected");
    }

    /** @param {HTMLElement} slot */
    function tryPlaceSelectedPiece(slot) {
      if (!selectedPiece || slot.firstChild) return;
      const piece = selectedPiece;
      piece.classList.remove("is-selected");
      selectedPiece = null;
      if (piece.dataset.pieceIndex !== slot.dataset.slotIndex) {
        // sai chỗ: mảnh rung nhẹ rồi nằm lại trong khay
        slot.classList.add("is-wrong");
        piece.classList.add("is-wrong");
        setTimeout(() => {
          slot.classList.remove("is-wrong");
          piece.classList.remove("is-wrong");
        }, 350);
        return;
      }
      piece.classList.add("is-placed"); // (không dùng disabled: Chrome làm mờ emoji)
      slot.appendChild(piece);
      placedCount++;
      if (placedCount === pieceCount) finishJigsaw();
    }

    function finishJigsaw() {
      board.classList.add("is-done");
      tray.remove();
      wordLabel.textContent = item.word;
      speak(item.word);
      showToast("Giỏi quá! 🎉", "ok");
      setTimeout(onComplete, 1800);
    }

    card.appendChild(board);
    card.appendChild(wordLabel);
    card.appendChild(tray);
    playArea.appendChild(card);
  }

  /* -------- Kiểu SPELL: xếp chữ thành từ -------- */
  const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");

  /** @param {HTMLElement} playArea @param {Item} item */
  function renderSpell(playArea, item) {
    const targetWord = item.word.toLowerCase();
    const wordLetters = targetWord.split("");

    // Kho chữ = các chữ của từ + vài chữ ngẫu nhiên gây nhiễu
    const distractorCount = DISTRACTOR_COUNT_BY_LEVEL[state.levelKey] ?? 0;
    const letterPool = wordLetters.slice();
    for (let i = 0; i < distractorCount; i++) {
      letterPool.push(ALPHABET[Math.floor(Math.random() * ALPHABET.length)]);
    }

    const card = document.createElement("div");
    card.className = "q-card";
    card.innerHTML =
      '<div class="q-prompt">Xếp các chữ cái thành từ</div>' +
      '<div class="q-emoji">' + emojiHtml(item.emoji, item.image) + "</div>" +
      '<div class="q-hint">(' + (item.hint || "") + ")</div>";

    // Nút "Xong": hiện khi đã điền đủ ô — bé còn sửa được trước khi bấm
    const doneButton = document.createElement("button");
    doneButton.type = "button";
    doneButton.className = "btn-primary spell-done";
    doneButton.textContent = "Xong ✔";
    doneButton.hidden = true;

    // Hàng ô trống, số ô = số chữ cái của từ. Chạm ô đã có chữ để gỡ chữ ra.
    const slotRow = document.createElement("div");
    slotRow.className = "spell-slots";
    const refreshDoneButton = () => {
      doneButton.hidden = findAll(".slot", slotRow).some((slot) => !slot.dataset.letter);
    };
    wordLetters.forEach(() => {
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.addEventListener("click", () => { removeLetterFromSlot(slot); refreshDoneButton(); });
      slotRow.appendChild(slot);
    });

    // Kho chữ cái (đã trộn)
    const letterBank = document.createElement("div");
    letterBank.className = "spell-bank";
    shuffle(letterPool).forEach((letter) => {
      const tile = document.createElement("button");
      tile.className = "tile";
      tile.textContent = letter;
      tile.dataset.letter = letter;
      tile.addEventListener("click", () => { placeTileInNextSlot(tile, slotRow); refreshDoneButton(); });
      letterBank.appendChild(tile);
    });

    doneButton.addEventListener("click", () => {
      const spelledWord = findAll(".slot", slotRow).map((slot) => slot.dataset.letter).join("");
      const correct = spelledWord === targetWord;
      answerQuestion({
        correct: correct, chosen: slotRow, answer: null,
        explanation: correct ? "" : explainSpell(item, spelledWord)
      });
    });

    card.appendChild(slotRow);
    card.appendChild(letterBank);
    card.appendChild(doneButton);
    playArea.appendChild(card);
  }

  // Đưa chữ của tile vào ô trống đầu tiên; ô nhớ tileId để gỡ ra trả lại tile
  /** @param {HTMLElement} tile @param {HTMLElement} slotRow */
  function placeTileInNextSlot(tile, slotRow) {
    if (tile.classList.contains("is-used")) return;
    const firstEmptySlot = findAll(".slot", slotRow).find((slot) => !slot.dataset.letter);
    if (!firstEmptySlot) return;
    firstEmptySlot.textContent = tile.textContent;
    firstEmptySlot.dataset.letter = tile.textContent;
    firstEmptySlot.dataset.tileId = ensureTileId(tile);
    tile.classList.add("is-used");
  }

  let nextTileNumber = 0;
  /** @param {HTMLElement} tile @returns {string} */
  function ensureTileId(tile) {
    if (!tile.dataset.id) tile.dataset.id = "t" + nextTileNumber++;
    return tile.dataset.id;
  }

  /** @param {HTMLElement} slot */
  function removeLetterFromSlot(slot) {
    if (!slot.dataset.letter) return;
    const tileId = slot.dataset.tileId;
    const tile = tileId && findOne('.tile[data-id="' + tileId + '"]');
    if (tile) tile.classList.remove("is-used");
    slot.textContent = "";
    delete slot.dataset.letter;
    delete slot.dataset.tileId;
  }

  /* =======================================================================
     LỜI GIẢI THÍCH CÂU SAI — Tiếng Anh (viết bằng tiếng Việt, dạng HTML ngắn)
     ===================================================================== */
  /** @param {string} text @returns {string} */
  function escapeHtml(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  /** "<b>cat</b> (con mèo)" @param {Item} item */
  function wordAndMeaning(item) {
    return "<b>" + escapeHtml(item.word) + "</b>" + (item.hint ? " (" + escapeHtml(item.hint) + ")" : "");
  }
  /** Hình nhỏ chèn trong lời giải thích @param {Item} item */
  function smallPicture(item) {
    return item.emoji || item.image ? '<span class="why-pic">' + emojiHtml(item.emoji, item.image) + "</span>" : "";
  }
  /** Từ trong chủ đề đang học (để lấy nghĩa, hình) @param {string} word @returns {Item | null} */
  function findTopicItem(word) {
    const lower = String(word).toLowerCase();
    return currentTopic().items.find((item) => item.word.toLowerCase() === lower) || null;
  }
  /** "c – a – t" @param {string} word */
  function spelledOut(word) {
    return word.split("").filter((char) => char !== " ").join(" – ");
  }

  /** @param {Item} item @param {Item} chosen */
  function explainPickWord(item, chosen) {
    return "Hình " + smallPicture(item) + " là " + wordAndMeaning(item) + ". Bé chọn " + wordAndMeaning(chosen) +
      " — từ này ứng với hình " + smallPicture(chosen) + ".";
  }
  /** @param {Item} item @param {Item} chosen @param {"listen" | "read"} mode */
  function explainPickImage(item, chosen, mode) {
    return (mode === "listen" ? "Cô đọc “" : "Chữ “") + "<b>" + escapeHtml(item.word) + "</b>”" +
      (item.hint ? " nghĩa là " + escapeHtml(item.hint) : "") + " → phải chọn hình " + smallPicture(item) +
      ". Hình bé chọn " + smallPicture(chosen) + " là " + wordAndMeaning(chosen) + ".";
  }
  /** @param {Item} item @param {number} position  vị trí chữ bị ẩn @param {string} chosenLetter */
  function explainMissingLetter(item, position, chosenLetter) {
    const word = item.word.toLowerCase();
    const letterNumber = word.slice(0, position).replace(/[^a-z]/g, "").length + 1;
    const wrongWord = word.slice(0, position) + chosenLetter + word.slice(position + 1);
    return "Từ đúng là " + wordAndMeaning(item) + ", đánh vần: " + spelledOut(word) + ". Chữ còn thiếu (chữ thứ " +
      letterNumber + ") là <b>" + word[position] + "</b>. Bé chọn “" + chosenLetter + "” thì thành “" + escapeHtml(wrongWord) +
      "” — viết sai chính tả.";
  }
  /** @param {Item} item @param {string} spelledWord  từ bé xếp */
  function explainSpell(item, spelledWord) {
    const target = item.word.toLowerCase();
    const mistakes = [];
    target.split("").forEach((letter, i) => {
      if (spelledWord[i] !== letter && mistakes.length < 3) {
        mistakes.push("chữ thứ " + (i + 1) + " phải là “" + letter + "” (bé xếp “" + spelledWord[i] + "”)");
      }
    });
    return "Từ đúng là " + wordAndMeaning(item) + ", đánh vần: <b>" + spelledOut(target) + "</b>. Bé xếp thành “" +
      escapeHtml(spelledWord) + "”: " + mistakes.join("; ") + ".";
  }

  /** @param {Sentence} sentence @param {Item} item  hình minh hoạ @param {string} chosen */
  function explainFillBlank(sentence, item, chosen) {
    const [before, after] = sentence.text.split("___");
    const head = "Câu đúng: “" + escapeHtml(before) + "<b>" + escapeHtml(sentence.answer) + "</b>" + escapeHtml(after) + "”<br>";
    if (sentence.why) return head + escapeHtml(sentence.why);
    const grammar = explainGrammar(sentence, chosen);
    if (grammar) return head + grammar;
    const answerItem = findTopicItem(sentence.answer);
    const chosenItem = findTopicItem(chosen);
    return head + "Từ cần điền là " + (answerItem ? wordAndMeaning(answerItem) : "<b>" + escapeHtml(sentence.answer) + "</b>") +
      " — hợp với hình " + smallPicture(item) + " và nghĩa của câu. Bé chọn " +
      (chosenItem ? wordAndMeaning(chosenItem) : "“" + escapeHtml(chosen) + "”") + " thì câu thành “" +
      escapeHtml(before + chosen + after) + "” — không hợp nghĩa.";
  }

  /* -------- Giải thích NGỮ PHÁP cho câu điền từ (đoán theo dạng từ) --------
     Câu nào cần lời riêng thì ghi `why` cho câu đó trong data.js. */
  /** Ghi chú ngắn cho từ chức năng (viết thường) @type {Record<string, string>} */
  const WORD_NOTES = {
    am: "chỉ đi với I", is: "đi với he, she, it hoặc 1 người / 1 vật", are: "đi với you, we, they hoặc nhiều người / vật",
    was: "là quá khứ, đi với I, he, she, it hoặc 1 người / vật", were: "là quá khứ, đi với you, we, they hoặc nhiều người / vật",
    be: "là động từ nguyên mẫu, dùng sau will, can, should…",
    do: "là trợ động từ thì hiện tại, đi với I, you, we, they", does: "là trợ động từ thì hiện tại, đi với he, she, it",
    did: "là trợ động từ thì quá khứ (chuyện đã xảy ra)", "don't": "= do not, phủ định với I, you, we, they",
    "doesn't": "= does not, phủ định với he, she, it", "isn't": "= is not", "aren't": "= are not",
    "am not": "= không phải là (đi với I)", will: "nói về tương lai (sẽ)",
    can: "nghĩa là có thể / biết làm", "can't": "= cannot, nghĩa là không thể / không biết làm", cans: "sai — “can” không bao giờ thêm s",
    should: "nghĩa là nên", shoulds: "sai — “should” không bao giờ thêm s",
    "it's": "= It is (đó là / nó là)", "i'm": "= I am (tôi là)", "you're": "= You are (bạn là)",
    "they're": "= They are (họ là / chúng là)", "he's": "= He is (anh ấy là)", "she's": "= She is (cô ấy là)",
    he: "nghĩa là anh ấy (đứng làm chủ ngữ)", his: "nghĩa là của anh ấy", her: "nghĩa là của cô ấy", she: "nghĩa là cô ấy",
    it: "nghĩa là nó (1 vật)", they: "nghĩa là họ / chúng (nhiều người, nhiều vật)", its: "nghĩa là của nó",
    a: "dùng trước danh từ số ít bắt đầu bằng phụ âm (a pen)",
    an: "dùng trước danh từ số ít bắt đầu bằng nguyên âm a, e, i, o, u (an apple)", some: "nghĩa là một vài (đi với số nhiều)",
    because: "nghĩa là bởi vì (nêu lý do)", and: "nghĩa là và (nối hai ý giống nhau)", but: "nghĩa là nhưng (nối hai ý trái ngược)",
    so: "nghĩa là vì vậy (nêu kết quả)", by: "nghĩa là bằng (phương tiện: by bus, by bike)", on: "nghĩa là trên / vào (on Monday)",
    at: "nghĩa là ở / vào lúc (at school, at 7 o'clock)", in: "nghĩa là trong / vào (in May, in the room)", of: "nghĩa là của",
    to: "nghĩa là đến / tới", for: "nghĩa là cho / dành cho",
    much: "How much? = bao nhiêu (giá tiền, thứ không đếm được)", many: "How many? = bao nhiêu (thứ đếm được)",
    old: "How old? = bao nhiêu tuổi", often: "How often? = bao lâu một lần",
    please: "nghĩa là làm ơn (khi nhờ, khi mời)", thanks: "nghĩa là cảm ơn", yes: "nghĩa là có / vâng", no: "nghĩa là không",
    matter: "What's the matter? = Có chuyện gì vậy?", match: "nghĩa là trận đấu"
  };
  /** Động từ bất quy tắc: quá khứ → nguyên mẫu @type {Record<string, string>} */
  const IRREGULAR_PAST = {
    went: "go", ran: "run", sang: "sing", saw: "see", bought: "buy", had: "have", ate: "eat", swam: "swim", came: "come",
    made: "make", took: "take", wrote: "write", drank: "drink", flew: "fly", drew: "draw", got: "get", gave: "give", met: "meet",
    rode: "ride", sat: "sit", slept: "sleep", told: "tell", won: "win", did: "do", was: "be", were: "be"
  };
  const MODALS_BEFORE_BASE = ["can", "can't", "should", "will", "won't", "would", "to", "let's", "do", "does", "did",
    "don't", "doesn't", "didn't", "must", "please", "could"];
  /** Trợ động từ gần chỗ trống (trong 3 từ đứng trước): "can", "will" ('ll)… @param {string} before */
  function nearestAux(before) {
    const words = before.trim().split(/\s+/).slice(-3).reverse().map((word) => word.toLowerCase().replace(/[^a-z']/g, ""));
    for (const word of words) {
      if (MODALS_BEFORE_BASE.includes(word)) return word;
      if (/'ll$/.test(word)) return "will ('ll)";
      if (/'d$/.test(word)) return "would ('d)";
    }
    return "";
  }
  const BE_FORMS = ["am", "is", "are", "was", "were", "'m", "'s", "'re", "i'm", "he's", "she's", "it's", "we're", "they're", "you're"];
  const TIME_MARKER = /\b(yesterday|last (?:night|weekend|week|month|year|summer|sunday|monday|saturday)|\w+ ago|tomorrow|next (?:weekend|week|month|year|summer|sunday|monday|saturday|tet)|now|at the moment|every (?:day|morning|week)|usually|always|often|sometimes|look!|listen!)/i;

  /** Chủ ngữ của chỗ trống: từ ngay trước, hoặc (câu hỏi đảo) cụm ngay sau
   *  @param {string} before @param {string} after @returns {string} */
  function guessSubject(before, after) {
    // bỏ qua trạng từ đứng giữa chủ ngữ và chỗ trống: "It often ___"
    const words = before.trim().split(/\s+/).filter(Boolean)
      .filter((word, i, all) => i < all.length - 1 || !/^(often|usually|always|sometimes|never|also|really)$/i.test(word));
    const previous = (words[words.length - 1] || "").toLowerCase().replace(/[^a-z']/g, "");
    const isQuestionStart = !before.trim() || /[?.!,]\s*$/.test(before) ||
      ["what", "when", "where", "who", "how", "why", "which", "whose"].includes(previous) ||
      /\b(what|which|whose|how) \w+\s*$/i.test(before);   // What colour ___ it? / How much ___ the…?
    let subject;
    if (isQuestionStart) {
      // cụm ngay sau chỗ trống, tới dấu câu; bỏ động từ cuối (doing, do, like…)
      const next = (after.split(/[?.!,]/)[0] || "").trim().split(/\s+/).filter(Boolean)
        .map((word) => word.replace(/[^A-Za-z'-]/g, "")).slice(0, 3);
      while (next.length > 1 && /(ing|^do|^like|^live|^work|^go|^have)$/i.test(next[next.length - 1])) next.pop();
      const determiners = ["my", "your", "his", "her", "our", "their", "the", "this", "that", "these", "those", "a", "an"];
      subject = determiners.includes((next[0] || "").toLowerCase()) ? next.join(" ") : next[0] || "";
    } else if (/\band\s+\S+\s*$/i.test(before)) {
      subject = words.slice(-3).join(" ");
    } else {
      subject = words[words.length - 1] || "";
    }
    // "There is / are…": số ít hay số nhiều theo danh từ phía sau
    if (subject.toLowerCase() === "there") {
      const rest = (isQuestionStart ? after.trim().split(/\s+/).slice(1) : after.trim().split(/\s+/))
        .join(" ").split(/[?.!,]|\b(?:near|in|on|at|for|behind|next)\b/)[0].trim().split(/\s+/).slice(0, 3).join(" ");
      return "There … " + rest;
    }
    return subject;
  }
  /** "I" | "third" (he/she/it/1 vật) | "plural" (you/we/they/nhiều) @param {string} subject */
  function subjectKind(subject) {
    const lower = subject.toLowerCase();
    if (lower.startsWith("there … ")) {
      const noun = lower.slice(8);
      return /^(two|three|four|five|six|seven|eight|nine|ten|some|many|lots)\b/.test(noun) ||
        (/s$/.test(noun.split(" ").pop() || "") && !/^(a|an|one)\b/.test(noun)) ? "plural" : "third";
    }
    if (lower === "i") return "I";
    if (/\band\b/.test(lower)) return "plural";
    if (["you", "we", "they", "these", "those"].includes(lower) || /^(these|those|my|your|our|their|the) \w+s$/.test(lower)) return "plural";
    const lastWord = lower.split(" ").pop() || "";
    if (/s$/.test(lastWord) && !["his", "this", "bus", "class", "is", "its", "it's", "glass", "dress"].includes(lastWord) &&
        !/'s$/.test(lastWord)) return "plural";
    return "third";
  }
  /** @param {string} subject */
  function subjectNote(subject) {
    const kind = subjectKind(subject);
    if (subject.startsWith("There … ")) {
      return "Câu “There is / There are”: nhìn danh từ phía sau “" + escapeHtml(subject.slice(8)) + "” — " +
        (kind === "plural" ? "nhiều cái (số nhiều)" : "1 cái (số ít)");
    }
    return "Chủ ngữ là “" + escapeHtml(subject) + "”" + (kind === "I" ? "" : kind === "third"
      ? " (ngôi thứ ba số ít: he, she, it, 1 người / 1 vật)" : " (you, we, they hoặc nhiều người / vật)");
  }

  /** Dạng của 1 từ: gốc + dạng (base, s, ing, past, future, noun-plural…) @param {string} word */
  function wordForm(word) {
    const lower = word.toLowerCase();
    if (lower.startsWith("will ")) return { stem: lower.slice(5), form: "future" };
    if (lower.startsWith("a ") || lower.startsWith("an ")) return { stem: lower.replace(/^an? /, ""), form: "single" };
    if (IRREGULAR_PAST[lower]) return { stem: IRREGULAR_PAST[lower], form: "past" };
    if (lower === "has") return { stem: "have", form: "s" };
    if (lower === "does") return { stem: "do", form: "s" };
    if (lower.length > 4 && lower.endsWith("ing")) return { stem: lower.slice(0, -3), form: "ing" };
    if (lower.length > 3 && lower.endsWith("ed")) return { stem: lower.slice(0, -2), form: "past" };
    if (lower.length > 3 && /(ches|shes|sses|xes|oes)$/.test(lower)) return { stem: lower.slice(0, -2), form: "s" };
    if (lower.length > 2 && lower.endsWith("s") && !lower.endsWith("ss")) return { stem: lower.slice(0, -1), form: "s" };
    return { stem: lower, form: "base" };
  }
  /** Hai từ cùng gốc (play / plays / playing / played) @param {string} first @param {string} second */
  function sameStem(first, second) {
    const a = wordForm(first).stem;
    const b = wordForm(second).stem;
    const shorter = a.length <= b.length ? a : b;
    const longer = a.length <= b.length ? b : a;
    return shorter.length >= 2 && longer.startsWith(shorter.replace(/e$/, "")) && longer.length - shorter.length <= 2;
  }
  /** @type {Record<string, string>} */
  const FORM_NOTES = {
    base: "là động từ nguyên mẫu (không thêm gì)",
    s: "là động từ thêm s/es — chỉ dùng ở thì hiện tại khi chủ ngữ là he, she, it hoặc 1 người / vật",
    ing: "là dạng V-ing — dùng sau am / is / are (đang làm) hoặc sau like, love",
    past: "là thì quá khứ — chỉ dùng cho chuyện đã xảy ra",
    future: "là thì tương lai (sẽ làm)"
  };

  /** Lời giải thích ngữ pháp; "" nếu câu không phải dạng ngữ pháp quen thuộc
   *  @param {Sentence} sentence @param {string} chosen @returns {string} */
  function explainGrammar(sentence, chosen) {
    const answer = sentence.answer;
    const lowerAnswer = answer.toLowerCase();
    const lowerChosen = chosen.toLowerCase();
    const [before, after] = sentence.text.split("___");
    const previous = (before.trim().split(/\s+/).pop() || "").toLowerCase();
    const marker = (sentence.text.match(TIME_MARKER) || [""])[0];
    const markerText = marker ? " (có “" + escapeHtml(marker) + "”)" : "";
    const subject = guessSubject(before, after);
    const chosenNote = " Bé chọn “" + escapeHtml(chosen) + "”: ";
    /** @param {string} word */
    const noteFor = (word) => WORD_NOTES[word.toLowerCase()] || (sameStem(word, answer) ? FORM_NOTES[wordForm(word).form] : "");

    // 1) danh từ số ít / số nhiều: dog – dogs – a dog
    const nounChoices = [chosen].concat(sentence.wrong || []);
    if (nounChoices.some((word) => /^an? /i.test(word)) && sameStem(answer, chosen)) {
      const plural = wordForm(answer).form === "s";
      return (plural ? "Câu nói về nhiều cái (số nhiều) nên danh từ thêm s/es: <b>" + escapeHtml(answer) + "</b>."
        : "Câu nói về 1 cái (số ít) nên dùng <b>" + escapeHtml(answer) + "</b>.") + chosenNote +
        (/^an? /i.test(chosen) ? "“" + escapeHtml(chosen) + "” chỉ 1 cái." : wordForm(chosen).form === "s" ? "đó là số nhiều." : "đó là số ít.");
    }
    // 2) to be / trợ động từ / động từ khuyết thiếu
    if (["am", "is", "are"].includes(lowerAnswer)) {
      return subjectNote(subject) + " nên dùng <b>" + answer + "</b>. (I → am; he, she, it, 1 người / vật → is; you, we, they, " +
        "nhiều người / vật → are.)" + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    if (["was", "were"].includes(lowerAnswer)) {
      return "Câu nói về chuyện đã qua" + markerText + " nên dùng was / were. " + subjectNote(subject) + " → <b>" + answer +
        "</b>. (I, he, she, it → was; you, we, they → were.)" + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    if (["do", "does"].includes(lowerAnswer)) {
      return "Câu hỏi / phủ định ở thì hiện tại đơn. " + subjectNote(subject) + " → <b>" + answer + "</b>. (I, you, we, they → do; " +
        "he, she, it → does.)" + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    if (lowerAnswer === "did") {
      return "Câu hỏi về chuyện đã xảy ra" + markerText + " nên dùng <b>did</b> (với mọi chủ ngữ)." + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    if (lowerAnswer === "will") {
      return "Câu nói về tương lai" + markerText + " → <b>will</b> + động từ nguyên mẫu." + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    if (lowerAnswer === "can" || lowerAnswer === "can't") {
      return (/\bcan you\b/i.test(sentence.text) && previous === "i"
        ? "Câu hỏi “Can you…?” thì trả lời “Yes, I can.” hoặc “No, I can't.” → <b>" + answer + "</b>."
        : "<b>" + answer + "</b> " + WORD_NOTES[lowerAnswer] + ", theo sau là động từ nguyên mẫu; can không bao giờ thêm s.") +
        chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    if (lowerAnswer === "should") {
      return "<b>should</b> nghĩa là nên, theo sau là động từ nguyên mẫu; should không bao giờ thêm s." + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    if (lowerAnswer === "don't") {
      return "Phủ định thì hiện tại. " + subjectNote(subject) + " → <b>don't</b> + động từ nguyên mẫu." + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    if (lowerAnswer === "be") {
      return "Sau “" + (nearestAux(before) || "will, to, can") + "” động từ phải ở dạng nguyên mẫu → <b>be</b> " +
        "(am / is / are chỉ dùng khi không có will, to, can… đứng trước)." + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    // 3) sở hữu cách: Mai's = của Mai
    if (/'s$/.test(answer) && /^[A-Z]/.test(answer) && !WORD_NOTES[lowerAnswer]) {
      return "Câu hỏi “Whose…?” (của ai?) nên trả lời bằng tên + 's: <b>" + escapeHtml(answer) + "</b> = của " +
        escapeHtml(answer.slice(0, -2)) + "." + chosenNote + (lowerChosen === lowerAnswer.replace("'", "")
          ? "viết thiếu dấu ' nên sai." : "chỉ là tên người, thiếu 's nên không có nghĩa “của ai”.");
    }
    // 4) từ chức năng (it / its, his / her, because, by…)
    if (WORD_NOTES[lowerAnswer] && WORD_NOTES[lowerChosen] && !["can", "should"].includes(lowerAnswer)) {
      return functionWordReason(answer) + chosenNote + WORD_NOTES[lowerChosen] + ".";
    }
    // 5) các dạng của 1 động từ: play / plays / playing / played / will play
    if (sameStem(answer, chosen) && lowerAnswer !== lowerChosen) {
      const form = wordForm(answer);
      let reason;
      const shownPrevious = escapeHtml(before.trim().split(/\s+/).pop() || "");
      const aux = nearestAux(before);
      const bold = "<b>" + escapeHtml(answer) + "</b>";
      if (form.form === "ing") {
        reason = BE_FORMS.includes(previous) || /'(m|s|re)$/.test(previous)
          ? "Sau “" + shownPrevious + "” (am / is / are) là động từ thêm -ing — hành động đang diễn ra: " + bold
          : "Sau “" + shownPrevious + "” dùng động từ thêm -ing: " + bold;
      } else if (form.form === "past") {
        reason = "Câu kể chuyện đã xảy ra" + markerText + " nên động từ ở thì quá khứ: " + form.stem + " → " + bold +
          (IRREGULAR_PAST[lowerAnswer] ? " (động từ bất quy tắc, phải học thuộc)" : " (thêm -ed)");
      } else if (form.form === "s") {
        reason = "Thì hiện tại đơn" + markerText + ". " + subjectNote(subject) + " nên động từ thêm s/es: " + form.stem + " → " + bold;
      } else if (aux) {
        reason = "Sau “" + aux + "” động từ giữ nguyên mẫu (không thêm s, -ing, -ed): " + bold;
      } else {
        reason = subjectNote(subject) + " nên động từ giữ nguyên mẫu: " + bold;
      }
      return reason + "." + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    // 6) a / an
    if (lowerAnswer === "a" || lowerAnswer === "an") {
      const next = (after.trim().split(/\s+/)[0] || "").replace(/[^A-Za-z'-]/g, "");
      return "Từ đứng sau là “" + escapeHtml(next) + "”, bắt đầu bằng " + (lowerAnswer === "an" ? "nguyên âm" : "phụ âm") +
        " “" + escapeHtml(next.charAt(0)) + "” → dùng <b>" + answer + "</b>." + chosenNote + (noteFor(chosen) || "không hợp") + ".";
    }
    // 7) từ chức năng khác (bé chọn 1 từ không có trong bảng ghi chú)
    if (WORD_NOTES[lowerAnswer]) {
      return functionWordReason(answer) + chosenNote + (noteFor(chosen) || "không hợp với câu này") + ".";
    }
    return "";
  }
  /** "<b>much</b>: How much? = bao nhiêu… — hợp với câu này." @param {string} word */
  function functionWordReason(word) {
    const meaning = WORD_NOTES[word.toLowerCase()];
    return "<b>" + escapeHtml(word) + "</b>" + (meaning.startsWith("=") ? " " : ": ") + meaning + " — hợp với câu này.";
  }

  /* =======================================================================
     MÀN 5 — Kết quả bộ đề (sau khi Nộp bài)
     ===================================================================== */
  function showResults() {
    const total = state.answers.length;
    const correctCount = state.answers.filter((answer) => answer.correct).length;
    const earnedStars = starsForScore(correctCount, total);
    /** @type {string[]} */
    let newStickers = [];
    if (!state.isReview) {
      // nhãn dán: mỗi mốc ⭐⭐ / ⭐⭐⭐ bộ đề này lần đầu đạt được → 1 nhãn
      const previousBest = getSetScores(state.levelKey, state.topicKey)[state.setIndex];
      const previousStars = previousBest === undefined ? 0 : starsForScore(previousBest, total);
      const milestones = [2, 3].filter((level) => previousStars < level && earnedStars >= level).length;
      newStickers = awardStickers(milestones);
      saveStarsIfBetter(state.levelKey, state.topicKey, earnedStars);
      saveSetScoreIfBetter(state.setIndex, correctCount);
    }
    state.setsDoneThisVisit[state.profileId] = (state.setsDoneThisVisit[state.profileId] || 0) + 1;
    const needsRest = state.setsDoneThisVisit[state.profileId] % REST_EVERY_SETS === 0;

    findOne("#result-title").textContent = currentTopic().label + " · " +
      (state.isReview ? "Ôn câu sai" : "Bộ đề " + (state.setIndex + 1));
    findOne("#result-score").textContent = correctCount + "/" + total;
    findOne("#reward-stars").textContent = starsToText(earnedStars);
    findOne("#result-message").textContent = correctCount === total ? "Giỏi quá! Bé làm đúng hết! 🎉"
      : correctCount / total >= 0.7 ? "Tốt lắm! Xem lại các câu sai bên dưới nhé 👍"
      : "Cố lên nhé! Cùng xem lại các câu sai 💪";

    const review = findOne("#result-review");
    review.innerHTML = "";
    state.answers.filter((answer) => !answer.correct).forEach((answer) => {
      const block = document.createElement("div");
      block.className = "review-item";
      block.innerHTML =
        '<div class="review-item__head"><span>❌ Câu ' + (answer.position + 1) + "</span>" +
        '<button class="review-item__listen" type="button" title="Nghe giải thích">🔊</button></div>' +
        '<div class="review-item__question play-area">' + answer.snapshotHtml + "</div>" +
        '<div class="review-item__legend"><span class="legend legend--chosen">Bé chọn</span>' +
        '<span class="legend legend--answer">Đáp án đúng</span></div>' +
        '<div class="review-item__why">💡 ' + answer.explanation + "</div>";
      const whyText = spokenText(findOne(".review-item__why", block));
      findOne(".review-item__listen", block).addEventListener("click", () => speak(whyText, "vi-VN"));
      review.appendChild(block);
    });

    renderResultExtras(earnedStars, newStickers, needsRest);
    findOne("#btn-next-set").hidden = state.isReview || state.setIndex + 1 >= state.sets.length;
    showScreen("reward");
    playSound(earnedStars === 3 ? "fanfare" : "cheer");
    if (earnedStars >= 2) launchConfetti();
    setTimeout(() => speakPraise("result" + earnedStars), 700);
    if (needsRest) setTimeout(() => speak(REST_PHRASE, "vi-VN", "assets/audio/vi/praise/" + audioFileName(REST_PHRASE) + ".mp3"), 3200);
  }

  /* Sau mỗi REST_EVERY_SETS bộ đề (tính từ lúc mở game) nhắc bé nghỉ mắt */
  const REST_EVERY_SETS = 3;
  const REST_PHRASE = "Hôm nay bé học giỏi lắm! Mình nghỉ cho mắt một chút nhé!";
  /** @type {Record<number, string>} */
  const BUDDY_RESULT_LINES = {
    3: "Bé giỏi quá! Tớ cũng học được hết rồi, cảm ơn bé!",
    2: "Cảm ơn bé! Tớ học thêm được nhiều điều lắm.",
    1: "Mình cùng xem lại các câu sai nhé. Lần sau tớ với bé sẽ giỏi hơn!"
  };

  /** Màn Kết quả: bạn đồng hành nói, nhãn dán mới, nhắc nghỉ mắt, thử thách cùng bố mẹ
   *  @param {number} earnedStars @param {string[]} newStickers @param {boolean} needsRest */
  function renderResultExtras(earnedStars, newStickers, needsRest) {
    const extras = findOne("#result-extras");
    extras.innerHTML = "";
    const profile = getProfile(state.profileId);
    if (profile) {
      const buddyLine = document.createElement("div");
      buddyLine.className = "result-buddy";
      buddyLine.innerHTML = '<span class="result-buddy__face"><span class="result-buddy__avatar"></span>' +
        '<span class="result-buddy__bee"></span></span><span class="result-buddy__text"></span>';
      setEmoji(findOne(".result-buddy__avatar", buddyLine), profile.avatar);
      if (buddy3d) {
        // Bé Ong bay sang màn Kết quả, mừng theo số sao (máy không có 3D: giữ hình đại diện)
        const beeBox = findOne(".result-buddy__bee", buddyLine);
        const beeMood = earnedStars === 3 ? "celebrate" : earnedStars === 2 ? "happy" : "wave";
        buddy3d.mount(beeBox).then((ready) => {
          findOne(".result-buddy__face", buddyLine).classList.toggle("is-3d", ready);
          if (ready) setTimeout(() => buddy3d.react(beeMood), 500);
        });
        beeBox.addEventListener("click", () => buddy3d.react("wave"));
      }
      findOne(".result-buddy__text", buddyLine).textContent = BUDDY_RESULT_LINES[earnedStars] || BUDDY_RESULT_LINES[1];
      extras.appendChild(buddyLine);
    }
    if (newStickers.length) {
      const stickerBox = document.createElement("div");
      stickerBox.className = "result-card result-card--sticker";
      stickerBox.innerHTML = '<div class="result-card__title">' + emojiHtml("🎁") + " Bé nhận được nhãn dán mới!</div>" +
        // thẻ úp mặt "?" rồi lật ra nhãn dán (CSS 3D, thẻ sau lật trễ hơn thẻ trước)
        '<div class="result-stickers">' + newStickers.map((emoji, index) =>
          '<span class="result-sticker" style="--flip-delay: ' + (0.6 + index * 0.5) + 's"><span class="result-sticker__card">' +
          '<span class="result-sticker__back">?</span><span class="result-sticker__front">' + emojiHtml(emoji) + "</span></span></span>").join("") + "</div>" +
        '<button type="button" class="btn-secondary result-card__btn">📒 Xem bộ sưu tập</button>';
      findOne(".result-card__btn", stickerBox).addEventListener("click", renderAlbum);
      extras.appendChild(stickerBox);
    }
    if (needsRest) {
      const rest = document.createElement("div");
      rest.className = "result-card result-card--rest";
      rest.textContent = "😴 " + REST_PHRASE + " Nhìn ra xa, chớp mắt vài lần rồi hãy học tiếp.";
      extras.appendChild(rest);
    }
    const challenge = state.isReview ? "" : pickChallenge();
    if (challenge) {
      const box = document.createElement("div");
      box.className = "result-card result-card--challenge";
      box.innerHTML = '<div class="result-card__title">' + emojiHtml("🏠") + " Thử thách cùng bố mẹ</div>" +
        '<div class="result-card__text"></div>' +
        '<button type="button" class="btn-secondary result-card__btn" title="Nghe">🔊</button>';
      findOne(".result-card__text", box).textContent = challenge;
      findOne(".result-card__btn", box).addEventListener("click", () => speak(challenge, "vi-VN"));
      extras.appendChild(box);
    }
  }

  /* =======================================================================
     Điều hướng chung (nút có thuộc tính data-go="<màn>")
     ===================================================================== */
  function wireNavigation() {
    document.addEventListener("click", (event) => {
      const navButton = /** @type {HTMLElement | null} */ (
        /** @type {Element} */ (event.target).closest("[data-go]"));
      if (!navButton) return;
      const destination = navButton.dataset.go;
      if (destination === "profiles") renderProfiles();
      else if (destination === "subjects") renderSubjects();
      else if (destination === "levels") renderLevels();
      else if (destination === "topics") openLevel(state.levelKey);
      else if (destination === "sets") openTopic(state.topicKey);
    });

    findOne("#btn-replay").addEventListener("click", () => state.isReview ? startReview() : startSet(state.setIndex));
    findOne("#btn-album").addEventListener("click", renderAlbum);
    findAll(".mode-btn").forEach((button) =>
      button.addEventListener("click", () => setPracticeMode(button.dataset.mode)));
    findOne("#btn-next-set").addEventListener("click", () => startSet(state.setIndex + 1));
    findOne("#profile-form").addEventListener("submit", submitProfileForm);
    findOne("#btn-delete-profile").addEventListener("click", deleteProfile);
  }

  // Sao kiểu cũ (trước khi có hồ sơ bé: "stars:<levelKey>:<topicKey>") — bỏ đi
  function removeLegacyStarKeys() {
    Object.keys(localStorage)
      .filter((storageKey) => storageKey.startsWith("stars:") && storageKey.split(":").length === 3)
      .forEach((storageKey) => localStorage.removeItem(storageKey));
  }

  /** Ký hiệu đơn vị → chữ để đọc to @type {Record<string, string>} */
  const UNIT_WORDS = {
    "km²": "ki-lô-mét vuông", "m²": "mét vuông", "dm²": "đề-xi-mét vuông", "cm²": "xăng-ti-mét vuông",
    "mm²": "mi-li-mét vuông", "ha": "héc-ta", "cm³": "xăng-ti-mét khối", "dm³": "đề-xi-mét khối", "m³": "mét khối",
    "km": "ki-lô-mét", "dm": "đề-xi-mét", "cm": "xăng-ti-mét", "mm": "mi-li-mét", "m": "mét",
    "kg": "ki-lô-gam", "g": "gam", "ml": "mi-li-lít", "l": "lít"
  };
  /** Chữ để đọc to lời giải thích: phân số đọc "3 phần 4", số thập phân "2 phẩy 45", ký hiệu đọc thành chữ
   *  @param {HTMLElement} box @returns {string} */
  function spokenText(box) {
    const copy = /** @type {HTMLElement} */ (box.cloneNode(true));
    copy.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    copy.querySelectorAll(".frac").forEach((fraction) => {
      const parts = fraction.querySelectorAll(".frac__n, .frac__d");
      fraction.replaceWith(" " + (parts[0] ? parts[0].textContent : "") + " phần " + (parts[1] ? parts[1].textContent : "") + " ");
    });
    return (copy.textContent || "").replace("💡", "")
      .replace(/(\d)[\s\u00a0](?=\d{3}\b)/g, "$1")            // 35 742 → 35742
      .replace(/(\d),(\d)/g, "$1 phẩy $2").replace(/(\d)\/(\d)/g, "$1 phần $2")
      .replace(/ × /g, " nhân ").replace(/ : /g, " chia ").replace(/ − /g, " trừ ").replace(/ \+ /g, " cộng ")
      .replace(/ = /g, " bằng ").replace(/ → /g, ", ").replace(/°C/g, " độ C").replace(/°/g, " độ")
      .replace(/(\d) (km²|m²|dm²|cm²|mm²|ha|cm³|dm³|m³|km|dm|cm|mm|m|kg|g|ml|l)(?![\wÀ-ỹ²³])/g,
        (_match, digit, unit) => digit + " " + UNIT_WORDS[unit])
      .replace(/\s+([.,:;)])/g, "$1").replace(/\s{2,}/g, " ").trim();
  }

  /* ---------- Khởi động ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    // "mồi" giọng đọc: một số trình duyệt cần nạp danh sách giọng lần đầu
    if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
    removeLegacyStarKeys();
    wireNavigation();
    renderProfiles();
  });

})();
