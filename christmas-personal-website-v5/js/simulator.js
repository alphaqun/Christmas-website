import { siteConfig } from "./config.js";

export class CodeSimulator {
  constructor() {
    this.timer = null;
    this.lines = [];
    this.running = false;
    this.output = document.getElementById("console-output");
    this.status = document.getElementById("console-status");
    this.count = document.getElementById("console-line-count");
    this.bar = document.getElementById("console-progress-bar");
    this.runButton = document.querySelector('[data-action="run-code"]');
    this.stopButton = document.querySelector('[data-action="stop-code"]');
    this.runHint = document.querySelector(".run-hint");
    this.config = siteConfig.simulator;
    this.reset();
  }

  setStatus(label, kind = "ready") {
    if (!this.status) return;
    this.status.textContent = label;
    this.status.classList.toggle("is-running", kind === "running");
    this.status.classList.toggle("is-done", kind === "done");
  }

  updateControls() {
    if (this.runButton) this.runButton.disabled = this.running;
    if (this.stopButton) this.stopButton.hidden = !this.running;
    if (this.runHint) this.runHint.textContent = this.running ? "Đang mô phỏng chương trình…" : "Chương trình sẵn sàng";
  }

  run() {
    this.clearTimer();
    this.lines = [];
    this.running = true;
    if (this.output) this.output.textContent = "";
    if (this.count) this.count.textContent = `0 / ${this.config.totalLines.toLocaleString("vi-VN")} lines`;
    if (this.bar) this.bar.style.width = "0%";
    this.setStatus("RUNNING", "running");
    this.updateControls();

    this.timer = window.setInterval(() => {
      const end = Math.min(this.lines.length + this.config.linesPerTick, this.config.totalLines);
      for (let line = this.lines.length + 1; line <= end; line++) {
        this.lines.push(`${line}. ${this.config.lineText}`);
      }
      if (this.output) {
        // Một text node duy nhất: không tạo 3.000 phần tử DOM riêng lẻ.
        this.output.textContent = this.lines.join("\n");
        this.output.scrollTop = this.output.scrollHeight;
      }
      const progress = (this.lines.length / this.config.totalLines) * 100;
      if (this.count) this.count.textContent = `${this.lines.length.toLocaleString("vi-VN")} / ${this.config.totalLines.toLocaleString("vi-VN")} lines`;
      if (this.bar) this.bar.style.width = `${progress}%`;
      if (this.lines.length >= this.config.totalLines) this.finish();
    }, this.config.tickIntervalMs);
  }

  stop() {
    if (!this.running) return;
    this.clearTimer();
    this.running = false;
    this.setStatus("STOPPED", "ready");
    this.updateControls();
    if (this.runHint) this.runHint.textContent = "Đã dừng · có thể chạy lại";
  }

  finish() {
    this.clearTimer();
    this.running = false;
    this.setStatus("COMPLETE", "done");
    this.updateControls();
    if (this.runHint) this.runHint.textContent = "Chạy xong rồi.";
  }

  reset() {
    this.clearTimer();
    this.lines = [];
    this.running = false;
    if (this.output) this.output.textContent = "";
    if (this.count) this.count.textContent = "0 lines";
    if (this.bar) this.bar.style.width = "0%";
    this.setStatus("READY", "ready");
    this.updateControls();
  }

  clearTimer() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }
}
