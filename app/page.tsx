"use client";

import { useState, useEffect, useRef, useCallback, FormEvent } from "react";

type AmbientMode = "off" | "rain" | "snow";

const sections = {
  hero: "hero",
  about: "about",
  skills: "skills",
  achievements: "achievements",
  contact: "contact",
} as const;

const navLabels: Record<string, string> = {
  hero: "Home",
  about: "About Me",
  skills: "Tech Stack",
  achievements: "Impact",
  contact: "Get in Touch",
};

const techStack = {
  frontend: [
    "React",
    "Next.js",
    "TailwindCSS",
    "HTML",
    "CSS",
    "JavaScript",
    "TypeScript",
    "Redux",
    "Context API",
    "Chakra UI",
    "Framer Motion",
    "React Query / TanStack Query",
    "Zustand",
    "React Hook Form",
    "Jest",
    "React Testing Library",
  ],
  backend: [
    "Node.js",
    "Express.js",
    "REST APIs",
    "GraphQL",
    "JWT auth",
    "WebSockets",
    "Stripe / payments integration",
  ],
  databases: [
    "MongoDB",
    "Mongoose",
    "PostgreSQL",
    "MySQL",
    "SQLite",
    "Firebase",
    "Redis",
  ],
  cloud: [
    "Vercel",
    "Render",
    "AWS (S3, EC2)",
    "Docker",
    "CI/CD pipelines",
    "GitHub Actions",
  ],
  tools: [
    "Git",
    "GitHub",
    "Postman",
    "Figma",
    "VS Code",
    "Webpack",
    "ESLint",
    "Prettier",
    "Storybook",
    "Notion",
    "Jira",
  ],
};

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/aviothicsheryar-ctrl",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sheryar-iqbal-b6326b225/",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/sheryar._.iqbal/",
  },
  {
    label: "Discord",
    href: "https://canary.discord.com/i.sheryar8189/",
  },
];

export default function Page() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ambientMode, setAmbientMode] = useState<AmbientMode>("off");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const [contactError, setContactError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioInitRef = useRef(0);
  const animFrameRef = useRef<number>(0);
  const particlesRef = useRef<Array<{ x: number; y: number; speed: number; size: number; opacity: number; drift: number }>>([]);

  const scrollTo = (id: string) => {
    if (typeof window === "undefined") return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setMobileMenuOpen(false);
  };

  // Synthesize rain sound: gentle distant rain
  const createRainAudio = useCallback((ctx: AudioContext) => {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < bufferSize; i++) {
        // Brownian noise (softer than white noise)
        const white = Math.random() * 2 - 1;
        data[i] = i === 0 ? white * 0.02 : data[i - 1] + white * 0.02;
        data[i] = Math.max(-1, Math.min(1, data[i]));
      }
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    // Narrow band for gentle patter (cut harsh highs, remove rumble)
    const lpf = ctx.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.value = 900;
    lpf.Q.value = 0.4;

    const hpf = ctx.createBiquadFilter();
    hpf.type = "highpass";
    hpf.frequency.value = 150;
    hpf.Q.value = 0.3;

    // Second smoothing pass
    const lpf2 = ctx.createBiquadFilter();
    lpf2.type = "lowpass";
    lpf2.frequency.value = 1200;
    lpf2.Q.value = 0.3;

    // Very slow breathing modulation
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.01;
    lfo.connect(lfoGain);

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.06;
    lfoGain.connect(masterGain.gain);

    noise.connect(hpf).connect(lpf).connect(lpf2).connect(masterGain).connect(ctx.destination);
    noise.start();
    lfo.start();

    return { noise, lfo };
  }, []);

  // Soft music-box Jingle Bells for snow
  const createSnowAudio = useCallback((ctx: AudioContext) => {
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.07;
    masterGain.connect(ctx.destination);

    // Reverb via convolver (simple impulse)
    const convolver = ctx.createConvolver();
    const reverbLen = ctx.sampleRate * 2.5;
    const reverbBuf = ctx.createBuffer(2, reverbLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = reverbBuf.getChannelData(ch);
      for (let i = 0; i < reverbLen; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.8));
      }
    }
    convolver.buffer = reverbBuf;
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.4;
    convolver.connect(reverbGain).connect(masterGain);

    // Dry path
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.6;
    dryGain.connect(masterGain);

    // Note frequencies (E4=329.63 F4=349.23 G4=392 A4=440 B4=493.88 C5=523.25 D5=587.33)
    const E4 = 329.63, F4 = 349.23, G4 = 392.0, A4 = 440.0, B4 = 493.88, C5 = 523.25, D5 = 587.33;

    // Jingle Bells melody: note, duration in beats (at ~100bpm → 0.6s per beat)
    const melody: [number, number][] = [
      // "Jingle bells, jingle bells"
      [E4, 1], [E4, 1], [E4, 2],
      [E4, 1], [E4, 1], [E4, 2],
      // "Jingle all the way"
      [E4, 1], [G4, 1], [C5, 1], [D5, 1], [E4, 4],
      // "Oh what fun it is to ride"
      [F4, 1], [F4, 1], [F4, 1], [F4, 1],
      [F4, 1], [E4, 1], [E4, 1], [E4, 0.5], [E4, 0.5],
      // "In a one-horse open sleigh"
      [E4, 1], [D5, 1], [D5, 1], [E4, 1], [D5, 2], [G4, 2],
      // "Jingle bells, jingle bells"
      [E4, 1], [E4, 1], [E4, 2],
      [E4, 1], [E4, 1], [E4, 2],
      // "Jingle all the way"
      [E4, 1], [G4, 1], [C5, 1], [D5, 1], [E4, 4],
      // "Oh what fun it is to ride"
      [F4, 1], [F4, 1], [F4, 1], [F4, 1],
      [F4, 1], [E4, 1], [E4, 1], [E4, 0.5], [E4, 0.5],
      // "In a one-horse open sleigh hey!"
      [G4, 1], [G4, 1], [F4, 1], [D5, 1], [C5, 4],
      // 2-beat rest before loop
      [0, 4],
    ];

    const beatDuration = 0.55; // seconds per beat — gentle tempo
    let totalBeats = 0;
    for (const [, dur] of melody) totalBeats += dur;
    const loopDuration = totalBeats * beatDuration;

    // Play a single bell note
    const playNote = (freq: number, startTime: number, duration: number) => {
      if (freq === 0) return; // rest

      // Main tone — triangle for music-box sparkle
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;

      // Soft harmonic overtone
      const osc2 = ctx.createOscillator();
      osc2.type = "sine";
      osc2.frequency.value = freq * 3; // 3rd harmonic for bell shimmer

      const noteGain = ctx.createGain();
      const noteDur = duration * beatDuration;
      // Soft attack, gentle decay
      noteGain.gain.setValueAtTime(0, startTime);
      noteGain.gain.linearRampToValueAtTime(0.35, startTime + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.01, startTime + noteDur * 0.9);
      noteGain.gain.linearRampToValueAtTime(0, startTime + noteDur);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0, startTime);
      overtoneGain.gain.linearRampToValueAtTime(0.06, startTime + 0.01);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, startTime + noteDur * 0.5);

      // Soft filter
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 2000;
      filter.Q.value = 0.3;

      osc.connect(filter).connect(noteGain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(noteGain);
      noteGain.connect(dryGain);
      noteGain.connect(convolver);

      osc.start(startTime);
      osc.stop(startTime + noteDur);
      osc2.start(startTime);
      osc2.stop(startTime + noteDur);
    };

    // Schedule loops
    const scheduleLoop = (loopStart: number) => {
      let time = loopStart;
      for (const [freq, dur] of melody) {
        playNote(freq, time, dur);
        time += dur * beatDuration;
      }
    };

    // Schedule several loops ahead
    const loopsToSchedule = 50;
    const baseTime = ctx.currentTime + 0.1;
    for (let i = 0; i < loopsToSchedule; i++) {
      scheduleLoop(baseTime + i * loopDuration);
    }

    return { masterGain };
  }, []);

  const closeAudioContext = useCallback(() => {
    audioInitRef.current += 1;
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    audioCtxRef.current = null;
    ctx.close().catch(() => {});
  }, []);

  const startAudio = useCallback(
    async (mode: AmbientMode) => {
      if (typeof window === "undefined") return;
      const AudioCtx =
        window.AudioContext ||
        (window as typeof window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const initId = audioInitRef.current;

      try {
        await ctx.resume();
      } catch {
        // Ignore resume errors; some browsers resume automatically.
      }

      if (audioInitRef.current !== initId) {
        ctx.close().catch(() => {});
        return;
      }

      if (mode === "rain") {
        createRainAudio(ctx);
      } else if (mode === "snow") {
        createSnowAudio(ctx);
      }
    },
    [createRainAudio, createSnowAudio]
  );

  const cycleAmbient = useCallback(() => {
    const nextMode: AmbientMode =
      ambientMode === "off"
        ? "rain"
        : ambientMode === "rain"
          ? "snow"
          : "off";
    closeAudioContext();
    if (nextMode !== "off") {
      void startAudio(nextMode);
    }
    setAmbientMode(nextMode);
  }, [ambientMode, closeAudioContext, startAudio]);

  const handleContactSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (contactStatus === "sending") return;

      const name = contactName.trim();
      const email = contactEmail.trim();
      const message = contactMessage.trim();

      if (!name || !email || !message) {
        setContactError("Please fill out your name, email, and message.");
        setContactStatus("error");
        return;
      }

      setContactStatus("sending");
      setContactError(null);

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, message }),
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data?.error || "Unable to send right now.");
        }

        setContactStatus("sent");
        setContactName("");
        setContactEmail("");
        setContactMessage("");
      } catch (err) {
        setContactStatus("error");
        setContactError(
          err instanceof Error ? err.message : "Unable to send right now."
        );
      }
    },
    [contactEmail, contactMessage, contactName, contactStatus]
  );

  useEffect(() => {
    return () => {
      closeAudioContext();
    };
  }, [closeAudioContext]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Stop previous
    cancelAnimationFrame(animFrameRef.current);

    if (ambientMode === "off") {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current = [];
      return;
    }

    // Resize canvas
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = document.documentElement.scrollHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Init particles
    const count = ambientMode === "rain" ? 300 : 120;
    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      speed: ambientMode === "rain"
        ? 8 + Math.random() * 10
        : 0.5 + Math.random() * 1.5,
      size: ambientMode === "rain"
        ? 1 + Math.random() * 1.5
        : 2 + Math.random() * 3,
      opacity: 0.2 + Math.random() * 0.5,
      drift: ambientMode === "snow" ? (Math.random() - 0.5) * 0.8 : 0,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;

      for (const p of particles) {
        if (ambientMode === "rain") {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 0.3, p.y + p.size * 6);
          ctx.strokeStyle = `rgba(168, 162, 155, ${p.opacity})`;
          ctx.lineWidth = p.size * 0.6;
          ctx.stroke();
          p.y += p.speed;
          p.x += 0.5;
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
          ctx.fill();
          p.y += p.speed;
          p.x += p.drift + Math.sin(p.y * 0.01) * 0.3;
        }

        if (p.y > canvas.height) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width) p.x = 0;
        if (p.x < 0) p.x = canvas.width;
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [ambientMode]);

  return (
    <main className="gradient-hero relative min-h-screen w-full max-w-[100vw] overflow-x-hidden">
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[60]"
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_50%_-10%,rgba(196,160,82,0.06),transparent_60%)]" />

      <header className="sticky top-0 z-50 border-b border-line bg-canvas/90 backdrop-blur-md supports-[backdrop-filter]:bg-canvas/80">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4 md:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
            <div className="h-8 w-8 shrink-0 rounded-lg border border-accent/40 bg-accent/15" />
            <div className="min-w-0 flex flex-col leading-tight">
              <span className="truncate text-xs font-semibold tracking-[0.18em] text-stone-400 sm:text-sm sm:tracking-[0.22em]">
                SHERYAR
              </span>
              <span className="truncate text-[0.65rem] text-stone-500 sm:text-xs">
                MERN &amp; Next.js Developer
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3 md:gap-4">
            <nav className="hidden items-center gap-3 text-xs font-medium text-stone-300 lg:flex xl:gap-5">
              {Object.values(sections).map((section) => (
                <button
                  key={section}
                  onClick={() => scrollTo(section)}
                  className="rounded-full px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.16em] text-stone-500 transition hover:bg-surface-raised hover:text-stone-100 xl:px-3 xl:text-[0.7rem] xl:tracking-[0.2em]"
                >
                  {navLabels[section]}
                </button>
              ))}
            </nav>

            <button
              onClick={cycleAmbient}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm transition sm:h-8 sm:w-8 ${
                ambientMode === "rain"
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : ambientMode === "snow"
                    ? "border-stone-500/50 bg-stone-800/40 text-stone-200"
                    : "border-line bg-surface-raised text-stone-500 hover:border-stone-600 hover:text-stone-300"
              }`}
              aria-label="Toggle ambient mode"
              title={ambientMode === "off" ? "Rain mode" : ambientMode === "rain" ? "Snow mode" : "Off"}
            >
              {ambientMode === "off" && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>
              )}
              {ambientMode === "rain" && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/><line x1="8" y1="16" x2="8" y2="20"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="16" y1="16" x2="16" y2="20"/></svg>
              )}
              {ambientMode === "snow" && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-9 w-9 shrink-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-transparent hover:bg-surface-raised lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              <span className={`h-0.5 w-5 bg-stone-400 transition-all ${mobileMenuOpen ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`h-0.5 w-5 bg-stone-400 transition-all ${mobileMenuOpen ? "opacity-0" : ""}`} />
              <span className={`h-0.5 w-5 bg-stone-400 transition-all ${mobileMenuOpen ? "-translate-y-2 -rotate-45" : ""}`} />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <nav className="flex max-h-[min(70vh,24rem)] flex-col gap-1 overflow-y-auto overscroll-contain border-t border-line px-3 py-3 sm:px-4 lg:hidden">
            {Object.values(sections).map((section) => (
              <button
                key={section}
                onClick={() => scrollTo(section)}
                className="rounded-lg px-3 py-2 text-left text-sm text-stone-300 transition hover:bg-surface-raised hover:text-stone-100"
              >
                {navLabels[section]}
              </button>
            ))}
          </nav>
        )}
      </header>

      <div className="relative z-10 mx-auto max-w-6xl px-3 pb-20 pt-8 sm:px-4 sm:pb-24 sm:pt-10 md:px-6 md:pb-32 md:pt-16">
        <section
          id={sections.hero}
          className="grid min-w-0 gap-8 sm:gap-10 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:items-center lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)]"
        >
          <div className="min-w-0 space-y-5 sm:space-y-6">
            <span className="punchy-pill">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              MERN &amp; Next.js Developer
              <span className="text-stone-400">24+ projects shipped</span>
            </span>

            <h1 className="tagline">
              <span className="text-stone-100">
                I build sharp, modern web experiences
              </span>{" "}
              <span className="text-accent">
                that actually ship.
              </span>
            </h1>

            <p className="max-w-xl text-sm text-stone-400 md:text-base md:leading-relaxed">
              I&apos;m <span className="font-medium text-stone-100">Sheryar</span>
              , a MERN-stack and Next.js developer who has{" "}
              <span className="font-semibold text-accent">
                delivered 24+ real-world projects
              </span>
              . I focus on clean architecture, performance, and interfaces that
              feel{" "}
              <span className="border-b border-accent/40 pb-px text-stone-200">
                delightfully modern
              </span>
              .
            </p>

            <div className="flex flex-col gap-2.5 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center">
              <a
                href="https://github.com/aviothicsheryar-ctrl"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-stone-100 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-canvas transition hover:-translate-y-0.5 hover:bg-stone-200 min-[420px]:w-auto sm:tracking-[0.23em]"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/sheryar-iqbal-b6326b225/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-line bg-surface-raised px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-stone-100 transition hover:-translate-y-0.5 hover:border-accent/35 min-[420px]:w-auto sm:tracking-[0.23em]"
              >
                LinkedIn
              </a>
              <button
                type="button"
                onClick={() =>
                  scrollTo(sections.contact)
                }
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-accent/45 bg-transparent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent transition hover:-translate-y-0.5 hover:bg-accent/10 min-[420px]:w-auto sm:tracking-[0.23em]"
              >
                Let&apos;s Talk
              </button>
            </div>

            <div className="flex flex-wrap gap-3 text-[0.7rem] text-stone-500">
              <span className="link-chip">Open to freelance</span>
              <span className="link-chip">Fast iteration</span>
              <span className="link-chip">End-to-end delivery</span>
            </div>
          </div>

          <div className="mt-2 min-w-0 space-y-4 sm:mt-4 md:mt-0">
            <div className="glass-panel relative overflow-hidden rounded-2xl p-4 sm:rounded-3xl sm:p-6">
              <div className="absolute left-0 top-0 h-full w-1 bg-accent/50" aria-hidden />

              <div className="relative flex flex-col gap-4 pl-2 sm:gap-5">
                {/* Card header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-accent/35 bg-accent/10">
                      <span className="font-display text-lg font-semibold text-accent">S</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-stone-100">
                        Sheryar Iqbal
                      </p>
                      <p className="text-xs text-stone-500">
                        Full-stack web developer
                      </p>
                    </div>
                  </div>
                  <span className="flex w-fit shrink-0 items-center gap-1.5 self-start rounded-full border border-line bg-surface-raised px-2.5 py-1 text-[0.65rem] font-medium text-stone-400 sm:self-auto">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
                    Available
                  </span>
                </div>

                {/* Divider */}
                <div className="h-px bg-line" />

                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <div className="min-w-0 rounded-xl border border-line bg-surface-raised p-3 transition hover:border-stone-600 sm:p-4">
                    <p className="text-[0.6rem] font-medium uppercase tracking-[0.16em] text-stone-500 sm:text-[0.65rem] sm:tracking-[0.2em]">
                      Projects
                    </p>
                    <p className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-stone-50 sm:text-3xl">
                      24<span className="text-sm font-semibold text-accent">+</span>
                    </p>
                    <p className="mt-1 text-[0.65rem] leading-snug text-stone-500 sm:text-[0.7rem]">
                      Shipped &amp; deployed
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl border border-line bg-surface-raised p-3 transition hover:border-stone-600 sm:p-4">
                    <p className="text-[0.6rem] font-medium uppercase tracking-[0.16em] text-stone-500 sm:text-[0.65rem] sm:tracking-[0.2em]">
                      Experience
                    </p>
                    <p className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-stone-50 sm:text-3xl">
                      2<span className="text-sm font-semibold text-accent">+</span>
                    </p>
                    <p className="mt-1 text-[0.65rem] leading-snug text-stone-500 sm:text-[0.7rem]">
                      Years building for the web
                    </p>
                  </div>
                </div>

                {/* Stack + Focus row */}
                <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:gap-3">
                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-line bg-surface-raised p-3 sm:p-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-accent/25 bg-accent/10">
                      <span className="text-xs font-bold text-accent">M</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-stone-100">MERN Stack</p>
                      <p className="text-[0.65rem] text-stone-500">End-to-end</p>
                    </div>
                  </div>
                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-line bg-surface-raised p-3 sm:p-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line bg-surface">
                      <span className="text-xs font-bold text-stone-400">UX</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-stone-100">UI / UX Focus</p>
                      <p className="text-[0.65rem] text-stone-500">Fast &amp; intentional</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id={sections.about}
          className="mt-16 grid min-w-0 gap-8 sm:mt-20 sm:gap-10 md:mt-24 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.7fr)]"
        >
          <div className="space-y-4">
            <p className="section-heading">About</p>
            <h2 className="section-title">Who I am</h2>
            <p className="text-sm leading-relaxed text-stone-400 md:text-[0.95rem]">
              I&apos;m{" "}
              <span className="font-medium text-stone-100">Sheryar Iqbal</span>, a
              full-stack MERN developer with a strong focus on{" "}
              <span className="font-medium text-stone-100">
                modern React / Next.js products
              </span>
              . I enjoy taking ideas from rough concepts to shipped experiences,
              with attention to clean code, reusable components, and thoughtful
              visual design.
            </p>
            <p className="text-sm leading-relaxed text-stone-400 md:text-[0.95rem]">
              My experience spans building landing pages, dashboards, and
              full-stack apps with secure APIs and reliable databases. I&apos;m
              comfortable working across the stack, but always anchor my work in
              a simple question:{" "}
              <span className="italic text-stone-200">
                does this feel great for the user?
              </span>
            </p>
          </div>

          <div className="glass-panel grid min-w-0 gap-5 rounded-2xl p-4 sm:gap-6 sm:p-6 md:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                  Profile
                </p>
                <p className="mt-2 text-sm font-medium text-stone-100">
                  Full-stack web developer
                </p>
                <p className="text-xs text-stone-500">
                  Building modern, scalable apps
                </p>
              </div>
              <div className="flex flex-col gap-1 text-[0.7rem] text-stone-500 sm:items-end sm:text-right">
                <span>Based on the web</span>
                <span className="w-fit rounded-full border border-line bg-surface-raised px-2 py-0.5 text-[0.65rem] font-medium text-stone-400 sm:self-end">
                  Available for collaboration
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 text-xs text-stone-400 min-[480px]:grid-cols-2 min-[480px]:gap-3 md:text-[0.8rem]">
              <div className="space-y-1">
                <p className="font-semibold text-stone-100">What I focus on</p>
                <ul className="space-y-1">
                  <li>• Clean, maintainable frontends</li>
                  <li>• Strong UX and micro-interactions</li>
                  <li>• Scalable API &amp; data layers</li>
                </ul>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-stone-100">How I work</p>
                <ul className="space-y-1">
                  <li>• Clear communication</li>
                  <li>• Fast iteration &amp; feedback</li>
                  <li>• End-to-end ownership</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id={sections.skills} className="mt-16 min-w-0 space-y-6 sm:mt-20 sm:space-y-8 md:mt-24">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="section-heading">Skills</p>
              <h2 className="section-title">Tech I&apos;m fluent in</h2>
              <p className="mt-3 max-w-xl text-sm text-stone-400 md:text-[0.95rem]">
                A full-stack toolkit for building, scaling, and shipping modern
                web applications — from pixel-perfect UIs to production-ready
                APIs and databases.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            <div className="glass-panel min-w-0 rounded-2xl p-4 sm:p-6 md:p-7">
              <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                Frontend
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {techStack.frontend.map((item) => (
                  <span key={item} className="badge">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-4 sm:p-6 md:p-7">
              <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                Backend &amp; APIs
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {techStack.backend.map((item) => (
                  <span key={item} className="badge">
                    {item}
                  </span>
                ))}
              </div>

              <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                Databases
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {techStack.databases.map((item) => (
                  <span key={item} className="badge">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-4 sm:p-6 md:p-7">
              <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                Deployment &amp; Cloud
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {techStack.cloud.map((item) => (
                  <span key={item} className="badge">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-4 sm:p-6 md:p-7">
              <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                Tools &amp; Workflow
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {techStack.tools.map((item) => (
                  <span key={item} className="badge">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id={sections.achievements}
          className="mt-16 grid min-w-0 gap-8 sm:mt-20 md:mt-24 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.7fr)]"
        >
          <div className="space-y-4">
            <p className="section-heading">Impact</p>
            <h2 className="section-title">Achievements &amp; stats</h2>
            <p className="text-sm leading-relaxed text-stone-400 md:text-[0.95rem]">
              I like to ship — not just start. From scrappy prototypes to
              polished interfaces, I&apos;ve consistently delivered production
              work that balances aesthetics, performance, and maintainability.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 min-[520px]:gap-4 lg:grid-cols-3">
            <div className="stat-card">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <span className="text-[0.65rem] uppercase tracking-[0.18em] text-stone-500 sm:text-[0.7rem] sm:tracking-[0.22em]">
                  Projects shipped
                </span>
                <span className="w-fit shrink-0 rounded-full border border-line bg-surface-raised px-2 py-0.5 text-[0.65rem] font-medium text-stone-400">
                  Live &amp; deployed
                </span>
              </div>
              <div className="font-display mt-3 text-2xl font-medium text-stone-50 sm:text-3xl">
                24<span className="align-top text-xs text-accent">+</span>
              </div>
              <p className="mt-2 text-[0.8rem] text-stone-400">
                From landing pages to full-stack apps, with a strong focus on
                real users and real usage.
              </p>
            </div>

            <div className="stat-card">
              <span className="text-[0.65rem] uppercase tracking-[0.18em] text-stone-500 sm:text-[0.7rem] sm:tracking-[0.22em]">
                Coding journey
              </span>
              <div className="font-display mt-3 text-2xl font-medium text-stone-50 sm:text-3xl">
                2<span className="align-top text-xs text-accent">+</span>
              </div>
              <p className="mt-1 text-sm text-stone-400">
                years of{" "}
                <span className="font-medium text-stone-100">
                  coding chaos 🖤
                </span>{" "}
                turned into clean, production-ready code.
              </p>
            </div>

            <div className="stat-card min-[520px]:col-span-2 lg:col-span-1">
              <span className="text-[0.65rem] uppercase tracking-[0.18em] text-stone-500 sm:text-[0.7rem] sm:tracking-[0.22em]">
                Stack focus
              </span>
              <p className="mt-3 text-sm font-medium text-stone-100">
                MERN, Next.js &amp; TypeScript
              </p>
              <p className="mt-1 text-[0.8rem] text-stone-400">
                Comfortable across the stack, with a bias toward frontend polish
                and DX.
              </p>
            </div>
          </div>
        </section>

        <section
          id={sections.contact}
          className="mt-16 grid min-w-0 gap-8 border-t border-line pt-8 sm:mt-20 sm:pt-10 md:mt-24 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.6fr)]"
        >
          <div className="space-y-4">
            <p className="section-heading">Contact</p>
            <h2 className="section-title">Interested in collaborating?</h2>
            <p className="text-sm leading-relaxed text-stone-400 md:text-[0.95rem]">
              Whether you need a developer to own a feature, a full-stack
              partner for a new product, or someone who can bring polish to an
              existing app, I&apos;d love to hear about it.
            </p>
            <p className="text-sm text-stone-500">
              Share a short brief, GitHub repo, or even a rough idea — I&apos;m
              happy to explore how we can work together.
            </p>
          </div>

          <div className="glass-panel flex min-w-0 flex-col gap-5 rounded-2xl p-4 sm:gap-6 sm:p-6 md:p-7">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                Connect
              </p>
              <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
                <a
                  href="mailto:aviothicsheryar@gmail.com"
                  className="inline-flex min-h-[3rem] min-w-0 items-center justify-between gap-2 rounded-xl bg-stone-100 px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-canvas transition hover:-translate-y-0.5 hover:bg-stone-200 sm:tracking-[0.22em]"
                >
                  <span className="truncate">Email</span>
                  <span className="hidden shrink-0 text-[0.65rem] text-stone-600 min-[360px]:inline">
                    Primary contact
                  </span>
                </a>
                <a
                  href="https://wa.me/923449437451"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[3rem] min-w-0 items-center justify-between gap-2 rounded-xl border border-line bg-surface-raised px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-stone-200 transition hover:-translate-y-0.5 hover:border-stone-600 sm:tracking-[0.22em]"
                >
                  <span className="truncate">WhatsApp</span>
                  <span className="hidden shrink-0 text-[0.65rem] text-stone-500 min-[360px]:inline">
                    Quick chat
                  </span>
                </a>
              </div>
              <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
                <a
                  href="https://www.linkedin.com/in/sheryar-iqbal-b6326b225/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[3rem] min-w-0 items-center justify-between gap-2 rounded-xl border border-line bg-surface-raised px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-stone-100 transition hover:-translate-y-0.5 hover:border-accent/35 min-[480px]:col-span-2 sm:tracking-[0.22em]"
                >
                  <span className="truncate">LinkedIn</span>
                  <span className="hidden shrink-0 text-[0.65rem] text-stone-500 min-[360px]:inline">
                    Professional
                  </span>
                </a>
              </div>

              <div className="flex flex-wrap gap-2 text-[0.75rem]">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="link-chip"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="space-y-4 rounded-2xl border border-line bg-surface-raised p-3 sm:p-4"
            >
              <div className="space-y-1.5">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-stone-500">
                  Send a message
                </p>
                <p className="text-xs text-stone-500">
                  Messages go straight to <span className="text-stone-300">aviothicsheryar@gmail.com</span>.
                </p>
              </div>

              <label className="block text-xs font-medium text-stone-400">
                Your name
                <input
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-stone-100 placeholder:text-stone-600 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/20 sm:py-2 sm:text-sm"
                  placeholder="Jane Developer"
                  autoComplete="name"
                />
              </label>

              <label className="block text-xs font-medium text-stone-400">
                Email address
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(event) => setContactEmail(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-stone-100 placeholder:text-stone-600 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/20 sm:py-2 sm:text-sm"
                  placeholder="you@company.com"
                  autoComplete="email"
                />
              </label>

              <label className="block text-xs font-medium text-stone-400">
                Message
                <textarea
                  value={contactMessage}
                  onChange={(event) => setContactMessage(event.target.value)}
                  className="mt-2 min-h-[120px] w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-stone-100 placeholder:text-stone-600 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/20 sm:py-2 sm:text-sm"
                  placeholder="What are you looking to build?"
                />
              </label>

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <button
                  type="submit"
                  disabled={contactStatus === "sending"}
                  className={`min-h-11 w-full rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] transition sm:w-auto sm:tracking-[0.25em] ${
                    contactStatus === "sending"
                      ? "cursor-not-allowed bg-surface text-stone-500"
                      : "bg-accent text-canvas hover:bg-accent-hover hover:-translate-y-0.5"
                  }`}
                >
                  {contactStatus === "sending" ? "Sending..." : "Send message"}
                </button>
                <span
                  className="text-[0.7rem] text-stone-500 sm:min-w-0 sm:flex-1"
                  aria-live="polite"
                >
                  {contactStatus === "sent" && "Sent! I’ll get back to you soon."}
                  {contactStatus === "error" && contactError}
                </span>
              </div>
            </form>

            <div className="flex flex-col gap-2 border-t border-line pt-4 text-[0.75rem] text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="min-w-0">Currently open to freelance &amp; collaboration.</span>
              <span className="hidden shrink-0 text-stone-600 lg:inline">
                Let&apos;s make the next project your best one.
              </span>
            </div>
          </div>
        </section>

        <footer className="mt-10 border-t border-line px-1 pt-6 text-center text-[0.75rem] text-stone-500 sm:mt-14 sm:px-0 md:text-left">
          <div className="flex flex-col items-center justify-between gap-3 md:flex-row md:items-center">
            <span>
              © 2021 Sheryar Iqbal. All rights reserved.
            </span>
            <span className="text-stone-600">
              Built with Next.js & TailwindCSS
            </span>
          </div>
        </footer>
      </div>
    </main>
  );
}

