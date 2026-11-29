// SPDX-License-Identifier: Apache-2.0
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const script = fs.readFileSync(path.join(__dirname, "../assets/denmark/slideshow.js"), "utf8");
const sceneScript = fs.readFileSync(path.join(__dirname, "../assets/denmark/scenes.js"), "utf8");
const scenes = vm.runInNewContext(sceneScript + "\nDENMARK_SCENES;");

function setup(options = {}) {
  const photo = { style: {}, hidden: true };
  const sceneLocation = { hidden: true };
  const error = { hidden: true };
  const pending = [];
  const timers = new Map();
  const listeners = {};
  let timerId = 0;
  let animationOptions;
  let showDayDate;
  const document = {
    hidden: false,
    getElementById: (id) => ({ photo, "scene-location": sceneLocation }[id] || error),
    addEventListener: (name, listener) => { listeners[name] = listener; }
  };
  vm.runInNewContext(sceneScript + "\n" + script, {
    document,
    DenmarkChristmas: function (canvas, options) { animationOptions = options; },
    DayDateHeader: function (element, enabled) { showDayDate = enabled; },
    location: { hash: "#" + encodeURIComponent(JSON.stringify(options)) },
    Image: function () { pending.push(this); },
    setTimeout: (callback, delay) => {
      timers.set(++timerId, { callback, delay });
      return timerId;
    },
    clearTimeout: (id) => timers.delete(id)
  });
  function tick() {
    const [id, timer] = timers.entries().next().value;
    timers.delete(id);
    timer.callback();
  }
  return { photo, sceneLocation, error, pending, timers, document, listeners, tick, animationOptions, showDayDate };
}

test("loads bundled photos before display, rotates and wraps", () => {
  const state = setup({ interval: 5, fit: "contain" });
  assert.equal(state.photo.hidden, true);
  assert.equal(state.photo.style.objectFit, "contain");
  assert.equal(scenes.length, 23);
  assert.equal(new Set(scenes.map((scene) => scene.src)).size, 23);
  const sequence = [...scenes, scenes[0]];
  sequence.forEach((scene, index) => {
    const image = state.pending[index];
    assert.equal(image.src, scene.src);
    assert.equal(fs.existsSync(path.join(__dirname, "../assets/denmark", image.src)), true);
    image.onload();
    assert.equal(state.photo.src, image.src);
    assert.equal(state.sceneLocation.textContent, scene.title);
    assert.equal(state.sceneLocation.hidden, true);
    assert.equal(state.photo.hidden, false);
    assert.equal(state.timers.values().next().value.delay, 5000);
    if (index < sequence.length - 1) state.tick();
  });
});

test("pauses when hidden and resumes without accumulating timers", () => {
  const state = setup();
  state.pending[0].onload();
  state.document.hidden = true;
  state.listeners.visibilitychange();
  assert.equal(state.timers.size, 0);
  state.document.hidden = false;
  state.listeners.visibilitychange();
  state.listeners.visibilitychange();
  assert.equal(state.timers.size, 1);
  state.tick();
  state.document.hidden = true;
  state.listeners.visibilitychange();
  state.pending[1].onload();
  assert.equal(state.timers.size, 0);
  state.document.hidden = false;
  state.listeners.visibilitychange();
  assert.equal(state.timers.size, 1);
});

test("reports broken photos, keeps the current image, then recovers", () => {
  const state = setup();
  state.pending[0].onload();
  state.tick();
  state.pending[1].onerror();
  assert.equal(state.error.hidden, false);
  assert.match(state.error.textContent, /Cannot load Grenen, Skagen/);
  assert.equal(state.photo.src, "photos/nyhavn.png");
  state.tick();
  state.pending[2].onload();
  assert.equal(state.error.hidden, true);
  assert.equal(state.photo.src, "photos/bornholm.png");
});

test("invalid settings fail visibly without starting a slideshow", () => {
  for (const options of [null, [], { interval: 0 }, { interval: "30" }, { fit: "stretch" },
    { snow: "Rain" }, { santa: "true" }, { santaInterval: 0 }, { santaInterval: 1801 },
    { candle: "true" }, { showDayDate: "true" }, { showLocation: "true" }]) {
    const state = setup(options);
    assert.equal(state.error.hidden, false);
    assert.match(state.error.textContent, /Cannot start Denmark Christmas/);
    assert.equal(state.pending.length, 0);
    assert.equal(state.timers.size, 0);
  }
});

test("passes animation defaults for existing installations and honors disabled effects", () => {
  const defaults = setup({ interval: 60, fit: "contain" });
  assert.equal(defaults.animationOptions.snow, "Steady");
  assert.equal(defaults.animationOptions.santa, true);
  assert.equal(defaults.animationOptions.santaInterval, 120);
  assert.equal(defaults.animationOptions.candle, true);
  assert.equal(defaults.showDayDate, true);
  assert.equal(defaults.sceneLocation.hidden, true);
  const enabled = setup({ showLocation: true });
  enabled.pending[0].onload();
  assert.equal(enabled.sceneLocation.textContent, scenes[0].title);
  assert.equal(enabled.sceneLocation.hidden, false);
  const disabled = setup({ snow: "Off", santa: false, santaInterval: 300, candle: false, showDayDate: false, showLocation: false });
  assert.equal(disabled.animationOptions.snow, "Off");
  assert.equal(disabled.animationOptions.santa, false);
  assert.equal(disabled.animationOptions.santaInterval, 300);
  assert.equal(disabled.animationOptions.candle, false);
  assert.equal(disabled.showDayDate, false);
  disabled.pending[0].onload();
  assert.equal(disabled.sceneLocation.hidden, true);
});
