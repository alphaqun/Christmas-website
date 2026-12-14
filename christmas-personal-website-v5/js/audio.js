import { siteConfig } from "./config.js";

const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

let youtubeApiPromise;
function loadYouTubeAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;
  youtubeApiPromise = new Promise((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      try { previousCallback?.(); } catch { /* Callback bên ngoài không được làm hỏng trình phát. */ }
      resolve(window.YT);
    };
    let script = document.querySelector('script[data-youtube-iframe-api="true"]');
    if (!script) {
      script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.dataset.youtubeIframeApi = "true";
      script.onerror = () => reject(new Error("Không tải được YouTube IFrame API"));
      document.head.append(script);
    }
  });
  youtubeApiPromise.catch(() => { youtubeApiPromise = null; });
  return youtubeApiPromise;
}

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, "0")}`;
};

export class AudioManager {
  constructor() {
    this.tracks = Array.isArray(siteConfig.musicPlaylist) ? siteConfig.musicPlaylist : [];
    this.audio = document.getElementById("persistent-audio");
    this.dock = document.getElementById("persistent-player");
    this.youtubeShell = document.getElementById("youtube-player-shell");
    this.youtubeFrame = document.getElementById("youtube-player-frame");
    this.seekInput = document.getElementById("dock-seek");
    this.seekFill = document.getElementById("dock-progress");
    this.timeLabel = document.getElementById("dock-time");
    this.statusDot = document.getElementById("dock-status-dot");
    this.index = -1;
    this.playing = false;
    this.playbackStatus = "idle"; // idle | loading | playing | paused | error
    this.isSeeking = false;
    this.optimisticSeek = null;
    this.optimisticSeekUntil = 0;
    this.youtubePlayer = null;
    this.youtubeReady = false;
    this.pendingYoutubeTrack = null;
    this.pendingAutoplay = false;
    this.youtubeUnavailable = false;
    this.onPage = "intro";
    this.toast = () => {};

    this.audio?.addEventListener("loadstart", () => {
      if (this.currentTrack()?.type === "audio") this.setPlaybackStatus("loading");
    });
    this.audio?.addEventListener("waiting", () => {
      if (this.currentTrack()?.type === "audio") this.setPlaybackStatus("loading");
    });
    this.audio?.addEventListener("stalled", () => {
      if (this.currentTrack()?.type === "audio" && !this.audio.paused) this.setPlaybackStatus("loading");
    });
    this.audio?.addEventListener("playing", () => {
      this.playing = true;
      this.setPlaybackStatus("playing");
      this.syncUI();
    });
    this.audio?.addEventListener("play", () => {
      this.playing = true;
      if (this.audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) this.setPlaybackStatus("playing");
      else this.setPlaybackStatus("loading");
      this.syncUI();
    });
    this.audio?.addEventListener("pause", () => {
      if (this.currentTrack()?.type !== "audio") return;
      this.playing = false;
      if (this.playbackStatus !== "error") this.setPlaybackStatus("paused");
      this.syncUI();
    });
    this.audio?.addEventListener("ended", () => this.playNext(true));
    this.audio?.addEventListener("timeupdate", () => this.updateProgress());
    this.audio?.addEventListener("durationchange", () => this.updateProgress());
    this.audio?.addEventListener("seeked", () => this.updateProgress());
    this.audio?.addEventListener("error", () => {
      if (this.currentTrack()?.type === "audio") {
        this.playing = false;
        this.setPlaybackStatus("error");
        this.setFeedback("Không tải được file nhạc. Hãy kiểm tra đường dẫn trong js/config.js.");
        this.syncUI();
      }
    });

    this.seekInput?.addEventListener("input", () => {
      this.isSeeking = true;
      this.previewSeekPosition();
    });
    this.seekInput?.addEventListener("change", () => {
      this.seekToInputPosition();
      this.isSeeking = false;
      this.updateProgress();
    });

    // YouTube does not emit timeupdate to the parent page, so poll its public player API.
    this.progressTimer = window.setInterval(() => {
      if (this.currentTrack()?.type === "youtube") this.updateProgress();
    }, 350);

    this.renderPlaylist();
    this.syncUI();
  }

  currentTrack() { return this.index >= 0 ? this.tracks[this.index] : null; }

  setPlaybackStatus(status) {
    this.playbackStatus = status;
    this.playing = status === "playing";
    const labels = {
      idle: "Chưa phát nhạc",
      loading: "Đang tải hoặc đệm nhạc",
      playing: "Nhạc đang phát ổn định",
      paused: "Nhạc đang tạm dừng",
      error: "Nguồn nhạc gặp lỗi"
    };
    if (this.statusDot) {
      this.statusDot.className = `player-state-dot is-${status}`;
      this.statusDot.title = labels[status] || labels.idle;
      this.statusDot.setAttribute("aria-label", labels[status] || labels.idle);
    }
    this.dock?.classList.toggle("is-playing", status === "playing");
    this.dock?.classList.toggle("is-loading", status === "loading");
  }

  renderPlaylist() {
    const list = document.getElementById("playlist-list");
    const count = document.getElementById("playlist-count");
    if (!list || !count) return;
    count.textContent = `${String(this.tracks.length).padStart(2, "0")} TRACK${this.tracks.length === 1 ? "" : "S"}`;
    if (!this.tracks.length) {
      list.innerHTML = `<div class="playlist-empty"><span class="empty-music-icon" aria-hidden="true">♫</span><strong>Playlist đang chờ bạn</strong><p>Thêm bài nhạc của bạn trong <code>js/config.js</code>. Có thể dùng file MP3/OGG hoặc video YouTube.</p></div>`;
      return;
    }
    list.innerHTML = this.tracks.map((track, index) => {
      const type = track.type === "youtube" ? "YOUTUBE" : "AUDIO";
      const selected = index === this.index;
      return `<button type="button" class="track-row ${selected ? "is-selected" : ""}" data-action="select-track" data-track-index="${index}" aria-pressed="${selected}">
        <span class="track-index">${selected && this.playing ? "♫" : String(index + 1).padStart(2, "0")}</span>
        <span class="track-info"><strong>${escapeHTML(track.title || `Track ${index + 1}`)}</strong><small>${escapeHTML(track.artist || "Christmas playlist")}</small></span>
        <span class="track-type">${type}</span>
      </button>`;
    }).join("");
  }

  async selectTrack(index, autoplay = true) {
    const track = this.tracks[index];
    if (!track) return;
    if (track.type !== "youtube" && track.type !== "audio") {
      this.toast("Loại nhạc này chưa được hỗ trợ. Hãy chọn audio hoặc YouTube trong js/config.js.");
      return;
    }
    if (track.type === "youtube" && !track.videoId) {
      this.toast("Hãy thêm videoId YouTube hợp lệ cho bài nhạc này trong js/config.js.");
      return;
    }
    if (track.type === "audio" && !track.src) {
      this.toast("Hãy thêm đường dẫn file nhạc cho bài này trong js/config.js.");
      return;
    }

    this.index = index;
    this.playing = false;
    this.isSeeking = false;
    this.setPlaybackStatus("loading");
    this.audio?.pause();
    if (this.youtubePlayer && this.youtubeReady) {
      try { this.youtubePlayer.stopVideo(); } catch { /* Trình phát có thể chưa sẵn sàng. */ }
    }
    this.syncUI();

    if (track.type === "audio") {
      this.youtubeShell?.setAttribute("aria-hidden", "true");
      try {
        this.audio.src = new URL(track.src, document.baseURI).href;
        this.audio.load();
      } catch {
        this.setPlaybackStatus("error");
        this.setFeedback("Đường dẫn file nhạc không hợp lệ.");
        this.syncUI();
        return;
      }
      if (!autoplay) {
        this.setPlaybackStatus("paused");
        this.setFeedback("Đã chọn bài nhạc.");
        this.syncUI();
        return;
      }
      this.setFeedback("Đang tải nhạc…");
      try {
        await this.audio.play();
        // The media event listeners promote the state to green when playback is stable.
        this.setPlaybackStatus(this.audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA ? "playing" : "loading");
      } catch {
        this.setPlaybackStatus("paused");
        this.setFeedback("Bài đã được chọn. Nhấn nút phát nếu trình duyệt chặn tự động phát.");
      }
      this.syncUI();
      return;
    }

    this.audio?.removeAttribute("src");
    this.audio?.load();
    this.pendingYoutubeTrack = track.videoId;
    this.pendingAutoplay = autoplay;
    this.youtubeUnavailable = false;
    this.youtubeShell?.setAttribute("aria-hidden", "true");
    this.updateYoutubeLayout();
    this.setFeedback("Đang tải nhạc…");
    this.syncUI();
    try {
      await loadYouTubeAPI();
      this.initializeYoutubePlayer();
    } catch {
      this.youtubeUnavailable = true;
      this.setPlaybackStatus("error");
      this.youtubeShell?.setAttribute("aria-hidden", "true");
      this.setFeedback("Không tải được YouTube. Kiểm tra kết nối mạng hoặc đường dẫn video.");
      this.toast("YouTube IFrame API không tải được. Bạn có thể dùng file âm thanh trực tiếp.");
      this.syncUI();
    }
  }

  initializeYoutubePlayer() {
    if (this.youtubePlayer) {
      if (this.pendingYoutubeTrack && this.youtubeReady) {
        if (this.pendingAutoplay) this.youtubePlayer.loadVideoById(this.pendingYoutubeTrack);
        else {
          this.youtubePlayer.cueVideoById(this.pendingYoutubeTrack);
          this.setPlaybackStatus("paused");
        }
      }
      return;
    }
    if (!window.YT?.Player || !this.youtubeFrame) return;
    this.youtubePlayer = new window.YT.Player(this.youtubeFrame, {
      width: "200",
      height: "200",
      videoId: this.pendingYoutubeTrack || undefined,
      playerVars: { autoplay: 0, controls: 0, rel: 0, playsinline: 1, origin: window.location.origin },
      events: {
        onReady: (event) => {
          this.youtubeReady = true;
          if (this.pendingYoutubeTrack) {
            if (this.pendingAutoplay) event.target.loadVideoById(this.pendingYoutubeTrack);
            else {
              event.target.cueVideoById(this.pendingYoutubeTrack);
              this.setPlaybackStatus("paused");
            }
          }
          this.updateProgress();
          this.syncUI();
        },
        onStateChange: (event) => {
          const states = window.YT.PlayerState;
          if (event.data === states.PLAYING) {
            this.setPlaybackStatus("playing");
            this.setFeedback("Đang phát nhạc.");
          } else if (event.data === states.BUFFERING) {
            this.setPlaybackStatus("loading");
          } else if (event.data === states.PAUSED) {
            this.setPlaybackStatus("paused");
          } else if (event.data === states.ENDED) {
            this.setPlaybackStatus("paused");
          }
          this.syncUI();
          if (event.data === states.ENDED) this.playNext(true);
        },
        onError: () => {
          this.playing = false;
          this.youtubeUnavailable = true;
          this.setPlaybackStatus("error");
          this.setFeedback("Video này không phát được hoặc không cho phép nhúng.");
          this.syncUI();
        }
      }
    });
  }

  togglePlayback() {
    const track = this.currentTrack();
    if (!track) {
      this.toast("Hãy chọn một bài trong playlist trước.");
      return;
    }
    if (track.type === "audio") {
      if (this.audio.paused) {
        this.setPlaybackStatus("loading");
        this.audio.play().then(() => {
          if (this.audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) this.setPlaybackStatus("playing");
          this.syncUI();
        }).catch(() => {
          this.setPlaybackStatus("error");
          this.setFeedback("Không thể phát bài này. Hãy kiểm tra đường dẫn file.");
          this.syncUI();
        });
      } else this.audio.pause();
      return;
    }
    if (!this.youtubePlayer || !this.youtubeReady) {
      this.toast("Trình phát nhạc đang tải. Hãy thử lại trong giây lát.");
      this.setPlaybackStatus("loading");
      return;
    }
    const state = this.youtubePlayer.getPlayerState();
    if (state === window.YT.PlayerState.PLAYING || state === window.YT.PlayerState.BUFFERING) this.youtubePlayer.pauseVideo();
    else {
      this.setPlaybackStatus("loading");
      this.youtubePlayer.playVideo();
    }
  }

  playNext(autoplay = true) {
    if (!this.tracks.length || this.index < 0) return;
    if (this.index >= this.tracks.length - 1) {
      this.playing = false;
      this.audio?.pause();
      if (this.youtubePlayer && this.youtubeReady) this.youtubePlayer.stopVideo();
      this.setPlaybackStatus("paused");
      this.setFeedback("Đã phát hết playlist. Nhạc dừng tại đây.");
      this.syncUI();
      return;
    }
    this.selectTrack(this.index + 1, autoplay);
  }

  playPrevious() {
    if (!this.tracks.length) {
      this.toast("Playlist đang trống. Thêm nhạc trong js/config.js.");
      return;
    }
    if (this.index <= 0) this.selectTrack(0, true);
    else this.selectTrack(this.index - 1, true);
  }

  updateYoutubeLayout() {
    // YouTube là nguồn phát nhưng luôn nằm ngoài khung nhìn; giao diện chỉ hiện hình đĩa.
    this.youtubeShell?.classList.remove("is-visible", "is-expanded", "is-docked");
    if (this.youtubeShell) {
      this.youtubeShell.setAttribute("aria-hidden", "true");
      this.youtubeShell.tabIndex = -1;
    }
  }

  onPageChange(pageId) {
    this.onPage = pageId;
    this.updateYoutubeLayout();
  }

  setFeedback(message) {
    const el = document.getElementById("music-feedback");
    if (el) el.textContent = message;
  }

  getTimeline() {
    const track = this.currentTrack();
    if (!track) return { current: 0, duration: 0 };
    if (track.type === "audio" && this.audio) {
      return {
        current: Number.isFinite(this.audio.currentTime) ? this.audio.currentTime : 0,
        duration: Number.isFinite(this.audio.duration) ? this.audio.duration : 0
      };
    }
    if (track.type === "youtube" && this.youtubePlayer && this.youtubeReady) {
      try {
        return {
          current: Number(this.youtubePlayer.getCurrentTime()) || 0,
          duration: Number(this.youtubePlayer.getDuration()) || 0
        };
      } catch { /* YouTube có thể chưa cung cấp timeline. */ }
    }
    return { current: 0, duration: 0 };
  }

  previewSeekPosition() {
    const { duration } = this.getTimeline();
    if (!(duration > 0)) return;
    const ratio = Math.max(0, Math.min(1, Number(this.seekInput?.value || 0) / 1000));
    if (this.seekFill) this.seekFill.style.width = `${ratio * 100}%`;
    if (this.timeLabel) this.timeLabel.textContent = `${formatTime(ratio * duration)} / ${formatTime(duration)}`;
    this.seekInput?.setAttribute("aria-valuetext", `${formatTime(ratio * duration)} / ${formatTime(duration)}`);
  }

  seekToInputPosition() {
    const { duration } = this.getTimeline();
    if (!(duration > 0)) return;
    const ratio = Math.max(0, Math.min(1, Number(this.seekInput?.value || 0) / 1000));
    const targetTime = ratio * duration;
    const track = this.currentTrack();
    try {
      if (track?.type === "audio" && this.audio) this.audio.currentTime = targetTime;
      else if (track?.type === "youtube" && this.youtubePlayer && this.youtubeReady) this.youtubePlayer.seekTo(targetTime, true);
      this.optimisticSeek = targetTime;
      this.optimisticSeekUntil = Date.now() + 1200;
    } catch {
      this.optimisticSeek = null;
      this.toast("Chưa thể tua bài nhạc này ở thời điểm hiện tại.");
    }
  }

  updateProgress() {
    const track = this.currentTrack();
    let { current, duration } = this.getTimeline();
    if (this.optimisticSeek !== null) {
      if (Date.now() <= this.optimisticSeekUntil && Math.abs(current - this.optimisticSeek) > 1.5) current = this.optimisticSeek;
      else this.optimisticSeek = null;
    }
    const ratio = duration > 0 ? Math.max(0, Math.min(1, current / duration)) : 0;
    if (this.seekFill) this.seekFill.style.width = `${ratio * 100}%`;
    if (this.seekInput) {
      this.seekInput.disabled = !track || !(duration > 0);
      if (!this.isSeeking) this.seekInput.value = String(Math.round(ratio * 1000));
      this.seekInput.setAttribute("aria-valuetext", `${formatTime(current)} / ${formatTime(duration)}`);
    }
    if (this.timeLabel && !this.isSeeking) this.timeLabel.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
  }

  syncUI() {
    const track = this.currentTrack();
    const title = track?.title || "Chưa chọn nhạc";
    const artist = track?.artist || "Playlist đang chờ bạn";
    const dockTitle = document.getElementById("dock-track-title");
    const dockArtist = document.getElementById("dock-track-artist");
    const dockIcon = document.getElementById("dock-play-icon");
    const currentTitle = document.getElementById("music-current-title");
    const currentArtist = document.getElementById("music-current-artist");
    if (dockTitle) dockTitle.textContent = title;
    if (dockArtist) dockArtist.textContent = artist;
    if (dockIcon) dockIcon.textContent = this.playing ? "Ⅱ" : "▶";
    if (currentTitle) currentTitle.textContent = title;
    if (currentArtist) currentArtist.textContent = artist;
    this.dock?.classList.toggle("is-visible", Boolean(track));
    this.dock?.classList.toggle("is-playing", this.playbackStatus === "playing");
    this.dock?.classList.toggle("is-loading", this.playbackStatus === "loading");
    this.setPlaybackStatus(this.playbackStatus);
    document.querySelector(".music-visual-card")?.classList.toggle("is-playing", this.playbackStatus === "playing");
    const currentFeedback = document.getElementById("music-feedback");
    if (currentFeedback && !track) currentFeedback.textContent = "Playlist đang chờ bạn thêm nhạc.";
    this.renderPlaylist();
    this.updateProgress();
    this.updateYoutubeLayout();
  }
}
