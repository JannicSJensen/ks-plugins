// SPDX-License-Identifier: Apache-2.0
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const script = fs.readFileSync(path.join(__dirname, "../assets/denmark/effects.js"), "utf8");
const Animation = vm.runInNewContext(script + "\nDenmarkChristmas;");

function setup(options = {}) {
  const frames = new Map();
  const listeners = new Map();
  const drawing = [];
  let nextFrame = 0;
  const context = {
    clearRect: () => { drawing.length = 0; },
    fillRect(x, y, width, height) { drawing.push({ color: this.fillStyle, x, y, width, height }); }
  };
  const canvas = { clientWidth: 1280, clientHeight: 720, getContext: () => context };
  const document = {
    hidden: false,
    addEventListener: (event, listener) => listeners.set(event, listener),
    removeEventListener: (event) => listeners.delete(event)
  };
  const environment = {
    document,
    requestAnimationFrame: (callback) => { frames.set(++nextFrame, callback); return nextFrame; },
    cancelAnimationFrame: (id) => frames.delete(id),
    addEventListener: (event, listener) => listeners.set(event, listener),
    removeEventListener: (event) => listeners.delete(event)
  };
  const animation = new Animation(canvas, { snow: "Steady", santa: true, santaInterval: 120, candle: false, ...options }, environment);
  function tick(timestamp) {
    const [id, callback] = frames.entries().next().value;
    frames.delete(id);
    callback(timestamp);
  }
  return { animation, canvas, document, frames, listeners, drawing, tick };
}

test("snow falls in pixel steps and wraps at the bottom", () => {
  const state = setup({ santa: false });
  state.tick(0);
  const flake = state.animation.flakes[0];
  flake.y = 10;
  state.tick(40);
  assert.ok(flake.y > 10);
  assert.equal(state.drawing.length, 90);
  assert.ok(state.drawing.every((pixel) => Number.isInteger(pixel.x) && Number.isInteger(pixel.y)));
  flake.y = state.canvas.height + 1;
  state.tick(80);
  assert.equal(flake.y, -flake.size);
});

test("calendar candle burns continuously through December and resets after New Year", () => {
  const first = Animation.candleState(new Date(2026, 11, 1, 0));
  const firstNoon = Animation.candleState(new Date(2026, 11, 1, 12));
  const second = Animation.candleState(new Date(2026, 11, 2, 0));
  assert.equal(first.progress, 0);
  assert.equal(firstNoon.progress, 0.5 / 24);
  assert.equal(second.progress, 1 / 24);
  assert.equal(first.numbered, true);
  assert.equal(first.lit, true);
  const christmasEve = Animation.candleState(new Date(2026, 11, 24, 23, 59, 59));
  assert.ok(christmasEve.progress > 0.999 && christmasEve.progress < 1);
  assert.equal(christmasEve.lit, true);
  const christmasDay = Animation.candleState(new Date(2026, 11, 25));
  assert.equal(christmasDay.progress, 1);
  assert.equal(christmasDay.lit, false);
  for (const date of [new Date(2026, 10, 30), new Date(2027, 0, 1)]) {
    const state = Animation.candleState(date);
    assert.equal(state.progress, 0);
    assert.equal(state.numbered, false);
    assert.equal(state.lit, true);
  }
});

test("candle keeps flame animation active when snow and Santa are off", () => {
  const state = setup({ snow: "Off", santa: false, candle: true });
  assert.equal(state.frames.size, 1);
  state.animation.drawCandle(state.animation.context, state.canvas.width, state.canvas.height, new Date(2026, 11, 1));
  const fullHeight = state.drawing.find((pixel) => pixel.color === "#fff1cf").height;
  assert.ok(state.drawing.some((pixel) => pixel.color === "#9d3040"));
  state.drawing.length = 0;
  state.animation.drawCandle(state.animation.context, state.canvas.width, state.canvas.height, new Date(2026, 11, 24));
  const stubHeight = state.drawing.find((pixel) => pixel.color === "#fff1cf").height;
  assert.ok(stubHeight < fullHeight);
  state.drawing.length = 0;
  state.animation.drawCandle(state.animation.context, state.canvas.width, state.canvas.height, new Date(2026, 11, 25));
  assert.equal(state.drawing.some((pixel) => pixel.color === "#ffb73d"), false);
  assert.equal(state.drawing.some((pixel) => pixel.color === "#9d3040"), false);
});

test("Santa and reindeer cross the sky only during scheduled flights", () => {
  const state = setup({ snow: "Off", santaInterval: 30 });
  state.tick(0);
  assert.equal(state.drawing.length, 0);
  state.animation.elapsed = 11;
  state.tick(40);
  const firstX = state.drawing.find((pixel) => pixel.color === "#df343e").x;
  assert.ok(state.drawing.some((pixel) => pixel.color === "#95623c"));
  state.tick(80);
  const secondX = state.drawing.find((pixel) => pixel.color === "#df343e").x;
  assert.ok(secondX >= firstX);
  state.animation.elapsed = 18;
  state.tick(120);
  assert.equal(state.drawing.length, 0);
  state.animation.elapsed = 41;
  state.tick(160);
  assert.ok(state.drawing.length > 0);
});

test("hidden surfaces pause animations without jumping forward on resume", () => {
  const state = setup();
  state.tick(0);
  state.tick(40);
  const elapsed = state.animation.elapsed;
  state.document.hidden = true;
  state.listeners.get("visibilitychange")();
  assert.equal(state.frames.size, 0);
  state.document.hidden = false;
  state.listeners.get("visibilitychange")();
  state.listeners.get("visibilitychange")();
  assert.equal(state.frames.size, 1);
  state.tick(100000);
  assert.equal(state.animation.elapsed, elapsed);
  state.animation.stop();
  assert.equal(state.frames.size, 0);
  assert.equal(state.listeners.size, 0);
});

test("disabled effects do no frame work and portrait resize keeps a bounded pixel canvas", () => {
  const state = setup({ snow: "Off", santa: false });
  assert.equal(state.frames.size, 0);
  assert.equal(state.animation.flakes.length, 0);
  state.canvas.clientWidth = 720;
  state.canvas.clientHeight = 1280;
  state.listeners.get("resize")();
  assert.ok(state.canvas.height <= 480);
  assert.ok(state.canvas.height > state.canvas.width);
  assert.equal(state.frames.size, 0);
});
