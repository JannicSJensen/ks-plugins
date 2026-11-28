// SPDX-License-Identifier: Apache-2.0
class DayDateHeader {
  constructor(element, enabled, environment = window) {
    this.element = element;
    this.environment = environment;
    this.stopped = !enabled;
    element.hidden = !enabled;
    if (!enabled) return;
    this.formatter = new Intl.DateTimeFormat("da-DK", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    this.update = () => {
      environment.clearTimeout(this.timer);
      if (this.stopped || environment.document.hidden) return;
      const today = new environment.Date();
      element.textContent = this.formatter.format(today);
      element.dateTime = today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
      this.timer = environment.setTimeout(this.update, 60000 - today.getTime() % 60000);
    };
    this.onPageHide = () => this.stop();
    environment.document.addEventListener("visibilitychange", this.update);
    environment.addEventListener("pagehide", this.onPageHide);
    this.update();
  }

  stop() {
    if (this.stopped) return;
    this.stopped = true;
    this.environment.clearTimeout(this.timer);
    this.environment.document.removeEventListener("visibilitychange", this.update);
    this.environment.removeEventListener("pagehide", this.onPageHide);
  }
}
