// SPDX-License-Identifier: Apache-2.0
const CALENDAR_DIGITS = [
  ["111", "101", "101", "101", "111"],
  ["010", "110", "010", "010", "111"],
  ["111", "001", "111", "100", "111"],
  ["111", "001", "111", "001", "111"],
  ["101", "101", "111", "001", "001"],
  ["111", "100", "111", "001", "111"],
  ["111", "100", "111", "101", "111"],
  ["111", "001", "010", "010", "010"],
  ["111", "101", "111", "101", "111"],
  ["111", "101", "111", "001", "111"]
];

class DenmarkChristmas {
  constructor(canvas, options, environment = window) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    if (!this.context) throw new Error("Pixel animation canvas is unavailable.");
    this.options = options;
    this.environment = environment;
    this.elapsed = 0;
    this.lastFrame = null;
    this.stopped = false;
    this.frame = (timestamp) => this.render(timestamp);
    this.visibility = () => this.resume();
    this.onResize = () => this.resize();
    this.onPageHide = () => this.stop();
    environment.document.addEventListener("visibilitychange", this.visibility);
    environment.addEventListener("resize", this.onResize);
    environment.addEventListener("pagehide", this.onPageHide);
    this.resize();
    this.resume();
  }

  resize() {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const scale = Math.max(3, width / 480, height / 480);
    this.canvas.width = Math.max(1, Math.round(width / scale));
    this.canvas.height = Math.max(1, Math.round(height / scale));
    this.context.imageSmoothingEnabled = false;
    const count = { Off: 0, Light: 32, Steady: 90, Blizzard: 180 }[this.options.snow];
    this.flakes = Array.from({ length: count }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      speed: 8 + Math.random() * 18,
      size: Math.random() < 0.2 ? 2 : 1
    }));
  }

  resume() {
    this.environment.cancelAnimationFrame(this.request);
    this.lastFrame = null;
    if (!this.stopped && !this.environment.document.hidden &&
        (this.options.snow !== "Off" || this.options.santa || this.options.candle)) {
      this.request = this.environment.requestAnimationFrame(this.frame);
    }
  }

  render(timestamp) {
    if (this.stopped || this.environment.document.hidden) return;
    this.request = this.environment.requestAnimationFrame(this.frame);
    if (this.lastFrame !== null && timestamp - this.lastFrame < 1000 / 30) return;
    const delta = this.lastFrame === null ? 0 :
      Math.max(0, Math.min(0.1, (timestamp - this.lastFrame) / 1000));
    this.lastFrame = timestamp;
    this.elapsed += delta;
    const context = this.context;
    const { width, height } = this.canvas;
    context.clearRect(0, 0, width, height);
    this.drawSanta(context, width, height);
    const blizzard = this.options.snow === "Blizzard";
    context.fillStyle = "#e6f4ff";
    for (const flake of this.flakes) {
      flake.x = (flake.x + (blizzard ? 24 : 4) * delta) % width;
      flake.y += flake.speed * (blizzard ? 2 : 1) * delta;
      if (flake.y > height) {
        flake.y = -flake.size;
        flake.x = Math.random() * width;
      }
      context.fillRect(Math.floor(flake.x), Math.floor(flake.y), flake.size, flake.size);
    }
    if (this.options.candle) this.drawCandle(context, width, height, new Date());
  }

  static candleState(date) {
    if (!Number.isFinite(date.getTime())) throw new Error("Invalid calendar candle date.");
    if (date.getMonth() !== 11) return { progress: 0, numbered: false, lit: true };
    if (date.getDate() > 24) return { progress: 1, numbered: false, lit: false };
    const fraction = (date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds()) / 86400;
    return { progress: (date.getDate() - 1 + fraction) / 24, numbered: true, lit: true };
  }

  drawCandle(context, width, height, date) {
    const state = DenmarkChristmas.candleState(date);
    const x = width - 34;
    const bottom = height - 13;
    const fullHeight = Math.min(156, Math.max(24, height - 35));
    const burnHeight = fullHeight - 12;
    const top = Math.round(bottom - fullHeight + burnHeight * state.progress);
    context.fillStyle = "#b99a64";
    context.fillRect(x - 1, top + 1, 22, bottom - top);
    context.fillStyle = "#fff1cf";
    context.fillRect(x, top, 20, bottom - top);
    context.fillStyle = "#dcc498";
    context.fillRect(x, top, 3, bottom - top);
    context.fillStyle = "#fff9e8";
    context.fillRect(x + 16, top + 1, 3, bottom - top - 1);
    context.fillStyle = "#e6d3a5";
    context.fillRect(x + 3, top, 14, 2);
    if (state.numbered) {
      const spacing = burnHeight / 24;
      for (let day = 1; day <= 24; day++) {
        const y = Math.round(bottom - fullHeight + 5 + (day - 1) * spacing);
        if (spacing < 5 && day % 2 !== 0) continue;
        this.number(context, day, x + (day < 10 ? 8 : 6), y, top, bottom);
      }
    }
    context.fillStyle = "#235c45";
    context.fillRect(x - 7, bottom + 3, 34, 4);
    context.fillStyle = "#3e8050";
    context.fillRect(x - 4, bottom + 1, 5, 3);
    context.fillRect(x + 19, bottom + 1, 5, 3);
    context.fillStyle = "#d93645";
    context.fillRect(x - 3, bottom + 3, 2, 2);
    context.fillRect(x + 22, bottom + 3, 2, 2);
    context.fillStyle = "#d3ac68";
    context.fillRect(x - 2, bottom, 24, 3);
    context.fillStyle = "#282139";
    context.fillRect(x + 9, top - 3, 2, 4);
    if (state.lit) {
      const flicker = Math.sin(this.elapsed * 17) + Math.sin(this.elapsed * 29) * 0.6;
      const flameHeight = 10 + Math.round(flicker);
      const sway = Math.round(Math.sin(this.elapsed * 9));
      context.fillStyle = "#e95b24";
      context.fillRect(x + 6, top - 7, 8, 4);
      context.fillStyle = "#ffb73d";
      context.fillRect(x + 7, top - flameHeight, 6, flameHeight - 3);
      context.fillRect(x + 9 + sway, top - flameHeight - 3, 2, 5);
      context.fillStyle = "#fff5bc";
      context.fillRect(x + 9, top - 7, 2, 4);
    } else {
      context.fillStyle = "#8b9caf";
      for (let index = 0; index < 4; index++) {
        const rise = (this.elapsed * 5 + index * 4) % 17;
        context.fillRect(x + 9 + Math.round(Math.sin(rise)), Math.round(top - 4 - rise), 1, 2);
      }
    }
  }

  number(context, value, x, y, top, bottom) {
    context.fillStyle = "#9d3040";
    String(value).split("").forEach((digit, index) => {
      CALENDAR_DIGITS[Number(digit)].forEach((row, dy) => {
        if (y + dy < top + 2 || y + dy >= bottom) return;
        for (let dx = 0; dx < row.length; dx++) {
          if (row[dx] === "1") context.fillRect(x + index * 4 + dx, y + dy, 1, 1);
        }
      });
    });
  }

  drawSanta(context, width, height) {
    if (!this.options.santa || this.elapsed < 5) return;
    const phase = (this.elapsed - 5) % this.options.santaInterval;
    if (phase >= 12) return;
    const x = Math.round(-100 + (width + 110) * phase / 12);
    const y = Math.round(height * 0.18 + Math.sin(phase * 2) * 2);
    const palette = {
      r: "#df343e", d: "#8c182d", w: "#fff4db", s: "#f6c18c",
      b: "#95623c", a: "#d3ac68", k: "#282139", g: "#ffc85c"
    };
    this.sprite(context, [
      ".............rrrw.......",
      "............rrrrrr......",
      "..bbbb......wwwwww......",
      ".bbbbbb.....ssksww......",
      ".bbbbbbb....swwwww......",
      ".bbbbbbb....wwwww.......",
      ".bbbbbbb...rrrrrrr......",
      ".bbbbbbb...rrwrrrr......",
      "ddbbbbbbdddrrrrrrr....dd",
      "ddddddddddddddddddddddd",
      ".rrrrrrrrrrrrrrrrrrrrr.",
      "..ddddddddddddddddddd..",
      "....gg............gg...",
      ".gggggggggggggggggggggg",
      "gg....................g"
    ], palette, x, y);
    context.fillStyle = palette.g;
    context.fillRect(x + 22, y + 8, 66, 1);
    for (let index = 0; index < 3; index++) {
      const deerX = x + 31 + index * 22;
      const deerY = y + Math.round(Math.sin(phase * 8 + index) * 2);
      this.sprite(context, [
        ".............a..a...",
        "............aa.aa...",
        ".............aaa....",
        ".............bba....",
        "............bbkbr...",
        "............bbbbb...",
        "..bbbbbbbbbbbbbb....",
        ".bbbbbbbbbbbbbb.....",
        "abbbbbbbbbbbbb......",
        "..bbbbbbbbbbb.......",
        "...bb.....bb........"
      ], palette, deerX, deerY);
      context.fillStyle = palette.b;
      const stride = Math.sin(phase * 10 + index) > 0 ? 2 : -2;
      context.fillRect(deerX + 3 + stride, deerY + 11, 2, 3);
      context.fillRect(deerX + 10 - stride, deerY + 11, 2, 3);
    }
  }

  sprite(context, rows, palette, x, y) {
    rows.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx++) {
        if (row[dx] === ".") continue;
        context.fillStyle = palette[row[dx]];
        context.fillRect(x + dx, y + dy, 1, 1);
      }
    });
  }

  stop() {
    this.stopped = true;
    this.environment.cancelAnimationFrame(this.request);
    this.environment.document.removeEventListener("visibilitychange", this.visibility);
    this.environment.removeEventListener("resize", this.onResize);
    this.environment.removeEventListener("pagehide", this.onPageHide);
  }
}
