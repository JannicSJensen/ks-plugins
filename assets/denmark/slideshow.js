// SPDX-License-Identifier: Apache-2.0
(() => {
  "use strict";

  const photos = [
    { src: "photos/nyhavn.jpg", title: "Nyhavn, Copenhagen" },
    { src: "photos/skagen.jpg", title: "Grenen, Skagen" },
    { src: "photos/bornholm.jpg", title: "Hammershus, Bornholm" }
  ];
  const photo = document.getElementById("photo");
  const error = document.getElementById("error");
  let options;
  try {
    options = JSON.parse(decodeURIComponent(location.hash.slice(1) || "%7B%7D"));
    if (!options || typeof options !== "object" || Array.isArray(options)) {
      throw new Error("Invalid slideshow options.");
    }
    if (options.interval === undefined) options.interval = 30;
    if (options.fit === undefined) options.fit = "cover";
    if (!Number.isFinite(options.interval) || options.interval < 5 || options.interval > 600 ||
        !["cover", "contain"].includes(options.fit)) {
      throw new Error("Invalid slideshow settings.");
    }
  } catch (failure) {
    error.textContent = "Cannot start Denmark Photos: " + failure.message;
    error.hidden = false;
    return;
  }

  photo.style.objectFit = options.fit;
  let next = 0;
  let timer;
  let loading = false;

  function schedule() {
    clearTimeout(timer);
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
