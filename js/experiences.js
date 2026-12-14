import { siteConfig } from "./config.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function getVietnamDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function deterministicDailyMessage(messages, dateKey) {
  if (!Array.isArray(messages) || messages.length === 0) return null;
  const [year, month, day] = dateKey.split("-").map(Number);
  const serialDay = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
  const index = ((serialDay % messages.length) + messages.length) % messages.length;
  return messages[index];
}

function loadFactLetter(index, card) {
  const config = siteConfig.factLetters?.[index];
  const paper = $(`[data-fact-paper="${index}"]`, card);
  const content = $(`[data-fact-content="${index}"]`, card);
  if (!config?.file || !paper || !content) return;
  if (paper.dataset.loaded === "true" || paper.dataset.loading === "true") return;

  paper.dataset.loading = "true";
  content.textContent = "đang mở thư…";
  fetch(new URL(config.file, document.baseURI), { cache: "no-cache" })
    .then((response) => {
      if (!response.ok) throw new Error(`Không tải được ${config.file}`);
      return response.text();
    })
    .then((text) => {
      content.textContent = text.trim() || "Lá thư này đang trống. Bạn có thể viết nội dung trong file TXT tương ứng.";
      paper.dataset.loaded = "true";
    })
    .catch(() => {
      content.textContent = `Không mở được file ${config.file}. Hãy kiểm tra đường dẫn trong js/config.js.`;
    })
    .finally(() => { delete paper.dataset.loading; });
}

function initialiseDailyEnvelope() {
  const button = $('[data-action="open-daily-envelope"]');
  const envelope = $("#daily-envelope");
  const letter = $("#daily-message-letter");
  const messageText = $("#daily-message-text");
  const dateText = $("#daily-message-date");
  if (!button || !envelope || !letter || !messageText) return;

  button.addEventListener("click", () => {
    if (envelope.classList.contains("is-torn")) return;
    const dateKey = getVietnamDateKey();
    const dailyMessage = deterministicDailyMessage(siteConfig.dailyMessages, dateKey);
    const currentDate = new Date(`${dateKey}T12:00:00+07:00`);
    const formattedDate = new Intl.DateTimeFormat("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      weekday: "long",
      day: "numeric",
      month: "long"
    }).format(currentDate);
    if (dateText) dateText.textContent = formattedDate;

    envelope.classList.add("is-torn");
    button.disabled = true;
    button.textContent = "đã mở thư rồi";
    window.setTimeout(() => {
      letter.hidden = false;
      letter.classList.add("is-revealed");
      messageText.textContent = typeof dailyMessage === "string" && dailyMessage.trim()
        ? dailyMessage.trim()
        : "hôm nay chưa có thông điệp nào.";
    }, 560);
  });
}

function initialiseTreeGame() {
  const scene = $("#tree-game-scene");
  const decorationsLayer = $("#tree-game-decorations");
  const count = $("#tree-game-count");
  if (!scene || !decorationsLayer) return;

  let selected = siteConfig.treeGame?.defaultDecoration || "gold";
  let decorations = [];
  const allowed = new Set(siteConfig.treeGame?.decorations || ["red", "gold", "blue", "green", "star", "candy"]);
  const glyphs = { red: "", gold: "", blue: "", green: "", star: "★", candy: "⌁" };

  const renderDecorations = () => {
    decorationsLayer.innerHTML = decorations.map((item) => {
      const glyph = glyphs[item.type] || "";
      return `<span class="tree-decoration tree-decoration--${item.type}" style="left:${item.x}%;top:${item.y}%" aria-hidden="true">${glyph}</span>`;
    }).join("");
    if (count) count.textContent = `${decorations.length} món đồ đã treo`;
  };

  const chooseDecoration = (type) => {
    if (!allowed.has(type)) return;
    selected = type;
    $$(".decoration-option").forEach((button) => {
      const active = button.dataset.decoration === type;
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  };

  const placeDecoration = (clientX, clientY) => {
    const rect = scene.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    let x = clientX ? ((clientX - rect.left) / rect.width) * 100 : 50;
    let y = clientY ? ((clientY - rect.top) / rect.height) * 100 : 50;
    x = Math.max(20, Math.min(80, x));
    y = Math.max(14, Math.min(83, y));
    decorations.push({ type: selected, x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
    renderDecorations();
  };

  document.addEventListener("click", (event) => {
    const option = event.target.closest("[data-action='choose-decoration']");
    if (option) {
      chooseDecoration(option.dataset.decoration);
      return;
    }
    if (event.target.closest("[data-action='reset-tree']")) {
      decorations = [];
      renderDecorations();
      return;
    }
    const targetScene = event.target.closest("#tree-game-scene");
    if (targetScene && !event.target.closest("button")) placeDecoration(event.clientX, event.clientY);
  });

  scene.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      placeDecoration();
    }
  });

  chooseDecoration(selected);
  renderDecorations();
}

function initialiseAnonymousWish(toast) {
  const form = $("#anonymous-wish-form");
  const textarea = $("#anonymous-wish-message");
  const length = $("#anonymous-wish-length");
  const status = $("#anonymous-wish-status");
  if (!form || !textarea || !status) return;

  const config = siteConfig.anonymousWishFile || {};
  const maxLength = Math.max(1, Math.min(5000, Number(config.maxLength) || 500));
  textarea.maxLength = maxLength;
  if (length) length.textContent = `0 / ${maxLength}`;
  textarea.addEventListener("input", () => {
    if (length) length.textContent = `${textarea.value.length} / ${maxLength}`;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = textarea.value.trim().replace(/[\t ]+/g, " ").replace(/\r?\n/g, " ");
    if (!message) {
      status.textContent = "viết một lời chúc rồi hãy gửi nha.";
      return;
    }
    if (message.length > maxLength) {
      status.textContent = `lời chúc dài tối đa ${maxLength} ký tự.`;
      return;
    }
    if (!config.enabled) {
      status.textContent = "chức năng lưu lời chúc đang tắt.";
      return;
    }

    const cooldownMs = Math.max(0, Number(config.cooldownMs) || 0);
    const cooldownKey = "christmas-winternote-last-wish";
    try {
      const previous = Number(localStorage.getItem(cooldownKey) || 0);
      const remaining = cooldownMs - (Date.now() - previous);
      if (remaining > 0) {
        status.textContent = `đợi ${Math.ceil(remaining / 1000)} giây rồi gửi lời chúc tiếp nhé.`;
        return;
      }
    } catch { /* Việc chống gửi liên tiếp vẫn được xử lý ở server. */ }

    const submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    status.textContent = "đang ghi lời chúc vào sổ chung…";
    try {
      const response = await fetch(String(config.endpoint || "/api/wishes"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ message })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        if (response.status === 404 || response.status === 405 || response.status === 501) {
          throw new Error("API lưu lời chúc chưa được triển khai hoặc cấu hình. Hãy xem README phần hosting và database.");
        }
        throw new Error(result.error || "Không ghi được file lời chúc.");
      }
      try { localStorage.setItem(cooldownKey, String(Date.now())); } catch { /* Không lưu nội dung lời chúc trên trình duyệt. */ }
      form.reset();
      if (length) length.textContent = `0 / ${maxLength}`;
      status.classList.add("is-success");
      status.textContent = `bạn là người thứ ${Number(result.number).toLocaleString("vi-VN")} gửi lời chúc. đã lưu vào sổ chung dưới dạng ẩn danh.`;
    } catch (error) {
      status.classList.remove("is-success");
      status.textContent = error instanceof Error
        ? `${error.message} lời chúc chưa được lưu.`
        : "không lưu được lời chúc. hãy kiểm tra server.py rồi thử lại.";
      toast?.("Chưa lưu được lời chúc; hãy kiểm tra cấu hình API trong README.");
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}

export function initializeExperiences(toast) {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action='toggle-fact']");
    if (!button) return;
    const index = Number(button.dataset.factIndex);
    const card = button.closest(".fact-card");
    const paper = card?.querySelector(`[data-fact-paper="${index}"]`);
    if (!card || !paper) return;
    const open = button.getAttribute("aria-expanded") !== "true";
    if (open) {
      // Chỉ mở một lá thư tại một thời điểm để giao diện gọn hơn, nhất là trên điện thoại.
      $$(".fact-card").forEach((otherCard) => {
        if (otherCard === card) return;
        otherCard.classList.remove("is-open");
        const otherButton = $("[data-action='toggle-fact']", otherCard);
        const otherIndex = otherButton?.dataset.factIndex;
        const otherPaper = otherCard.querySelector(`[data-fact-paper="${otherIndex}"]`);
        otherButton?.setAttribute("aria-expanded", "false");
        otherButton?.querySelector(".fact-open-mark")?.replaceChildren(document.createTextNode("↗"));
        if (otherPaper) otherPaper.hidden = true;
      });
    }
    button.setAttribute("aria-expanded", open ? "true" : "false");
    card.classList.toggle("is-open", open);
    paper.hidden = !open;
    button.querySelector(".fact-open-mark")?.replaceChildren(document.createTextNode(open ? "↙" : "↗"));
    if (open) loadFactLetter(index, card);
  });
  initialiseDailyEnvelope();
  initialiseTreeGame();
  initialiseAnonymousWish(toast);
}
