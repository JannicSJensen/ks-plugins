// SPDX-License-Identifier: Apache-2.0
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const script = fs.readFileSync(path.join(__dirname, "../assets/denmark/date-header.js"), "utf8");
const Header = vm.runInNewContext(script + "\nDayDateHeader;");

function setup(enabled = true) {
  let now = new Date(2026, 11, 31, 23, 59, 59, 500);
  const element = {};
  const timers = new Map();
  const listeners = new Map();
  let nextTimer = 0;
  const document = {
    hidden: false,
    addEventListener: (event, callback) => listeners.set(event, callback),
    removeEventListener: (event) => listeners.delete(event)
  };
  const environment = {
    document,
    Date: function () { return new Date(now); },
    setTimeout: (callback, delay) => {
      timers.set(++nextTimer, { callback, delay });
      return nextTimer;
    },
    clearTimeout: (id) => timers.delete(id),
    addEventListener: (event, callback) => listeners.set(event, callback),
    removeEventListener: (event) => listeners.delete(event)
  };
  const header = new Header(element, enabled, environment);
  function setDate(date) { now = date; }
  function tick() {
    const [id, timer] = timers.entries().next().value;
    timers.delete(id);
    timer.callback();
  }
  return { element, timers, listeners, document, header, setDate, tick };
}

test("shows the Danish weekday and date and rolls over at midnight", () => {
  const state = setup();
  assert.equal(state.element.hidden, false);
  assert.match(state.element.textContent, /torsdag.*31.*december.*2026/);
  assert.equal(state.element.dateTime, "2026-12-31");
  assert.equal(state.timers.values().next().value.delay, 500);
  state.setDate(new Date(2027, 0, 1));
  state.tick();
  assert.match(state.element.textContent, /fredag.*1.*januar.*2027/);
  assert.equal(state.element.dateTime, "2027-01-01");
  assert.equal(state.timers.size, 1);
});

test("disabled date display stays hidden without timers or listeners", () => {
  const state = setup(false);
  assert.equal(state.element.hidden, true);
  assert.equal(state.timers.size, 0);
  assert.equal(state.listeners.size, 0);
});

test("pauses hidden updates, refreshes immediately on return, and cleans up", () => {
  const state = setup();
  state.document.hidden = true;
  state.listeners.get("visibilitychange")();
  assert.equal(state.timers.size, 0);
  state.setDate(new Date(2027, 0, 2));
  state.document.hidden = false;
  state.listeners.get("visibilitychange")();
  state.listeners.get("visibilitychange")();
  assert.equal(state.element.dateTime, "2027-01-02");
  assert.equal(state.timers.size, 1);
  state.listeners.get("pagehide")();
  assert.equal(state.timers.size, 0);
  assert.equal(state.listeners.size, 0);
});
