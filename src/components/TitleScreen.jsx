import React, { useEffect, useRef } from "react";

const TitleDustLayer = React.memo(function TitleDustLayer() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + (i % 3) * 0.45,
      vx: (Math.random() - 0.35) * 0.014,
      vy: -(0.018 + Math.random() * 0.022),
      phase: Math.random() * Math.PI * 2,
      speed: 1.0 + Math.random() * 1.2,
    }));

    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.phase += p.speed * dt;

        if (p.y < -0.06) {
          p.y = 1.06;
          p.x = Math.random();
        }
        if (p.x < -0.06) p.x = 1.06;
        if (p.x > 1.06) p.x = -0.06;

        const px = p.x * width;
        const py = p.y * height;
        const alpha = 0.14 + 0.24 * (0.5 + 0.5 * Math.sin(p.phase));
        const radius = p.r * 2.6;

        const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
        grad.addColorStop(0, `rgba(255, 244, 198, ${alpha})`);
        grad.addColorStop(0.5, `rgba(235, 194, 108, ${alpha * 0.32})`);
        grad.addColorStop(1, "rgba(235, 194, 108, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-[5]"
    />
  );
});

export default function TitleScreen({
  Icon,
  foley,
  unlockedCount,
  totalEndings,
  onOpenModes,
  onStartTutorial,
  onOpenCodex,
}) {
  return (
    <div className="flex-1 relative overflow-hidden flex flex-col justify-center items-center gap-14 px-5 py-8 text-center">
      <img
        src="/images/title_desk_empty.webp"
        alt="第七窓口 受付"
        className="title-bg-pan absolute inset-0 w-full h-full object-cover object-center pixel-art select-none"
        draggable={false}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-[#14100e]/65 via-[#14100e]/38 to-[#14100e]/88 pointer-events-none" />

      <TitleDustLayer />

      <div className="relative z-10 -mt-6 title-enter">
        <div className="title-plate-glow inline-block px-7 py-4 rounded-2xl bg-[#1a130f]/86 backdrop-blur-[3px] border-2 border-[#c99b49] relative">
          <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#e6c27a]" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#e6c27a]" />
          <span className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#e6c27a]" />
          <span className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#e6c27a]" />

          <div className="flex items-center justify-center gap-2 text-[10px] font-bold tracking-[0.28em] text-[#e6d5b8]">
            <span className="h-[1px] w-6 bg-gradient-to-r from-transparent to-[#c99b49]" />
            <span>王都冒険者ギルド</span>
            <span className="h-[1px] w-6 bg-gradient-to-l from-transparent to-[#c99b49]" />
          </div>

          <h1 className="text-[44px] leading-none font-serif font-black tracking-[0.14em] mt-2 text-[#fbf3e2] drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]">
            第七窓口
          </h1>

          <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] font-serif font-bold tracking-[0.22em] text-[#e8b878]">
            <span className="w-1.5 h-1.5 rotate-45 bg-[#9e2f30] border border-[#d4a64a]" />
            <span>封蝋の向こう側</span>
            <span className="w-1.5 h-1.5 rotate-45 bg-[#9e2f30] border border-[#d4a64a]" />
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-[380px] space-y-2.5 mt-6 title-enter">
        <button
          onClick={() => { foley.waxPress(); onOpenModes(); }}
          className="w-full min-h-[50px] rounded-xl bg-gradient-to-b from-[#a33234] to-[#7c2122] border-2 border-[#d4a64a] text-[#fbf3e2] font-serif font-black text-base tracking-[0.16em] active:scale-[0.98] transition shadow-[0_8px_20px_rgba(0,0,0,0.65)] flex items-center justify-center gap-2"
        >
          <Icon name="seal" className="w-4 h-4 text-[#f3d38b]" />
          <span>窓口を開く</span>
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onStartTutorial}
            className="w-full min-h-[42px] rounded-xl bg-[#1a130f]/90 hover:bg-[#234f55]/95 border border-[#c99b49]/75 text-[#f5ecd7] font-bold text-sm active:scale-[0.98] transition shadow"
          >
            新人研修
          </button>
          <button
            onClick={() => { foley.paperFlip(); onOpenCodex(); }}
            className="w-full min-h-[42px] rounded-xl bg-[#1a130f]/90 hover:bg-[#2e231c]/95 border border-[#c99b49]/65 text-[#f5ecd7] text-xs font-bold flex items-center justify-center gap-1.5 shadow"
          >
            <Icon name="book" className="w-4 h-4 text-[#d4a64a]" />
            <span>図鑑 ({unlockedCount}/{totalEndings})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
