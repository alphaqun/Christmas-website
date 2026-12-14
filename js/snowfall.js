export function startSnowfall() {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas) return;
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  let width = 0;
  let height = 0;
  let scale = 1;
  let flakes = [];
  let animationFrame = 0;
  let lastTime = 0;
  const count = reducedMotion ? 54 : (window.innerWidth < 700 ? 96 : 172);

  const resize = () => {
    scale = Math.min(window.devicePixelRatio || 1, 1.6);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * scale);
    canvas.height = Math.floor(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.8 + .35,
      speed: (Math.random() * .62 + .28) * (reducedMotion ? .62 : 1),
      drift: (Math.random() - .5) * (reducedMotion ? .22 : .42),
      opacity: Math.random() * .48 + .34,
      phase: Math.random() * Math.PI * 2
    }));
    draw(0, true);
  };

  const draw = (time = 0, staticOnly = false) => {
    context.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      if (!staticOnly) {
        flake.y += flake.speed;
        flake.x += flake.drift + Math.sin(time * .00045 + flake.phase) * .16;
        if (flake.y > height + 6) { flake.y = -8; flake.x = Math.random() * width; }
        if (flake.x > width + 8) flake.x = -8;
        if (flake.x < -8) flake.x = width + 8;
      }
      context.beginPath();
      context.fillStyle = `rgba(244, 246, 226, ${flake.opacity})`;
      context.shadowColor = "rgba(235, 243, 225, .18)";
      context.shadowBlur = flake.radius > 1.5 ? 5 : 1;
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.shadowBlur = 0;
  };

  const animate = (time) => {
    // Giới hạn redraw để tránh làm việc dư thừa trên màn hình có tần số làm tươi cao.
    if (time - lastTime >= 1000 / 40) {
      draw(time);
      lastTime = time;
    } else {
      animationFrame = requestAnimationFrame(animate);
    }
  };

  const start = () => {
    cancelAnimationFrame(animationFrame);
    animationFrame = requestAnimationFrame(animate);
  };

  window.addEventListener("resize", () => { resize(); start(); }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(animationFrame);
    else start();
  });
  resize();
  start();
}
