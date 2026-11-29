// SPDX-License-Identifier: Apache-2.0
(() => {
  "use strict";

  const photos = DENMARK_SCENES;
  const photo = document.getElementById("photo");
  const sceneLocation = document.getElementById("scene-location");
  const error = document.getElementById("error");
  let options;
  try {
    options = JSON.parse(decodeURIComponent(location.hash.slice(1) || "%7B%7D"));
    if (!options || typeof options !== "object" || Array.isArray(options)) {
      throw new Error("Invalid slideshow options.");
    }
    if (options.interval === undefined) options.interval = 30;
    if (options.fit === undefined) options.fit = "cover";
    if (options.snow === undefined) options.snow = "Steady";
    if (options.santa === undefined) options.santa = true;
    if (options.santaInterval === undefined) options.santaInterval = 120;
    if (options.candle === undefined) options.candle = true;
    if (options.showDayDate === undefined) options.showDayDate = true;
    if (options.showLocation === undefined) options.showLocation = false;
    if (!Number.isFinite(options.interval) || options.interval < 5 || options.interval > 600 ||
        !["cover", "contain"].includes(options.fit) ||
        !["Off", "Light", "Steady", "Blizzard"].includes(options.snow) ||
        typeof options.santa !== "boolean" || !Number.isFinite(options.santaInterval) ||
        options.santaInterval < 30 || options.santaInterval > 1800 ||
        typeof options.candle !== "boolean" || typeof options.showDayDate !== "boolean" ||
        typeof options.showLocation !== "boolean") {
      throw new Error("Invalid slideshow settings.");
    }
    new DenmarkChristmas(document.getElementById("effects"), options);
    new DayDateHeader(document.getElementById("day-date"), options.showDayDate);
  } catch (failure) {
    error.textContent = "Cannot start Denmark Christmas: " + failure.message;
    error.hidden = false;
    return;
  }

  photo.style.objectFit = options.fit;
  if (options.fit === "cover") {
    photo.style.animation = "pan " + options.interval / 2 + "s ease-in-out infinite alternate";
  }
  let next = 0;
  let timer;
  let loading = false;

  function schedule() {
    clearTimeout(timer);
    photo.style.animationPlayState = document.hidden ? "paused" : "running";
    if (!document.hidden && !loading) {
      timer = setTimeout(advance, options.interval * 1000);
    }
  }

  function advance() {
    const item = photos[next];
    next = (next + 1) % photos.length;
    loading = true;
    const pending = new Image();
    pending.onload = () => {
      photo.src = item.src;
      photo.alt = item.title;
      sceneLocation.textContent = item.title;
      sceneLocation.hidden = !options.showLocation;
      photo.hidden = false;
      error.hidden = true;
      loading = false;
      schedule();
    };
    pending.onerror = () => {
      error.textContent = "Cannot load " + item.title + ". Check or reinstall the plugin.";
      error.hidden = false;
      loading = false;
      schedule();
    };
    pending.src = item.src;
  }

  document.addEventListener("visibilitychange", schedule);
  advance();
})();
