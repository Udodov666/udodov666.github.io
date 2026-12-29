// Lolz — новое меню и редактор фото 1.1.1, локальная версия для Thread Lab.
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // lab/ui.js
  function showTip(el) {
    if (!el.isConnected) return;
    const [text, kbd] = el.dataset.tip.split("|");
    tip.innerHTML = esc(text) + (kbd ? `<kbd>${esc(kbd)}</kbd>` : "");
    document.body.append(tip);
    const r = el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const below = el.dataset.tipPos === "bottom";
    let top = below ? r.bottom + 8 : r.top - t.height - 8;
    if (top < 6) top = r.bottom + 8;
    if (top + t.height > innerHeight - 6) top = r.top - t.height - 8;
    let left = r.left + r.width / 2 - t.width / 2;
    if (el.dataset.tipPos === "right") {
      left = r.right + 10;
      top = r.top + r.height / 2 - t.height / 2;
    }
    tip.style.left = `${clamp(left, 6, innerWidth - t.width - 6)}px`;
    tip.style.top = `${top}px`;
    requestAnimationFrame(() => tip.classList.add("is-on"));
  }
  function hideTip() {
    clearTimeout(tipTimer);
    if (tip.classList.contains("is-on")) tipWarm = Date.now();
    tip.classList.remove("is-on");
    tipFor = null;
  }
  function toast(text, action, ms = 3600) {
    toastEl?.remove();
    clearTimeout(toastTimer);
    const el = document.createElement("div");
    el.className = `ztoast lzl lzl-keep${action ? "" : " is-plain"}`;
    el.setAttribute("role", "status");
    el.innerHTML = `<span>${esc(text)}</span>${action ? `<button class="z-btn is-sm" type="button">${esc(action.label)}</button>` : ""}`;
    if (action) el.querySelector("button").addEventListener("click", () => {
      action.run();
      hide();
    });
    document.body.append(el);
    toastEl = el;
    requestAnimationFrame(() => el.classList.add("is-in"));
    const hide = () => {
      el.classList.remove("is-in");
      setTimeout(() => el.remove(), 250);
    };
    toastTimer = setTimeout(hide, ms);
    return hide;
  }
  function confirmBox({ title, text, ok = "Выйти", cancel = "Остаться", danger = true }) {
    return new Promise((resolve) => {
      const wrap = document.createElement("div");
      wrap.className = "zc lzl lzl-keep";
      wrap.innerHTML = `<div class="zc-back"></div><div class="zc-card" role="alertdialog" aria-modal="true"><b>${esc(title)}</b>${text ? `<p>${esc(text)}</p>` : ""}<div class="zc-foot"><button class="z-btn" data-r="0" type="button">${esc(cancel)}</button><button class="z-btn ${danger ? "is-danger-fill" : "is-primary"}" data-r="1" type="button">${esc(ok)}</button></div></div>`;
      document.body.append(wrap);
      requestAnimationFrame(() => wrap.classList.add("is-in"));
      const done = (v) => {
        wrap.classList.remove("is-in");
        setTimeout(() => wrap.remove(), 180);
        removeEventListener("keydown", onKey, true);
        resolve(v);
      };
      const onKey = (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          e.preventDefault();
          done(false);
        }
        if (e.key === "Enter") {
          e.stopPropagation();
          e.preventDefault();
          done(true);
        }
      };
      addEventListener("keydown", onKey, true);
      wrap.addEventListener("click", (e) => {
        const b = e.target.closest("[data-r]");
        if (b) done(b.dataset.r === "1");
        else if (e.target.classList.contains("zc-back")) done(false);
      });
      wrap.querySelector('[data-r="0"]').focus();
    });
  }
  function sliderHtml({ key, min, max, step = 1, value, unit = "", center = false, label }) {
    return `<div class="z-slider">${label ? `<span class="z-slider-l">${esc(label)}</span>` : ""}<input type="range" class="${center ? "is-center" : ""}" data-in="${key}" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${esc(label || key)}"><output data-out="${key}">${fmt(value, unit)}</output></div>`;
  }
  function fmt(v, unit) {
    const n = Number(v);
    const s = unit === "°" ? `${n > 0 ? "+" : ""}${Math.round(n * 10) / 10}` : `${Math.round(n)}`;
    return `${s}${unit}`;
  }
  function paintSlider(input) {
    const min = Number(input.min), max = Number(input.max), v = Number(input.value);
    const p = (v - min) / (max - min) * 100;
    if (input.classList.contains("is-center")) {
      const z = (0 - min) / (max - min) * 100;
      input.style.setProperty("--a", `${Math.min(p, z)}%`);
      input.style.setProperty("--p", `${Math.max(p, z)}%`);
    } else {
      input.style.setProperty("--a", "0%");
      input.style.setProperty("--p", `${p}%`);
    }
  }
  function paintSliders(root) {
    $$("input[type=range]", root).forEach(paintSlider);
  }
  function swatchesHtml(key, current2, { custom = true } = {}) {
    const cur = String(current2 || "").toLowerCase();
    const known = PALETTE.some(([c]) => c === cur);
    return `<div class="z-swatches" role="radiogroup">${PALETTE.map(([c, n, ck]) => `<button type="button" class="z-sw${c === cur ? " is-on" : ""}" style="--c:${c};--ck:${ck}" data-act="color" data-key="${key}" data-arg="${c}" aria-label="${n}"></button>`).join("")}${custom ? `<label class="z-sw is-pick${!known ? " is-on" : ""}" data-tip="Свой цвет" style="--ck:#fff"><input type="color" data-in="color:${key}" value="${known ? "#8b6cf0" : cur || "#8b6cf0"}" aria-label="Свой цвет"></label>` : ""}</div>`;
  }
  var $$, clamp, esc, fa, isMac, MOD, tip, tipTimer, tipFor, tipWarm, toastEl, toastTimer, PALETTE;
  var init_ui = __esm({
    "lab/ui.js"() {
      $$ = (s, r = document) => [...r.querySelectorAll(s)];
      clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
      fa = (name, style = "far") => `<i class="${style} fa-${name}" aria-hidden="true"></i>`;
      isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
      MOD = isMac ? "⌘" : "Ctrl";
      tip = document.createElement("div");
      tip.className = "z-tipbox";
      tipTimer = 0;
      tipFor = null;
      tipWarm = 0;
      document.addEventListener("mouseover", (event) => {
        const el = event.target.closest?.("[data-tip]");
        if (el === tipFor) return;
        hideTip();
        if (!el || matchMedia("(hover: none)").matches) return;
        tipFor = el;
        tipTimer = setTimeout(() => showTip(el), Date.now() - tipWarm < 700 ? 0 : 380);
      });
      document.addEventListener("pointerdown", hideTip, true);
      addEventListener("scroll", hideTip, true);
      toastEl = null;
      toastTimer = 0;
      PALETTE = [
        ["#ffffff", "Белый", "#111615"],
        ["#111615", "Чёрный", "#fff"],
        ["#ea4c4c", "Красный", "#fff"],
        ["#e68c17", "Оранжевый", "#fff"],
        ["#f2c94c", "Жёлтый", "#111615"],
        ["#00ba78", "Зелёный", "#fff"],
        ["#2394bc", "Синий", "#fff"]
      ];
    }
  });

  // userscript/tui-cdn.js
  function require_tui_image_editor() {
    const editor = window.tui?.ImageEditor;
    if (typeof editor !== "function") throw new Error("TUI Image Editor не загрузился");
    return editor;
  }
  var init_tui_cdn = __esm({
    "userscript/tui-cdn.js"() {
    }
  });

  // lab/host.js
  var host, host_default;
  var init_host = __esm({
    "lab/host.js"() {
      host = new Proxy({}, {
        get(_target, key) {
          const source = window.__LZLAB_HOST || window.__lolzDemo;
          const value = source?.[key];
          return typeof value === "function" ? value.bind(source) : value;
        },
        set(_target, key, value) {
          const source = window.__LZLAB_HOST || window.__lolzDemo;
          if (source) source[key] = value;
          return true;
        }
      });
      host_default = host;
    }
  });

  // lab/editor.js
  var editor_exports = {};
  __export(editor_exports, {
    TOOLS: () => TOOLS,
    openLabEditor: () => openLabEditor
  });
  function starPath(cx, cy, R, r) {
    let d = "";
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 ? r : R;
      d += `${i ? "L" : "M"}${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)} `;
    }
    return `${d}Z`;
  }
  function patchBlur(fabric) {
    const proto = fabric?.Image?.filters?.Blur?.prototype;
    if (!proto || proto.lzNativeBlur) return;
    proto.applyTo2d = function applyNativeBlur(options) {
      const image = options.imageData;
      const strength = Math.abs(Number(this.blur) || 0);
      if (!strength || !image.width || !image.height) return;
      const radius = Math.max(0.5, image.width * strength * 0.12);
      const pad = Math.ceil(radius * 3);
      const width = image.width + pad * 2;
      const height = image.height + pad * 2;
      const resources = options.filterBackend.resources;
      const layers = resources.lzNativeBlur || (resources.lzNativeBlur = Array.from({ length: 4 }, () => fabric.util.createCanvasElement()));
      const [source, padded, result, small] = layers;
      const context = (canvas, w, h) => {
        if (canvas.width !== w) canvas.width = w;
        if (canvas.height !== h) canvas.height = h;
        const ctx2 = canvas.getContext("2d");
        ctx2.clearRect(0, 0, w, h);
        ctx2.imageSmoothingEnabled = true;
        ctx2.imageSmoothingQuality = "high";
        return ctx2;
      };
      context(source, image.width, image.height).putImageData(image, 0, 0);
      const edge = context(padded, width, height);
      edge.imageSmoothingEnabled = false;
      const xs = [[0, 1, 0, pad], [0, image.width, pad, image.width], [image.width - 1, 1, pad + image.width, pad]];
      const ys = [[0, 1, 0, pad], [0, image.height, pad, image.height], [image.height - 1, 1, pad + image.height, pad]];
      for (const [sx, sw, dx, dw] of xs) {
        for (const [sy, sh, dy, dh] of ys) edge.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
      }
      const ctx = context(result, width, height);
      let native = false;
      if ("filter" in ctx) {
        ctx.filter = `blur(${radius}px)`;
        native = ctx.filter !== "none";
      }
      if (native) {
        ctx.drawImage(padded, 0, 0);
        ctx.filter = "none";
      } else {
        const scale = Math.max(2, radius * 2);
        const low = context(small, Math.max(1, Math.round(width / scale)), Math.max(1, Math.round(height / scale)));
        for (let pass = 0; pass < 2; pass += 1) {
          low.clearRect(0, 0, small.width, small.height);
          low.drawImage(pass ? result : padded, 0, 0, small.width, small.height);
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(small, 0, 0, width, height);
        }
      }
      options.imageData = ctx.getImageData(pad, pad, image.width, image.height);
    };
    Object.defineProperty(proto, "lzNativeBlur", { value: true });
  }
  function openLabEditor(img, opts = {}) {
    current?.destroy(true);
    current = new LabEditor(img, opts);
    window.__lzlEd = current;
    return current;
  }
  function hexA(hex, a) {
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || "");
    if (!m) return hex;
    return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})`;
  }
  function textBg(color) {
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color || "");
    if (!m) return "rgba(17,22,21,.78)";
    const l = (0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16)) / 255;
    return l > 0.6 ? "rgba(17,22,21,.78)" : "rgba(255,255,255,.88)";
  }
  async function makeThumbs(src) {
    const out = {};
    try {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.src = src;
      await im.decode();
      const W = 132;
      const H = 96;
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      const dw = im.naturalWidth * s;
      const dh = im.naturalHeight * s;
      for (const [k, , , css] of PRESETS) {
        const c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        const ctx = c.getContext("2d");
        if (css && !css.startsWith("tint:")) ctx.filter = css;
        ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
        ctx.filter = "none";
        if (css.startsWith("tint:")) {
          ctx.fillStyle = css.slice(5);
          ctx.fillRect(0, 0, W, H);
        }
        out[k] = c.toDataURL("image/jpeg", 0.82);
      }
    } catch {
    }
    return out;
  }
  var TOOLS, RATIOS, ratioIcon, PRESETS, ADJ, STICKERS, SELECTION, editorFabric, Engine, current, LabEditor;
  var init_editor = __esm({
    "lab/editor.js"() {
      init_tui_cdn();
      init_ui();
      init_host();
      TOOLS = {
        select: { n: "Выбор", i: "mouse-pointer", k: "V" },
        crop: { n: "Обрезка", i: "crop-alt", k: "C" },
        rotate: { n: "Поворот", i: "sync-alt", k: "R" },
        resize: { n: "Размер", i: "expand-alt", k: "I" },
        draw: { n: "Рисунок", i: "pen", k: "B" },
        shape: { n: "Фигуры", i: "shapes", k: "U" },
        text: { n: "Текст", i: "text", k: "T" },
        sticker: { n: "Значки", i: "star", k: "K" },
        redact: { n: "Скрыть", i: "eye-slash", k: "H" },
        filter: { n: "Фильтры", i: "magic", k: "F" }
      };
      RATIOS = [
        ["free", "Свободно", null],
        ["orig", "Исходные", "orig"],
        ["1:1", "1:1", 1],
        ["4:3", "4:3", 4 / 3],
        ["3:2", "3:2", 3 / 2],
        ["16:9", "16:9", 16 / 9],
        ["9:16", "9:16", 9 / 16]
      ];
      ratioIcon = (r) => {
        if (r === null) return '<span class="z-ratio" style="--w:12px;--h:12px;opacity:.9"></span>'.replace('z-ratio"', 'z-ratio is-free"');
        const v = r === "orig" ? 1.5 : r;
        const w = v >= 1 ? 13 : Math.round(13 * v);
        const h = v >= 1 ? Math.round(13 / v) : 13;
        return `<span class="z-ratio" style="--w:${w}px;--h:${h}px"></span>`;
      };
      PRESETS = [
        ["none", "Оригинал", null, ""],
        ["mono", "Ч/Б", ["Grayscale", {}], "grayscale(1)"],
        ["sepia", "Сепия", ["Sepia", {}], "sepia(.9)"],
        ["vintage", "Винтаж", ["vintage", {}], "sepia(.45) contrast(1.15) saturate(1.25) hue-rotate(-12deg)"],
        ["vivid", "Сочно", ["Vibrance", { vibrance: 0.6 }], "saturate(1.6) contrast(1.04)"],
        ["cold", "Холод", ["blendColor", { color: "#2394bc", mode: "tint", alpha: 0.22 }], "tint:rgba(35,148,188,.22)"],
        ["warm", "Тепло", ["blendColor", { color: "#e68c17", mode: "tint", alpha: 0.2 }], "tint:rgba(230,140,23,.2)"]
      ];
      ADJ = [
        ["brightness", "Яркость", "Brightness", (v) => ({ brightness: v / 100 * 0.45 }), (f) => Math.round(f.brightness / 0.45 * 100), -100],
        ["contrast", "Контраст", "Contrast", (v) => ({ contrast: v / 100 * 0.5 }), (f) => Math.round(f.contrast / 0.5 * 100), -100],
        ["saturation", "Насыщенность", "Saturation", (v) => ({ saturation: v / 100 }), (f) => Math.round(f.saturation * 100), -100],
        ["blur", "Размытие", "Blur", (v) => ({ blur: v / 100 * 0.4 }), (f) => Math.round(f.blur / 0.4 * 100), 0]
      ];
      STICKERS = [
        ["arrow", "Стрелка", "M40,12V0l24,24L40,48V36H0V12h40z", "0 -8 64 64"],
        ["lz-cursor", "Курсор", "M14 2 L14 54 L26 43 L34 61 L43 57 L35 40 L52 40 Z", "0 0 64 64"],
        ["lz-check", "Галочка", "M4 34 L13 25 L25 37 L51 10 L60 19 L25 55 Z", "0 0 64 64"],
        ["lz-cross", "Крестик", "M12 3 L32 23 L52 3 L61 12 L41 32 L61 52 L52 61 L32 41 L12 61 L3 52 L23 32 L3 12 Z", "0 0 64 64"],
        ["lz-star", "Звезда", starPath(32, 33, 31, 13), "0 0 64 64"],
        ["lz-heart", "Сердце", "M32 58 L8 34 C0 26 2 12 13 8 C21 5 28 9 32 15 C36 9 43 5 51 8 C62 12 64 26 56 34 Z", "0 0 64 64"],
        ["lz-bubble", "Реплика", "M9 5 H55 Q62 5 62 12 V39 Q62 46 55 46 H29 L14 59 V46 H9 Q2 46 2 39 V12 Q2 5 9 5 Z", "0 0 64 64"],
        ["lz-pin", "Метка", "M32 2 C18 2 8 12 8 26 C8 42 32 62 32 62 C32 62 56 42 56 26 C56 12 46 2 32 2 Z", "0 0 64 64"]
      ];
      SELECTION = { cornerStyle: "circle", cornerSize: 14, cornerColor: "#ffffff", cornerStrokeColor: "#228e5d", transparentCorners: false, borderColor: "#00ba78", lineWidth: 2, rotatingPointOffset: 34, borderScaleFactor: 2, padding: 4 };
      editorFabric = null;
      Engine = class {
        constructor(el) {
          const IE = require_tui_image_editor();
          editorFabric ||= window.fabric;
          patchBlur(editorFabric);
          this.ed = new IE(el, { cssMaxWidth: 800, cssMaxHeight: 600, usageStatistics: false, selectionStyle: SELECTION });
          this.g = this.ed._graphics;
          const copyObject = this.g._copyFabricObject.bind(this.g);
          this.g._copyFabricObject = async (object) => {
            const copy = await copyObject(object);
            if (object.lzRedact) Object.assign(copy, { lzRedact: true, lzRedactMode: object.lzRedactMode, lzRedactStrength: object.lzRedactStrength });
            return copy;
          };
          this.g.adjustCanvasDimensionBase = function adjustBase(img = null) {
            const o = img || this.canvasImage;
            if (!o) return;
            const r = o.getBoundingRect(true, true);
            const max = this._calcMaxDimension(r.width, r.height);
            this.setCanvasCssDimension({ width: "100%", height: "100%", "max-width": `${max.width}px`, "max-height": `${max.height}px` });
            this.setCanvasBackstoreDimension({ width: r.width, height: r.height });
            this._canvas.centerObject(o);
          };
          this.g.adjustCanvasDimension = function adjustKeepScale() {
            this.adjustCanvasDimensionBase(this.canvasImage);
          };
          this.q = Promise.resolve();
          this.zoomLevel = 1;
          try {
            document.removeEventListener("keydown", this.ed._handlers.keydown);
          } catch {
          }
          const paths = {};
          STICKERS.forEach(([k, , d]) => {
            if (k.startsWith("lz-")) paths[k] = d;
          });
          this.ed.registerIcons(paths);
          try {
            this.g.setCropSelectionStyle({ cornerStyle: "circle", cornerSize: 16, cornerColor: "#ffffff", cornerStrokeColor: "#228e5d", transparentCorners: false, borderColor: "#ffffff", lineWidth: 2 });
          } catch {
          }
        }
        run(fn) {
          const p = this.q.then(fn);
          this.q = p.catch(() => {
          });
          return p;
        }
        get canvas() {
          return this.g.getCanvas();
        }
        toBlob(options = {}) {
          return new Promise((resolve, reject) => {
            const canvas = this.canvas;
            const cropper = this.g.getComponent("CROPPER");
            const multiplier = (options.multiplier || 1) * (options.enableRetinaScaling ? canvas.getRetinaScaling() : 1);
            const { viewportTransform, width, height, interactive, enableRetinaScaling, contextTop } = canvas;
            let output;
            try {
              cropper.changeVisibility(false);
              output = canvas.toCanvasElement(multiplier, options);
            } finally {
              Object.assign(canvas, { viewportTransform, width, height, interactive, enableRetinaScaling, contextTop });
              canvas.calcViewportBoundaries();
              cropper.changeVisibility(true);
            }
            output.toBlob((blob) => {
              if (blob) resolve(blob);
              else reject(new Error("Не удалось создать изображение"));
            }, `image/${options.format || "png"}`, options.quality || 1);
          });
        }
        dims() {
          const c = this.canvas;
          return { w: Math.round(c.getWidth()), h: Math.round(c.getHeight()) };
        }
        async load(url, name) {
          await this.ed.loadImageFromURL(url, name || "image");
          this.ed.clearUndoStack();
          this.ed.clearRedoStack();
        }
        fit(w, h) {
          if (w < 40 || h < 40) return;
          try {
            this.g.setCssMaxDimension({ width: Math.floor(w), height: Math.floor(h) });
            this.g.adjustCanvasDimensionBase();
          } catch {
          }
        }
        cssWidth() {
          const el = this.g.getCanvasElement();
          return el ? el.getBoundingClientRect().width : 0;
        }
        get dirty() {
          return !this.ed.isEmptyUndoStack();
        }
        angle() {
          return Math.round((this.g.getCanvasImage()?.angle || 0) * 10) / 10;
        }
        filters() {
          return (this.g.getCanvasImage()?.filters || []).filter(Boolean);
        }
        active() {
          const o = this.canvas.getActiveObject();
          if (!o || o.type === "cropzone") return null;
          return o;
        }
        idOf(o) {
          try {
            return this.g.getObjectId(o);
          } catch {
            return null;
          }
        }
      };
      current = null;
      LabEditor = class {
        constructor(img, opts = {}) {
          this.img = img || null;
          this.opts = opts;
          this.src = opts.src || (img ? host_default.tuiSourceFor(img) : "");
          this.name = opts.name || (img?.dataset?.key || "image.png").split("/").pop();
          const W0 = img?.naturalWidth || 1200;
          this.S = {
            tool: null,
            tab: "frame",
            crop: { ratio: "free" },
            draw: { mode: "brush", color: "#ea4c4c", width: Math.max(4, Math.round(W0 / 220)) },
            shape: { type: "rect", style: "stroke", color: "#ea4c4c", width: Math.max(4, Math.round(W0 / 260)) },
            text: { color: "#ffffff", size: Math.max(20, Math.round(W0 / 26)), bold: true, bg: false },
            sticker: { color: "#00ba78" },
            redact: { mode: "pixel", strength: 50 },
            filter: { preset: "none", tab: "presets", adj: { brightness: 0, contrast: 0, saturation: 0, blur: 0 }, param: "brightness" },
            resize: { w: 0, h: 0, lock: true },
            lastMark: "draw"
          };
          this.build();
          this.boot();
        }
        /* ---------------- DOM ---------------- */
        build() {
          const root = document.createElement("div");
          root.className = "ze ze--focus lzl lzl-keep";
          root.setAttribute("role", "dialog");
          root.setAttribute("aria-modal", "true");
          root.setAttribute("aria-label", "Редактор фото");
          const undo = `<button type="button" class="z-ib" data-act="undo" data-tip="Отменить|${MOD} Z" disabled>${fa("undo")}</button><button type="button" class="z-ib" data-act="redo" data-tip="Повторить|${MOD} ⇧ Z" disabled>${fa("redo")}</button>`;
          const compare = `<button type="button" class="z-ib" data-act="compare" data-tip="Удерживайте, чтобы сравнить" data-ref="compareBtn">${fa("eye")}</button>`;
          const hand = `<button type="button" class="z-ib" data-act="hand" data-tip="Перемещать фото|Пробел" data-ref="handBtn" hidden>${fa("hand-paper")}</button>`;
          const stage = `<main class="ze-stage" data-ref="stage"><div class="ze-canvas" data-ref="canvas"></div><div class="ze-compare" data-ref="compare" hidden><img alt="" src="${esc(this.src)}"><span>Оригинал</span></div><div class="ze-loading" data-ref="loading"><span class="ze-spin"></span>Открываем фото…</div></main>`;
          const toolBtn = (k) => {
            const t = TOOLS[k];
            return `<button type="button" class="ze-dtool" data-act="tool" data-arg="${k}" data-tip="${t.n}${t.k ? `|${t.k}` : ""}">${fa(t.i)}<span>${t.n}</span></button>`;
          };
          root.innerHTML = `
      <header class="ze-ftop">
        <button type="button" class="z-btn is-ghost ze-close" data-act="close">${fa("times")}Отмена</button>
        <div class="ze-ftop-c">${undo}${compare}${hand}</div>
        <button type="button" class="z-btn is-primary" data-act="save">Готово</button>
      </header>
      ${stage}
      <div class="ze-fbottom">
        <div class="ze-strip" data-ref="panel"></div>
        <nav class="ze-dock" aria-label="Инструменты">${["crop", "rotate", "draw", "text", "shape", "sticker", "redact", "filter", "resize"].map((k) => toolBtn(k)).join("")}</nav>
      </div>
      <div class="ze-objbar" data-ref="objbar" hidden></div>`;
          this.root = root;
          this.ref = (n) => root.querySelector(`[data-ref="${n}"]`);
          document.body.append(root);
          document.documentElement.classList.add("lztps-opened");
          requestAnimationFrame(() => root.classList.add("is-in"));
          root.addEventListener("click", (e) => this.onClick(e));
          root.addEventListener("input", (e) => this.onInput(e, false));
          root.addEventListener("change", (e) => this.onInput(e, true));
          root.addEventListener("pointerdown", (e) => this.onPointerDown(e));
          root.addEventListener("wheel", (e) => this.onWheel(e), { passive: false });
          this.keyHandler = (e) => this.onKey(e);
          this.keyUpHandler = (e) => this.onKeyUp(e);
          addEventListener("keydown", this.keyHandler, true);
          addEventListener("keyup", this.keyUpHandler, true);
          this.ro = new ResizeObserver(() => this.fit());
          this.ro.observe(this.ref("stage"));
        }
        async boot() {
          try {
            this.E = new Engine(this.ref("canvas"));
            this.fit();
            const resolveSource = host_default.resolveSource;
            const releaseSource = host_default.releaseSource;
            if (resolveSource) {
              this.src = await resolveSource(this.src);
              const src = this.src;
              this.releaseResolvedSource = () => releaseSource?.(src);
            }
            if (this.closed) {
              this.releaseSource();
              return;
            }
            this.ref("compare").querySelector("img").src = this.src;
            if (document.fonts?.load) await Promise.all([document.fonts.load("20px Inter", "Текст"), document.fonts.load("20px Inter", "Text")]);
            await this.E.load(this.src, this.name);
            if (this.closed) return;
            this.orig = this.E.dims();
            this.fit();
            this.ref("loading").hidden = true;
            this.bindEngine();
            this.thumbs = await makeThumbs(this.src);
            if (this.closed) return;
            this.setTool(this.S.tool, true);
            this.sync();
          } catch (error) {
            if (this.closed) return;
            if (localStorage.lzlabDebug === "1") console.error(error);
            const onError = this.opts.onError;
            this.destroy(true, !onError);
            if (onError) onError(error);
            else toast(`Не удалось открыть редактор: ${error.message}`);
          }
        }
        bindEngine() {
          const { ed } = this.E;
          const c = this.E.canvas;
          ed.on("undoStackChanged", () => this.onHistory());
          ed.on("redoStackChanged", () => this.onHistory());
          ed.on("addText", (pos) => this.addTextAt(pos.originPosition));
          ed.on("objectActivated", () => this.onSelect());
          c.on("selection:created", () => this.onSelect());
          c.on("selection:updated", () => this.onSelect());
          c.on("selection:cleared", () => this.onSelect());
          c.on("object:moving", () => this.placeObjbar());
          c.on("object:scaling", () => {
            this.placeObjbar();
            this.cropReadout();
          });
          c.on("object:modified", () => {
            this.placeObjbar();
            this.cropReadout();
          });
          c.on("mouse:up", () => this.cropReadout());
        }
        fit() {
          if (!this.E) return;
          const st = this.ref("stage");
          const pad = 28;
          this.E.fit(st.clientWidth - pad * 2, st.clientHeight - pad * 2);
          this.syncZoom();
          this.placeObjbar();
        }
        releaseSource() {
          const release = this.releaseResolvedSource;
          this.releaseResolvedSource = null;
          release?.();
        }
        destroy(force = false, cancel = true) {
          if (this.closed) return;
          this.ro?.disconnect();
          this.closed = true;
          clearTimeout(this.selT);
          clearTimeout(this.histT);
          clearTimeout(this.wheelT);
          this.releaseSource();
          removeEventListener("keydown", this.keyHandler, true);
          removeEventListener("keyup", this.keyUpHandler, true);
          hideTip();
          try {
            this.E?.ed.destroy();
          } catch {
          }
          this.root.classList.remove("is-in");
          const root = this.root;
          setTimeout(() => root.remove(), force ? 0 : 180);
          document.documentElement.classList.remove("lztps-opened");
          if (current === this) current = null;
          this.opts.onClose?.();
          if (cancel) this.opts.onCancel?.();
        }
        async close() {
          if (this.busy) return;
          if (this.E?.dirty) {
            const ok = await confirmBox({ title: "Выйти без сохранения?", text: "Изменения на фото пропадут.", ok: "Выйти", cancel: "Остаться" });
            if (!ok) return;
          }
          this.destroy();
        }
        async save() {
          if (this.busy || !this.E) return;
          const { ed } = this.E;
          this.busy = true;
          try {
            await this.E.q;
            if (this.closed) return;
            if (this.S.tool === "crop" && this.cropChanged()) await this.applyCrop(true);
          } catch (error) {
            this.busy = false;
            toast(`Не удалось сохранить: ${error.message}`);
            return;
          }
          if (!this.E.dirty && this.opts.onResult) {
            try {
              this.opts.onResult(ed.toDataURL({ format: "png" }));
            } catch {
              this.opts.onResult(null);
            }
            this.destroy(false, false);
            return;
          }
          if (!this.E.dirty) {
            this.destroy(false, false);
            return;
          }
          this.busy = true;
          try {
            ed.stopDrawingMode();
          } catch {
          }
          try {
            ed.discardSelection();
          } catch {
          }
          try {
            ed.resetZoom();
          } catch {
          }
          const jpeg = !this.opts.onResult && /\.jpe?g$/i.test(this.name);
          if (this.opts.onResult) {
            let dataUrl;
            try {
              dataUrl = ed.toDataURL({ format: "png", quality: 0.92 });
            } catch (error) {
              toast(`Не удалось сохранить: ${error.message}`);
              this.busy = false;
              return;
            }
            this.opts.onResult(dataUrl);
            this.destroy(false, false);
            return;
          }
          const target = this.img;
          const outW = this.E.dims().w;
          const base = this.name.replace(/\.[^.]+$/, "");
          let file;
          try {
            const blob = await this.E.toBlob({ format: jpeg ? "jpeg" : "png", quality: 0.92 });
            file = new File([blob], `${base}-edited.${jpeg ? "jpg" : "png"}`, { type: jpeg ? "image/jpeg" : "image/png" });
          } catch (error) {
            toast(`Не удалось сохранить: ${error.message}`);
            this.busy = false;
            return;
          }
          if (this.opts.onFile) {
            this.opts.onFile(file);
            this.destroy(false, false);
            return;
          }
          const uploadEdited = host_default.uploadEdited;
          if (uploadEdited) {
            this.destroy(false, false);
            try {
              await uploadEdited(file, target, { outW });
            } catch {
            }
            return;
          }
          this.destroy(false, false);
          host_default.showUploadMask("Сохранение изображения...");
          try {
            const result = await host_default.uploadFile(file, (p) => {
              host_default.uploadText.textContent = `Сохранение изображения: ${Math.round(p * 100)}%`;
            });
            if (!target?.isConnected) return;
            host_default.bind?.(target);
            host_default.beforeChange?.(target);
            target.src = result.url;
            target.removeAttribute("srcset");
            target.dataset.key = result.key;
            delete target.dataset.blobId;
            target.style.height = "";
            const shown = parseFloat(target.style.width) || target.getBoundingClientRect().width;
            if (shown && outW < shown) target.style.width = `${outW}px`;
            host_default.scheduleDraft(target);
          } catch (error) {
            if (error.message !== "abort") toast(`Не удалось сохранить: ${error.message}`);
          } finally {
            host_default.hideUploadMask();
          }
        }
        /* ---------------- инструменты ---------------- */
        async setTool(tool, force = false) {
          const prev = this.S.tool;
          if (!force && prev === tool) tool = null;
          this.S.tool = tool;
          if (["draw", "shape", "text", "sticker", "select"].includes(tool)) this.S.lastMark = tool;
          const { ed } = this.E;
          try {
            ed.stopDrawingMode();
          } catch {
          }
          if (tool !== "crop" && tool !== "redact" && tool !== "shape") {
            try {
              ed.discardSelection();
            } catch {
            }
          }
          if (["crop", "rotate", "resize"].includes(tool)) this.zoomTo(1);
          if (tool === "crop") this.startCrop();
          if (tool === "draw") this.startDraw();
          if (tool === "shape") this.startShape();
          if (tool === "text") ed.startDrawingMode("TEXT");
          if (tool === "redact") this.startRedact();
          if (tool === "resize") {
            const d = this.E.dims();
            this.S.resize.w = d.w;
            this.S.resize.h = d.h;
          }
          this.renderTools();
          this.renderPanel();
          this.syncZoom();
        }
        startCrop() {
          const { ed } = this.E;
          ed.startDrawingMode("CROPPER");
          this.setRatio(this.S.crop.ratio);
        }
        setRatio(key) {
          this.S.crop.ratio = key;
          const { ed, g } = this.E;
          const d = this.E.dims();
          const r = RATIOS.find(([k]) => k === key)?.[2];
          try {
            if (ed.getDrawingMode() !== "CROPPER") ed.startDrawingMode("CROPPER");
            ed.setCropzoneRect(r === null || r === "orig" ? d.w / d.h : r);
            if (r === null) {
              const cz = g.getComponent("CROPPER")._cropzone;
              cz.set({ presetRatio: null });
            }
          } catch (error) {
            if (localStorage.lzlabDebug === "1") console.warn(error);
          }
          this.cropReadout();
        }
        cropChanged() {
          try {
            const rect = this.E.ed.getCropzoneRect();
            const d = this.E.dims();
            return rect && rect.width > 2 && (Math.abs(rect.width - d.w) > 2 || Math.abs(rect.height - d.h) > 2);
          } catch {
            return false;
          }
        }
        cropReadout() {
          if (this.S.tool !== "crop") return;
          const el = this.ref("cropSize") || this.root.querySelector('[data-ref="cropSize"]');
          if (!el) return;
          try {
            const r = this.E.ed.getCropzoneRect();
            if (r && r.width > 1) el.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
          } catch {
          }
        }
        async applyCrop(silent = false) {
          const { ed } = this.E;
          const rect = ed.getCropzoneRect();
          if (!rect || rect.width < 4 || rect.height < 4) return;
          if (!this.cropChanged()) {
            if (!silent) toast("Сдвиньте рамку, чтобы обрезать");
            return;
          }
          await this.E.run(() => ed.crop(rect));
          ed.stopDrawingMode();
          this.fit();
          this.S.crop.ratio = "free";
          if (!silent && this.S.tool === "crop") {
            this.startCrop();
            this.renderPanel();
          }
        }
        startDraw() {
          const { ed } = this.E;
          const s = this.S.draw;
          if (s.mode === "line" || s.mode === "arrow") {
            ed.startDrawingMode("LINE_DRAWING", { width: s.width, color: s.color, arrowType: s.mode === "arrow" ? { tail: "triangle" } : void 0 });
          } else {
            ed.startDrawingMode("FREE_DRAWING", { width: s.mode === "marker" ? s.width * 3 : s.width, color: s.mode === "marker" ? hexA(s.color, 0.42) : s.color });
          }
        }
        startShape() {
          const { ed } = this.E;
          const s = this.S.shape;
          ed.startDrawingMode("SHAPE");
          const style = s.style === "fill" ? { fill: s.color, stroke: "transparent", strokeWidth: 0 } : { fill: "transparent", stroke: s.color, strokeWidth: s.width };
          ed.setDrawingShape(s.type, { ...style, lzRedact: false, lzRedactMode: null, lzRedactStrength: null });
        }
        startRedact() {
          const { ed } = this.E;
          ed.startDrawingMode("SHAPE");
          ed.setDrawingShape("rect", this.redactStyle());
        }
        redactStyle() {
          const s = this.S.redact;
          const W = this.E.dims().w;
          const style = { stroke: "transparent", strokeWidth: 0, rx: 0, ry: 0, lzRedact: true, lzRedactMode: s.mode, lzRedactStrength: s.strength };
          if (s.mode === "fill") return { ...style, fill: "#111615" };
          if (s.mode === "blur") return { ...style, fill: { type: "filter", filter: [{ blur: 0.08 + s.strength / 100 * 0.5 }] } };
          return { ...style, fill: { type: "filter", filter: [{ pixelate: Math.max(4, Math.round(W * (4e-3 + s.strength / 100 * 0.028))) }] } };
        }
        async updateRedact() {
          const o = this.E.active();
          const style = this.redactStyle();
          this.startRedact();
          if (!o || o.type !== "rect" || this.objKind(o) !== "redact") return;
          const id = this.E.idOf(o);
          try {
            await this.E.run(async () => {
              await this.E.ed.changeShape(id, style);
              this.E.canvas.renderAll();
              this.renderObjbar();
            });
          } catch (error) {
            if (!this.closed) toast(`Не удалось изменить скрытие: ${error.message}`);
          }
        }
        readRedact(o) {
          if (this.objKind(o) !== "redact") return false;
          const mode = o.lzRedactMode;
          const strength = Number(o.lzRedactStrength);
          const s = this.S.redact;
          const changed = ["pixel", "blur", "fill"].includes(mode) && s.mode !== mode || Number.isFinite(strength) && s.strength !== clamp(strength, 10, 100);
          if (["pixel", "blur", "fill"].includes(mode)) s.mode = mode;
          if (Number.isFinite(strength)) s.strength = clamp(strength, 10, 100);
          return changed;
        }
        addTextAt(pos) {
          const s = this.S.text;
          const { ed, g } = this.E;
          this.E.run(() => ed.addText("Текст", {
            position: pos,
            styles: { fill: s.color, fontSize: s.size, fontWeight: s.bold ? "bold" : "normal", fontFamily: "Inter, -apple-system, Helvetica Neue, Arial, sans-serif", textBackgroundColor: s.bg ? textBg(s.color) : "" }
          })).then((res) => {
            const o = g.getObject(res.id);
            if (!o) return;
            this.E.canvas.setActiveObject(o);
            try {
              o.enterEditing();
              o.selectAll();
            } catch {
            }
            this.E.canvas.renderAll();
          }).catch(() => {
          });
        }
        addSticker(name) {
          const { ed, g } = this.E;
          const d = this.E.dims();
          const scale = Math.max(d.w, d.h) / 8 / 64;
          this.E.run(() => ed.addIcon(name, { fill: this.S.sticker.color, left: d.w / 2, top: d.h / 2, scaleX: scale, scaleY: scale })).then((res) => {
            const o = g.getObject(res.id);
            if (o) {
              this.E.canvas.setActiveObject(o);
              this.E.canvas.renderAll();
              this.onSelect();
            }
          }).catch(() => {
          });
        }
        async rotate(deg) {
          const wasCrop = this.S.tool === "crop";
          if (wasCrop) this.E.ed.stopDrawingMode();
          await this.E.run(() => this.E.ed.rotate(deg));
          this.fit();
          if (wasCrop) this.startCrop();
        }
        async flip(axis) {
          const wasCrop = this.S.tool === "crop";
          if (wasCrop) this.E.ed.stopDrawingMode();
          await this.E.run(() => axis === "x" ? this.E.ed.flipX() : this.E.ed.flipY());
          if (wasCrop) this.startCrop();
        }
        fineAngle(val, commit) {
          const { ed } = this.E;
          if (this.angleStart == null) {
            this.angleStart = this.E.angle();
            this.angleBase = Math.round(this.angleStart / 90) * 90;
          }
          const target = this.angleBase + Number(val);
          const wasCrop = this.S.tool === "crop";
          if (commit) {
            const start = this.angleStart;
            this.angleStart = null;
            if (wasCrop) ed.stopDrawingMode();
            this.E.run(async () => {
              await ed.setAngle(start, true);
              if (Math.abs(target - start) > 0.01) await ed.setAngle(target);
            }).then(() => {
              this.fit();
              if (wasCrop) this.startCrop();
            });
          } else {
            if (this.angleBusy) {
              this.anglePending = target;
              return;
            }
            this.angleBusy = true;
            const step = (t) => this.E.run(() => ed.setAngle(t, true)).finally(() => {
              this.fit();
              if (this.anglePending != null) {
                const n = this.anglePending;
                this.anglePending = null;
                step(n);
              } else this.angleBusy = false;
            });
            step(target);
          }
        }
        async doResize() {
          const { w, h } = this.S.resize;
          const d = this.E.dims();
          if (!w || !h || w === d.w && h === d.h) {
            toast("Размер не изменился");
            return;
          }
          await this.E.run(() => this.E.ed.resize({ width: Math.round(w), height: Math.round(h) }));
          this.fit();
        }
        async setPreset(id) {
          const { ed } = this.E;
          const prev = PRESETS.find(([k]) => k === this.S.filter.preset);
          const next = PRESETS.find(([k]) => k === id);
          this.S.filter.preset = id;
          this.renderPanelSoft();
          await this.E.run(async () => {
            if (prev?.[2] && (!next?.[2] || prev[2][0] !== next[2][0]) && ed.hasFilter(prev[2][0])) await ed.removeFilter(prev[2][0]);
            if (next?.[2]) await ed.applyFilter(next[2][0], next[2][1]);
          });
        }
        adjust(key, value, commit) {
          const { ed } = this.E;
          const def = ADJ.find(([k]) => k === key);
          const type = def[2];
          const v = Number(value);
          this.S.filter.adj[key] = v;
          if (!this.adjStart) this.adjStart = {};
          if (!(key in this.adjStart)) this.adjStart[key] = ed.hasFilter(type) ? this.E.filters().find((f) => f.type === type) : null;
          if (commit) {
            const start = this.adjStart[key];
            delete this.adjStart[key];
            const startVal = start ? def[4](start) : 0;
            this.E.run(async () => {
              if (start) await ed.applyFilter(type, def[3](startVal), true);
              else await ed.applyFilter(type, def[3](0), true);
              if (v !== startVal) await ed.applyFilter(type, def[3](v));
            });
            return;
          }
          this.adjPending = [type, def[3](v)];
          if (this.adjBusy) return;
          this.adjBusy = true;
          const step = () => {
            const p = this.adjPending;
            this.adjPending = null;
            if (!p) {
              this.adjBusy = false;
              return;
            }
            this.E.run(() => ed.applyFilter(p[0], p[1], true)).finally(() => requestAnimationFrame(step));
          };
          step();
        }
        readFilters() {
          const fs = this.E.filters();
          const { ed } = this.E;
          let preset = "none";
          for (const [k, , f] of PRESETS) {
            if (!f) continue;
            if (f[0] === "blendColor") {
              const b = fs.find((x) => /blend/i.test(x.type));
              if (b && String(b.color).toLowerCase() === f[1].color) preset = k;
            } else if (ed.hasFilter(f[0])) preset = k;
          }
          this.S.filter.preset = preset;
          for (const [k, , type, , read] of ADJ) {
            const f = fs.find((x) => x.type === type);
            this.S.filter.adj[k] = f ? read(f) : 0;
          }
        }
        /* ---------------- выделенный объект ---------------- */
        onSelect() {
          clearTimeout(this.selT);
          this.selT = setTimeout(() => {
            if (this.closed) return;
            const o = this.E.active();
            const id = o ? this.E.idOf(o) : null;
            const redactChanged = this.readRedact(o);
            if (id === this.selId && o === this.selObj && !redactChanged) {
              this.placeObjbar();
              return;
            }
            this.selId = id;
            this.selObj = o;
            this.renderPanel();
            this.renderObjbar();
          }, 10);
        }
        objKind(o) {
          if (!o) return null;
          if (o.type === "i-text" || o.type === "text") return "text";
          if (o.type === "icon") return "icon";
          if (o.lzRedact) return "redact";
          if (["rect", "circle", "triangle"].includes(o.type)) return o.fill && typeof o.fill === "object" && o.fill.type === "filter" ? "redact" : o.fill && o.fill !== "transparent" && (!o.stroke || o.stroke === "transparent") ? "shapeFill" : "shape";
          if (o.type === "path" || o.type === "line" || o.type === "arrowLine" || /line/i.test(o.type)) return "line";
          return "other";
        }
        objColor(o) {
          const k = this.objKind(o);
          if (k === "text" || k === "icon" || k === "shapeFill") return typeof o.fill === "string" ? o.fill : "";
          if (k === "shape" || k === "line") return o.stroke || "";
          return "";
        }
        async colorActive(color) {
          const o = this.E.active();
          if (!o) return;
          const id = this.E.idOf(o);
          const { ed } = this.E;
          const k = this.objKind(o);
          await this.E.run(() => {
            if (k === "text") return ed.changeTextStyle(id, { fill: color });
            if (k === "icon") return ed.changeIconColor(id, color);
            if (k === "shapeFill") return ed.changeShape(id, { fill: color });
            if (k === "shape") return ed.changeShape(id, { stroke: color });
            if (k === "line") return ed.setObjectProperties(id, { stroke: color });
            return null;
          });
          this.E.canvas.renderAll();
        }
        removeActive() {
          const o = this.E.active();
          if (!o) return;
          if (o.isEditing) return;
          this.E.run(() => this.E.ed.removeActiveObject());
        }
        /* ---------------- зум ---------------- */
        zoomTo(level) {
          const { ed } = this.E;
          level = clamp(level, 1, 5);
          if (level === this.E.zoomLevel) return;
          try {
            if (level === 1) ed.resetZoom();
            else {
              const d = this.E.dims();
              ed.zoom({ x: d.w / 2, y: d.h / 2, zoomLevel: level });
            }
            this.E.zoomLevel = level;
          } catch (error) {
            if (localStorage.lzlabDebug === "1") console.warn(error);
          }
          if (level === 1 && this.hand) this.setHand(false);
          this.syncZoom();
        }
        zoomStep(dir) {
          const steps = [1, 1.5, 2, 3, 4, 5];
          const cur = this.E.zoomLevel;
          const next = dir > 0 ? steps.find((s) => s > cur + 0.01) : [...steps].reverse().find((s) => s < cur - 0.01);
          if (next) {
            if (["crop", "rotate", "resize"].includes(this.S.tool)) this.setTool(null);
            this.zoomTo(next);
          }
        }
        setHand(on) {
          this.hand = on;
          try {
            if (on) this.E.g.startHandMode();
            else this.E.g.endHandMode();
          } catch {
          }
          this.ref("handBtn")?.classList.toggle("is-on", on);
        }
        syncZoom() {
          if (!this.E) return;
          const hb = this.ref("handBtn");
          if (hb) hb.hidden = this.E.zoomLevel <= 1;
        }
        /* ---------------- история ---------------- */
        onHistory() {
          clearTimeout(this.histT);
          this.histT = setTimeout(() => {
            if (this.closed) return;
            this.readFilters();
            const redactChanged = this.readRedact(this.E.active());
            this.sync();
            if (!this.dragging && (redactChanged || ["filter", "resize", "rotate"].includes(this.S.tool))) this.renderPanelSoft();
          }, 30);
        }
        sync() {
          if (!this.E) return;
          const { ed } = this.E;
          const u = this.root.querySelector('[data-act="undo"]');
          const r = this.root.querySelector('[data-act="redo"]');
          if (u) u.disabled = ed.isEmptyUndoStack();
          if (r) r.disabled = ed.isEmptyRedoStack();
          this.syncZoom();
        }
        /* ---------------- рендер ---------------- */
        renderTools() {
          const t = this.S.tool;
          $$('[data-act="tool"]', this.root).forEach((b) => {
            const on = b.dataset.arg === t;
            b.classList.toggle("is-on", on);
            const i = b.querySelector("i");
            if (i) i.className = `${on ? "fas" : "far"} fa-${TOOLS[b.dataset.arg].i}`;
          });
          this.root.dataset.tool = t || "none";
        }
        renderPanelSoft() {
          const el = this.ref("panel");
          const st = el?.scrollTop || 0;
          const sl = el?.querySelector(".zst-scroll")?.scrollLeft || 0;
          this.renderPanel();
          if (el) el.scrollTop = st;
          const sc = el?.querySelector(".zst-scroll");
          if (sc) sc.scrollLeft = sl;
        }
        renderPanel() {
          const el = this.ref("panel");
          if (!el || !this.E) return;
          const t = this.S.tool;
          const html = t ? this.stripHtml(t) : "";
          el.classList.toggle("is-open", !!html);
          el.innerHTML = html ? `<div class="zst${t === "filter" ? " is-stack" : ""}">${html}</div>` : "";
          paintSliders(el);
          this.cropReadout();
        }
        /* Полоса настроек над инструментами */
        stripHtml(tool) {
          const S = this.S;
          const d = this.E.dims();
          const o = this.E.active();
          const objColor = o ? this.objColor(o) : null;
          switch (tool) {
            case "crop":
              return `<div class="zst-scroll"><div class="z-chips zst-chips">${RATIOS.map(([k, n, r]) => `<button type="button" class="z-chip${S.crop.ratio === k ? " is-on" : ""}" data-act="ratio" data-arg="${k}">${ratioIcon(r)}${n}</button>`).join("")}</div></div>
          <div class="zst-end"><span class="zst-meta" data-ref="cropSize">${d.w} × ${d.h}</span><button type="button" class="z-btn is-sm is-primary" data-act="cropApply">Обрезать</button></div>`;
            case "rotate": {
              const a = this.E.angle();
              const fine = Math.round((a - Math.round(a / 90) * 90) * 10) / 10;
              return `<div class="zst-group"><button type="button" class="z-ib" data-act="rot" data-arg="-90" data-tip="Повернуть влево">${fa("undo-alt")}</button><button type="button" class="z-ib" data-act="flip" data-arg="x" data-tip="Отразить по горизонтали">${fa("arrows-alt-h")}</button></div>
          <div class="zr-dial" data-ref="dial" data-val="${fine}" tabindex="0" role="slider" aria-label="Наклон" aria-valuemin="-45" aria-valuemax="45" aria-valuenow="${fine}"><div class="zr-ticks" style="--x:${-fine * 6}px"></div><span class="zr-needle"></span><b data-ref="dialVal">${fmt(fine, "°")}</b></div>
          <div class="zst-group"><button type="button" class="z-ib" data-act="flip" data-arg="y" data-tip="Отразить по вертикали">${fa("arrows-alt-v")}</button><button type="button" class="z-ib" data-act="rot" data-arg="90" data-tip="Повернуть вправо">${fa("redo-alt")}</button></div>`;
            }
            case "resize": {
              const r = S.resize;
              return `<div class="zst-group zst-fields"><span class="z-input"><input data-in="rw" inputmode="numeric" value="${r.w}" aria-label="Ширина"><em>px</em></span><button type="button" class="z-ib${r.lock ? " is-on" : ""}" data-act="rlock" data-tip="Пропорции">${fa(r.lock ? "lock" : "lock-open")}</button><span class="z-input"><input data-in="rh" inputmode="numeric" value="${r.h}" aria-label="Высота"><em>px</em></span></div>
          <div class="z-chips"><button type="button" class="z-chip" data-act="rpreset" data-arg="${Math.round(d.w / 2)}x${Math.round(d.h / 2)}">50%</button>${d.w > 1280 ? `<button type="button" class="z-chip" data-act="rpreset" data-arg="1280x${Math.round(d.h * 1280 / d.w)}">1280</button>` : ""}</div>
          <div class="zst-end"><button type="button" class="z-btn is-sm is-primary" data-act="resizeApply">Применить</button></div>`;
            }
            case "draw": {
              const s = S.draw;
              return `<div class="z-seg">${[["brush", "Кисть", "paint-brush"], ["marker", "Маркер", "highlighter"], ["line", "Линия", "slash"], ["arrow", "Стрелка", "long-arrow-right"]].map(([k, n, i]) => `<button type="button" class="${s.mode === k ? "is-on" : ""}" data-act="drawMode" data-arg="${k}" data-tip="${n}">${fa(i)}</button>`).join("")}</div>
          ${swatchesHtml(o ? "obj" : "draw", o ? objColor : s.color, { custom: false })}
          <div class="zst-slider">${sliderHtml({ key: "drawW", min: 2, max: Math.max(40, Math.round(d.w / 25)), value: s.width, unit: "" })}</div>`;
            }
            case "shape": {
              const s = S.shape;
              return `<div class="z-seg">${[["rect", "Прямоугольник", "square"], ["circle", "Круг", "circle"], ["triangle", "Треугольник", "triangle"]].map(([k, n, i]) => `<button type="button" class="${s.type === k ? "is-on" : ""}" data-act="shapeType" data-arg="${k}" data-tip="${n}">${fa(i)}</button>`).join("")}</div>
          <div class="z-seg">${[["stroke", "Контур"], ["fill", "Заливка"]].map(([k, n]) => `<button type="button" class="${s.style === k ? "is-on" : ""}" data-act="shapeStyle" data-arg="${k}">${n}</button>`).join("")}</div>
          ${swatchesHtml(o ? "obj" : "shape", o ? objColor : s.color, { custom: false })}`;
            }
            case "text": {
              const s = S.text;
              return `<span class="zst-hint">${o && this.objKind(o) === "text" ? "Двойной клик, чтобы изменить" : "Нажмите на фото"}</span>${swatchesHtml(o ? "obj" : "text", o ? objColor : s.color, { custom: false })}
          <div class="z-chips"><button type="button" class="z-chip${s.bold ? " is-on" : ""}" data-act="textBold" data-tip="Жирный">${fa("bold")}</button><button type="button" class="z-chip${s.bg ? " is-on" : ""}" data-act="textBg" data-tip="Подложка под текстом"><span class="ze-abg">A</span></button></div>
          <div class="zst-slider">${sliderHtml({ key: "textSize", min: 12, max: Math.max(120, Math.round(d.w / 8)), value: s.size, unit: "" })}</div>`;
            }
            case "sticker":
              return `<div class="ze-stickers is-row">${STICKERS.map(([k, n, p, vb]) => `<button type="button" data-act="sticker" data-arg="${k}" data-tip="${n}"><svg viewBox="${vb}" aria-hidden="true"><path d="${p}" fill="${S.sticker.color}"/></svg></button>`).join("")}</div>${swatchesHtml(o ? "obj" : "sticker", o ? objColor : S.sticker.color, { custom: false })}`;
            case "redact": {
              const s = S.redact;
              return `<span class="zst-hint">Выделите, что скрыть</span><div class="ze-redact is-row">${[["pixel", "Пиксели"], ["blur", "Размытие"], ["fill", "Плашка"]].map(([k, n]) => `<button type="button" class="${s.mode === k ? "is-on" : ""}" data-act="redactMode" data-arg="${k}"><span class="ze-rd ze-rd--${k}"></span>${n}</button>`).join("")}</div>
          ${s.mode !== "fill" ? `<div class="zst-slider">${sliderHtml({ key: "redactS", min: 10, max: 100, value: s.strength, unit: "%" })}</div>` : ""}`;
            }
            case "filter": {
              const f = S.filter;
              const tabs = `<div class="z-seg zst-ftabs">${[["presets", "Фильтры"], ["adjust", "Настройка"]].map(([k, n]) => `<button type="button" class="${f.tab === k ? "is-on" : ""}" data-act="filterTab" data-arg="${k}">${n}</button>`).join("")}</div>`;
              if (f.tab === "presets") return `${tabs}<div class="zst-scroll zst-body"><div class="ze-fgrid is-row">${PRESETS.map(([k, n]) => `<button type="button" class="ze-fth${f.preset === k ? " is-on" : ""}" data-act="preset" data-arg="${k}"><img alt="" src="${this.thumbs?.[k] || ""}"><span>${n}</span></button>`).join("")}</div></div>`;
              const p = ADJ.find(([k]) => k === f.param);
              return `${tabs}<div class="zst-body"><div class="z-chips">${ADJ.map(([k, n]) => `<button type="button" class="z-chip${f.param === k ? " is-on" : ""}" data-act="adjParam" data-arg="${k}">${n}${f.adj[k] ? `<em class="zst-badge">${f.adj[k] > 0 ? "+" : ""}${f.adj[k]}</em>` : ""}</button>`).join("")}</div>
          <div class="zst-slider is-wide">${sliderHtml({ key: `adj:${p[0]}`, min: p[5], max: 100, value: f.adj[p[0]], unit: "", center: p[5] < 0 })}</div></div>`;
            }
            default:
              return "";
          }
        }
        /* Плавающая панель выбранного объекта */
        renderObjbar() {
          const el = this.ref("objbar");
          if (!el) return;
          const o = this.E.active();
          if (!o || o.isEditing) {
            el.hidden = true;
            return;
          }
          const k = this.objKind(o);
          el.innerHTML = `${k === "text" ? `<button type="button" class="z-ib is-sm" data-act="editText" data-tip="Изменить текст">${fa("pen")}</button>` : ""}<button type="button" class="z-ib is-sm" data-act="dupObj" data-tip="Дублировать|${MOD} D">${fa("clone")}</button><button type="button" class="z-ib is-sm is-danger" data-act="delObj" data-tip="Удалить|Del">${fa("trash-alt")}</button>`;
          el.hidden = false;
          this.placeObjbar();
        }
        placeObjbar() {
          const el = this.ref("objbar");
          if (!el || el.hidden) return;
          const o = this.E?.active();
          if (!o) {
            el.hidden = true;
            return;
          }
          const c = this.E.canvas;
          const up = c.upperCanvasEl.getBoundingClientRect();
          const br = o.getBoundingRect();
          const sx = up.width / c.getWidth();
          const sy = up.height / c.getHeight();
          const rr = this.root.getBoundingClientRect();
          const x = up.left + (br.left + br.width / 2) * sx - rr.left;
          let y = up.top + br.top * sy - rr.top - el.offsetHeight - 14;
          if (y < 64) y = up.top + (br.top + br.height) * sy - rr.top + 14;
          el.style.left = `${clamp(x - el.offsetWidth / 2, 8, rr.width - el.offsetWidth - 8)}px`;
          el.style.top = `${y}px`;
        }
        /* ---------------- события ---------------- */
        onClick(e) {
          const b = e.target.closest("[data-act]");
          if (!b || !this.root.contains(b)) return;
          const a = b.dataset.act;
          const arg = b.dataset.arg;
          if (!this.E && a !== "close") return;
          const S = this.S;
          switch (a) {
            case "close":
              this.close();
              break;
            case "save":
              this.save();
              break;
            case "undo":
              this.E.run(() => this.E.ed.undo()).then(() => {
                this.fit();
                this.restartTool();
              });
              break;
            case "redo":
              this.E.run(() => this.E.ed.redo()).then(() => {
                this.fit();
                this.restartTool();
              });
              break;
            case "tool":
              this.setTool(arg);
              break;
            case "hand":
              this.setHand(!this.hand);
              break;
            case "ratio":
              this.setRatio(arg);
              $$('[data-act="ratio"]', this.root).forEach((x) => x.classList.toggle("is-on", x.dataset.arg === arg));
              break;
            case "cropApply":
              this.applyCrop();
              break;
            case "rot":
              this.rotate(Number(arg));
              break;
            case "flip":
              this.flip(arg);
              break;
            case "rlock":
              S.resize.lock = !S.resize.lock;
              if (S.resize.lock) {
                const d = this.E.dims();
                S.resize.h = Math.round(S.resize.w * d.h / d.w);
              }
              this.renderPanelSoft();
              break;
            case "rpreset": {
              const [w, h] = arg.split("x").map(Number);
              S.resize.w = w;
              S.resize.h = h;
              this.renderPanelSoft();
              break;
            }
            case "resizeApply":
              this.doResize();
              break;
            case "drawMode":
              S.draw.mode = arg;
              this.startDraw();
              this.renderPanelSoft();
              break;
            case "shapeType":
              S.shape.type = arg;
              this.startShape();
              this.renderPanelSoft();
              break;
            case "shapeStyle":
              S.shape.style = arg;
              this.startShape();
              this.renderPanelSoft();
              break;
            case "textBold":
              S.text.bold = !S.text.bold;
              this.textStyleActive({ fontWeight: S.text.bold ? "bold" : "normal" });
              this.renderPanelSoft();
              break;
            case "textBg":
              S.text.bg = !S.text.bg;
              this.textStyleActive({ textBackgroundColor: S.text.bg ? textBg(S.text.color) : "" });
              this.renderPanelSoft();
              break;
            case "sticker":
              this.addSticker(arg);
              break;
            case "redactMode":
              S.redact.mode = arg;
              $$('[data-act="redactMode"]', this.root).forEach((x) => x.classList.toggle("is-on", x === b));
              this.updateRedact();
              this.renderPanelSoft();
              break;
            case "filterTab":
              S.filter.tab = arg;
              this.renderPanelSoft();
              break;
            case "adjParam":
              S.filter.param = arg;
              this.renderPanelSoft();
              break;
            case "preset":
              this.setPreset(arg);
              break;
            case "color":
              this.setColor(b.dataset.key, arg);
              break;
            case "delObj":
              this.removeActive();
              break;
            case "dupObj":
              this.duplicate();
              break;
            case "editText": {
              const o = this.E.active();
              if (o?.enterEditing) {
                o.enterEditing();
                o.selectAll();
                this.E.canvas.renderAll();
                this.ref("objbar").hidden = true;
              }
              break;
            }
            default:
              break;
          }
        }
        restartTool() {
          const t = this.S.tool;
          if (t === "crop") this.startCrop();
          if (t === "draw") this.startDraw();
          if (t === "shape") this.startShape();
          if (t === "redact") this.startRedact();
          if (t === "text") this.E.ed.startDrawingMode("TEXT");
        }
        setColor(key, color) {
          const S = this.S;
          if (key === "obj") {
            this.colorActive(color);
          } else if (key === "draw") {
            S.draw.color = color;
            this.startDraw();
          } else if (key === "shape") {
            S.shape.color = color;
            this.startShape();
          } else if (key === "text") {
            S.text.color = color;
            this.textStyleActive({ fill: color, ...S.text.bg ? { textBackgroundColor: textBg(color) } : {} });
          } else if (key === "sticker") {
            S.sticker.color = color;
          }
          const o = this.E.active();
          if (o && key !== "obj") {
            const k = this.objKind(o);
            if (key === "draw" && k === "line" || key === "shape" && (k === "shape" || k === "shapeFill") || key === "sticker" && k === "icon") this.colorActive(color);
          }
          this.renderPanelSoft();
          $$(`[data-act="color"][data-key="${key}"]`, this.root).forEach((x) => x.classList.toggle("is-on", x.dataset.arg === color));
        }
        textStyleActive(style) {
          const o = this.E.active();
          if (!o || this.objKind(o) !== "text") return;
          const id = this.E.idOf(o);
          this.E.run(() => this.E.ed.changeTextStyle(id, style)).then(() => this.E.canvas.renderAll());
        }
        duplicate() {
          const o = this.E.active();
          if (!o) return;
          try {
            this.E.g.resetTargetObjectForCopyPaste();
            this.E.run(() => this.E.g.pasteObject());
          } catch {
          }
        }
        onInput(e, commit) {
          const t = e.target;
          const key = t.dataset.in;
          if (!key) return;
          const S = this.S;
          if (t.type === "range") {
            paintSlider(t);
            const out = t.parentNode.querySelector("output");
            const unit = key === "angle" ? "°" : key.startsWith("adj") ? "" : key === "redactS" ? "%" : out?.textContent.includes("px") ? " px" : "";
            if (out) out.textContent = fmt(t.value, unit);
            this.dragging = !commit;
          }
          if (key.startsWith("color:")) {
            if (commit) this.setColor(key.slice(6), t.value);
            return;
          }
          if (key === "angle") this.fineAngle(t.value, commit);
          if (key === "drawW") {
            S.draw.width = Number(t.value);
            const p = this.root.querySelector(".ze-dotprev");
            if (p) p.style.setProperty("--s", `${clamp(S.draw.width, 2, 28)}px`);
            if (commit) this.startDraw();
            else this.E.ed.setBrush({ width: S.draw.mode === "marker" ? S.draw.width * 3 : S.draw.width });
            const o = this.E.active();
            if (commit && o && this.objKind(o) === "line") this.E.run(() => this.E.ed.setObjectProperties(this.E.idOf(o), { strokeWidth: S.draw.width }));
          }
          if (key === "shapeW") {
            S.shape.width = Number(t.value);
            if (commit) {
              this.startShape();
              const o = this.E.active();
              if (o && this.objKind(o) === "shape") this.E.run(() => this.E.ed.changeShape(this.E.idOf(o), { strokeWidth: S.shape.width }));
            }
          }
          if (key === "textSize") {
            S.text.size = Number(t.value);
            if (commit) this.textStyleActive({ fontSize: S.text.size });
          }
          if (key === "redactS" && commit) {
            S.redact.strength = clamp(Number(t.value), 10, 100);
            this.updateRedact();
          }
          if (key.startsWith("adj:")) this.adjust(key.slice(4), t.value, commit);
          if (key === "rw" || key === "rh") {
            t.value = t.value.replace(/[^\d]/g, "").slice(0, 5);
            const d = this.E.dims();
            const v = Number(t.value) || 0;
            if (key === "rw") {
              S.resize.w = v;
              if (S.resize.lock) {
                S.resize.h = Math.round(v * d.h / d.w);
                const o = this.root.querySelector('[data-in="rh"]');
                if (o) o.value = S.resize.h;
              }
            } else {
              S.resize.h = v;
              if (S.resize.lock) {
                S.resize.w = Math.round(v * d.w / d.h);
                const o = this.root.querySelector('[data-in="rw"]');
                if (o) o.value = S.resize.w;
              }
            }
            $$('[data-act="rpreset"]', this.root).forEach((x) => x.classList.toggle("is-on", x.dataset.arg === `${S.resize.w}x${S.resize.h}`));
          }
          if (commit) {
            this.dragging = false;
          }
        }
        onPointerDown(e) {
          const cmp = e.target.closest('[data-act="compare"]');
          if (cmp) {
            e.preventDefault();
            this.showCompare(true);
            const up = () => {
              this.showCompare(false);
              removeEventListener("pointerup", up);
              removeEventListener("pointercancel", up);
            };
            addEventListener("pointerup", up);
            addEventListener("pointercancel", up);
            return;
          }
          const dial = e.target.closest(".zr-dial");
          if (dial) this.dragDial(e, dial);
        }
        dragDial(e, dial) {
          e.preventDefault();
          const x0 = e.clientX;
          const v0 = Number(dial.dataset.val) || 0;
          dial.setPointerCapture(e.pointerId);
          dial.classList.add("is-drag");
          let last = v0;
          const set = (v) => {
            last = clamp(Math.round(v * 2) / 2, -45, 45);
            dial.dataset.val = last;
            dial.querySelector(".zr-ticks").style.setProperty("--x", `${-last * 6}px`);
            this.ref("dialVal").textContent = fmt(last, "°");
            dial.setAttribute("aria-valuenow", last);
          };
          const move = (ev) => {
            set(v0 - (ev.clientX - x0) / 6);
            this.fineAngle(last, false);
          };
          const up = () => {
            dial.removeEventListener("pointermove", move);
            dial.removeEventListener("pointerup", up);
            dial.removeEventListener("pointercancel", up);
            dial.classList.remove("is-drag");
            this.fineAngle(last, true);
          };
          dial.addEventListener("pointermove", move);
          dial.addEventListener("pointerup", up);
          dial.addEventListener("pointercancel", up);
        }
        showCompare(on) {
          const el = this.ref("compare");
          if (!el || !this.E) return;
          if (on) {
            const st = this.ref("stage").getBoundingClientRect();
            const cv = this.E.g.getCanvasElement().getBoundingClientRect();
            Object.assign(el.style, { left: `${cv.left - st.left}px`, top: `${cv.top - st.top}px`, width: `${cv.width}px`, height: `${cv.height}px` });
          }
          el.hidden = !on;
          this.ref("compareBtn")?.classList.toggle("is-on", on);
        }
        onWheel(e) {
          if (!this.E || !e.target.closest(".ze-stage")) return;
          if (!(e.ctrlKey || e.metaKey)) return;
          e.preventDefault();
          clearTimeout(this.wheelT);
          this.wheelAcc = (this.wheelAcc || 0) + e.deltaY;
          this.wheelT = setTimeout(() => {
            this.zoomStep(this.wheelAcc < 0 ? 1 : -1);
            this.wheelAcc = 0;
          }, 40);
        }
        onKey(e) {
          if (!this.E || document.querySelector(".zc")) return;
          const t = e.target;
          const mine = t.closest?.(".ze") && t.matches?.("input, textarea");
          const o = this.E.active();
          const editing = !!o?.isEditing;
          const mod = e.ctrlKey || e.metaKey;
          if (mine) {
            if (e.key === "Enter" && (t.dataset.in === "rw" || t.dataset.in === "rh")) {
              e.preventDefault();
              this.doResize();
            }
            if (e.key === "Escape") {
              e.preventDefault();
              t.blur();
            }
            e.stopPropagation();
            return;
          }
          if (editing) {
            if (e.key === "Escape") {
              o.exitEditing();
              this.E.canvas.renderAll();
              e.preventDefault();
            }
            e.stopPropagation();
            return;
          }
          const k = e.key.toLowerCase();
          if (mod && (k === "z" || k === "я")) {
            e.preventDefault();
            e.stopPropagation();
            if (e.shiftKey) this.root.querySelector('[data-act="redo"]')?.click();
            else this.root.querySelector('[data-act="undo"]')?.click();
            return;
          }
          if (mod && (k === "y" || k === "н")) {
            e.preventDefault();
            e.stopPropagation();
            this.root.querySelector('[data-act="redo"]')?.click();
            return;
          }
          if (mod && (k === "d" || k === "в")) {
            e.preventDefault();
            e.stopPropagation();
            this.duplicate();
            return;
          }
          if (mod && (k === "s" || k === "ы")) {
            e.preventDefault();
            e.stopPropagation();
            this.save();
            return;
          }
          if (mod && (k === "c" || k === "с")) {
            try {
              this.E.g.resetTargetObjectForCopyPaste();
            } catch {
            }
            return;
          }
          if (mod && (k === "v" || k === "м")) {
            try {
              this.E.run(() => this.E.g.pasteObject());
            } catch {
            }
            e.preventDefault();
            return;
          }
          if (e.key === "Delete" || e.key === "Backspace") {
            if (o) {
              e.preventDefault();
              e.stopPropagation();
              this.removeActive();
            }
            return;
          }
          if (e.key === "Enter") {
            if (this.S.tool === "crop") {
              e.preventDefault();
              e.stopPropagation();
              this.applyCrop();
            }
            return;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            if (o) {
              this.E.ed.discardSelection();
              return;
            }
            if (this.S.tool) {
              this.setTool(null, true);
              return;
            }
            this.close();
            return;
          }
          if (e.key === " " && this.E.zoomLevel > 1 && !this.hand) {
            e.preventDefault();
            this.spaceHand = true;
            this.setHand(true);
            return;
          }
          if (mod || e.altKey) return;
          if (e.key === "+" || e.key === "=") {
            this.zoomStep(1);
            return;
          }
          if (e.key === "-" || e.key === "_") {
            this.zoomStep(-1);
            return;
          }
          if (e.key === "0") {
            this.zoomTo(1);
            return;
          }
          const map = { v: "select", c: "crop", r: "rotate", i: "resize", b: "draw", u: "shape", t: "text", k: "sticker", h: "redact", f: "filter" };
          const tool = map[e.code?.replace("Key", "").toLowerCase()];
          if (tool && this.root.querySelector(`[data-act="tool"][data-arg="${tool}"]`)) {
            e.preventDefault();
            this.setTool(tool);
          }
        }
        onKeyUp(e) {
          if (e.key === " " && this.spaceHand) {
            this.spaceHand = false;
            this.setHand(false);
          }
        }
      };
    }
  });

  // lab/lab.js
  var lab_exports = {};
  function beginChange(img = Pop.img) {
    const el = img?.closest?.('.fr-element[contenteditable="true"]') || currentEditor();
    if (el) host_default.bind?.(el);
    host_default.beforeChange?.(el);
  }
  function bindTo(img) {
    const nextEditor = img?.closest?.('.fr-element[contenteditable="true"]') || host_default?.editor || null;
    editorEl = nextEditor;
    wrapper = nextEditor?.closest?.(".fr-wrapper") || nextEditor?.parentElement || host_default?.wrapper || null;
    if (currentBinding !== nextEditor) watchEditor(nextEditor);
    currentBinding = nextEditor;
    host_default.bind?.(nextEditor);
    host_default.setActiveImage?.(img);
  }
  function currentEditor() {
    return editorEl || host_default?.editor || null;
  }
  function currentWrapper() {
    return wrapper || host_default?.wrapper || null;
  }
  function contentWidth() {
    const el = currentEditor();
    if (!el) return 120;
    const cs = getComputedStyle(el);
    return Math.max(120, Math.floor(el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2));
  }
  function shownSize(img) {
    const r = img.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height) };
  }
  function ratioOf(img) {
    if (img.naturalWidth && img.naturalHeight) return img.naturalHeight / img.naturalWidth;
    const s = shownSize(img);
    return s.h / Math.max(1, s.w);
  }
  function alignOf(img) {
    if (img.classList.contains("fr-fir") || img.style.float === "right") return "right";
    if (img.classList.contains("fr-dib") || img.style.display === "block") return "center";
    return "left";
  }
  function applyAlign(img, align) {
    beginChange(img);
    img.classList.remove("fr-fil", "fr-fir", "fr-dib", "fr-dii");
    img.style.margin = "";
    if (align === "left") {
      img.classList.add("fr-fil", "fr-dii");
      Object.assign(img.style, { float: "left", display: "inline-block", margin: "5px 10px 5px 0" });
    } else if (align === "right") {
      img.classList.add("fr-fir", "fr-dii");
      Object.assign(img.style, { float: "right", display: "inline-block", margin: "5px 0 5px 10px" });
    } else {
      img.classList.add("fr-dib");
      Object.assign(img.style, { float: "none", display: "block", margin: "5px auto" });
    }
    host_default.scheduleDraft();
  }
  function setWidth(img, w, h = null) {
    img.style.width = `${Math.round(w)}px`;
    img.style.height = h ? `${Math.round(h)}px` : "";
  }
  function linkOf(img) {
    return img.closest("a");
  }
  function normalizeUrl(raw) {
    const v = String(raw || "").trim();
    if (!v) return { ok: false, empty: true, url: "" };
    if (/\s/.test(v)) return { ok: false, url: v };
    if (/^(https?:\/\/|mailto:|\/|#)/i.test(v)) return { ok: /^(mailto:|\/|#)/i.test(v) || /^https?:\/\/[^/]+\.[^/]{2,}/i.test(v) || /^https?:\/\/localhost/i.test(v), url: v };
    if (/^[\w-]+(\.[\w-]+)+(\/|$|\?|#|:)/.test(v)) return { ok: true, url: `https://${v}` };
    return { ok: false, url: v };
  }
  function applyLink(img, url, blank = true) {
    beginChange(img);
    let a = linkOf(img);
    if (!a) {
      a = document.createElement("a");
      img.parentNode.insertBefore(a, img);
      a.appendChild(img);
    }
    a.href = url;
    if (blank) {
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.removeAttribute("target");
      a.removeAttribute("rel");
    }
    host_default.scheduleDraft();
  }
  function removeLink(img) {
    const a = linkOf(img);
    if (a) {
      beginChange(img);
      a.replaceWith(img);
      host_default.scheduleDraft(img);
    }
  }
  function removeImage(img) {
    beginChange(img);
    const sourceEditor = currentEditor();
    const node = linkOf(img) && linkOf(img).childNodes.length === 1 ? linkOf(img) : img;
    const parent = node.parentNode;
    const next = node.nextSibling;
    Pop.close();
    node.remove();
    host_default.scheduleDraft(sourceEditor);
    toast("Фото удалено", { label: "Вернуть", run: () => {
      if (!parent.isConnected) return;
      host_default.bind?.(sourceEditor);
      host_default.beforeChange?.(sourceEditor);
      parent.insertBefore(node, next && next.parentNode === parent ? next : null);
      host_default.scheduleDraft(sourceEditor);
    } }, 6e3);
  }
  function autoWidth(img) {
    const { width, height } = img.style;
    img.style.width = "";
    img.style.height = "";
    const w = Math.round(img.getBoundingClientRect().width);
    img.style.width = width;
    img.style.height = height;
    return w;
  }
  function sizeFields(img, lock) {
    const s = shownSize(img);
    return `<div class="zsize-row">
    <label class="z-field"><span>Ширина</span><span class="z-input"><input data-f="w" inputmode="numeric" value="${s.w}" aria-label="Ширина"><em>px</em></span></label>
    <button type="button" class="z-ib${lock ? " is-on" : ""}" data-a="lock" data-tip="${lock ? "Пропорции сохраняются" : "Пропорции свободные"}">${fa(lock ? "lock" : "lock-open")}</button>
    <label class="z-field"><span>Высота</span><span class="z-input"><input data-f="h" inputmode="numeric" value="${s.h}" aria-label="Высота"><em>px</em></span></label>
  </div>`;
  }
  function sizePresets(img) {
    const base = autoWidth(img);
    return `<div class="z-seg is-full zsize-seg">${SIZE_PRESETS.map((p) => `<button type="button" class="${presetOn(img, p, base) ? "is-on" : ""}" data-a="preset" data-v="${p}">${p}%</button>`).join("")}</div>`;
  }
  function linkField(img) {
    const a = linkOf(img);
    const href = a?.getAttribute("href") || "";
    const blank = a ? a.target === "_blank" : true;
    return `<label class="z-field"><span class="z-input" data-ref="urlBox">${fa("link")}<input data-f="url" value="${esc(href)}" placeholder="Вставьте ссылку" inputmode="url" autocomplete="off" spellcheck="false" aria-label="Ссылка"></span></label>
  <div class="z-note" data-ref="urlNote" hidden></div>
  <div class="zp-link-opts"><label class="z-switch"><input type="checkbox" data-f="blank"${blank ? " checked" : ""}><b></b>В новой вкладке</label></div>`;
  }
  function clipRect() {
    const hostWrapper = currentWrapper();
    if (!hostWrapper) return { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    const w = hostWrapper.getBoundingClientRect();
    const c = { left: Math.max(w.left, 0), top: Math.max(w.top, 0), right: Math.min(w.right, innerWidth), bottom: Math.min(w.bottom, innerHeight) };
    const tb = (hostWrapper.closest(".fr-box") || document).querySelector(".fr-toolbar")?.getBoundingClientRect();
    if (tb && tb.height && tb.bottom > c.top && tb.top <= c.top + 1 && tb.left < c.right && tb.right > c.left) c.top = tb.bottom;
    if (window.__LZLAB_HOST) {
      for (let parent = hostWrapper.parentElement; parent; parent = parent.parentElement) {
        const cs = getComputedStyle(parent);
        const r = parent.getBoundingClientRect();
        if (/(auto|scroll|hidden|clip)/.test(cs.overflowY)) {
          c.top = Math.max(c.top, r.top);
          c.bottom = Math.min(c.bottom, r.bottom);
        }
        if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) {
          c.left = Math.max(c.left, r.left);
          c.right = Math.min(c.right, r.right);
        }
      }
      const x = clamp((c.left + c.right) / 2, 0, innerWidth - 1);
      const hits = document.elementsFromPoint(x, clamp(c.top + 1, 0, innerHeight - 1));
      for (const el of hits) {
        if (el.closest(".lzl") || el.contains(hostWrapper) || hostWrapper.contains(el)) continue;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (["fixed", "sticky"].includes(cs.position) && r.bottom > c.top && r.top <= c.top + 1 && r.width > 100) c.top = Math.max(c.top, r.bottom);
      }
    }
    if (window.__LZLAB_HOST) {
      const x = clamp((c.left + c.right) / 2, 0, innerWidth - 1);
      for (const el of document.elementsFromPoint(x, clamp(c.bottom - 1, 0, innerHeight - 1))) {
        if (el.closest(".lzl") || el.contains(hostWrapper) || hostWrapper.contains(el)) continue;
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        if (["fixed", "sticky"].includes(cs.position) && r.top < c.bottom && r.bottom >= c.bottom - 1 && r.width > 100) c.bottom = Math.min(c.bottom, r.top);
      }
    }
    return c;
  }
  function scheduleFollow() {
    if (!followFrame) followFrame = requestAnimationFrame(() => {
      followFrame = 0;
      follow();
    });
  }
  function watchEditor(el) {
    activeObserver?.disconnect();
    observedEditor?.removeEventListener("input", scheduleFollow);
    observedEditor = el;
    if (!el) return;
    el.addEventListener("input", scheduleFollow);
    activeObserver = new MutationObserver(scheduleFollow);
    activeObserver.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "style", "class", "width", "height"] });
  }
  function menuZIndex() {
    let z = 5999;
    for (let el = currentEditor(); el; el = el.parentElement) {
      const n = Number.parseInt(getComputedStyle(el).zIndex, 10);
      if (Number.isFinite(n)) z = Math.max(z, n);
    }
    return z + 1;
  }
  function isPhoto(img) {
    if (!img || img.tagName !== "IMG") return false;
    const root = img.closest('.fr-element[contenteditable="true"]');
    if (!root || img.closest('[contenteditable="false"]')) return false;
    if (img.classList.contains("smilie") || img.classList.contains("emoji") || /smilie|emoji/i.test(img.className || "")) return false;
    if ([...img.attributes].some((a) => /^data-smilie/i.test(a.name)) || /\/smilies\/|\/emoji\//i.test(img.currentSrc || img.src || "")) return false;
    if (img.classList.contains("fr-uploading")) return false;
    const r = img.getBoundingClientRect();
    return r.width >= 40 && r.height >= 40;
  }
  var params, editorEl, wrapper, currentBinding, Sel, ALIGNS, SIZE_PRESETS, isOrig, presetOn, altCount, M, Pop, editorOpen, follow, activeObserver, observedEditor, followFrame, mobileFocus;
  var init_lab = __esm({
    "lab/lab.js"() {
      init_ui();
      init_host();
      params = new URLSearchParams(location.search);
      editorEl = host_default?.editor || null;
      wrapper = host_default?.wrapper || null;
      currentBinding = null;
      Sel = {
        el: null,
        img: null,
        show(img) {
          bindTo(img);
          this.img = img;
          if (!this.el) {
            this.el = document.createElement("div");
            this.el.className = "zsel lzl lzl-keep";
            this.el.innerHTML = '<span class="zsel-h" data-c="nw"></span><span class="zsel-h" data-c="ne"></span><span class="zsel-h" data-c="sw"></span><span class="zsel-h" data-c="se"></span><span class="zsel-badge"></span>';
            this.el.addEventListener("pointerdown", (e) => this.drag(e));
          }
          const hostWrapper = currentWrapper();
          if (!hostWrapper) return;
          const selectionHost = window.__LZLAB_HOST ? document.body : hostWrapper;
          if (this.el.parentNode !== selectionHost) selectionHost.append(this.el);
          if (window.__LZLAB_HOST) this.el.style.position = "fixed";
          this.el.hidden = false;
          this.sync();
        },
        sync() {
          if (!this.img || !this.el || this.el.hidden) return;
          const hostWrapper = currentWrapper();
          if (!hostWrapper) return;
          const r = this.img.getBoundingClientRect();
          const w = hostWrapper.getBoundingClientRect();
          const live = !!window.__LZLAB_HOST;
          const c = clipRect();
          Object.assign(this.el.style, {
            top: `${live ? r.top : r.top - w.top + hostWrapper.scrollTop}px`,
            left: `${live ? r.left : r.left - w.left + hostWrapper.scrollLeft}px`,
            width: `${r.width}px`,
            height: `${r.height}px`,
            clipPath: "",
            zIndex: live ? String(menuZIndex()) : "",
            boxShadow: live ? "none" : ""
          });
          if (live) {
            let frame = this.el.querySelector(".zsel-frame");
            if (!frame) {
              frame = document.createElement("span");
              frame.className = "zsel-frame";
              this.el.prepend(frame);
            }
            Object.assign(frame.style, { position: "absolute", inset: "0", borderRadius: "2px", boxShadow: "0 0 0 2px var(--z-green)", clipPath: `inset(${Math.max(0, c.top - r.top)}px ${Math.max(0, r.right - c.right)}px ${Math.max(0, r.bottom - c.bottom)}px ${Math.max(0, c.left - r.left)}px)` });
            for (const h of this.el.querySelectorAll(".zsel-h")) {
              const east = h.dataset.c.includes("e"), south = h.dataset.c.includes("s");
              const x = east ? r.right : r.left, y = south ? r.bottom : r.top;
              const visible = x >= c.left - 1 && x <= c.right + 1 && y >= c.top - 1 && y <= c.bottom + 1;
              h.hidden = !visible;
              Object.assign(h.style, { left: `${clamp(x, c.left + 7, c.right - 7) - r.left - 7}px`, top: `${clamp(y, c.top + 7, c.bottom - 7) - r.top - 7}px`, right: "auto", bottom: "auto" });
            }
          }
        },
        hide() {
          if (this.el) this.el.hidden = true;
          this.img = null;
        },
        drag(e) {
          const h = e.target.closest(".zsel-h");
          if (!h || !this.img) return;
          e.preventDefault();
          e.stopPropagation();
          const img = this.img;
          beginChange(img);
          const corner = h.dataset.c;
          const sign = corner.includes("e") ? 1 : -1;
          const start = shownSize(img).w;
          const x0 = e.clientX;
          const max = contentWidth();
          const ratio = ratioOf(img);
          const badge = this.el.querySelector(".zsel-badge");
          h.setPointerCapture(e.pointerId);
          this.el.classList.add("is-drag");
          Pop.dim(true);
          const move = (ev) => {
            const w = clamp(start + sign * (ev.clientX - x0), 40, max);
            setWidth(img, w);
            badge.textContent = `${Math.round(w)} × ${Math.round(w * ratio)}`;
            this.sync();
          };
          const up = () => {
            h.removeEventListener("pointermove", move);
            h.removeEventListener("pointerup", up);
            h.removeEventListener("pointercancel", up);
            this.el.classList.remove("is-drag");
            host_default.scheduleDraft();
            Pop.dim(false);
            Pop.refresh();
          };
          h.addEventListener("pointermove", move);
          h.addEventListener("pointerup", up);
          h.addEventListener("pointercancel", up);
        }
      };
      ALIGNS = [["left", "Слева", "align-left"], ["center", "По центру", "align-center"], ["right", "Справа", "align-right"]];
      SIZE_PRESETS = [25, 50, 75, 100];
      isOrig = (img) => !img.style.width || Math.abs(shownSize(img).w - autoWidth(img)) <= 2;
      presetOn = (img, p, base = autoWidth(img)) => p === 100 ? isOrig(img) : Math.abs(shownSize(img).w - Math.round(base * p / 100)) <= 2;
      altCount = (n) => n >= 160 ? `${n}/200` : "";
      M = 8;
      Pop = {
        img: null,
        root: null,
        layer: null,
        lock: true,
        snap: null,
        open(img) {
          const sameImg = this.img === img && this.root;
          this.close(true);
          this.img = img;
          img.classList.add("lzl-picked");
          Sel.show(img);
          const el = document.createElement("div");
          el.className = "zpD lzl lzl-keep";
          if (window.__LZLAB_HOST) el.style.zIndex = String(menuZIndex());
          el.setAttribute("role", "toolbar");
          el.setAttribute("aria-label", "Фото");
          el.addEventListener("click", (e) => this.onClick(e));
          el.addEventListener("input", (e) => this.onInput(e));
          el.addEventListener("keydown", (e) => this.onKey(e));
          el.addEventListener("mousedown", (e) => {
            if (!e.target.closest("input, textarea, label")) e.preventDefault();
          });
          this.root = el;
          document.body.append(el);
          this.paint();
          if (sameImg) el.classList.add("is-in");
          else requestAnimationFrame(() => el.classList.add("is-in"));
        },
        close(silent = false) {
          this.ro?.disconnect();
          this.revertSize();
          this.root?.remove();
          this.root = null;
          this.layer = null;
          if (!silent) Sel.hide();
          this.img?.classList.remove("lzl-picked");
          if (!silent && mobileFocus?.isConnected) {
            const el = mobileFocus;
            mobileFocus = null;
            queueMicrotask(() => {
              if (!editorOpen && document.activeElement === document.body) el.focus({ preventScroll: true });
            });
          }
          if (!silent) this.img = null;
        },
        dim(on) {
          if (this.root) this.root.style.opacity = on ? "0" : "";
        },
        paint() {
          const img = this.img;
          const s = shownSize(img);
          const linked = !!linkOf(img);
          const hasAlt = !!(img.alt || "").trim();
          const btn = (a, icon, tip2, extra = "") => {
            const on = this.layer === a;
            return `<button type="button" class="z-ib${on ? " is-on" : ""}${extra}" data-a="${a}" aria-label="${tip2.split("|")[0]}"${on ? ' aria-expanded="true"' : ` data-tip="${tip2}"${this.layer ? "" : ' data-tip-pos="bottom"'}`}>${icon}</button>`;
          };
          this.root.innerHTML = `<div class="zpD-pill">
        ${btn("align", fa(`align-${alignOf(img)}`), "Положение")}
        ${btn("size", fa("expand-alt"), "Размер")}
        ${btn("alt", '<span class="z-alt-glyph">Alt</span>', hasAlt ? "Описание есть" : "Описание", hasAlt ? " is-set" : "")}
        ${btn("link", fa("link"), linked ? "Ссылка есть" : "Ссылка", linked ? " is-set" : "")}
        ${btn("replace", fa("exchange-alt"), "Заменить")}
        ${window.PhotoDeck && !linked ? btn("carousel", fa("images"), "Собрать карусель") : ""}
        ${btn("remove", fa("trash-alt"), "Удалить|Del", " is-danger")}
      </div>
      <button type="button" class="zpD-edit" data-a="edit">${fa("pen")}Редактировать</button>
      <span class="zpD-size" data-ref="sizeBadge">${s.w} × ${s.h}</span>
      ${this.layer ? `<div class="zp zpD-card${this.layer === "align" ? " is-mini" : ""} is-in">${this.layerHtml(this.layer)}</div>` : ""}`;
          if (this.layer) this.afterLayer();
          this.place();
          if (!this.ro) this.ro = new ResizeObserver(() => {
            if (this.root && this.img) this.place();
          });
          this.ro.disconnect();
          [this.img, ...this.root.children].forEach((n) => this.ro.observe(n));
        },
        layerHtml(layer) {
          const img = this.img;
          const linked = !!linkOf(img);
          const foot = (apply, label, left = "") => `<div class="zp-foot">${left}<button type="button" class="z-btn is-sm is-ghost" data-a="back">Отмена</button><button type="button" class="z-btn is-sm is-primary" data-a="${apply}">${label}</button></div>`;
          if (layer === "align") {
            return `<div class="zp-align" role="radiogroup" aria-label="Положение">${ALIGNS.map(([k, n, i]) => `<button type="button" class="${alignOf(img) === k ? "is-on" : ""}" data-a="setAlign" data-v="${k}" role="radio" aria-checked="${alignOf(img) === k}">${fa(i)}<span>${n}</span></button>`).join("")}</div>`;
          }
          if (layer === "size") {
            return `<div class="zp-layer"><div class="zp-lh"><b>Размер в теме</b></div>${sizeFields(img, this.lock)}${sizePresets(img)}${foot("applySize", "Применить")}</div>`;
          }
          if (layer === "alt") {
            return `<div class="zp-layer"><div class="zp-lh"><b>Описание фото</b><span class="zp-lh-r" data-ref="altCount">${altCount((img.alt || "").length)}</span></div>
        <span class="z-input is-area"><textarea data-f="alt" rows="3" maxlength="200" placeholder="Например: рабочее место у окна">${esc(img.alt || "")}</textarea></span>
        ${foot("applyAlt", "Сохранить")}</div>`;
          }
          if (layer === "link") {
            return `<div class="zp-layer"><div class="zp-lh"><b>Ссылка с фото</b></div>${linkField(img)}
        ${foot("applyLink", linked ? "Обновить" : "Применить", linked ? `<button type="button" class="z-btn is-sm is-danger" data-a="unlink">${fa("unlink")}Убрать</button>` : "")}</div>`;
          }
          return "";
        },
        afterLayer() {
          const focus = this.root.querySelector('[data-f="w"], [data-f="alt"], [data-f="url"]');
          if (focus && !this.noFocus) setTimeout(() => {
            focus.focus({ preventScroll: true });
            focus.select?.();
          }, 30);
          this.noFocus = false;
        },
        /* ---- позиционирование ----
           Меню всегда держится за видимую часть фото: если фото прокручено наполовину,
           кнопки едут вместе с краем окна; если видна узкая полоска — встают рядом с ней,
           но не вылезают на панель инструментов; если фото ушло из вида — меню прячется. */
        place() {
          if (!this.root || !this.img) return;
          if (window.__LZLAB_HOST) this.root.style.zIndex = String(menuZIndex());
          const r = this.img.getBoundingClientRect();
          const c = clipRect();
          const vis = { left: Math.max(r.left, c.left), top: Math.max(r.top, c.top), right: Math.min(r.right, c.right), bottom: Math.min(r.bottom, c.bottom) };
          const vw = vis.right - vis.left;
          const vh = vis.bottom - vis.top;
          const off = vw < 24 || vh < 12;
          this.root.classList.toggle("is-off", off);
          if (off) return;
          const pill = this.root.querySelector(".zpD-pill");
          const edit = this.root.querySelector(".zpD-edit");
          const badge = this.root.querySelector(".zpD-size");
          const card = this.root.querySelector(".zpD-card");
          const pw = pill.offsetWidth;
          const ph = pill.offsetHeight;
          const ew = edit.offsetWidth;
          const eh = edit.offsetHeight;
          const rowH = Math.max(ph, eh);
          let P;
          let E;
          let showBadge = false;
          if (vh >= ph + eh + M * 3 && vw >= Math.max(pw, ew) + M * 2) {
            P = { x: vis.right - pw - M, y: vis.top + M };
            E = { x: vis.left + M, y: vis.bottom - eh - M };
            showBadge = vw >= ew + badge.offsetWidth + M * 4 && vh >= ph + eh + M * 4;
          } else if (vh >= rowH + M && vw >= pw + ew + M * 3) {
            const y = vis.top + (vh - rowH) / 2;
            P = { x: vis.right - pw - M, y: y + (rowH - ph) / 2 };
            E = { x: vis.left + M, y: y + (rowH - eh) / 2 };
          } else {
            const gap = 6;
            let y;
            if (vis.bottom + gap + rowH <= c.bottom) y = vis.bottom + gap;
            else if (vis.top - gap - rowH >= c.top) y = vis.top - gap - rowH;
            else y = clamp(vis.top + (vh - rowH) / 2, c.top, Math.max(c.top, c.bottom - rowH));
            const total = ew + gap + pw;
            const fits = total <= c.right - c.left - 8;
            const minX = fits ? c.left + 4 : 8;
            const maxX = fits ? c.right - total - 4 : innerWidth - total - 8;
            const x0 = clamp(vis.left, minX, Math.max(minX, maxX));
            E = { x: x0, y: y + (rowH - eh) / 2 };
            P = { x: x0 + ew + gap, y: y + (rowH - ph) / 2 };
          }
          pill.style.left = `${P.x}px`;
          pill.style.top = `${P.y}px`;
          edit.style.left = `${E.x}px`;
          edit.style.top = `${E.y}px`;
          badge.hidden = !showBadge;
          if (showBadge) {
            badge.style.left = `${vis.right - badge.offsetWidth - M}px`;
            badge.style.top = `${vis.bottom - badge.offsetHeight - M}px`;
          }
          if (card) {
            const cw = card.offsetWidth;
            const ch = card.offsetHeight;
            let top = P.y + ph + 6;
            if (top + ch > innerHeight - 8) top = P.y - ch - 6 >= 8 ? P.y - ch - 6 : Math.max(8, innerHeight - ch - 8);
            const inWrap = cw <= c.right - c.left - 8;
            const lo = inWrap ? c.left + 4 : 8;
            const hi = inWrap ? c.right - cw - 4 : innerWidth - cw - 8;
            card.style.left = `${clamp(P.x + pw - cw, lo, Math.max(lo, hi))}px`;
            card.style.top = `${top}px`;
          }
        },
        refresh() {
          if (!this.root) return;
          if (this.layer) {
            this.syncChips();
            this.place();
            return;
          }
          this.paint();
        },
        /* ---- слои ---- */
        openLayer(name) {
          if (this.layer === name) {
            this.back();
            return;
          }
          this.revertSize();
          this.layer = name;
          if (name === "size") {
            beginChange(this.img);
            this.snap = { width: this.img.style.width, height: this.img.style.height };
          }
          this.paint();
        },
        back() {
          this.revertSize();
          this.layer = null;
          this.paint();
        },
        revertSize() {
          if (this.snap && this.img) {
            this.img.style.width = this.snap.width;
            this.img.style.height = this.snap.height;
            Sel.sync();
          }
          this.snap = null;
        },
        commitSize() {
          this.snap = null;
          host_default.scheduleDraft();
        },
        setSize(w, h = null) {
          setWidth(this.img, w, h);
          Sel.sync();
          this.syncChips();
          this.keepInView();
        },
        // После смены размера фото может уехать из окна текста вместе с меню — подкручиваем к нему
        keepInView() {
          const img = this.img;
          if (!img) return;
          const r = img.getBoundingClientRect();
          const c = clipRect();
          const fits = r.height <= c.bottom - c.top - 24;
          if (fits ? r.top < c.top || r.bottom > c.bottom : r.bottom < c.top + 24 || r.top > c.bottom - 24) {
            const hostWrapper = currentWrapper();
            img.style.scrollMarginTop = `${Math.max(0, c.top - Math.max(0, hostWrapper?.getBoundingClientRect().top || 0)) + 12}px`;
            img.scrollIntoView({ block: "nearest" });
            img.style.scrollMarginTop = "";
          }
          this.place();
        },
        livePreviewSize(src) {
          const wIn = this.root.querySelector('[data-f="w"]');
          const hIn = this.root.querySelector('[data-f="h"]');
          const ratio = ratioOf(this.img);
          let w = Number(wIn?.value) || 0;
          let h = Number(hIn?.value) || 0;
          if (this.lock && src === "w" && hIn) {
            h = Math.round(w * ratio);
            hIn.value = h || "";
          }
          if (this.lock && src === "h" && wIn) {
            w = Math.round(h / ratio);
            wIn.value = w || "";
          }
          if (w >= 20) this.setSize(Math.min(w, 4e3), this.lock ? null : h);
        },
        syncChips() {
          if (!this.root) return;
          const presets = $$('[data-a="preset"]', this.root);
          if (presets.length) {
            const base = autoWidth(this.img);
            presets.forEach((b) => b.classList.toggle("is-on", presetOn(this.img, Number(b.dataset.v), base)));
          }
          const badge = this.root.querySelector('[data-ref="sizeBadge"]');
          if (badge) {
            const s = shownSize(this.img);
            badge.textContent = `${s.w} × ${s.h}`;
          }
        },
        /* ---- события ---- */
        onClick(e) {
          const b = e.target.closest("[data-a]");
          if (!b || !this.img) return;
          const a = b.dataset.a;
          const img = this.img;
          switch (a) {
            case "edit":
              this.close();
              host_default.openImageEditor(img);
              break;
            case "align":
            case "size":
            case "alt":
            case "link":
              this.openLayer(a);
              break;
            case "carousel":
              this.close();
              window.PhotoDeck.open(img);
              break;
            case "setAlign":
              applyAlign(img, b.dataset.v);
              this.layer = null;
              this.paint();
              requestAnimationFrame(() => {
                Sel.sync();
                this.place();
              });
              break;
            case "back":
              this.back();
              break;
            case "lock":
              this.lock = !this.lock;
              b.classList.toggle("is-on", this.lock);
              b.dataset.tip = this.lock ? "Пропорции сохраняются" : "Пропорции свободные";
              b.innerHTML = fa(this.lock ? "lock" : "lock-open");
              if (this.lock) this.livePreviewSize("w");
              break;
            case "preset": {
              const p = Number(b.dataset.v);
              if (p === 100) {
                img.style.width = "";
                img.style.height = "";
              } else setWidth(img, Math.round(autoWidth(img) * p / 100));
              const s = shownSize(img);
              const wIn = this.root.querySelector('[data-f="w"]');
              const hIn = this.root.querySelector('[data-f="h"]');
              if (wIn) wIn.value = s.w;
              if (hIn) hIn.value = s.h;
              Sel.sync();
              this.syncChips();
              this.keepInView();
              break;
            }
            case "applySize":
              this.commitSize();
              this.layer = null;
              this.paint();
              this.keepInView();
              break;
            case "applyAlt":
              beginChange(img);
              img.alt = this.root.querySelector('[data-f="alt"]').value.trim();
              host_default.scheduleDraft();
              this.layer = null;
              this.paint();
              break;
            case "applyLink": {
              const input = this.root.querySelector('[data-f="url"]');
              const res = normalizeUrl(input.value);
              if (res.empty) {
                if (linkOf(img)) removeLink(img);
                this.layer = null;
                this.paint();
                break;
              }
              if (!res.ok) {
                this.showUrlState(res, true);
                input.focus();
                break;
              }
              applyLink(img, res.url, this.root.querySelector('[data-f="blank"]')?.checked ?? true);
              this.layer = null;
              this.paint();
              break;
            }
            case "unlink":
              removeLink(img);
              this.layer = null;
              this.paint();
              break;
            case "replace":
              host_default.setActiveImage(img);
              host_default.replaceInput.click();
              this.close();
              break;
            case "remove":
              removeImage(img);
              break;
            default:
              break;
          }
        },
        showUrlState(res, strict) {
          const box = this.root.querySelector('[data-ref="urlBox"]');
          const note = this.root.querySelector('[data-ref="urlNote"]');
          if (!box || !note) return;
          const bad = !res.empty && !res.ok && strict;
          box.classList.toggle("is-bad", bad);
          note.hidden = !(bad || res.ok && res.url !== res.raw && /^https:\/\//.test(res.url) && !/^https?:/i.test(res.raw || ""));
          note.className = `z-note${bad ? " is-bad" : ""}`;
          note.textContent = bad ? "Похоже, это не ссылка" : `Откроется ${res.url}`;
        },
        onInput(e) {
          const f = e.target.dataset.f;
          if (!f) return;
          if (f === "w" || f === "h") {
            e.target.value = e.target.value.replace(/[^\d]/g, "").slice(0, 4);
            this.livePreviewSize(f);
          }
          if (f === "alt") {
            const c = this.root.querySelector('[data-ref="altCount"]');
            if (c) c.textContent = altCount(e.target.value.length);
          }
          if (f === "url") {
            const res = normalizeUrl(e.target.value);
            res.raw = e.target.value.trim();
            this.showUrlState(res, false);
          }
        },
        onKey(e) {
          const f = e.target.dataset?.f;
          if (e.key === "Enter" && !e.shiftKey && f) {
            e.preventDefault();
            if (f === "w" || f === "h") this.root.querySelector('[data-a="applySize"]')?.click();
            if (f === "alt") this.root.querySelector('[data-a="applyAlt"]')?.click();
            if (f === "url") this.root.querySelector('[data-a="applyLink"]')?.click();
          }
          if ((e.key === "ArrowUp" || e.key === "ArrowDown") && (f === "w" || f === "h")) {
            e.preventDefault();
            const step = e.shiftKey ? 10 : 1;
            e.target.value = Math.max(1, (Number(e.target.value) || 0) + (e.key === "ArrowUp" ? step : -step));
            this.livePreviewSize(f);
          }
        }
      };
      editorOpen = false;
      window.LZLAB = {
        selectImage(img) {
          if (editorOpen || !isPhoto(img)) return false;
          Pop.open(img);
          return true;
        },
        closeImageUi() {
          if (Pop.root || Sel.img) Pop.close();
        },
        openEditor(img, opts = {}) {
          Pop.close();
          if (img) bindTo(img);
          const clear = () => {
            editorOpen = false;
            document.documentElement.classList.remove("lzl-editor-open");
          };
          editorOpen = true;
          document.documentElement.classList.add("lzl-editor-open");
          const src = opts.src || img?.currentSrc || img?.src || "";
          (async () => {
            if (img && /\.gif(?:[?#]|$)/i.test(String(src))) {
              const ok = await confirmBox({ title: "Анимация пропадёт", text: "После сохранения останется один кадр.", ok: "Продолжить", cancel: "Отмена" });
              if (!ok) {
                clear();
                opts.onClose?.();
                opts.onCancel?.();
                return;
              }
            }
            const open = host_default.loadEditor ? await host_default.loadEditor() : (await Promise.resolve().then(() => (init_editor(), editor_exports))).openLabEditor;
            open(img, { ...opts, onClose: () => {
              clear();
              opts.onClose?.();
            } });
          })().catch((error) => {
            clear();
            opts.onClose?.();
            if (opts.onError) opts.onError(error);
            else {
              toast(`Не удалось открыть редактор: ${error.message}`);
              opts.onCancel?.();
            }
          });
          return true;
        },
        Pop
      };
      follow = () => {
        if (Pop.img) {
          if (!Pop.img.isConnected) {
            Pop.close();
            return;
          }
          bindTo(Pop.img);
          Sel.sync();
          Pop.place();
        }
      };
      addEventListener("scroll", follow, true);
      addEventListener("resize", follow);
      activeObserver = null;
      observedEditor = null;
      followFrame = 0;
      mobileFocus = null;
      if (window.__LZLAB_HOST) {
        for (const type of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend"]) {
          document.addEventListener(type, (e) => {
            const img = e.target.closest?.("img");
            if (isPhoto(img)) e.stopImmediatePropagation();
          }, { capture: true, passive: true });
        }
        document.addEventListener("click", (e) => {
          const img = e.target.closest?.("img");
          if (isPhoto(img)) {
            e.stopImmediatePropagation();
            e.preventDefault();
            window.LZLAB.selectImage(img);
            if (matchMedia("(pointer: coarse)").matches) {
              const el = img.closest(".fr-element");
              if (el && (document.activeElement === el || el.contains(document.activeElement))) {
                mobileFocus = el;
                el.blur();
              }
            }
          } else if (!e.target.closest?.(".lzl-keep")) Pop.close();
        }, true);
      }
      document.addEventListener("dblclick", (e) => {
        const img = e.target.closest?.("img");
        if (!isPhoto(img)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        bindTo(img);
        Pop.close();
        host_default.openImageEditor(img);
      }, true);
      addEventListener("keydown", (e) => {
        if (!Pop.img || editorOpen) return;
        const inField = e.target.closest?.("input, textarea");
        if (e.key === "Escape") {
          if (Pop.layer) {
            Pop.back();
            e.stopPropagation();
          }
          return;
        }
        if (inField) return;
        if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault();
          e.stopPropagation();
          removeImage(Pop.img);
        }
        if (e.key === "Enter") {
          e.preventDefault();
          e.stopPropagation();
          const img = Pop.img;
          Pop.close();
          host_default.openImageEditor(img);
        }
      }, true);
      if (false) {
        setTimeout(() => {
          const el = currentEditor();
          const img = el?.querySelector("img");
          if (!img) return;
          if (params.has("edit")) {
            host_default.openImageEditor(img);
            return;
          }
          const r = img.getBoundingClientRect();
          img.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + Math.min(r.height / 2, 60) }));
          const layer = params.get("layer2");
          if (layer) setTimeout(() => Pop.openLayer(layer), 150);
        }, 700);
      }
    }
  });

  // userscript/live-host.js
  init_ui();
  var EDITABLE = '.fr-element[contenteditable="true"]';
  var MAX_FILE_SIZE = 32 * 1024 * 1024;

  var unwrap = (value) => value?.nodeType ? value : value?.[0]?.nodeType ? value[0] : null;
  var safely = (fn) => {
    try {
      return fn();
    } catch {
      return void 0;
    }
  };
  var message = (value) => typeof value === "string" ? value : JSON.stringify(value || "Ошибка загрузки");
  var debug = (...args) => {
    if (safely(() => window.localStorage?.getItem("lzlabDebug"))) console.debug("[Lolz Photo Lab]", ...args);
  };
  var isGif = (src) => /^image\/gif$/i.test(src?.type || "") || /(?:\.gif(?:[?#]|$)|^data:image\/gif[;,])/i.test(typeof src === "string" ? src : src?.name || "");
  function validateFile(file) {
    if (!(file instanceof Blob) || !file.size || !/^image\//i.test(file.type)) throw new Error("Выберите файл изображения (image/*)");
    if (file.size > MAX_FILE_SIZE) throw new Error("Максимальный размер файла — 32 МБ");
  }
  function editorElement(instance) {
    return unwrap(instance?.el) || unwrap(instance?.$el);
  }
  function findFroala(element) {
    const matches = (instance) => !!instance?.html && !!instance?.events && editorElement(instance) === element;
    const seen = /* @__PURE__ */ new Set();
    const inspect = (value, depth = 0) => {
      if (!value || typeof value !== "object" && typeof value !== "function" || seen.has(value)) return null;
      seen.add(value);
      if (matches(value)) return value;
      if (depth >= 3 || value.nodeType || value === window) return null;
      for (const key of ["ed", "editor", "froala", "froalaEditor", "instance", "XenForo.Editor"]) {
        const found = inspect(safely(() => value[key]), depth + 1);
        if (found) return found;
      }
      return null;
    };
    const instances = window.FroalaEditor?.INSTANCES;
    for (const value of instances instanceof Map ? instances.values() : Object.values(instances || {})) {
      const found = inspect(value);
      if (found) return found;
    }
    const jquery = window.jQuery || window.$;
    const nodes = /* @__PURE__ */ new Set();
    for (let node = element; node && node !== document; node = node.parentElement) nodes.add(node);
    const box = element.closest?.(".fr-box");
    for (const container of [element.closest?.(".defEditor"), box?.parentElement]) {
      for (const textarea of container?.querySelectorAll?.("textarea") || []) nodes.add(textarea);
    }
    for (const node of nodes) {
      if (typeof jquery === "function") {
        const data = safely(() => jquery(node).data());
        for (const value of Object.values(data || {})) {
          const found = inspect(value);
          if (found) return found;
        }
        for (const key of ["froala.editor", "froalaEditor", "XenForo.Editor", "editor"]) {
          const found = inspect(safely(() => jquery(node).data(key)));
          if (found) return found;
        }
      }
      for (const key of Object.getOwnPropertyNames(node)) {
        if (!/froala|editor|jquery|^__?fr/i.test(key)) continue;
        const value = safely(() => node[key]);
        const found = inspect(value);
        if (found) return found;
        for (const entry of Object.values(value && typeof value === "object" && !value.nodeType ? value : {})) {
          const nested = inspect(entry);
          if (nested) return nested;
        }
      }
    }
    return null;
  }
  function createLiveHost() {
    let context = null;
    let activeImage = null;
    const syncing = /* @__PURE__ */ new WeakSet();
    const ownedSources = /* @__PURE__ */ new Set();
    const editorStates = /* @__PURE__ */ new Map();
    const recoveries = /* @__PURE__ */ new Map();
    let destroyed = false;
    const uploadText = document.createElement("span");
    function stateFor(element) {
      let state = editorStates.get(element);
      if (!state) {
        state = { element, pending: 0, mask: null, text: null };
        editorStates.set(element, state);
      }
      return state;
    }
    function showMask(state, text, target) {
      if (destroyed) return;
      if (target) state.target = target;
      if (!state.mask) {
        const box = state.element?.closest?.(".fr-box");
        const native = box?.querySelector(".UploadMask") || state.element?.closest?.(".defEditor")?.querySelector(".UploadMask") || box?.parentElement?.querySelector(".UploadMask");
        if (native) {
          const label = native.querySelector(".text");
          state.original = { className: native.className, cssText: native.style.cssText, hidden: native.hidden, label, text: label?.textContent };
          state.text = label || document.createElement("span");
          if (!label) (native.querySelector(".inner") || native).appendChild(state.text);
          native.className = native.className.split(/\s+/).filter((name) => name !== "hidden").join(" ");
          native.hidden = false;
          native.style.display = "block";
          state.mask = native;
        } else {
          const mask = document.createElement("div");
          mask.className = "mask UploadMask lzl lzl-keep lzlab-upload-mask";
          mask.setAttribute("role", "status");
          mask.setAttribute("aria-live", "polite");
          mask.style.cssText = "position:absolute;z-index:100001;display:flex;align-items:center;justify-content:center;background:var(--z-pop);color:var(--z-text);padding:8px;box-sizing:border-box";
          const inner = document.createElement("div");
          inner.className = "inner";
          const group = document.createElement("div");
          group.className = "UploadMask-textGroup";
          state.text = document.createElement("span");
          state.text.className = "text";
          group.appendChild(state.text);
          inner.appendChild(group);
          mask.appendChild(inner);
          (document.body || document.documentElement).appendChild(mask);
          state.mask = mask;
        }
      }
      if (!state.original) {
        const photo = state.target || (state.element?.contains(activeImage) ? activeImage : state.element);
        const rect = photo?.getBoundingClientRect();
        if (rect) {
          state.mask.style.left = `${rect.left + (window.scrollX || 0)}px`;
          state.mask.style.top = `${rect.top + (window.scrollY || 0)}px`;
          state.mask.style.width = `${rect.width}px`;
          state.mask.style.height = `${rect.height}px`;
        }
      }
      state.text.textContent = text || "Загрузка изображения…";
      state.element?.setAttribute("aria-busy", "true");
    }
    function hideMask(state) {
      if (!state || state.pending) return;
      if (state.original) {
        const original = state.original;
        state.mask.className = original.className;
        state.mask.style.cssText = original.cssText;
        state.mask.hidden = original.hidden;
        if (original.label) original.label.textContent = original.text;
        else state.text.remove();
        state.original = null;
      } else state.mask?.remove();
      state.mask = null;
      state.target = null;
      state.element?.removeAttribute("aria-busy");
    }
    function forgetRecovery(target) {
      const recovery = recoveries.get(target);
      if (!recovery) return;
      recovery.panel?.remove();
      host2.releaseSource(recovery.url);
      recoveries.delete(target);
    }
    const replaceInput = document.createElement("input");
    replaceInput.type = "file";
    replaceInput.accept = "image/*";
    replaceInput.hidden = true;
    (document.body || document.documentElement).appendChild(replaceInput);
    function bind(value) {
      const node = unwrap(value) || editorElement(value);
      const element = node?.closest?.(EDITABLE) || node?.querySelector?.(EDITABLE) || node && editorElement(findFroala(node));
      if (element) context = element;
      return host2;
    }
    function currentEditor2() {
      if (context?.isConnected) return context;
      context = document.activeElement?.closest?.(EDITABLE) || document.querySelector(EDITABLE);
      return context;
    }
    function hideNativeImageUi(value) {
      if (value) bind(value);
      const instance = host2.froala;
      safely(() => instance?.image?.hideResizer());
      safely(() => instance?.popups?.hide("image.edit"));
    }
    function sync(value) {
      if (value) bind(value);
      const element = currentEditor2();
      if (!element || syncing.has(element)) return;
      syncing.add(element);
      try {
        const instance = findFroala(element);
        debug("discovery/sync", element, { froala: !!instance });
        safely(() => instance?.undo?.saveStep());
        const notified = safely(() => {
          if (typeof instance?.events?.trigger !== "function") return false;
          instance.events.trigger("contentChanged");
          return true;
        });
        safely(() => instance?.placeholder?.refresh());
        if (!notified) element.dispatchEvent(new Event("input", { bubbles: true }));
      } finally {
        syncing.delete(element);
      }
    }
    async function uploadFile(file, onProgress = () => {}) {
      const {key, link} = await localUpload(await prepare(file), onProgress);
      return {key, url: link};
    }
    async function uploadEdited(file, target, { outW } = {}) {
      validateFile(file);
      const element = target?.closest?.(EDITABLE);
      if (destroyed || !target?.isConnected || !element) throw new Error("Изображение больше не находится в редакторе");
      const existing = recoveries.get(target);
      if (existing?.pending) return existing.pending;
      if (existing && existing.file !== file) forgetRecovery(target);
      let recovery = recoveries.get(target);
      if (!recovery) {
        const url = URL.createObjectURL(file);
        ownedSources.add(url);
        recovery = { file, target, url, outW, pending: null, panel: null };
        recoveries.set(target, recovery);
      }
      const state = stateFor(element);
      const run = async () => {
        state.pending += 1;
        showMask(state, "Сохранение изображения: 0%", target);
        if (recovery.button) recovery.button.disabled = true;
        try {
          const result = await uploadFile(recovery.file, (p) => showMask(state, `Сохранение изображения: ${Math.round(p * 100)}%`));
          if (destroyed || !target.isConnected) {
            forgetRecovery(target);
            return result;
          }
          host2.beforeChange(element);
          target.src = result.url;
          target.removeAttribute("srcset");
          target.removeAttribute("height");
          target.style.height = "";
          target.dataset.key = result.key;
          delete target.dataset.blobId;
          const shown = parseFloat(target.style.width) || target.getBoundingClientRect().width;
          if (Number.isFinite(recovery.outW) && recovery.outW > 0 && shown > recovery.outW) target.style.width = `${recovery.outW}px`;
          host2.scheduleDraft(element);
          forgetRecovery(target);
          return result;
        } catch (error) {
          debug("upload failed", error);
          if (!destroyed && target.isConnected) {
            if (!recovery.panel) {
              const panel = document.createElement("div");
              panel.className = "ztoast lzl lzl-keep is-in lzlab-upload-recovery";
              panel.setAttribute("role", "status");
              panel.style.maxWidth = "calc(100vw - 32px)";
              panel.style.bottom = `${24 + [...recoveries.values()].filter((r) => r.panel).length * 150}px`;
              const preview = document.createElement("img");
              preview.src = recovery.url;
              preview.alt = "Несохранённое изображение";
              preview.style.cssText = "display:block;max-width:180px;max-height:120px;margin-bottom:8px";
              const text = document.createElement("span");
              text.textContent = "Загрузка не удалась. Изображение сохранено в памяти. ";
              const button = document.createElement("button");
              button.type = "button";
              button.className = "z-btn is-sm";
              button.textContent = "Повторить";
              button.addEventListener("click", () => {
                uploadEdited(recovery.file, target, { outW: recovery.outW }).catch(() => {
                });
              });
              panel.appendChild(preview);
              panel.appendChild(text);
              panel.appendChild(button);
              (document.body || document.documentElement).appendChild(panel);
              recovery.panel = panel;
              recovery.button = button;
            }
            toast(`Не удалось сохранить: ${error.message}. Нажмите «Повторить».`);
          } else forgetRecovery(target);
          throw error;
        } finally {
          recovery.pending = null;
          if (recovery.button) recovery.button.disabled = false;
          state.pending = Math.max(0, state.pending - 1);
          if (state.pending) showMask(state, "Загрузка изображения…");
          else hideMask(state);
        }
      };
      recovery.pending = run();
      return recovery.pending;
    }
    async function resolveSource(src) {
      let local = src;
      let created = false;
      try {
        if (!/^(blob:|data:)/i.test(src)) {
          if (new URL(src, location.href).origin !== location.origin)
            throw new Error("Для редактирования загрузите изображение с устройства");
          const response = await fetch(src);
          if (!response.ok) throw new Error("Не удалось загрузить исходное фото");
          local = URL.createObjectURL(await response.blob());
          ownedSources.add(local);
          created = true;
        }
        const image = new Image();
        await new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = () => reject(new Error("Не удалось прочитать исходное изображение"));
          image.src = local;
        });
        if (destroyed) throw new Error("Редактор закрыт");
        const width = image.naturalWidth;
        const height = image.naturalHeight;
        const mobile = window.matchMedia?.("(pointer: coarse)")?.matches || /Android|iPhone|iPad|Mobile/i.test(window.navigator?.userAgent || "");
        const limit = (mobile ? 12 : 16) * 1e6;
        if (width * height <= limit) return local;
        const scale = Math.sqrt(limit / (width * height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.floor(width * scale));
        canvas.height = Math.max(1, Math.floor(height * scale));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Не удалось уменьшить изображение")), "image/png"));
        if (destroyed) throw new Error("Редактор закрыт");
        const output = URL.createObjectURL(blob);
        ownedSources.add(output);
        host2.releaseSource(local);
        toast(`Фото уменьшено: ${width}×${height} → ${canvas.width}×${canvas.height}`);
        canvas.width = canvas.height = 0;
        return output;
      } catch (error) {
        if (created) host2.releaseSource(local);
        debug("source error", error);
        throw error;
      }
    }
    const host2 = {
      bind,
      get editor() {
        return currentEditor2();
      },
      get wrapper() {
        const el = currentEditor2();
        return el?.closest(".fr-wrapper") || el?.parentElement || null;
      },
      get activeImage() {
        return activeImage;
      },
      get froala() {
        const el = currentEditor2();
        return el ? findFroala(el) : null;
      },
      replaceInput,
      uploadText,
      uploadFile,
      uploadEdited,
      showToast: toast,
      showUploadMask(text) {
        uploadText.textContent = text || "";
        showMask(stateFor(currentEditor2()), text);
      },
      hideUploadMask() {
        uploadText.textContent = "";
        hideMask(stateFor(currentEditor2()));
      },
      get pendingUploads() {
        return [...editorStates.values()].reduce((n, s) => n + s.pending, 0);
      },
      setActiveImage(img) {
        activeImage = img;
        if (img) hideNativeImageUi(img);
      },
      beforeChange(value) {
        if (value) bind(value);
        safely(() => host2.froala?.undo?.saveStep());
      },
      scheduleDraft: sync,
      updateState: sync,
      hideNativeImageUi,
      closeImageUi() {
        window.LZLAB?.closeImageUi?.();
        hideNativeImageUi();
      },
      tuiSourceFor(img) {
        return img?.currentSrc || img?.src || "";
      },
      resolveSource,
      ownSource(blob) {
        const url = URL.createObjectURL(blob);
        ownedSources.add(url);
        return url;
      },
      releaseSource(src) {
        if (ownedSources.delete(src)) URL.revokeObjectURL(src);
      },
      openImageEditor(img) {
        if (!img) return false;
        host2.setActiveImage(img);
        try {
          if (typeof window.LZLAB?.openEditor !== "function") throw new Error("Редактор фото ещё не загружен");
          host2.closeImageUi();
          return window.LZLAB.openEditor(img);
        } catch (error) {
          toast(`Не удалось открыть редактор: ${error.message}`);
          return false;
        }
      }
    };
    replaceInput.addEventListener("change", async () => {
      const file = replaceInput.files?.[0];
      const target = activeImage;
      const targetEditor = target?.closest(EDITABLE);
      replaceInput.value = "";
      if (!file || !target || !targetEditor) return;
      try {
        validateFile(file);
      } catch (error) {
        debug("replace validation", error);
        toast(error.message);
        return;
      }
      try {
        await uploadEdited(file, target);
      } catch (error) {
        debug("replace error", error);
      }
    });
    const trackContext = (event) => {
      const el = event.target?.closest?.(EDITABLE);
      if (el) bind(el);
    };
    for (const type of ["focusin", "pointerdown"]) document.addEventListener(type, trackContext, true);
    const guardPending = (event) => {
      const control = event.target?.closest?.("button, input, a, [data-cmd], [data-action]");
      const submit = event.type === "submit" || control?.type === "submit";
      const preview = control && /preview/i.test([control.name, control.id, control.className, control.getAttribute?.("data-cmd"), control.getAttribute?.("data-action"), control.getAttribute?.("href")].join(" "));
      if (!submit && !preview) return;
      const form = event.target?.closest?.("form") || control?.form;
      const blocked = [...editorStates.values()].some((state) => state.pending && (form ? form.contains(state.element) : state.element === currentEditor2()));
      if (!blocked) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      toast("Дождитесь завершения загрузки изображения");
    };
    for (const type of ["submit", "click"]) document.addEventListener(type, guardPending, true);
    host2.destroy = () => {
      destroyed = true;
      replaceInput.remove();
      for (const type of ["submit", "click"]) document.removeEventListener(type, guardPending, true);
      for (const state of editorStates.values()) {
        state.pending = 0;
        hideMask(state);
      }
      for (const target of [...recoveries.keys()]) forgetRecovery(target);
      for (const type of ["focusin", "pointerdown"]) document.removeEventListener(type, trackContext, true);
      for (const src of ownedSources) URL.revokeObjectURL(src);
      ownedSources.clear();
    };
    return host2;
  }
  // lzlab:styles
  var styles_default = { "menu": ':root {\n  --z-page: #0c0f0e;\n  --z-pop: #141817;\n  --z-control: #181e1c;\n  --z-control-h: #1f2725;\n  --z-line: #2b3833;\n  --z-on: #29322f;\n  --z-green: #228e5d;\n  --z-green-h: #27a06a;\n  --z-green-t: #00ba78;\n  --z-green-soft: rgba(34, 142, 93, .16);\n  --z-green-soft2: rgba(34, 142, 93, .26);\n  --z-text: #d6d6d6;\n  --z-strong: #eaeaea;\n  --z-muted: #8ca29a;\n  --z-red: #ea4c4c;\n  --z-red-soft: rgba(234, 76, 76, .13);\n  --z-tip: rgb(54, 54, 54);\n  --z-focus: 0 0 0 2px #2e614a;\n  --z-shadow: 0 12px 32px rgba(0, 0, 0, .5), 0 2px 6px rgba(0, 0, 0, .3);\n  --z-shadow-s: 0 4px 14px rgba(0, 0, 0, .35);\n  --z-font:\n    -apple-system,\n    BlinkMacSystemFont,\n    "Inter",\n    "Helvetica Neue",\n    sans-serif;\n  --z-ease: cubic-bezier(.2, .8, .2, 1);\n}\n.lzl,\n.lzl *,\n.lzl *::before,\n.lzl *::after {\n  box-sizing: border-box;\n}\n.lzl {\n  font-family: var(--z-font);\n  font-size: 14px;\n  line-height: 1.35;\n  color: var(--z-text);\n  -webkit-font-smoothing: antialiased;\n}\n.lzl :where(button) {\n  font: inherit;\n  color: inherit;\n  border: 0;\n  background: none;\n  margin: 0;\n  padding: 0;\n  cursor: pointer;\n  -webkit-tap-highlight-color: transparent;\n}\n.lzl :where(input, textarea) {\n  font: inherit;\n  color: inherit;\n  margin: 0;\n}\n.lzl i.far,\n.lzl i.fas,\n.lzl i.fal {\n  line-height: 1;\n  width: 1.15em;\n  text-align: center;\n}\n.lzl [hidden] {\n  display: none !important;\n}\n.z-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  height: 34px;\n  padding: 0 15px;\n  border-radius: 10px;\n  background: var(--z-control);\n  color: var(--z-text);\n  font-size: 14px;\n  font-weight: 500;\n  white-space: nowrap;\n  transition:\n    background .15s,\n    color .15s,\n    opacity .15s,\n    transform .15s;\n  user-select: none;\n}\n.lzl .z-btn:hover {\n  background: var(--z-control-h);\n  color: var(--z-strong);\n}\n.z-btn:active {\n  transform: scale(.98);\n}\n.z-btn:focus-visible,\n.z-ib:focus-visible,\n.z-chip:focus-visible,\n.z-seg button:focus-visible,\n.zp-align button:focus-visible,\n.zpD-edit:focus-visible {\n  outline: 0;\n  box-shadow: var(--z-focus);\n}\n.lzl .z-btn.is-primary {\n  background: var(--z-green);\n  color: #fff;\n}\n.lzl .z-btn.is-primary:hover {\n  background: var(--z-green-h);\n}\n.lzl .z-btn.is-ghost {\n  background: transparent;\n  color: var(--z-muted);\n}\n.lzl .z-btn.is-ghost:hover {\n  background: var(--z-control);\n  color: var(--z-text);\n}\n.lzl .z-btn.is-danger {\n  background: transparent;\n  color: var(--z-red);\n}\n.lzl .z-btn.is-danger:hover {\n  background: var(--z-red-soft);\n}\n.z-btn.is-sm {\n  height: 30px;\n  padding: 0 12px;\n  font-size: 13px;\n  border-radius: 9px;\n}\n.z-btn[disabled],\n.z-ib[disabled] {\n  opacity: .35;\n  pointer-events: none;\n}\n.z-btn i {\n  font-size: 13px;\n}\n.z-ib {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 34px;\n  height: 34px;\n  border-radius: 10px;\n  color: var(--z-muted);\n  font-size: 15px;\n  transition:\n    background .15s,\n    color .15s,\n    transform .15s;\n  flex: none;\n}\n.lzl .z-ib {\n  color: var(--z-muted);\n}\n.lzl .z-ib:hover {\n  background: var(--z-control-h);\n  color: var(--z-strong);\n}\n.z-ib:active {\n  transform: scale(.94);\n}\n.lzl .z-ib.is-on {\n  background: var(--z-on);\n  color: var(--z-strong);\n}\n.lzl .z-ib.is-danger:hover {\n  background: var(--z-red-soft);\n  color: var(--z-red);\n}\n.z-ib.is-sm {\n  width: 30px;\n  height: 30px;\n  font-size: 14px;\n  border-radius: 9px;\n}\n.z-alt-glyph {\n  font-size: 12px;\n  font-weight: 700;\n  letter-spacing: .01em;\n  font-family: var(--z-font);\n}\n.z-seg {\n  display: inline-flex;\n  gap: 2px;\n  padding: 3px;\n  border-radius: 11px;\n  background: var(--z-control);\n}\n.lzl .z-seg button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 7px;\n  height: 28px;\n  min-width: 34px;\n  padding: 0 11px;\n  border-radius: 8px;\n  color: var(--z-muted);\n  font-size: 13px;\n  white-space: nowrap;\n  transition: background .15s, color .15s;\n}\n.lzl .z-seg button:hover {\n  color: var(--z-strong);\n}\n.lzl .z-seg button.is-on {\n  background: var(--z-on);\n  color: var(--z-strong);\n}\n.z-seg.is-full {\n  display: flex;\n}\n.z-seg.is-full button {\n  flex: 1;\n}\n.z-field {\n  display: grid;\n  gap: 6px;\n  min-width: 0;\n}\n.z-field > span {\n  font-size: 12px;\n  color: var(--z-muted);\n}\n.z-input {\n  position: relative;\n  display: flex;\n  align-items: center;\n  height: 34px;\n  border-radius: 10px;\n  background: var(--z-control);\n  transition: box-shadow .15s, background .15s;\n  min-width: 0;\n}\n.z-input:focus-within {\n  box-shadow: var(--z-focus);\n}\n.lzl .z-input input,\n.lzl .z-input textarea {\n  width: 100%;\n  min-width: 0;\n  height: 100%;\n  padding: 0 10px;\n  border: 0;\n  outline: 0;\n  background: transparent;\n  color: var(--z-strong);\n  font-size: 14px;\n  box-shadow: none;\n}\n.lzl .z-input > i {\n  flex: none;\n  margin-left: 11px;\n  padding: 0;\n  color: var(--z-muted);\n  font-size: 13px;\n}\n.lzl .z-input > i + input {\n  padding-left: 8px;\n}\n.z-input em {\n  padding-right: 10px;\n  font-style: normal;\n  font-size: 12px;\n  color: var(--z-muted);\n}\n.z-input.is-area {\n  height: auto;\n  align-items: stretch;\n}\n.lzl .z-input.is-area textarea {\n  min-height: 64px;\n  padding: 9px 10px;\n  resize: none;\n  line-height: 1.45;\n}\n.z-input input::placeholder,\n.z-input textarea::placeholder {\n  color: #5d6b66;\n}\n.z-input.is-bad {\n  box-shadow: 0 0 0 2px rgba(234, 76, 76, .45);\n}\n.z-note {\n  font-size: 12px;\n  color: var(--z-muted);\n  line-height: 1.4;\n}\n.z-note.is-bad {\n  color: #f08a8a;\n}\n.z-switch {\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  cursor: pointer;\n  font-size: 13px;\n  color: var(--z-text);\n  user-select: none;\n}\n.z-switch input {\n  position: absolute;\n  opacity: 0;\n  pointer-events: none;\n}\n.z-switch b {\n  position: relative;\n  width: 34px;\n  height: 20px;\n  border-radius: 10px;\n  background: var(--z-line);\n  transition: background .2s;\n  flex: none;\n}\n.z-switch b::after {\n  content: "";\n  position: absolute;\n  top: 3px;\n  left: 3px;\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  background: #cfd8d4;\n  transition: transform .2s var(--z-ease), background .2s;\n}\n.z-switch input:checked + b {\n  background: var(--z-green);\n}\n.z-switch input:checked + b::after {\n  transform: translateX(14px);\n  background: #fff;\n}\n.z-switch input:focus-visible + b {\n  box-shadow: var(--z-focus);\n}\n.z-tipbox {\n  position: fixed;\n  z-index: 100000;\n  pointer-events: none;\n  padding: 6px 9px;\n  border-radius: 8px;\n  background: var(--z-tip);\n  color: #eaeaea;\n  font: 500 12px/1.2 var(--z-font);\n  white-space: nowrap;\n  box-shadow: 0 4px 14px rgba(0, 0, 0, .35);\n  opacity: 0;\n  transform: translateY(3px);\n  transition: opacity .12s, transform .12s var(--z-ease);\n}\n.z-tipbox.is-on {\n  opacity: 1;\n  transform: none;\n}\n.z-tipbox kbd {\n  margin-left: 8px;\n  padding: 1px 5px;\n  border-radius: 5px;\n  background: rgba(255, 255, 255, .1);\n  color: #b9c4bf;\n  font: 500 11px/1.3 var(--z-font);\n}\n.zsel {\n  position: absolute;\n  z-index: 3;\n  pointer-events: none;\n  border-radius: 2px;\n  box-shadow: 0 0 0 2px var(--z-green);\n}\n.zsel-h {\n  position: absolute;\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  background: #fff;\n  box-shadow: 0 0 0 2px var(--z-green), 0 2px 6px rgba(0, 0, 0, .4);\n  pointer-events: auto;\n  touch-action: none;\n}\n.zsel-h[data-c=nw] {\n  left: -7px;\n  top: -7px;\n  cursor: nwse-resize;\n}\n.zsel-h[data-c=ne] {\n  right: -7px;\n  top: -7px;\n  cursor: nesw-resize;\n}\n.zsel-h[data-c=sw] {\n  left: -7px;\n  bottom: -7px;\n  cursor: nesw-resize;\n}\n.zsel-h[data-c=se] {\n  right: -7px;\n  bottom: -7px;\n  cursor: nwse-resize;\n}\n.zsel-badge {\n  position: absolute;\n  right: 10px;\n  bottom: 10px;\n  padding: 4px 8px;\n  border-radius: 7px;\n  background: rgba(12, 15, 14, .82);\n  color: var(--z-strong);\n  font: 500 12px/1.2 var(--z-font);\n  font-variant-numeric: tabular-nums;\n  opacity: 0;\n  transition: opacity .15s;\n}\n.zsel.is-drag .zsel-badge {\n  opacity: 1;\n}\n.zpD {\n  position: fixed;\n  z-index: 1000;\n  left: 0;\n  top: 0;\n  width: 0;\n  height: 0;\n}\n.zpD.is-off > * {\n  visibility: hidden;\n  pointer-events: none;\n}\n.zpD-pill {\n  position: absolute;\n  display: flex;\n  gap: 2px;\n  padding: 3px;\n  border-radius: 11px;\n  background: rgba(20, 24, 23, .92);\n  -webkit-backdrop-filter: blur(12px);\n  backdrop-filter: blur(12px);\n  box-shadow: var(--z-shadow-s);\n  opacity: 0;\n  transform: translateY(-3px);\n  transition: opacity .15s, transform .2s var(--z-ease);\n}\n.zpD.is-in .zpD-pill {\n  opacity: 1;\n  transform: none;\n}\n.lzl .zpD-pill .z-ib {\n  width: 30px;\n  height: 30px;\n  border-radius: 8px;\n  color: #c9d3cf;\n  font-size: 14px;\n}\n.lzl .zpD-pill .z-ib:hover {\n  background: rgba(255, 255, 255, .08);\n  color: #fff;\n}\n.lzl .zpD-pill .z-ib.is-set {\n  color: #7fe0b8;\n}\n.lzl .zpD-pill .z-ib.is-on {\n  background: rgba(255, 255, 255, .1);\n  color: #fff;\n}\n.lzl .zpD-pill .z-ib.is-on.is-set {\n  color: #7fe0b8;\n}\n.lzl .zpD-pill .z-ib.is-danger:hover {\n  background: rgba(234, 76, 76, .2);\n  color: #ff8f8f;\n}\n.lzl .zpD-edit {\n  position: absolute;\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  height: 30px;\n  padding: 0 11px 0 10px;\n  border-radius: 9px;\n  background: var(--z-green);\n  color: #fff;\n  font-size: 13px;\n  font-weight: 500;\n  opacity: 0;\n  transform: translateY(3px);\n  transition:\n    opacity .15s,\n    transform .2s var(--z-ease),\n    background .15s;\n  white-space: nowrap;\n}\n.lzl .zpD-edit:hover {\n  background: var(--z-green-h);\n}\n.zpD-edit i {\n  font-size: 12px;\n}\n.zpD.is-in .zpD-edit {\n  opacity: 1;\n  transform: none;\n}\n.zpD-size {\n  position: absolute;\n  padding: 4px 8px;\n  border-radius: 7px;\n  background: rgba(20, 24, 23, .85);\n  color: #c9d3cf;\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n  opacity: 0;\n  transition: opacity .15s;\n  pointer-events: none;\n  white-space: nowrap;\n}\n.zpD.is-in .zpD-size {\n  opacity: 1;\n}\n.zp {\n  position: absolute;\n  border-radius: 14px;\n  background: var(--z-pop);\n  box-shadow: var(--z-shadow);\n  color: var(--z-text);\n  opacity: 0;\n  transform: translateY(4px) scale(.98);\n  transform-origin: 100% 0;\n  transition: opacity .14s, transform .18s var(--z-ease);\n}\n.zp.is-in {\n  opacity: 1;\n  transform: none;\n}\n.zp-layer {\n  width: 288px;\n  padding: 12px;\n}\n.zp-lh {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-height: 24px;\n  margin-bottom: 10px;\n}\n.zp-lh b {\n  font-size: 14px;\n  font-weight: 600;\n  color: var(--z-strong);\n}\n.zp-lh-r {\n  margin-left: auto;\n  font-size: 12px;\n  color: var(--z-muted);\n  font-variant-numeric: tabular-nums;\n}\n.zp-foot {\n  display: flex;\n  justify-content: flex-end;\n  align-items: center;\n  gap: 6px;\n  margin-top: 12px;\n}\n.zp-foot .z-btn.is-danger {\n  margin-right: auto;\n  padding: 0 10px;\n}\n.zp-link-opts {\n  display: flex;\n  align-items: center;\n  margin-top: 10px;\n}\n.zsize-row {\n  display: grid;\n  grid-template-columns: 1fr auto 1fr;\n  align-items: end;\n  gap: 6px;\n}\n.zsize-seg {\n  margin-top: 10px;\n}\n.zpD-card.is-mini {\n  padding: 4px;\n  border-radius: 12px;\n}\n.zp-align {\n  display: flex;\n  gap: 2px;\n}\n.lzl .zp-align button {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  height: 32px;\n  padding: 0 11px 0 9px;\n  border-radius: 8px;\n  color: var(--z-muted);\n  font-size: 13px;\n  white-space: nowrap;\n  transition: background .15s, color .15s;\n}\n.zp-align button i {\n  font-size: 13px;\n}\n.lzl .zp-align button:hover {\n  background: var(--z-control);\n  color: var(--z-strong);\n}\n.lzl .zp-align button.is-on {\n  background: var(--z-on);\n  color: var(--z-strong);\n}\n.ztoast {\n  position: fixed;\n  left: 50%;\n  bottom: 24px;\n  z-index: 100001;\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  padding: 8px 8px 8px 16px;\n  border-radius: 12px;\n  background: var(--z-pop);\n  box-shadow: var(--z-shadow);\n  color: var(--z-text);\n  font-size: 13px;\n  transform: translate(-50%, 10px);\n  opacity: 0;\n  transition: opacity .18s, transform .22s var(--z-ease);\n}\n.ztoast.is-in {\n  opacity: 1;\n  transform: translate(-50%, 0);\n}\n.ztoast.is-plain {\n  padding: 11px 16px;\n}\n.zc {\n  position: fixed;\n  inset: 0;\n  z-index: 100002;\n  display: grid;\n  place-items: center;\n  opacity: 0;\n  transition: opacity .16s;\n}\n.zc.is-in {\n  opacity: 1;\n}\n.zc-back {\n  position: absolute;\n  inset: 0;\n  background: rgba(5, 7, 6, .6);\n}\n.zc-card {\n  position: relative;\n  width: min(360px, calc(100vw - 32px));\n  padding: 20px;\n  border-radius: 16px;\n  background: var(--z-pop);\n  box-shadow: var(--z-shadow);\n  transform: scale(.97);\n  transition: transform .2s var(--z-ease);\n}\n.zc.is-in .zc-card {\n  transform: none;\n}\n.zc-card b {\n  display: block;\n  font-size: 16px;\n  font-weight: 600;\n  color: var(--z-strong);\n}\n.zc-card p {\n  margin: 8px 0 0;\n  font-size: 14px;\n  color: var(--z-muted);\n  line-height: 1.45;\n}\n.zc-foot {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 20px;\n}\n.lzl .z-btn.is-danger-fill {\n  background: rgba(234, 76, 76, .9);\n  color: #fff;\n}\n.lzl .z-btn.is-danger-fill:hover {\n  background: #f05a5a;\n}\n@media (max-width: 640px) {\n  .zp-layer {\n    width: min(288px, calc(100vw - 16px));\n  }\n}', "editor": '@font-face {\n  font-family: "Inter";\n  font-style: normal;\n  font-weight: 400 700;\n  font-display: swap;\n  src: url(data:font/woff2;base64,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) format("woff2");\n  unicode-range:\n    U+0301,\n    U+0400-045F,\n    U+0490-0491,\n    U+04B0-04B1,\n    U+2116;\n}\n@font-face {\n  font-family: "Inter";\n  font-style: normal;\n  font-weight: 400 700;\n  font-display: swap;\n  src: url(data:font/woff2;base64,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) format("woff2");\n  unicode-range:\n    U+0000-00FF,\n    U+0131,\n    U+0152-0153,\n    U+02BB-02BC,\n    U+02C6,\n    U+02DA,\n    U+02DC,\n    U+0304,\n    U+0308,\n    U+0329,\n    U+2000-206F,\n    U+20AC,\n    U+2122,\n    U+2191,\n    U+2193,\n    U+2212,\n    U+2215,\n    U+FEFF,\n    U+FFFD;\n}\nbody > textarea[data-fabric-hiddentextarea] {\n  position: fixed !important;\n}\n.z-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  height: 30px;\n  padding: 0 11px;\n  border-radius: 9px;\n  background: var(--z-control);\n  color: var(--z-text);\n  font-size: 13px;\n  white-space: nowrap;\n  transition: background .15s, color .15s;\n}\n.lzl .z-chip {\n  background: var(--z-control);\n  color: var(--z-text);\n}\n.lzl .z-chip:hover {\n  background: var(--z-control-h);\n  color: var(--z-strong);\n}\n.lzl .z-chip.is-on {\n  background: var(--z-on);\n  color: var(--z-strong);\n}\n.z-chips {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.z-ratio {\n  display: inline-block;\n  width: 14px;\n  height: 14px;\n  position: relative;\n  flex: none;\n}\n.z-ratio::after {\n  content: "";\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  width: var(--w, 12px);\n  height: var(--h, 12px);\n  transform: translate(-50%, -50%);\n  border-radius: 2.5px;\n  background: currentColor;\n  opacity: .5;\n}\n.z-chip.is-on .z-ratio::after {\n  opacity: 1;\n}\n.z-slider {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-width: 0;\n}\n.z-slider input[type=range] {\n  --p: 50%;\n  --a: 0%;\n  flex: 1;\n  min-width: 60px;\n  height: 20px;\n  margin: 0;\n  padding: 0;\n  background: transparent;\n  -webkit-appearance: none;\n  appearance: none;\n  cursor: pointer;\n}\n.z-slider input[type=range]:focus {\n  outline: 0;\n}\n.z-slider input[type=range]::-webkit-slider-runnable-track {\n  height: 4px;\n  border-radius: 2px;\n  background:\n    linear-gradient(\n      to right,\n      var(--z-line) 0 var(--a),\n      var(--z-green) var(--a) var(--p),\n      var(--z-line) var(--p) 100%);\n}\n.z-slider input[type=range]::-moz-range-track {\n  height: 4px;\n  border-radius: 2px;\n  background:\n    linear-gradient(\n      to right,\n      var(--z-line) 0 var(--a),\n      var(--z-green) var(--a) var(--p),\n      var(--z-line) var(--p) 100%);\n}\n.z-slider input[type=range]::-webkit-slider-thumb {\n  -webkit-appearance: none;\n  width: 16px;\n  height: 16px;\n  margin-top: -6px;\n  border-radius: 50%;\n  background: #eaeaea;\n  box-shadow: 0 1px 4px rgba(0, 0, 0, .5);\n  transition: transform .15s;\n}\n.z-slider input[type=range]::-moz-range-thumb {\n  width: 16px;\n  height: 16px;\n  border: 0;\n  border-radius: 50%;\n  background: #eaeaea;\n  box-shadow: 0 1px 4px rgba(0, 0, 0, .5);\n}\n.z-slider input[type=range]:active::-webkit-slider-thumb {\n  transform: scale(1.15);\n}\n.z-slider input[type=range]:focus-visible::-webkit-slider-thumb {\n  box-shadow: 0 0 0 3px #2e614a;\n}\n.z-slider output {\n  min-width: 42px;\n  text-align: right;\n  font-size: 13px;\n  color: var(--z-strong);\n  font-variant-numeric: tabular-nums;\n}\n.z-swatches {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n  align-items: center;\n}\n.lzl .z-sw {\n  position: relative;\n  width: 26px;\n  height: 26px;\n  border-radius: 50%;\n  background: var(--c);\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .1);\n  transition: box-shadow .12s;\n  flex: none;\n}\n.lzl .z-sw.is-on {\n  box-shadow:\n    inset 0 0 0 1px rgba(255, 255, 255, .1),\n    0 0 0 2px var(--z-pop),\n    0 0 0 4px #dfe5e3;\n}\n.lzl .z-sw.is-pick {\n  background:\n    conic-gradient(\n      from 0deg,\n      #ea4c4c,\n      #e68c17,\n      #f2c94c,\n      #00ba78,\n      #2394bc,\n      #8b6cf0,\n      #ea4c4c);\n  overflow: hidden;\n}\n.z-sw.is-pick input {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  opacity: 0;\n  cursor: pointer;\n}\nhtml.lztps-opened,\nhtml.lztps-opened body {\n  overflow: hidden;\n}\nhtml.lzl-editor-open {\n  scrollbar-gutter: auto !important;\n}\n.ze {\n  position: fixed;\n  inset: 0;\n  z-index: 10050;\n  background: var(--z-page);\n  opacity: 0;\n  transition: opacity .18s;\n}\n.ze.is-in {\n  opacity: 1;\n}\n.ze-stage {\n  position: relative;\n  min-width: 0;\n  min-height: 0;\n  overflow: hidden;\n  background: var(--z-page);\n}\n.ze-canvas {\n  position: absolute;\n  inset: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n.ze-loading {\n  position: absolute;\n  inset: 0;\n  z-index: 4;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 12px;\n  color: var(--z-muted);\n  font-size: 14px;\n  background: inherit;\n}\n.ze-spin {\n  width: 18px;\n  height: 18px;\n  border-radius: 50%;\n  border: 2px solid rgba(140, 162, 154, .25);\n  border-top-color: var(--z-green-t);\n  animation: zspin .8s linear infinite;\n}\n@keyframes zspin {\n  to {\n    transform: rotate(360deg);\n  }\n}\n.ze-compare {\n  position: absolute;\n  z-index: 5;\n  pointer-events: none;\n}\n.ze-compare img {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: contain;\n  background: var(--z-page);\n}\n.ze-compare span {\n  position: absolute;\n  top: 12px;\n  left: 50%;\n  transform: translateX(-50%);\n  padding: 5px 10px;\n  border-radius: 8px;\n  background: rgba(17, 22, 21, .85);\n  color: var(--z-strong);\n  font-size: 12px;\n}\n.z-ratio.is-free::after {\n  width: 12px;\n  height: 12px;\n  background: transparent;\n  box-shadow: inset 0 0 0 1.5px currentColor;\n  border-radius: 3px;\n}\n.ze-stickers {\n  display: grid;\n  grid-template-columns: repeat(4, 1fr);\n  gap: 6px;\n}\n.lzl .ze-stickers button {\n  display: grid;\n  place-items: center;\n  aspect-ratio: 1;\n  border-radius: 12px;\n  background: var(--z-control);\n  transition: background .15s;\n}\n.lzl .ze-stickers button:hover {\n  background: var(--z-control-h);\n}\n.ze-stickers svg {\n  width: 46%;\n  height: 46%;\n}\n.ze-redact {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 6px;\n}\n.lzl .ze-redact button {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 7px;\n  padding: 8px 6px 9px;\n  border-radius: 12px;\n  background: var(--z-control);\n  color: var(--z-muted);\n  font-size: 12px;\n  transition: background .15s, color .15s;\n}\n.lzl .ze-redact button:hover {\n  background: var(--z-control-h);\n  color: var(--z-strong);\n}\n.lzl .ze-redact button.is-on {\n  background: var(--z-on);\n  color: var(--z-strong);\n}\n.ze-rd {\n  display: block;\n  width: 100%;\n  height: 34px;\n  border-radius: 8px;\n}\n.ze-rd--pixel {\n  background:\n    conic-gradient(\n      #5d7a70 25%,\n      #8ca29a 0 50%,\n      #4a5f58 0 75%,\n      #a9bbb4 0) 0 0 / 12px 12px;\n}\n.ze-rd--blur {\n  background:\n    linear-gradient(\n      120deg,\n      #3d5850,\n      #8ca29a 45%,\n      #546f66 70%,\n      #9eb3ab);\n  filter: blur(2.5px);\n  transform: scale(.92);\n}\n.ze-rd--fill {\n  background: #0c0f0e;\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .06);\n}\n.ze-fgrid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 10px 8px;\n}\n.lzl .ze-fth {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 6px;\n  color: var(--z-muted);\n  font-size: 12px;\n}\n.ze-fth img {\n  display: block;\n  width: 100%;\n  aspect-ratio: 11 / 8;\n  border-radius: 10px;\n  object-fit: cover;\n  background: var(--z-control);\n  transition: box-shadow .12s;\n}\n.lzl .ze-fth:hover {\n  color: var(--z-strong);\n}\n.lzl .ze-fth.is-on {\n  color: var(--z-strong);\n}\n.ze-fth.is-on img {\n  box-shadow: 0 0 0 2px var(--z-pop), 0 0 0 4px #dfe5e3;\n}\n.lzl .ze-dtool {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  flex: none;\n  width: 70px;\n  height: 58px;\n  border-radius: 10px;\n  color: var(--z-muted);\n  font-size: 11px;\n  transition: background .15s, color .15s;\n}\n.ze-dtool i {\n  font-size: 17px;\n}\n.lzl .ze-dtool:hover {\n  background: var(--z-control);\n  color: var(--z-strong);\n}\n.lzl .ze-dtool.is-on {\n  background: var(--z-control);\n  color: var(--z-strong);\n}\n.ze-dtool.is-on i {\n  color: var(--z-green-t);\n}\n.ze--focus {\n  display: grid;\n  grid-template-rows: 64px minmax(0, 1fr) auto;\n  background: #090b0a;\n}\n.ze--focus .ze-stage {\n  background: #090b0a;\n}\n.ze-ftop {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 0 14px;\n}\n.ze-ftop-c {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  padding: 3px;\n  border-radius: 13px;\n  background: var(--z-pop);\n}\n.ze-ftop .z-btn {\n  min-width: 96px;\n}\n.lzl .ze-close {\n  justify-content: flex-start;\n  gap: 9px;\n  padding-left: 12px;\n}\n.ze-close i {\n  font-size: 15px;\n}\n.ze-fbottom {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 10px;\n  padding: 4px 12px 16px;\n  min-width: 0;\n}\n.ze-strip {\n  max-width: 100%;\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows .22s var(--z-ease), opacity .18s;\n}\n.ze-strip.is-open {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ze-strip > * {\n  min-height: 0;\n  overflow: hidden;\n}\n.zst {\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  max-width: 100%;\n  padding: 10px 12px;\n  border-radius: 14px;\n  background: var(--z-pop);\n}\n.zst.is-stack {\n  flex-direction: column;\n  align-items: stretch;\n  gap: 10px;\n  width: 616px;\n}\n.zst.is-stack > * {\n  flex: none;\n  min-width: 0;\n  max-width: 100%;\n}\n.zst.is-stack .zst-ftabs {\n  align-self: center;\n}\n.zst-body {\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  min-width: 0;\n}\n.zst-scroll.zst-body {\n  display: block;\n}\n.zst.is-stack .ze-fgrid.is-row {\n  justify-content: center;\n  width: max-content;\n  min-width: 100%;\n  padding: 4px;\n}\n.zst.is-stack .zst-slider.is-wide {\n  width: auto;\n  flex: 1;\n  min-width: 180px;\n}\n.zst-scroll {\n  min-width: 0;\n  overflow-x: auto;\n  scrollbar-width: none;\n}\n.zst-scroll::-webkit-scrollbar {\n  display: none;\n}\n.zst-chips,\n.zst .z-chips {\n  flex-wrap: nowrap;\n}\n.zst-end {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  margin-left: auto;\n  flex: none;\n}\n.zst-meta {\n  font-size: 12px;\n  color: var(--z-muted);\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n.zst-group {\n  display: flex;\n  gap: 2px;\n  flex: none;\n}\n.zst-fields {\n  align-items: center;\n  gap: 6px;\n}\n.zst-fields .z-input {\n  width: 96px;\n}\n.zst-slider {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  width: 230px;\n  flex: none;\n}\n.zst-slider .z-slider {\n  flex: 1;\n}\n.zst-slider.is-wide {\n  width: 300px;\n}\n.zst-slider output {\n  min-width: 30px;\n}\n.zst-hint {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  white-space: nowrap;\n  font-size: 13px;\n  color: var(--z-muted);\n  flex: none;\n}\n.zst-badge {\n  margin-left: 2px;\n  font-style: normal;\n  font-size: 11px;\n  color: var(--z-muted);\n  font-variant-numeric: tabular-nums;\n}\n.zst .z-swatches {\n  flex-wrap: nowrap;\n  flex: none;\n}\n.ze-abg {\n  display: inline-grid;\n  place-items: center;\n  width: 18px;\n  height: 18px;\n  border-radius: 4px;\n  background: rgba(255, 255, 255, .14);\n  color: var(--z-strong);\n  font-size: 12px;\n  font-weight: 700;\n  line-height: 1;\n}\n.z-chip.is-on .ze-abg {\n  background: #eaeaea;\n  color: #141817;\n}\n.zst .z-sw {\n  width: 24px;\n  height: 24px;\n}\n.zst .z-seg {\n  flex: none;\n}\n.zst-ftabs {\n  flex: none;\n}\n.ze-fgrid.is-row {\n  display: flex;\n  gap: 8px;\n}\n.ze-fgrid.is-row .ze-fth {\n  width: 76px;\n  flex: none;\n}\n.ze-fgrid.is-row .ze-fth img {\n  aspect-ratio: 1;\n  border-radius: 12px;\n}\n.ze-stickers.is-row {\n  display: flex;\n  gap: 4px;\n  flex: none;\n}\n.ze-stickers.is-row button {\n  width: 38px;\n  height: 38px;\n  aspect-ratio: auto;\n  border-radius: 10px;\n}\n.ze-redact.is-row {\n  display: flex;\n  flex: none;\n}\n.ze-redact.is-row button {\n  flex-direction: row;\n  gap: 8px;\n  padding: 0 12px 0 6px;\n  height: 36px;\n}\n.ze-redact.is-row .ze-rd {\n  width: 24px;\n  height: 24px;\n  border-radius: 6px;\n}\n.ze-redact.is-row .ze-rd--pixel {\n  background-size: 8px 8px;\n}\n.ze-dock {\n  display: flex;\n  gap: 2px;\n  max-width: 100%;\n  padding: 5px;\n  border-radius: 14px;\n  background: var(--z-pop);\n  overflow-x: auto;\n  scrollbar-width: none;\n}\n.ze-dock::-webkit-scrollbar {\n  display: none;\n}\n.zr-dial {\n  position: relative;\n  width: 320px;\n  height: 46px;\n  overflow: hidden;\n  cursor: ew-resize;\n  touch-action: none;\n  flex: none;\n  -webkit-mask-image:\n    linear-gradient(\n      90deg,\n      transparent,\n      #000 20%,\n      #000 80%,\n      transparent);\n  mask-image:\n    linear-gradient(\n      90deg,\n      transparent,\n      #000 20%,\n      #000 80%,\n      transparent);\n  outline: 0;\n}\n.zr-ticks {\n  position: absolute;\n  left: 50%;\n  top: 6px;\n  width: 541px;\n  height: 16px;\n  margin-left: -270px;\n  transform: translateX(var(--x));\n  background:\n    repeating-linear-gradient(\n      90deg,\n      rgba(214, 214, 214, .55) 0 1px,\n      transparent 1px 30px) 0 0 / 30px 16px no-repeat,\n    repeating-linear-gradient(\n      90deg,\n      rgba(214, 214, 214, .55) 0 1px,\n      transparent 1px 30px),\n    repeating-linear-gradient(\n      90deg,\n      rgba(140, 162, 154, .3) 0 1px,\n      transparent 1px 6px) 0 5px / 100% 8px no-repeat;\n}\n.zr-dial.is-drag .zr-ticks {\n  transition: none;\n}\n.zr-needle {\n  position: absolute;\n  left: 50%;\n  top: 2px;\n  width: 2px;\n  height: 24px;\n  margin-left: -1px;\n  border-radius: 1px;\n  background: var(--z-green-t);\n}\n.zr-dial b {\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 1px;\n  text-align: center;\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--z-strong);\n  font-variant-numeric: tabular-nums;\n}\n.ze-objbar {\n  position: absolute;\n  z-index: 6;\n  display: flex;\n  gap: 2px;\n  padding: 4px;\n  border-radius: 12px;\n  background: rgba(20, 24, 23, .94);\n  box-shadow: var(--z-shadow-s);\n}\n@media (max-width: 640px) {\n  .ze-fbottom {\n    padding: 4px 8px 10px;\n  }\n  .zst {\n    flex-wrap: wrap;\n    justify-content: center;\n    gap: 10px;\n    row-gap: 10px;\n    width: 100%;\n    padding: 10px;\n  }\n  .zst-scroll {\n    flex: 1 1 100%;\n  }\n  .zst.is-stack {\n    width: 100%;\n    flex-wrap: nowrap;\n  }\n  .zst-body {\n    flex-wrap: wrap;\n    justify-content: center;\n    gap: 10px;\n  }\n  .zst.is-stack .zst-slider.is-wide {\n    flex: 1 1 100%;\n  }\n  .zst-end {\n    margin-left: 0;\n  }\n  .zst .z-swatches {\n    order: 5;\n    flex: 1 1 100%;\n    justify-content: center;\n  }\n  .zst-hint {\n    display: none;\n  }\n  .zst .z-chips {\n    flex-wrap: wrap;\n    justify-content: center;\n  }\n  .zst .zst-scroll .z-chips {\n    flex-wrap: nowrap;\n    justify-content: flex-start;\n  }\n  .zst-slider,\n  .zst-slider.is-wide {\n    width: auto;\n    flex: 1 1 150px;\n    max-width: 100%;\n  }\n  .zr-dial {\n    width: 176px;\n  }\n  .lzl .ze-dtool {\n    width: 60px;\n    height: 54px;\n    font-size: 10.5px;\n  }\n  .ze-ftop .z-btn {\n    min-width: 0;\n  }\n}' };

  // userscript/entry.js
  if (!window.__LZLAB_USERSCRIPT__) {
    window.__LZLAB_USERSCRIPT__ = true;
    bootstrap().catch((error) => {
      delete window.__LZLAB_USERSCRIPT__;
      console.error("[Lolz Photo Lab] Initialization failed", error);
    });
  }
  function injectStyle(name) {
    const id = `lzlab-style-${name}`;
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = styles_default[name];
    (document.head || document.documentElement).append(style);
  }
  async function bootstrap() {
    if (!document.body) {
      await new Promise((resolve) => document.addEventListener("DOMContentLoaded", resolve, { once: true }));
    }
    window.tui = window.tui || {};
    window.tui.usageStatistics = false;
    const host2 = createLiveHost();
    let editorPromise;
    host2.loadEditor = () => {
      if (!editorPromise) {
        injectStyle("editor");
        editorPromise = Promise.resolve().then(() => (init_editor(), editor_exports)).then((module) => module.openLabEditor).catch((error) => {
          editorPromise = void 0;
          throw error;
        });
      }
      return editorPromise;
    };
    window.__LZLAB_HOST = host2;
    injectStyle("menu");
    await Promise.resolve().then(() => (init_lab(), lab_exports));

  }
})();
