import { pageRegistry } from "./pages.js";
import { AudioManager } from "./audio.js";
import { CodeSimulator } from "./simulator.js";
import { initializeVisitorCounter } from "./counter.js";
import { startSnowfall } from "./snowfall.js";
import { initializeExperiences } from "./experiences.js";

const pagesRoot = document.getElementById("pages");
const previousButton = document.getElementById("prev-button");
const nextButton = document.getElementById("next-button");
const pageDots = document.getElementById("page-dots");
const toastElement = document.getElementById("toast");
let currentIndex = 0;
let toastTimer = null;

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function showToast(message) {
  if (!toastElement) return;
  toastElement.textContent = message;
  toastElement.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastElement.classList.remove("is-visible"), 3200);
}


function initializeChristmasCountdown() {
  const container = document.getElementById("christmas-countdown");
  const main = document.getElementById("countdown-main");
  const time = document.getElementById("countdown-time");
  const arrived = document.getElementById("christmas-arrived");
  if (!container || !main || !time || !arrived) return;

  let lastDateKey = "";
  let greetingVisible = false;
  let greetingTimer = null;

  const getVietnamClock = (date) => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    }).formatToParts(date);
    return Object.fromEntries(parts.map((part) => [part.type, part.value]));
  };

  const tick = () => {
    const now = new Date();
    const parts = getVietnamClock(now);
    const dateKey = `${parts.year}-${parts.month}-${parts.day}`;
    const isChristmasDay = parts.month === "12" && parts.day === "25";

    if (isChristmasDay) {
      main.hidden = true;
      if (lastDateKey !== dateKey) {
        lastDateKey = dateKey;
        greetingVisible = true;
        arrived.hidden = false;
        window.clearTimeout(greetingTimer);
        greetingTimer = window.setTimeout(() => {
          arrived.hidden = true;
          greetingVisible = false;
        }, 3000);
      } else if (!greetingVisible) {
        arrived.hidden = true;
      }
      return;
    }

    lastDateKey = dateKey;
    window.clearTimeout(greetingTimer);
    greetingVisible = false;
    arrived.hidden = true;
    main.hidden = false;

    let targetYear = Number(parts.year);
    let target = new Date(Date.UTC(targetYear, 11, 25, 0, 0, 0) - 7 * 60 * 60 * 1000);
    if (target.getTime() <= now.getTime()) {
      targetYear += 1;
      target = new Date(Date.UTC(targetYear, 11, 25, 0, 0, 0) - 7 * 60 * 60 * 1000);
    }

    const totalSeconds = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    time.textContent = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  tick();
  window.setInterval(tick, 1000);
}

function initialiseLocalImageFallbacks() {
  document.querySelectorAll("[data-avatar-image]").forEach((image) => {
    const fallback = () => {
      image.hidden = true;
      const placeholder = image.closest(".avatar-wrap")?.querySelector(".avatar-placeholder");
      if (placeholder) placeholder.hidden = false;
    };
    image.addEventListener("error", fallback, { once: true });
    if (image.complete && image.naturalWidth === 0) fallback();
  });

  document.querySelectorAll("[data-social-icon]").forEach((image) => {
    const fallback = () => {
      const link = image.closest(".social-link");
      image.closest(".social-icon")?.remove();
      link?.classList.add("social-link--without-icon");
    };
    image.addEventListener("error", fallback, { once: true });
    if (image.complete && image.naturalWidth === 0) fallback();
  });
}

function buildPages() {
  if (!pagesRoot) return;
  pagesRoot.innerHTML = pageRegistry.map((page, index) => `
    <section class="page-section ${index === 0 ? "is-active" : ""}" data-page-id="${escapeHTML(page.id)}" aria-label="${escapeHTML(page.title)}" aria-hidden="${index === 0 ? "false" : "true"}" id="page-${escapeHTML(page.id)}">
      ${page.render()}
    </section>
  `).join("");

  if (pageDots) {
    pageDots.innerHTML = pageRegistry.map((page, index) => `<button type="button" class="page-dot ${index === 0 ? "is-active" : ""}" data-action="goto-page" data-page-index="${index}" aria-label="Đi tới trang ${index + 1}: ${escapeHTML(page.title)}" aria-current="${index === 0 ? "step" : "false"}"></button>`).join("");
  }
}

function updateNavigation() {
  const total = pageRegistry.length;
  const page = pageRegistry[currentIndex];
  if (previousButton) previousButton.disabled = currentIndex === 0;

  if (nextButton) {
    if (currentIndex === total - 1) {
      nextButton.dataset.action = "go-home";
      nextButton.innerHTML = `<span>Về đầu hành trình</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`;
      nextButton.setAttribute("aria-label", "Về đầu hành trình");
    } else {
      nextButton.dataset.action = "next";
      nextButton.innerHTML = `<span>Kế tiếp</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;
      nextButton.setAttribute("aria-label", "Trang tiếp theo");
    }
  }

  pageDots?.querySelectorAll(".page-dot").forEach((dot, index) => {
    dot.classList.toggle("is-active", index === currentIndex);
    dot.setAttribute("aria-current", index === currentIndex ? "step" : "false");
  });

  document.title = `${page?.title || "Christmas"} · Winter Note`;
  document.body.dataset.currentPage = page?.id || "intro";
  audioManager?.onPageChange(page?.id || "intro");
  floatingMusicPanel?.onPageChange(page?.id || "intro");
}

function notifyGameVisibility() {
  const frame = document.querySelector("#page-tree-game .flappy-game-frame");
  if (!frame?.contentWindow) return;
  const visible = pageRegistry[currentIndex]?.id === "tree-game";
  try {
    frame.contentWindow.postMessage({ type: "winter-note-game-visibility", visible }, window.location.origin);
  } catch { /* Game vẫn hoạt động nếu postMessage bị chặn trong một số môi trường local. */ }
}

function showPage(index) {
  const boundedIndex = Math.max(0, Math.min(pageRegistry.length - 1, index));
  currentIndex = boundedIndex;
  pagesRoot?.querySelectorAll(".page-section").forEach((section, sectionIndex) => {
    const active = sectionIndex === currentIndex;
    section.classList.toggle("is-active", active);
    section.setAttribute("aria-hidden", active ? "false" : "true");
    if (active) section.scrollTop = 0;
  });
  updateNavigation();
  notifyGameVisibility();
}

let fullscreenRequest = null;

function ensureFullscreen({ silent = false } = {}) {
  if (document.fullscreenElement) return Promise.resolve(true);
  if (fullscreenRequest) return fullscreenRequest;
  if (!document.documentElement.requestFullscreen) {
    if (!silent) showToast("Trình duyệt không hỗ trợ fullscreen; website vẫn dùng toàn bộ khung nhìn.");
    return Promise.resolve(false);
  }

  try {
    // Gọi trực tiếp trong thao tác người dùng khi có thể; không chuyển request vào setTimeout.
    fullscreenRequest = Promise.resolve(document.documentElement.requestFullscreen())
      .then(() => true)
      .catch(() => {
        if (!silent) showToast("Trình duyệt chưa cho phép fullscreen. Hãy thử nút toàn màn hình.");
        return false;
      })
      .finally(() => { fullscreenRequest = null; });
    return fullscreenRequest;
  } catch {
    fullscreenRequest = null;
    if (!silent) showToast("Không thể bật fullscreen trong trình duyệt này.");
    return Promise.resolve(false);
  }
}

async function toggleFullscreen() {
  if (document.fullscreenElement) {
    try { await document.exitFullscreen(); } catch { showToast("Không thể thoát fullscreen lúc này."); }
    return;
  }
  await ensureFullscreen();
}

function startJourney() {
  // Chỉ yêu cầu bật fullscreen nếu chưa bật; không bao giờ thoát fullscreen ở nút này.
  void ensureFullscreen({ silent: true });
  showPage(1);
}

function scrollConsoleIntoView() {
  const section = document.getElementById("page-message");
  const consoleWindow = section?.querySelector(".console-window");
  if (!section || !consoleWindow) return;
  window.requestAnimationFrame(() => {
    const sectionRect = section.getBoundingClientRect();
    const consoleRect = consoleWindow.getBoundingClientRect();
    const topOffset = window.matchMedia("(max-width: 700px)").matches ? 78 : 92;
    const nextTop = Math.max(0, section.scrollTop + consoleRect.top - sectionRect.top - topOffset);
    section.scrollTo({ top: nextTop, behavior: "smooth" });
  });
}

function initializeFloatingMusicPanel() {
  const panel = document.getElementById("persistent-player");
  const reopen = document.getElementById("player-reopen");
  if (!panel || !reopen) return { show() {}, onPageChange() {} };

  let drag = null;
  let userPositioned = false;
  let manuallyHidden = false;
  let positionBeforeAutoTuck = null;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const availableTop = () => Math.max(72, window.innerHeight * 0.16);
  const setPosition = (left, top) => {
    const width = panel.getBoundingClientRect().width || 300;
    const height = panel.getBoundingClientRect().height || 75;
    const x = clamp(left, 6, Math.max(6, window.innerWidth - width - 6));
    const y = clamp(top, availableTop(), Math.max(availableTop(), window.innerHeight - height - 74));
    panel.style.left = `${Math.round(x)}px`;
    panel.style.top = `${Math.round(y)}px`;
    panel.style.right = "auto";
    panel.style.bottom = "auto";
    return { left: x, top: y, width, height };
  };
  const positionReopen = (side, top) => {
    reopen.dataset.hiddenSide = side;
    reopen.style.top = `${Math.round(clamp(top, 70, Math.max(70, window.innerHeight - 130)))}px`;
  };
  const hide = (side, { manual = true, automatic = false } = {}) => {
    const rect = panel.getBoundingClientRect();
    const top = clamp(rect.top, availableTop(), Math.max(availableTop(), window.innerHeight - rect.height - 74));
    setPosition(side === "left" ? 6 : window.innerWidth - rect.width - 6, top);
    panel.dataset.hiddenSide = side;
    panel.classList.add("is-hidden");
    panel.classList.remove("is-dragging");
    reopen.hidden = false;
    positionReopen(side, top + rect.height / 2 - 36);
    if (manual) {
      manuallyHidden = true;
      panel.dataset.manualHidden = "true";
      panel.dataset.autoHidden = "false";
    } else if (automatic) {
      panel.dataset.autoHidden = "true";
    }
  };
  const show = ({ manual = true } = {}) => {
    const side = panel.dataset.hiddenSide || reopen.dataset.hiddenSide || "right";
    const rect = panel.getBoundingClientRect();
    panel.classList.remove("is-hidden", "is-dragging");
    const width = rect.width || 300;
    const left = side === "left" ? 8 : window.innerWidth - width - 8;
    setPosition(left, rect.top || availableTop());
    reopen.hidden = true;
    delete panel.dataset.hiddenSide;
    panel.dataset.autoHidden = "false";
    if (manual) {
      manuallyHidden = false;
      panel.dataset.manualHidden = "false";
      userPositioned = true;
      panel.dataset.userPositioned = "true";
    }
  };

  panel.addEventListener("pointerdown", (event) => {
    if (panel.classList.contains("is-hidden")) return;
    if (event.target.closest("button, input, textarea, select, a")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const rect = panel.getBoundingClientRect();
    drag = {
      pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
      dx: 0, dy: 0, startTime: performance.now(), rect, moved: false
    };
    try { panel.setPointerCapture(event.pointerId); } catch { /* Pointer capture không có ở một số môi trường. */ }
  });
  panel.addEventListener("pointermove", (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    drag.dx = event.clientX - drag.startX;
    drag.dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(drag.dx, drag.dy) < 6) return;
    drag.moved = true;
    event.preventDefault();
    panel.classList.add("is-dragging");
    setPosition(drag.rect.left + drag.dx, drag.rect.top + drag.dy);
  });
  const finishDrag = (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const state = drag;
    drag = null;
    panel.classList.remove("is-dragging");
    if (!state.moved) return;
    userPositioned = true;
    panel.dataset.userPositioned = "true";
    const quickHorizontalSwipe = performance.now() - state.startTime < 380
      && Math.abs(state.dx) >= 78
      && Math.abs(state.dx) > Math.abs(state.dy) * 1.25;
    if (quickHorizontalSwipe) {
      hide(state.dx < 0 ? "left" : "right", { manual: true });
      return;
    }
    try {
      localStorage.setItem("christmas-player-position", JSON.stringify({
        left: parseFloat(panel.style.left), top: parseFloat(panel.style.top)
      }));
    } catch { /* Không bắt buộc lưu vị trí. */ }
  };
  panel.addEventListener("pointerup", finishDrag);
  panel.addEventListener("pointercancel", finishDrag);

  // Restore a manually placed position between visits when available.
  try {
    const saved = JSON.parse(localStorage.getItem("christmas-player-position") || "null");
    if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
      setPosition(saved.left, saved.top);
      userPositioned = true;
      panel.dataset.userPositioned = "true";
    }
  } catch { /* Dùng vị trí mặc định nếu storage bị chặn. */ }

  window.addEventListener("resize", () => {
    if (panel.classList.contains("is-hidden")) {
      const side = panel.dataset.hiddenSide || "right";
      const rect = panel.getBoundingClientRect();
      setPosition(side === "left" ? 6 : window.innerWidth - rect.width - 6, rect.top);
      positionReopen(side, rect.top + rect.height / 2 - 36);
    } else if (userPositioned) {
      const rect = panel.getBoundingClientRect();
      setPosition(rect.left, rect.top);
    }
  });

  return {
    show: () => show({ manual: true }),
    onPageChange(pageId) {
      // Tự né khu vực phong bì ở trang 6, kể cả khi bảng nhạc đã được kéo đến vị trí khác.
      if (pageId === "daily" && !manuallyHidden && panel.classList.contains("is-visible")
          && !panel.classList.contains("is-hidden") && panel.dataset.autoHidden !== "true") {
        positionBeforeAutoTuck = {
          left: panel.style.left, top: panel.style.top,
          right: panel.style.right, bottom: panel.style.bottom,
          userPositioned
        };
        hide("right", { manual: false, automatic: true });
        return;
      }
      if (pageId !== "daily" && panel.dataset.autoHidden === "true" && !manuallyHidden) {
        panel.classList.remove("is-hidden", "is-dragging");
        if (positionBeforeAutoTuck) {
          panel.style.left = positionBeforeAutoTuck.left;
          panel.style.top = positionBeforeAutoTuck.top;
          panel.style.right = positionBeforeAutoTuck.right;
          panel.style.bottom = positionBeforeAutoTuck.bottom;
          userPositioned = positionBeforeAutoTuck.userPositioned;
        } else {
          panel.style.left = ""; panel.style.top = ""; panel.style.right = ""; panel.style.bottom = "";
        }
        positionBeforeAutoTuck = null;
        delete panel.dataset.hiddenSide;
        panel.dataset.autoHidden = "false";
        reopen.hidden = true;
      }
    }
  };
}

buildPages();
initializeChristmasCountdown();
initialiseLocalImageFallbacks();
// Tự yêu cầu fullscreen khi vào trang. Trình duyệt có thể từ chối cho đến khi có thao tác người dùng.
void ensureFullscreen({ silent: true });
let fullscreenGestureTried = false;
document.addEventListener("pointerdown", (event) => {
  if (fullscreenGestureTried) return;
  fullscreenGestureTried = true;
  if (document.fullscreenElement) return;
  if (event.target instanceof Element && event.target.closest('[data-action="fullscreen"]')) return;
  void ensureFullscreen({ silent: true });
}, { capture: true });
const audioManager = new AudioManager();
audioManager.toast = showToast;
const floatingMusicPanel = initializeFloatingMusicPanel();
const codeSimulator = new CodeSimulator();
startSnowfall();
initializeVisitorCounter();
initializeExperiences(showToast);
const flappyFrame = document.querySelector("#page-tree-game .flappy-game-frame");
flappyFrame?.addEventListener("load", notifyGameVisibility);
updateNavigation();
notifyGameVisibility();

// Điều hướng được quản lý tập trung, nên thêm một mục vào pageRegistry sẽ tự cập nhật pager.
document.addEventListener("click", (event) => {
  const actionTarget = event.target.closest("[data-action]");
  if (actionTarget) {
    const action = actionTarget.dataset.action;
    switch (action) {
      case "next": showPage(currentIndex + 1); break;
      case "prev": showPage(currentIndex - 1); break;
      case "go-home": showPage(0); break;
      case "goto-page": showPage(Number(actionTarget.dataset.pageIndex)); break;
      case "start-journey": startJourney(); break;
      case "fullscreen": toggleFullscreen(); break;
      case "select-track": audioManager.selectTrack(Number(actionTarget.dataset.trackIndex), true); break;
      case "music-toggle": audioManager.togglePlayback(); break;
      case "music-prev": audioManager.playPrevious(); break;
      case "music-next": audioManager.playNext(true); break;
      case "show-player": floatingMusicPanel.show(); break;
      case "run-code": codeSimulator.run(); scrollConsoleIntoView(); break;
      case "stop-code": codeSimulator.stop(); break;
      case "reset-console": codeSimulator.reset(); break;
      default: break;
    }
  }

  const emptyLink = event.target.closest('[data-empty-link="true"]');
  if (emptyLink) {
    event.preventDefault();
    showToast("Thêm URL thật vào js/config.js để kích hoạt liên kết này.");
  }
});

window.addEventListener("keydown", (event) => {
  const target = event.target;
  const isTyping = target instanceof HTMLElement && (
    target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
  if (isTyping || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowRight" && currentIndex < pageRegistry.length - 1) {
    event.preventDefault(); showPage(currentIndex + 1);
  } else if (event.key === "ArrowLeft" && currentIndex > 0) {
    event.preventDefault(); showPage(currentIndex - 1);
  }
});

document.addEventListener("fullscreenchange", () => {
  const button = document.querySelector('[data-action="fullscreen"]');
  if (button) {
    const active = Boolean(document.fullscreenElement);
    button.setAttribute("aria-label", active ? "Thoát toàn màn hình" : "Bật toàn màn hình");
    button.title = active ? "Thoát toàn màn hình" : "Toàn màn hình";
  }
});
