import { siteConfig } from "./config.js";

const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const arrowIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`;

function renderIntro() {
  return `
    <div class="section-inner intro-layout">
      <div class="intro-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> A LITTLE CHRISTMAS EXPERIENCE</div>
        <p class="pretitle">Gửi bạn, người tình cờ đi ngang qua đây</p>
        <h1>Trang trí<br><em>Giáng sinh</em><br>xung quanh.</h1>
        <p class="lead">Một góc nhỏ giữa mùa đông, có tuyết rơi, ánh đèn và vài điều chẳng vì lý do gì cả.</p>
        <div class="visitor-card">
          <div class="visitor-icon" aria-hidden="true">✳</div>
          <div><span class="meta-label">BẠN LÀ NGƯỜI THỨ</span><strong id="visitor-number" class="visitor-number">…</strong></div>
        </div>
        <div class="intro-actions">
          <button class="button button--gold" type="button" data-action="start-journey">Bắt đầu hành trình ${arrowIcon}</button>
        </div>
      </div>
      <div class="intro-art" aria-label="Cây thông Noel trang trí với ánh đèn vàng">
        <div class="art-orbit art-orbit--one"></div><div class="art-orbit art-orbit--two"></div>
        <div class="art-glow"></div>
        <img class="tree-illustration tree-illustration--hero" src="assets/christmas-tree.svg" alt="Cây thông Noel với ngôi sao và hộp quà" draggable="false">
        <span class="floating-star floating-star--one">✦</span><span class="floating-star floating-star--two">✧</span><span class="floating-star floating-star--three">·</span>
      </div>
    </div>`;
}

function renderGarden() {
  return `
    <div class="section-inner garden-layout">
      <div class="garden-art">
        <div class="snow-globe"><div class="globe-shine"></div><img src="assets/christmas-tree.svg" alt="Cây thông Noel trong khu vườn mùa đông" draggable="false"><span class="globe-snow globe-snow--1"></span><span class="globe-snow globe-snow--2"></span><span class="globe-snow globe-snow--3"></span></div>
        <div class="gift gift--one"><span></span></div><div class="gift gift--two"><span></span></div>
        <div class="garden-caption"><span class="status-dot"></span> THE LITTLE CHRISTMAS GARDEN</div>
      </div>
      <div class="garden-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> A SMALL HELLO</div>
        <p class="pretitle">đầu tiên, cảm ơn bạn đã ở đây</p>
        <h2>Cảm ơn bạn<br>vì đã <em>ghé xem.</em></h2>
        <div class="message-note"><span class="note-mark">“</span><p>${esc(siteConfig.jokeMessage)}</p><span class="note-signature">— ${esc(siteConfig.ownerName)}</span></div>
        <button class="text-link" type="button" data-action="next">Đi tiếp nhé ${arrowIcon}</button>
      </div>
    </div>`;
}

function renderMusic() {
  return `
    <div class="section-inner music-layout">
      <div class="music-heading">
        <h2>chọn 1 bài nhạc để tiếp tục hành trình này nhé =)</h2>
      </div>
      <div class="music-content">
        <div class="music-visual-card" aria-label="Đĩa nhạc Giáng sinh">
          <div class="music-record"><div class="record-label">NOEL<br><span>VOL. 01</span></div></div>
        </div>
        <div class="playlist-panel">
          <div class="playlist-header"><div><h3>List nhạc của Khoa</h3></div><span id="playlist-count" class="playlist-count">00 TRACKS</span></div>
          <div id="playlist-list" class="playlist-list"></div>
        </div>
      </div>
    </div>`;
}

function renderCode() {
  return `
    <div class="section-inner code-layout">
      <div class="code-heading">
        <div class="eyebrow"><span class="eyebrow-line"></span> A MESSAGE IN CODE</div>
        <h2>Tui không biết bạn là ai,<br>nhưng có <em>vài lời</em> muốn gửi.</h2>
        <p class="lead">Một lời chúc nhỏ được viết bằng ngôn ngữ mà tui ghét vl.</p>
      </div>
      <div class="code-workspace">
        <div class="editor-window glass-panel">
          <div class="window-topbar"><div class="window-dots"><i></i><i></i><i></i></div><span>christmas.cpp</span><span class="window-language">C++</span></div>
          <div class="editor-toolbar"><span><span class="file-dot"></span> main.cpp</span></div>
          <div class="editor-runbar editor-runbar--top"><span class="run-hint">Chương trình sẵn sàng</span><button type="button" class="run-button" data-action="run-code"><span aria-hidden="true">▶</span> Run</button><button type="button" class="stop-button" data-action="stop-code" hidden>Stop</button></div>
          <pre class="code-source" aria-label="Đoạn code C++ mẫu"><code><span class="code-line"><b>1</b><span><i class="syntax-purple">#include</i> <i class="syntax-green">&lt;iostream&gt;</i></span></span>
<span class="code-line"><b>2</b><span><i class="syntax-purple">using namespace</i> std;</span></span>
<span class="code-line"><b>3</b><span>&nbsp;</span></span>
<span class="code-line"><b>4</b><span><i class="syntax-blue">int</i> main() {</span></span>
<span class="code-line"><b>5</b><span>  <i class="syntax-purple">for</i> (<i class="syntax-blue">int</i> i = <i class="syntax-orange">1</i>; i &lt;= <i class="syntax-orange">3000</i>; i++) {</span></span>
<span class="code-line"><b>6</b><span>    cout &lt;&lt; i &lt;&lt; <i class="syntax-green">". Giáng sinh vui vẻ!\\n"</i>;</span></span>
<span class="code-line"><b>7</b><span>  }</span></span>
<span class="code-line"><b>8</b><span>  <i class="syntax-purple">return</i> <i class="syntax-orange">0</i>;</span></span>
<span class="code-line"><b>9</b><span>}</span></span></code></pre>
          <div class="editor-bottom"><span><span class="status-dot"></span> C++</span><span>UTF-8</span></div>
        </div>
        <div class="console-window glass-panel">
          <div class="console-titlebar"><div><span class="console-prompt" aria-label="Console">&gt;_</span></div><span id="console-status" class="console-status">READY</span></div>
          <div id="console-output" class="console-output" role="log" aria-live="polite" aria-label="Đầu ra chương trình"></div>
          <div class="console-footer"><button type="button" data-action="reset-console" class="console-reset">Xóa đầu ra</button></div>
          <div class="console-progress"><span id="console-progress-bar"></span></div>
        </div>
      </div>
    </div>`;
}

const defaultIconPaths = {
  Facebook: "assets/icons/facebook.png",
  TikTok: "assets/icons/tiktok.png",
  Instagram: "assets/icons/instagram.png",
  Locket: "assets/icons/locket.webp",
  "csp.vnoi": "assets/icons/vnoi.webp"
};

function renderFacts() {
  const letters = Array.isArray(siteConfig.factLetters) ? siteConfig.factLetters : [];
  const cards = letters.map((letter, index) => `
    <article class="fact-card" data-fact-card="${index}">
      <button class="fact-envelope" type="button" data-action="toggle-fact" data-fact-index="${index}" aria-expanded="false">
        <span class="fact-envelope-stamp" aria-hidden="true">✉</span>
        <span class="fact-envelope-copy"><small>LÁ THƯ SỐ ${esc(letter.id || String(index + 1).padStart(3, "0"))}</small><strong>${esc(letter.title || "Một fact về tui")}</strong></span>
        <span class="fact-open-mark" aria-hidden="true">↗</span>
      </button>
      <div class="fact-paper" data-fact-paper="${index}" hidden><pre data-fact-content="${index}">Bức thư đang chờ được mở…</pre><span class="fact-paper-sign">— Khoa</span></div>
    </article>`).join("");

  return `
    <div class="section-inner facts-layout">
      <div class="experience-heading"><span class="experience-kicker">mở từng lá thư nha</span><h2>vài fact nhỏ<br><em>về tui.</em></h2><p>mỗi lá thư là một chuyện khác nhau. bấm thử xem.</p></div>
      <div class="facts-grid">${cards || `<div class="empty-experience">chưa có lá thư nào.</div>`}</div>
    </div>`;
}

function renderDailyMessage() {
  return `
    <div class="section-inner daily-layout">
      <div class="experience-heading daily-heading"><span class="experience-kicker">một mẩu chữ cho hôm nay</span><h2>hôm nay vũ trụ<br><em>nhắn gì nhỉ?</em></h2><p>mỗi ngày một lời nhắn. xé phong bì ra xem nhé.</p></div>
      <div class="daily-stage">
        <div class="daily-envelope" id="daily-envelope">
          <div class="daily-envelope-back"></div><div class="daily-envelope-letter" id="daily-message-letter" hidden><small id="daily-message-date"></small><p id="daily-message-text"></p></div>
          <div class="daily-envelope-front"></div><div class="daily-envelope-flap"></div>
        </div>
        <button class="button button--gold daily-open-button" type="button" data-action="open-daily-envelope">Xé phong bì ✂</button>
      </div>
    </div>`;
}

function renderTreeGame() {
  return `
    <div class="section-inner flappy-game-layout">
      <div class="experience-heading flappy-game-heading">
        <span class="experience-kicker">góc game giáng sinh</span>
        <h2>ông già Noel <em>thả quà.</em></h2>
        <p>chạm màn hình hoặc nhấn Space để bay qua ống khói, tự động thả quà và ghi điểm.</p>
      </div>
      <div class="flappy-game-frame-wrap">
        <iframe
          class="flappy-game-frame"
          src="assets/games/flappy-santa.html"
          title="Game Ông Già Noel Thả Quà"
          loading="eager"
          allow="autoplay"
          referrerpolicy="strict-origin-when-cross-origin"
        ></iframe>
      </div>
    </div>`;
}

function renderAnonymousWish() {
  return `
    <div class="section-inner anonymous-layout">
      <div class="experience-heading"><span class="experience-kicker">không cần để lại tên</span><h2>gửi một lời chúc<br><em>ẩn danh.</em></h2></div>
      <form class="anonymous-wish-card" id="anonymous-wish-form">
        <label for="anonymous-wish-message">lời chúc của bạn</label>
        <textarea id="anonymous-wish-message" name="message" maxlength="500" rows="5" required placeholder="mong là hôm nay bạn gặp được một điều dễ thương…"></textarea>
        <div class="anonymous-wish-bottom"><span id="anonymous-wish-length">0 / 500</span><button class="button button--gold" type="submit">gửi lời chúc ↗</button></div>
        <p class="anonymous-wish-status" id="anonymous-wish-status" role="status" aria-live="polite">lời chúc của bạn sẽ được lưu vào sổ chung dưới dạng ẩn danh.</p>
      </form>
    </div>`;
}

function renderProfile() {
  const profile = siteConfig.profile || { displayName: "Ngô Khoa", subtitle: "", links: [] };
  const avatarPath = String(profile.avatarUrl || "assets/avatar.jpg").trim();
  const initial = (profile.displayName || "K").trim().charAt(0).toUpperCase() || "K";
  const avatar = `<img class="avatar-image" src="${esc(avatarPath)}" alt="Ảnh đại diện của ${esc(profile.displayName)}" data-avatar-image><div class="avatar-placeholder" hidden><span>${esc(initial)}</span></div>`;
  const links = (Array.isArray(profile.links) ? profile.links : []).map((link, index) => {
    const candidateUrl = String(link.url || "").trim();
    const hasUrl = /^(https?:\/\/|mailto:)/i.test(candidateUrl);
    const iconPath = String(link.icon || defaultIconPaths[link.platform] || "").trim();
    const icon = iconPath ? `<img data-social-icon src="${esc(iconPath)}" alt="" loading="lazy">` : "";
    const platformClass = String(link.platform || "other").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return `<a class="social-link ${hasUrl ? "" : "social-link--empty"}" ${hasUrl ? `href="${esc(candidateUrl)}" target="_blank" rel="noopener noreferrer"` : `href="#profile" aria-disabled="true" data-empty-link="true"`}>
      <span class="social-icon social-icon--${platformClass}">${icon}</span><span class="social-link-copy"><strong>${esc(link.label || link.platform)}</strong></span><span class="social-arrow" aria-hidden="true">↗</span>
    </a>`;
  }).join("");

  return `
    <div class="section-inner profile-layout">
      <div class="profile-heading"><h2>hihi hết mất rùi,<br><em>cảm ơn bạn đã ghé qua</em></h2></div>
      <div class="profile-content">
        <div class="profile-card glass-panel"><div class="avatar-wrap">${avatar}<span class="avatar-orbit avatar-orbit--one"></span><span class="avatar-orbit avatar-orbit--two"></span></div><h3>${esc(profile.displayName || "Ngô Khoa")}</h3></div>
        <div class="social-panel"><div class="social-list">${links}</div></div>
      </div>
    </div>`;
}

// Registry trung tâm: thêm page mới bằng cách đăng ký component và metadata tại đây.
export const pageRegistry = [
  { id: "intro", title: "Mở đầu", render: renderIntro },
  { id: "garden", title: "Khu vườn Giáng sinh", render: renderGarden },
  { id: "music", title: "Âm nhạc", render: renderMusic },
  { id: "message", title: "Lời nhắn bằng code", render: renderCode },
  { id: "facts", title: "Vài fact về Khoa", render: renderFacts },
  { id: "daily", title: "Thông điệp hôm nay", render: renderDailyMessage },
  { id: "tree-game", title: "Ông Già Noel Thả Quà", render: renderTreeGame },
  { id: "anonymous", title: "Lời chúc ẩn danh", render: renderAnonymousWish },
  { id: "profile", title: "Liên kết cá nhân", render: renderProfile }
];
