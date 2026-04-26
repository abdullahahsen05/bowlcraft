/* global React, ReactDOM, framerMotion, Lenis */
const { useEffect, useRef, useState, useMemo } = React;
const { motion, useScroll, useTransform, useMotionValue, useSpring, useMotionTemplate } = framerMotion;

/* ────────────────────────────────────────────────────────────────────────────
   DATA — three signature bowls (Acai / Mango / Matcha)
   ──────────────────────────────────────────────────────────────────────────── */
const BOWL_RANGES = [
  { in: 0.00, out: 0.30 },
  { in: 0.33, out: 0.66 },
  { in: 0.67, out: 1.00 },
];

const BOWLS = [
  {
    id: "acai",
    index: "01",
    name: "Acai Freeze",
    tagline: "Antioxidant ritual.",
    blurb:
      "Wild blueberry, blackberry and açaí pulp churned over ice with cold-pressed beet. Finished with cacao nibs, freeze-dried raspberry and toasted coconut.",
    plate: "plate-wood",
    bg: { from: "#3a0f2a", via: "#7a1a52", to: "#1a0612" },
    surface: "#fff0f5",
    accent: "#e85a9a",
    swatch: ["#3a0a2a", "#7a1a52", "#c8377a", "#f59ec1"],
    macros: { kcal: 410, protein: 14, carbs: 52, fiber: 11 },
    ingredients: ["Wild blueberry", "Açaí pulp", "Beetroot", "Banana", "Almond mylk", "Cacao nib"],
    img: "https://images.unsplash.com/photo-1490323914169-4ef60d80a062?auto=format&fit=crop&w=900&q=80",
    particles: ["🫐", "🍓", "🍇"],
  },
  {
    id: "mango",
    index: "02",
    name: "Tropical Mango",
    tagline: "Sun in a bowl.",
    blurb:
      "Alphonso mango, papaya, blood orange and turmeric over thick coconut-yogurt. Topped with bee pollen, passionfruit pearls and toasted buckwheat.",
    plate: "plate-ceramic",
    bg: { from: "#ff8a3d", via: "#ffb070", to: "#3a1f08" },
    surface: "#fff5ed",
    accent: "#ff8a3d",
    swatch: ["#3a1a05", "#8a4310", "#e87a1a", "#ffd07a"],
    macros: { kcal: 380, protein: 11, carbs: 58, fiber: 9 },
    ingredients: ["Alphonso mango", "Papaya", "Blood orange", "Turmeric", "Coconut yogurt", "Bee pollen"],
    img: "https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=900&q=80",
    particles: ["🍊", "🥭", "🌼"],
  },
  {
    id: "matcha",
    index: "03",
    name: "Green Matcha",
    tagline: "Ceremonial calm.",
    blurb:
      "Stone-ground ceremonial matcha, baby spinach, kiwi and avocado, blended with oat mylk. Finished with pistachio, hemp heart and a single mint leaf.",
    plate: "plate-stone",
    bg: { from: "#1f5234", via: "#3a8a4f", to: "#0a2014" },
    surface: "#f0fff4",
    accent: "#7ec896",
    swatch: ["#0a2014", "#1f5234", "#3a8a4f", "#9bd4a6"],
    macros: { kcal: 360, protein: 12, carbs: 41, fiber: 10 },
    ingredients: ["Ceremonial matcha", "Baby spinach", "Kiwi", "Avocado", "Oat mylk", "Pistachio"],
    img: "https://images.unsplash.com/photo-1542444256-714f0dd1aaca?auto=format&fit=crop&w=900&q=80",
    particles: ["🍃", "🥝", "🌿"],
  },
];

/* ────────────────────────────────────────────────────────────────────────────
   /hooks
   ──────────────────────────────────────────────────────────────────────────── */
function useLenis() {
  useEffect(() => {
    if (typeof Lenis === "undefined") return;
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    let raf;
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);
}

function useMouseParallax(strength = 14) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 80, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 80, damping: 18, mass: 0.4 });
  useEffect(() => {
    const onMove = (e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      x.set(((e.clientX - cx) / cx) * strength);
      y.set(((e.clientY - cy) / cy) * strength);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [strength]);
  return { x: sx, y: sy };
}

function useIsMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1024px)");
    const onChange = () => setM(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return m;
}

/* Animated counter that interpolates to `value` */
function Counter({ value, duration = 0.6, suffix = "" }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);
  useEffect(() => {
    const from = prevRef.current;
    const to = value;
    const start = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else prevRef.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span>{display}{suffix}</span>;
}

/* ────────────────────────────────────────────────────────────────────────────
   /components/ui
   ──────────────────────────────────────────────────────────────────────────── */
const PrimaryButton = ({ children, dark = false, className = "", ...props }) => (
  <button
    {...props}
    className={
      "group relative inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-sm font-medium transition will-change-transform " +
      (dark
        ? "bg-[#1a0f08] text-[#fff5ed] hover:bg-[#2a1a10]"
        : "bg-white/85 text-[#1a0f08] hover:bg-white border border-white/40 backdrop-blur") +
      " " + className
    }
  >
    <span>{children}</span>
    <span className="grid h-7 w-7 place-items-center rounded-full bg-[#fff5ed] text-[#1a0f08] transition group-hover:translate-x-0.5">
      <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
        <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  </button>
);

const GhostButton = ({ children, ...props }) => (
  <button
    {...props}
    className="inline-flex items-center gap-2 rounded-full border border-current/20 bg-transparent px-5 py-3 text-sm font-medium hover:bg-current/5 transition"
  >
    {children}
  </button>
);

const GlassCard = ({ children, className = "", dark = false }) => (
  <div className={(dark ? "glass-dark" : "glass") + " rounded-3xl " + className}>{children}</div>
);

const Pill = ({ children, className = "" }) => (
  <span className={"inline-flex items-center gap-2 rounded-full border border-current/20 px-3 py-1 label-mono " + className}>
    <span className="ticker-dot" />
    {children}
  </span>
);

/* ────────────────────────────────────────────────────────────────────────────
   /components/sections — Nav
   ──────────────────────────────────────────────────────────────────────────── */
const Nav = () => (
  <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-4 sm:pt-5">
    <div className="mx-auto flex max-w-7xl items-center justify-between rounded-full glass-dark px-4 sm:px-5 py-2.5">
      <a href="#" className="flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#fff5ed] text-[#1a0f08]">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 11h16a8 8 0 01-16 0z" fill="currentColor" />
          </svg>
        </span>
        <span className="font-display text-xl font-semibold tracking-tight text-[#fff5ed]">Bowlcraft</span>
      </a>
      <nav className="hidden md:flex items-center gap-1 text-sm text-[#fff5ed]/80">
        {["Bowls", "Ritual", "Sourcing", "Locations", "Journal"].map((l) => (
          <a key={l} href="#" className="px-4 py-2 rounded-full hover:bg-white/10 transition">{l}</a>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <span className="hidden sm:inline label-mono text-[#fff5ed]/60">Brooklyn · 7am–4pm</span>
        <PrimaryButton dark className="!py-2 !px-4 !text-xs !bg-[#fff5ed] !text-[#1a0f08] hover:!bg-white">Order</PrimaryButton>
      </div>
    </div>
  </header>
);

/* ────────────────────────────────────────────────────────────────────────────
   PINNED HERO — 400vh sticky bowl morph (the new Hero)
   ──────────────────────────────────────────────────────────────────────────── */
const PinnedHero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.4 });

  const [active, setActive] = useState(0);
  useEffect(() => {
    return progress.on("change", (v) => {
      setActive(v >= 0.67 ? 2 : v >= 0.33 ? 1 : 0);
    });
  }, [progress]);

  const bowl = BOWLS[active];
  const mp = useMouseParallax(8);

  return (
    <section ref={ref} className="relative h-[400vh]">
      <motion.div
        className="sticky top-0 h-screen w-full overflow-hidden text-[#fff5ed]"
        animate={{
          background: `radial-gradient(120% 90% at 30% 20%, ${bowl.bg.from} 0%, ${bowl.bg.via} 40%, ${bowl.bg.to} 100%)`,
        }}
        transition={{ duration: 1.0, ease: "easeOut" }}
      >
        {/* Texture grid */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]"
          style={{
            backgroundImage: "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }} />
        {/* Vignette */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.45) 100%)" }} />

        {/* Stage progress chips */}
        <div className="absolute top-24 sm:top-28 left-0 right-0 px-4 sm:px-6 z-10">
          <div className="mx-auto max-w-7xl flex items-center justify-between label-mono text-[#fff5ed]/80">
            <span className="hidden sm:inline">Pinned Sequence · 03 / 03</span>
            <div className="flex items-center gap-3 sm:gap-4">
              {BOWLS.map((b, i) => (
                <div key={b.id}
                  className={`flex items-center gap-2 transition ${i === active ? "opacity-100" : "opacity-40"}`}
                >
                  <span className={`h-1 transition-all ${i === active ? "w-8 bg-current" : "w-3 bg-current/40"}`} />
                  <span>{b.index}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Layout — desktop: side stats + center bowl + side copy ; mobile: bowl top, copy below */}
        <div className="relative h-full mx-auto max-w-7xl px-4 sm:px-6 grid grid-rows-[auto_1fr_auto] lg:block">
          {/* Center bowl */}
          <div className="row-start-1 lg:absolute lg:inset-0 grid place-items-center pointer-events-none pt-28 lg:pt-0">
            <motion.div style={{ x: mp.x, y: mp.y }} className="relative">
              {BOWLS.map((b, i) => (
                <BowlComp key={b.id} bowl={b} progress={progress} index={i} />
              ))}
            </motion.div>
          </div>

          {/* Left side: stats panel */}
          <div className="hidden lg:block lg:absolute lg:left-6 lg:top-1/2 lg:-translate-y-1/2 z-10">
            <StatsPanel bowl={bowl} />
          </div>

          {/* Right side: copy panel */}
          <div className="hidden lg:block lg:absolute lg:right-6 lg:top-1/2 lg:-translate-y-1/2 z-10">
            <CopyPanel bowl={bowl} />
          </div>

          {/* Mobile: copy + stats below bowl */}
          <div className="row-start-2 self-end lg:hidden pb-4 z-10">
            <CopyPanel bowl={bowl} compact />
            <div className="mt-3"><StatsPanel bowl={bowl} compact /></div>
          </div>
        </div>

        {/* Bottom rail */}
        <div className="absolute bottom-5 sm:bottom-8 left-0 right-0 px-4 sm:px-6 z-10">
          <div className="mx-auto max-w-7xl flex items-center gap-3 sm:gap-4 label-mono text-[#fff5ed]/70">
            <span className="opacity-60">Scroll</span>
            <div className="flex-1 h-px bg-white/20 relative overflow-hidden">
              <motion.div className="absolute inset-y-0 left-0 bg-[#fff5ed]"
                style={{ width: useTransform(progress, [0, 1], ["0%", "100%"]) }} />
            </div>
            <span>{bowl.name}</span>
          </div>
        </div>

        {/* Depth particles */}
        <DepthParticles progress={progress} />
      </motion.div>
    </section>
  );
};

const StatsPanel = ({ bowl, compact = false }) => (
  <GlassCard dark className={"p-5 sm:p-6 " + (compact ? "w-full" : "w-72")}>
    <div className="label-mono opacity-70">Nutritional · 16 oz</div>
    <div className="mt-4 grid grid-cols-2 gap-3">
      <Stat label="Calories" value={bowl.macros.kcal} suffix="" max={500} accent={bowl.accent} />
      <Stat label="Protein" value={bowl.macros.protein} suffix="g" max={20} accent={bowl.accent} />
      <Stat label="Carbs" value={bowl.macros.carbs} suffix="g" max={70} accent={bowl.accent} />
      <Stat label="Fiber" value={bowl.macros.fiber} suffix="g" max={15} accent={bowl.accent} />
    </div>
    <div className="mt-5 pt-4 border-t border-white/10 label-mono opacity-60">
      Lab-tested · No added sugar
    </div>
  </GlassCard>
);

const Stat = ({ label, value, suffix, max, accent }) => (
  <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
    <div className="font-display text-2xl font-semibold leading-none">
      <Counter value={value} suffix={suffix} />
    </div>
    <div className="mt-1 label-mono opacity-60 text-[10px]">{label}</div>
    <div className="mt-2 h-0.5 w-full rounded-full bg-white/10 overflow-hidden">
      <motion.div
        key={label + value}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, (value / max) * 100)}%` }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="h-full"
        style={{ background: accent }}
      />
    </div>
  </div>
);

const CopyPanel = ({ bowl, compact = false }) => (
  <div className={compact ? "" : "w-[26rem] max-w-[36vw]"}>
    <Pill className="text-[#fff5ed]/80 border-white/30">№ {bowl.index} · Signature</Pill>
    <h1 className={"h-display mt-4 font-semibold " + (compact ? "text-5xl sm:text-6xl" : "text-7xl")}>
      {bowl.name}
    </h1>
    <div className={"mt-2 italic font-display opacity-80 " + (compact ? "text-lg" : "text-2xl")}>
      {bowl.tagline}
    </div>
    <p className={"mt-4 opacity-80 leading-relaxed " + (compact ? "text-sm" : "text-base")}>
      {bowl.blurb}
    </p>
    <div className="mt-5 flex flex-wrap gap-2">
      {bowl.ingredients.slice(0, 4).map((ing) => (
        <span key={ing} className="rounded-full border border-white/25 px-3 py-1 text-xs opacity-90">
          {ing}
        </span>
      ))}
    </div>
    {!compact && (
      <div className="mt-7 flex gap-3">
        <PrimaryButton>Order this bowl</PrimaryButton>
      </div>
    )}
  </div>
);

const BowlComp = ({ bowl, progress, index }) => {
  const { in: a, out: b } = BOWL_RANGES[index];
  const mid = (a + b) / 2;

  const opacity = useTransform(progress, [a - 0.05, a, b, b + 0.05], [0, 1, 1, 0]);
  const scale = useTransform(progress, [a - 0.05, mid, b + 0.05], [0.8, 1, 0.85]);
  const yShift = useTransform(progress, [a - 0.05, mid, b + 0.05], [60, 0, -60]);
  const rotate = useTransform(progress, [a, mid, b], [-6, 0, 6]);

  return (
    <motion.div style={{ scale, rotate, opacity, y: yShift }}
      className="absolute inset-0 grid place-items-center pointer-events-none">
      <div className="relative pointer-events-auto">
        {/* Plate */}
        <div className={`${bowl.plate} ring-rim relative aspect-square w-[60vmin] sm:w-[58vmin] lg:w-[52vmin] max-w-[560px] rounded-full grid place-items-center overflow-hidden`}>
          {/* Frozen texture overlay */}
          <div className="absolute inset-[10%] rounded-full overflow-hidden ring-rim">
            <img
              src={bowl.img}
              alt={bowl.name}
              loading="lazy"
              className="h-full w-full object-cover"
              style={{ filter: "saturate(1.15) contrast(1.25) brightness(1.08)" }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
            <div className="absolute inset-0" style={{
              background: `radial-gradient(circle at 35% 30%, ${bowl.surface}55, transparent 60%), radial-gradient(circle at 65% 70%, ${bowl.bg.via}55, transparent 55%)`,
              mixBlendMode: "soft-light",
            }} />
            <div className="absolute inset-0 pointer-events-none" style={{
              backdropFilter: "contrast(1.15) brightness(1.05)",
              WebkitBackdropFilter: "contrast(1.15) brightness(1.05)",
              background: "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.18), transparent 55%)",
            }} />
            <div className="absolute inset-0 rounded-full" style={{
              boxShadow: "inset 0 0 90px rgba(0,0,0,0.4)"
            }} />
          </div>

          {/* Plate corner labels */}
          <div className="absolute top-5 left-5 label-mono text-white/85">№ {bowl.index}</div>
          <div className="absolute bottom-5 right-5 label-mono text-white/85">{bowl.macros.kcal} kcal</div>
        </div>

        {/* Per-bowl orbiting particles */}
        <BowlOrbit bowl={bowl} progress={progress} segStart={a} segEnd={b} />
      </div>
    </motion.div>
  );
};

const BowlOrbit = ({ bowl, progress, segStart, segEnd }) => {
  const particles = useMemo(() => {
    const arr = [];
    let seed = bowl.id.charCodeAt(0) * 17 + bowl.id.charCodeAt(1) * 5;
    const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < 10; i++) {
      arr.push({
        emoji: bowl.particles[i % bowl.particles.length],
        angle: rng() * Math.PI * 2,
        radius: 280 + rng() * 120,
        size: 18 + rng() * 18,
        speed: 0.5 + rng() * 1.0,
        rot: (rng() - 0.5) * 90,
      });
    }
    return arr;
  }, [bowl.id]);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {particles.map((p, i) => (
        <OrbitParticle key={i} p={p} progress={progress} segStart={segStart} segEnd={segEnd} />
      ))}
    </div>
  );
};

const OrbitParticle = ({ p, progress, segStart, segEnd }) => {
  const mid = (segStart + segEnd) / 2;
  // Fly toward camera: scale grows, opacity peaks at mid
  const scale = useTransform(progress, [segStart - 0.1, mid, segEnd + 0.1], [0.4, 1.4, 0.4]);
  const yShift = useTransform(progress, [segStart - 0.2, segEnd + 0.2], [120 * p.speed, -120 * p.speed]);
  const xShift = useTransform(progress, [segStart - 0.2, segEnd + 0.2], [-30 * p.speed, 30 * p.speed]);
  const opacity = useTransform(progress, [segStart - 0.1, mid, segEnd + 0.1], [0, 1, 0]);
  const rotate = useTransform(progress, [segStart - 0.2, segEnd + 0.2], [p.rot, p.rot + 100]);

  const x0 = Math.cos(p.angle) * p.radius;
  const y0 = Math.sin(p.angle) * p.radius;

  return (
    <motion.div
      style={{
        position: "absolute",
        left: "50%", top: "50%",
        x: x0, y: y0,
        opacity,
      }}
    >
      <motion.div style={{ y: yShift, x: xShift, rotate, scale, fontSize: p.size }}>
        <span style={{ display: "inline-block", filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.45))" }}>{p.emoji}</span>
      </motion.div>
    </motion.div>
  );
};

/* Background particles flying toward camera across the entire 400vh */
const DepthParticles = ({ progress }) => {
  const particles = useMemo(() => {
    let seed = 42;
    const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const arr = [];
    const pool = ["·", "•", "✦", "○"];
    for (let i = 0; i < 22; i++) {
      arr.push({
        ch: pool[i % pool.length],
        x: (rng() - 0.5) * 1600,
        y: (rng() - 0.5) * 1000,
        depth: rng(),
      });
    }
    return arr;
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p, i) => <DepthDot key={i} p={p} progress={progress} />)}
    </div>
  );
};

const DepthDot = ({ p, progress }) => {
  // depth 0 = far (small, slow), 1 = near (big, fast)
  const fly = useTransform(progress, [0, 1], [0, 1 + p.depth * 2.5]);
  const scale = useTransform(fly, [0, 1, 3.5], [0.4, 1, 4]);
  const opacity = useTransform(fly, [0, 0.2, 1.2, 3.5], [0, 0.4, 0.7, 0]);
  return (
    <motion.span
      style={{
        position: "absolute",
        left: `calc(50% + ${p.x}px)`,
        top: `calc(50% + ${p.y}px)`,
        scale, opacity,
        color: "rgba(255,245,237,0.5)",
        fontSize: 10 + p.depth * 14,
      }}
    >{p.ch}</motion.span>
  );
};

/* ────────────────────────────────────────────────────────────────────────────
   /components/sections — NutritionInfo (downstream)
   ──────────────────────────────────────────────────────────────────────────── */
const NutritionInfo = () => {
  const [tab, setTab] = useState(0);
  const bowl = BOWLS[tab];

  return (
    <section className="relative px-6 py-28 bg-[#fff5ed]">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-12 gap-6 items-end mb-12">
          <div className="col-span-12 lg:col-span-7">
            <Pill className="text-[#1a0f08]/70">Nutrition · Per 16 oz serving</Pill>
            <h2 className="h-display mt-5 text-6xl sm:text-7xl font-semibold text-[#1a0f08]">
              Numbers we're <em className="italic font-normal" style={{ fontFamily: "Bricolage Grotesque" }}>not</em> hiding.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-5">
            <p className="text-[#1a0f08]/70 leading-relaxed">
              Every bowl, lab-tested quarterly. No proprietary blends, no marketing math.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {BOWLS.map((b, i) => (
            <button key={b.id}
              onClick={() => setTab(i)}
              className={"flex items-center gap-3 rounded-full px-5 py-3 text-sm font-medium transition border " +
                (i === tab
                  ? "bg-[#1a0f08] text-[#fff5ed] border-[#1a0f08]"
                  : "bg-white/60 text-[#1a0f08] border-[#1a0f08]/10 hover:bg-white")}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.accent }} />
              <span className="label-mono opacity-70">{b.index}</span>
              <span>{b.name}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-12 gap-6">
          <GlassCard className="col-span-12 lg:col-span-4 p-7">
            <div className="label-mono text-[#1a0f08]/60">Macros</div>
            <div className="mt-4 space-y-4">
              {[
                { k: "Calories", v: bowl.macros.kcal, unit: "kcal", max: 600 },
                { k: "Protein", v: bowl.macros.protein, unit: "g", max: 25 },
                { k: "Carbs", v: bowl.macros.carbs, unit: "g", max: 80 },
                { k: "Fiber", v: bowl.macros.fiber, unit: "g", max: 15 },
              ].map((m) => (
                <div key={m.k}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm">{m.k}</span>
                    <span className="font-display text-lg font-semibold">
                      {m.v}<span className="text-xs opacity-60 ml-1">{m.unit}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 w-full rounded-full bg-[#1a0f08]/10 overflow-hidden">
                    <motion.div
                      key={m.k + bowl.id}
                      initial={{ width: 0 }}
                      animate={{ width: `${(m.v / m.max) * 100}%` }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: bowl.accent }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="col-span-12 lg:col-span-5 p-7">
            <div className="label-mono text-[#1a0f08]/60">Whole ingredients</div>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              {bowl.ingredients.map((ing, i) => (
                <li key={ing} className="flex items-center gap-3 text-sm">
                  <span className="font-mono text-xs opacity-50 w-6">{String(i + 1).padStart(2, "0")}</span>
                  <span>{ing}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 border-t border-[#1a0f08]/10 flex items-center justify-between">
              <span className="label-mono text-[#1a0f08]/60">Allergen-free</span>
              <div className="flex gap-2">
                {["GF", "DF", "V", "RSF"].map((t) => (
                  <span key={t} className="rounded-full border border-[#1a0f08]/15 px-2.5 py-1 text-[10px] font-mono">{t}</span>
                ))}
              </div>
            </div>
          </GlassCard>

          <GlassCard className="col-span-12 lg:col-span-3 p-7">
            <div className="label-mono text-[#1a0f08]/60">Color profile</div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {bowl.swatch.map((c) => (
                <div key={c} className="aspect-square rounded-2xl" style={{ background: c }} />
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
};

/* ────────────────────────────────────────────────────────────────────────────
   Marquee / Ritual / Final / Footer
   ──────────────────────────────────────────────────────────────────────────── */
const Marquee = () => (
  <section className="relative py-10 bg-[#1a0f08] text-[#fff5ed] overflow-hidden border-y border-white/10">
    <div className="flex marquee-track whitespace-nowrap">
      {Array.from({ length: 2 }).map((_, group) => (
        <div key={group} className="flex shrink-0 items-center">
          {[
            "Cold-pressed at 4AM",
            "Zero refined sugar",
            "Compostable everything",
            "Single-origin matcha",
            "Wild-harvest berries",
            "Stoneware, not plastic",
            "Six partner farms",
          ].map((t, i) => (
            <span key={i} className="flex items-center px-8 font-display text-5xl font-semibold tracking-tight">
              {t}
              <span className="mx-8 inline-block h-2 w-2 rounded-full bg-[#fff5ed]/60" />
            </span>
          ))}
        </div>
      ))}
    </div>
  </section>
);

const Ritual = () => {
  const steps = [
    { n: "01", t: "Dawn harvest", d: "Berries picked yesterday, mango ripened on the bench, matcha from Uji this season." },
    { n: "02", t: "Stone & steel", d: "Whole foods, blended low-and-slow on Vitamix Quiet One. No fillers, no syrups, no shortcuts." },
    { n: "03", t: "Hand-finished", d: "Topped one bowl at a time — chia spirals, fruit fans, a single pinch of bee pollen." },
    { n: "04", t: "Stoneware service", d: "Served on weighted ceramic, not plastic. Eat in, or borrow a bowl with a $5 deposit." },
  ];
  return (
    <section className="relative px-6 py-28 bg-[#fff5ed]">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-12 gap-6 mb-16">
          <div className="col-span-12 lg:col-span-6">
            <Pill className="text-[#1a0f08]/70">The ritual · Four parts</Pill>
            <h2 className="h-display mt-5 text-6xl sm:text-7xl font-semibold text-[#1a0f08]">
              Slower than you<br />
              expect. <em className="italic font-normal" style={{ fontFamily: "Bricolage Grotesque" }}>On purpose.</em>
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:col-start-8 self-end">
            <p className="text-[#1a0f08]/70 leading-relaxed">
              A bowl takes us 4 minutes 20 seconds, end to end. We could go faster. We don't. The pause is the product.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#1a0f08]/10 border border-[#1a0f08]/10 rounded-3xl overflow-hidden">
          {steps.map((s) => (
            <div key={s.n} className="bg-[#fff5ed] p-8 hover:bg-white transition-colors group">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-5xl font-semibold text-[#1a0f08]">{s.n}</span>
                <span className="opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition">↗</span>
              </div>
              <div className="mt-12 font-display text-2xl font-semibold text-[#1a0f08]">{s.t}</div>
              <p className="mt-3 text-sm text-[#1a0f08]/70 leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FinalCTA = () => (
  <section className="relative px-6 pb-28 pt-12 bg-[#fff5ed]">
    <div className="mx-auto max-w-7xl rounded-[2.5rem] bg-[#1a0f08] text-[#fff5ed] p-10 sm:p-16 relative overflow-hidden">
      <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full" style={{
        background: "radial-gradient(circle, rgba(232,122,26,0.5), transparent 60%)"
      }} />
      <div className="absolute -left-40 -bottom-40 h-[500px] w-[500px] rounded-full" style={{
        background: "radial-gradient(circle, rgba(58,138,79,0.5), transparent 60%)"
      }} />
      <div className="relative grid grid-cols-12 gap-8 items-end">
        <div className="col-span-12 lg:col-span-8">
          <Pill className="text-[#fff5ed]/70 border-white/20">Order ahead · Skip the line</Pill>
          <h2 className="h-display mt-5 text-7xl sm:text-8xl font-semibold">
            Bowl in <em className="italic font-normal" style={{ fontFamily: "Bricolage Grotesque" }}>seven</em> minutes.
          </h2>
          <p className="mt-5 max-w-lg text-[#fff5ed]/70 leading-relaxed">
            Order on the app, walk in, take it home. We'll text you when it's plated.
          </p>
        </div>
        <div className="col-span-12 lg:col-span-4 flex flex-wrap gap-3 lg:justify-end">
          <PrimaryButton>Order on the app</PrimaryButton>
          <GhostButton>Find a location</GhostButton>
        </div>
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="relative bg-[#1a0f08] text-[#fff5ed] px-6 pt-16 pb-10">
    <div className="mx-auto max-w-7xl">
      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-5">
          <div className="font-display text-6xl font-semibold leading-none">Bowlcraft</div>
          <div className="mt-4 max-w-sm text-[#fff5ed]/60 leading-relaxed">
            Three signature smoothie bowls, blended in tiny batches at sunrise. Brooklyn, NY.
          </div>
        </div>
        <div className="col-span-6 lg:col-span-2">
          <div className="label-mono text-[#fff5ed]/50">Visit</div>
          <ul className="mt-4 space-y-2 text-sm">
            <li>189 Berry St</li>
            <li>Williamsburg, BK</li>
            <li className="opacity-60">7am – 4pm daily</li>
          </ul>
        </div>
        <div className="col-span-6 lg:col-span-2">
          <div className="label-mono text-[#fff5ed]/50">Menu</div>
          <ul className="mt-4 space-y-2 text-sm">
            <li>Acai Freeze</li>
            <li>Tropical Mango</li>
            <li>Green Matcha</li>
          </ul>
        </div>
        <div className="col-span-12 lg:col-span-3">
          <div className="label-mono text-[#fff5ed]/50">Sunrise list</div>
          <p className="mt-4 text-sm text-[#fff5ed]/70">A monthly note on what's ripe and what's new.</p>
          <form onSubmit={(e) => e.preventDefault()} className="mt-4 flex rounded-full bg-white/5 border border-white/10 p-1">
            <input className="flex-1 bg-transparent px-4 py-2 text-sm placeholder:text-[#fff5ed]/40 focus:outline-none" placeholder="you@email.com" />
            <button className="rounded-full bg-[#fff5ed] text-[#1a0f08] px-4 py-2 text-sm font-medium">Join</button>
          </form>
        </div>
      </div>
      <div className="mt-12 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 label-mono text-[#fff5ed]/50">
        <span>© 2026 Bowlcraft Co.</span>
        <div className="flex gap-5">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Allergens</a>
          <a href="#">Press</a>
        </div>
      </div>
    </div>
  </footer>
);

/* ────────────────────────────────────────────────────────────────────────────
   App
   ──────────────────────────────────────────────────────────────────────────── */
const App = () => {
  useLenis();
  return (
    <main className="relative overflow-hidden">
      <Nav />
      <PinnedHero />
      <NutritionInfo />
      <Marquee />
      <Ritual />
      <FinalCTA />
      <Footer />
    </main>
  );
};

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
