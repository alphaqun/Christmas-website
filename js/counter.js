import { siteConfig } from "./config.js";

const numberEl = () => document.getElementById("visitor-number");

function resolveAdminMode() {
  const settings = siteConfig.adminExclusion;
  if (!settings?.enabled || !settings.storageKey) return false;
  try {
    const url = new URL(window.location.href);
    const parameter = settings.queryParam || "khoa-admin";
    const override = url.searchParams.get(parameter);
    if (override === "1") localStorage.setItem(settings.storageKey, "true");
    else if (override === "0") localStorage.removeItem(settings.storageKey);
    if (override !== null) {
      url.searchParams.delete(parameter);
      history.replaceState(history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }
    return localStorage.getItem(settings.storageKey) === "true";
  } catch {
    return false;
  }
}

function getOrCreateVisitorId() {
  const key = "christmas-winternote-visitor-id-v1";
  try {
    const existing = localStorage.getItem(key);
    if (existing && /^[a-zA-Z0-9_-]{16,80}$/.test(existing)) return existing;
    const random = globalThis.crypto?.randomUUID?.().replaceAll("-", "")
      || `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(key, random);
    return random;
  } catch {
    // Session-only fallback when persistent browser storage is unavailable.
    const sessionKey = "christmas-winternote-visitor-id-session";
    try {
      let value = sessionStorage.getItem(sessionKey);
      if (!value) {
        value = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem(sessionKey, value);
      }
      return value;
    } catch {
      return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
    }
  }
}

export async function initializeVisitorCounter() {
  const number = numberEl();
  if (!number) return;
  const label = number.closest("div")?.querySelector(".meta-label");

  // Admin exclusion is local to the owner's browser; no counter request is sent.
  if (resolveAdminMode()) {
    number.textContent = "—";
    if (label) label.textContent = "ADMIN · KHÔNG TÍNH LƯỢT";
    number.setAttribute("aria-label", "Lượt truy cập của admin không được tính");
    return;
  }

  if (siteConfig.visitorCounter?.enabled === false) {
    number.textContent = "—";
    if (label) label.textContent = "BỘ ĐẾM ĐANG TẮT";
    return;
  }

  number.textContent = "…";
  try {
    const response = await fetch(siteConfig.visitorCounter?.endpoint || "/api/visit", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ visitorId: getOrCreateVisitorId() })
    });
    const result = await response.json().catch(() => ({}));
    const count = Number(result?.visitors);
    if (!response.ok || !result.ok || !Number.isFinite(count) || count < 0) {
      throw new Error(result.error || "Bộ đếm chưa được cấu hình.");
    }
    number.textContent = count.toLocaleString("vi-VN");
    if (label) label.textContent = "LƯỢT KHÁCH ƯỚC TÍNH";
    number.setAttribute("aria-label", `${count} mã trình duyệt đã ghé thăm`);
  } catch {
    number.textContent = "—";
    if (label) label.textContent = "BỘ ĐẾM CHƯA KẾT NỐI";
    number.setAttribute("aria-label", "Chưa kết nối được bộ đếm lượt truy cập");
  }
}
