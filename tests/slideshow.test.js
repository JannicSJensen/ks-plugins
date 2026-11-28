// SPDX-License-Identifier: Apache-2.0
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const script = fs.readFileSync(path.join(__dirname, "../assets/denmark/slideshow.js"), "utf8");

function setup(options = {}) {
  const photo = { style: {}, hidden: true };
  const error = { hidden: true };
  const pending = [];
  const timers = new Map();
  const listeners = {};
  let timerId = 0;
  const document = {
    hidden: false,
    getElementById: (id) => id === "photo" ? photo : error,
    addEventListener: (name, listener) => { listeners[name] = listener; }
  };
  vm.runInNewContext(script, {
    document,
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
  return { photo, error, pending, timers, document, listeners, tick };
}

test("loads bundled photos before display, rotates and wraps", () => {
  const state = setup({ interval: 5, fit: "contain" });
  assert.equal(state.photo.hidden, true);
  assert.equal(state.photo.style.objectFit, "contain");
  const sequence = ["nyhavn", "skagen", "bornholm", "nyhavn"];
  sequence.forEach((name, index) => {
    const image = state.pending[index];
    assert.equal(image.src, `photos/${name}.jpg`);
    assert.equal(fs.existsSync(path.join(__dirname, "../assets/denmark", image.src)), true);
    image.onload();
    assert.equal(state.photo.src, image.src);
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
  assert.equal(state.photo.src, "photos/nyhavn.jpg");
  state.tick();
  state.pending[2].onload();
  assert.equal(state.error.hidden, true);
  assert.equal(state.photo.src, "photos/bornholm.jpg");
});

test("invalid settings fail visibly without starting a slideshow", () => {
  for (const options of [null, [], { interval: 0 }, { interval: "30" }, { fit: "stretch" }]) {
    const state = setup(options);
    assert.equal(state.error.hidden, false);
    assert.match(state.error.textContent, /Cannot start Denmark Photos/);
    assert.equal(state.pending.length, 0);
    assert.equal(state.timers.size, 0);
  }
});
