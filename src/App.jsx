import React, { useRef, useEffect, useState } from "react";

// ═══════════════════════════════════════════════════════════════
//  HOOKS
// ═══════════════════════════════════════════════════════════════
function useScrollProgress(ref) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    let raf;
    const update = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height + vh;
      const scrolled = vh - rect.top;
      setProgress(Math.max(0, Math.min(1, scrolled / total)));
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { update(); raf = null; });
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
  return progress;
}

function useInView(ref, threshold = 0.15) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setInView(true),
      { threshold }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref, threshold]);
  return inView;
}

// ═══════════════════════════════════════════════════════════════
//  UTILITIES
// ═══════════════════════════════════════════════════════════════
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, mn, mx) => Math.max(mn, Math.min(mx, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

// ═══════════════════════════════════════════════════════════════
//  THEME — cream/warm-white background, dark ink text
// ═══════════════════════════════════════════════════════════════
const T = {
  bg: "#f5f1ea",          // warm cream
  bgRaised: "#ede7dc",    // slightly darker cream
  bgCard: "#faf6ee",      // lighter cream for cards
  ink: "#1a1815",         // warm near-black text
  inkSoft: "#3d3935",     // softer body text
  inkDim: "#6b655d",      // muted text
  inkFaint: "#a39d92",    // labels, captions
  border: "rgba(26,24,21,0.1)",
  borderStrong: "rgba(26,24,21,0.2)",
  accent: "#c8501e",      // burnt orange — editorial, warm
  accentSoft: "#e8d5c0",  // peach
};

const FONT_DISPLAY = '"Inter", -apple-system, system-ui, sans-serif';
const FONT_SERIF = '"Instrument Serif", "Times New Roman", serif';
const FONT_MONO = '"JetBrains Mono", "SF Mono", Menlo, monospace';

// ═══════════════════════════════════════════════════════════════
//  COUNT-UP
// ═══════════════════════════════════════════════════════════════
function CountUp({ end, suffix = "", duration = 1500 }) {
  const ref = useRef(null);
  const inView = useInView(ref, 0.4);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setN(Math.floor(end * easeOut(t)));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setN(end);
    };
    raf = requestAnimationFrame(tick);
    return () => raf && cancelAnimationFrame(raf);
  }, [inView, end, duration]);
  return <span ref={ref}>{n}{suffix}</span>;
}

// ═══════════════════════════════════════════════════════════════
//  NAV
// ═══════════════════════════════════════════════════════════════
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [time, setTime] = useState("");
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    const updateTime = () => {
      const h = new Date().toLocaleTimeString("en-US", {
        hour: "2-digit", minute: "2-digit",
        timeZone: "America/Chicago", hour12: false,
      });
      setTime(h);
    };
    onScroll(); updateTime();
    const i = setInterval(updateTime, 30000);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearInterval(i);
    };
  }, []);

  return (
    <nav style={{
      position: "fixed",
      top: 0, left: 0, right: 0,
      padding: "1.1rem 2rem",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      zIndex: 100,
      backdropFilter: scrolled ? "blur(20px) saturate(180%)" : "none",
      background: scrolled ? "rgba(245,241,234,0.78)" : "transparent",
      borderBottom: scrolled ? `1px solid ${T.border}` : "1px solid transparent",
      transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
    }}>
      <a href="#top" style={{
        textDecoration: "none",
        color: T.ink,
        fontFamily: FONT_DISPLAY,
        fontWeight: 600,
        fontSize: "15px",
        letterSpacing: "-0.01em",
      }}>
        Manan Shukla
      </a>
      <div className="nav-links" style={{
        display: "flex",
        gap: "2.25rem",
        fontSize: "12px",
        color: T.inkDim,
        fontFamily: FONT_DISPLAY,
        letterSpacing: "0.01em",
      }}>
        <a href="#work" style={navLink}>Work</a>
        <a href="#experience" style={navLink}>Experience</a>
        <a href="#stack" style={navLink}>Stack</a>
        <a href="#contact" style={navLink}>Contact</a>
      </div>
      <div style={{
        fontFamily: FONT_MONO,
        fontSize: "11px",
        color: T.inkDim,
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
      }}>
        <span style={{
          width: "6px", height: "6px",
          borderRadius: "50%",
          background: "#16a34a",
          boxShadow: "0 0 6px rgba(22,163,74,0.5)",
        }} />
        Dallas · {time}
      </div>
    </nav>
  );
}
const navLink = { textDecoration: "none", color: "inherit", transition: "color 0.2s" };

// ═══════════════════════════════════════════════════════════════
//  HERO
// ═══════════════════════════════════════════════════════════════
function Hero() {
  const ref = useRef(null);
  const p = useScrollProgress(ref);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  const opacity = clamp(1 - p * 1.5, 0, 1);
  const ty = -p * 70;
  const scale = lerp(1, 0.95, ease(p));

  return (
    <section id="top" ref={ref} style={{
      height: "110vh",
      position: "relative",
      background: T.bg,
      overflow: "hidden",
    }}>
      {/* Soft warm glow */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 55%, rgba(200,80,30,0.06) 0%, transparent 55%)",
        pointerEvents: "none",
      }} />

      <div style={{
        position: "sticky",
        top: 0,
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 2rem",
        textAlign: "center",
        opacity,
        transform: `translateY(${ty}px) scale(${scale})`,
        willChange: "transform, opacity",
      }}>
        <div style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(12px)",
          transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
          fontFamily: FONT_MONO,
          fontSize: "11px",
          letterSpacing: "0.25em",
          color: T.inkFaint,
          marginBottom: "2.5rem",
          textTransform: "uppercase",
        }}>
          Portfolio · 2026
        </div>

        <h1 style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(28px)",
          transition: "all 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.1s",
          fontFamily: FONT_DISPLAY,
          fontSize: "clamp(60px, 12vw, 190px)",
          fontWeight: 600,
          lineHeight: 0.92,
          letterSpacing: "-0.045em",
          margin: 0,
          color: T.ink,
        }}>
          Manan{" "}
          <span style={{
            fontFamily: FONT_SERIF,
            fontStyle: "italic",
            fontWeight: 400,
            color: T.accent,
          }}>
            Shukla
          </span>
        </h1>

        <p style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(18px)",
          transition: "all 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.35s",
          fontSize: "clamp(17px, 1.4vw, 22px)",
          color: T.inkSoft,
          maxWidth: "640px",
          lineHeight: 1.5,
          marginTop: "1.75rem",
          fontFamily: FONT_DISPLAY,
          fontWeight: 400,
          letterSpacing: "-0.005em",
        }}>
          iOS engineer & engineering lead. I build production apps for healthcare,
          and the AI infrastructure that powers them.
        </p>

        <div style={{
          opacity: mounted ? 1 : 0,
          transition: "opacity 0.8s 0.55s",
          display: "flex",
          gap: "0.5rem",
          marginTop: "2.25rem",
          flexWrap: "wrap",
          justifyContent: "center",
        }}>
          {["Swift / SwiftUI", "vLLM / PyTorch", "AWS", "Available for hire"].map(t => (
            <span key={t} style={{
              padding: "0.5rem 1rem",
              fontFamily: FONT_MONO,
              fontSize: "11px",
              color: T.inkSoft,
              border: `1px solid ${T.border}`,
              borderRadius: "999px",
              letterSpacing: "0.02em",
              background: "rgba(255,255,255,0.4)",
            }}>{t}</span>
          ))}
        </div>

        <div style={{
          position: "absolute",
          bottom: "2.5rem",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.5rem",
          opacity: mounted ? 0.55 : 0,
          transition: "opacity 1s 0.8s",
        }}>
          <span style={{
            fontFamily: FONT_MONO,
            fontSize: "10px",
            letterSpacing: "0.3em",
            color: T.inkFaint,
            textTransform: "uppercase",
          }}>Scroll</span>
          <div style={{
            width: "1px",
            height: "32px",
            background: `linear-gradient(180deg, ${T.inkFaint}, transparent)`,
          }} />
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  STATEMENT — large quote that reveals word by word
// ═══════════════════════════════════════════════════════════════
function Statement() {
  const ref = useRef(null);
  const p = useScrollProgress(ref);
  const text = "Two and a half years shipping iOS at scale. Production AI infrastructure on HGX GPU clusters. Research turned into apps people use every day.";
  const words = text.split(" ");

  return (
    <section ref={ref} style={{
      background: T.bg,
      padding: "8rem 6vw 8rem",
      position: "relative",
    }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        <div style={{
          fontFamily: FONT_MONO,
          fontSize: "11px",
          letterSpacing: "0.25em",
          color: T.inkFaint,
          marginBottom: "2.5rem",
          textTransform: "uppercase",
        }}>
          01 — Intro
        </div>
        <p style={{
          fontSize: "clamp(28px, 4vw, 56px)",
          fontFamily: FONT_DISPLAY,
          fontWeight: 400,
          lineHeight: 1.25,
          letterSpacing: "-0.02em",
          color: T.ink,
          margin: 0,
          maxWidth: "1100px",
        }}>
          {words.map((w, i) => {
            const threshold = 0.15 + (i / words.length) * 0.55;
            const wp = clamp((p - threshold) / 0.05, 0, 1);
            return (
              <span key={i} style={{
                opacity: lerp(0.18, 1, wp),
                display: "inline-block",
                marginRight: "0.28em",
                transition: "opacity 0.1s",
              }}>{w}</span>
            );
          })}
        </p>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PHONE FRAME
// ═══════════════════════════════════════════════════════════════
function PhoneFrame({ children, scale = 1 }) {
  const W = 290 * scale;
  const H = 595 * scale;
  return (
    <div style={{
      width: `${W}px`,
      height: `${H}px`,
      borderRadius: `${46 * scale}px`,
      padding: `${7 * scale}px`,
      background: "linear-gradient(160deg, #2a2a2a 0%, #0a0a0a 100%)",
      boxShadow: `
        0 0 0 ${1.5 * scale}px #1a1a1a,
        0 ${30 * scale}px ${70 * scale}px rgba(26,24,21,0.18),
        0 ${10 * scale}px ${25 * scale}px rgba(26,24,21,0.1)
      `,
      position: "relative",
    }}>
      <div style={{
        width: "100%", height: "100%",
        borderRadius: `${40 * scale}px`,
        background: "#000",
        overflow: "hidden",
        position: "relative",
      }}>
        {/* Status bar */}
        <div style={{
          position: "absolute",
          top: 0, left: 0, right: 0,
          height: `${48 * scale}px`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: `0 ${22 * scale}px`,
          paddingTop: `${17 * scale}px`,
          zIndex: 50,
          pointerEvents: "none",
        }}>
          <span style={{
            fontFamily: FONT_DISPLAY,
            fontSize: `${13 * scale}px`,
            fontWeight: 600,
            color: "#fff",
          }}>9:41</span>
          <div style={{ display: "flex", gap: `${4 * scale}px`, alignItems: "center" }}>
            <svg width={16 * scale} height={11 * scale} viewBox="0 0 16 11" fill="#fff">
              <rect x="0" y="7" width="3" height="4" rx="0.5" />
              <rect x="4" y="5" width="3" height="6" rx="0.5" />
              <rect x="8" y="2" width="3" height="9" rx="0.5" />
              <rect x="12" y="0" width="3" height="11" rx="0.5" />
            </svg>
            <svg width={20 * scale} height={11 * scale} viewBox="0 0 27 13" fill="none">
              <rect x="1" y="1" width="22" height="11" rx="3" stroke="#fff" strokeOpacity="0.6" />
              <rect x="2.5" y="2.5" width="19" height="8" rx="1.5" fill="#fff" />
              <rect x="24" y="4" width="2" height="5" rx="1" fill="#fff" fillOpacity="0.4" />
            </svg>
          </div>
        </div>
        {/* Dynamic island */}
        <div style={{
          position: "absolute",
          top: `${10 * scale}px`,
          left: "50%",
          transform: "translateX(-50%)",
          width: `${98 * scale}px`,
          height: `${27 * scale}px`,
          background: "#000",
          borderRadius: `${20 * scale}px`,
          zIndex: 60,
        }} />
        {children}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  REAL APP UIs
// ═══════════════════════════════════════════════════════════════
function Employ210UI() {
  return (
    <div style={{ height: "100%", background: "#fafafa", paddingTop: "48px", fontFamily: FONT_DISPLAY }}>
      <div style={{ padding: "14px 18px 10px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div>
            <div style={{ fontSize: "12px", color: "#8e8e93", fontWeight: 500 }}>Today, Mon</div>
            <div style={{ fontSize: "24px", color: "#000", fontWeight: 700, letterSpacing: "-0.02em", marginTop: "2px" }}>Sessions</div>
          </div>
          <div style={{
            width: "34px", height: "34px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #ff9500, #c8501e)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 700, fontSize: "13px",
          }}>MS</div>
        </div>

        <div style={{
          background: "#fff",
          borderRadius: "14px",
          padding: "14px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)",
          marginBottom: "10px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#34c759" }} />
              <span style={{ fontSize: "10px", color: "#34c759", fontWeight: 600, letterSpacing: "0.02em" }}>LIVE NOW</span>
            </div>
            <span style={{ fontSize: "11px", color: "#8e8e93" }}>14:22</span>
          </div>
          <div style={{ fontSize: "15px", color: "#000", fontWeight: 600, letterSpacing: "-0.01em", marginBottom: "3px" }}>
            Therapist Review
          </div>
          <div style={{ fontSize: "12px", color: "#8e8e93" }}>Maria K. · Trainee #47</div>
          <div style={{
            marginTop: "10px", padding: "7px 11px",
            background: "#f2f2f7",
            borderRadius: "9px",
            fontSize: "11px", color: "#000",
          }}>
            Notes synced to AWS · auto-saved
          </div>
        </div>
      </div>

      <div style={{ padding: "0 18px" }}>
        <div style={{ fontSize: "10px", color: "#8e8e93", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "8px" }}>
          Up Next
        </div>
        {[
          { name: "Family check-in", time: "2:00 PM", who: "Johnson family", color: "#007aff" },
          { name: "Behavior log", time: "3:30 PM", who: "Trainee #52", color: "#af52de" },
          { name: "Progress report", time: "4:45 PM", who: "Weekly review", color: "#ff9500" },
        ].map((item, i) => (
          <div key={i} style={{
            background: "#fff",
            borderRadius: "11px",
            padding: "10px 12px",
            marginBottom: "7px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}>
            <div style={{ width: "3px", height: "30px", borderRadius: "2px", background: item.color }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "13px", color: "#000", fontWeight: 600, letterSpacing: "-0.01em" }}>{item.name}</div>
              <div style={{ fontSize: "11px", color: "#8e8e93", marginTop: "1px" }}>{item.who}</div>
            </div>
            <div style={{ fontSize: "11px", color: "#8e8e93", fontVariantNumeric: "tabular-nums" }}>{item.time}</div>
          </div>
        ))}
      </div>

      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        height: "65px",
        background: "rgba(255,255,255,0.85)",
        backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(0,0,0,0.06)",
        display: "flex",
        justifyContent: "space-around",
        alignItems: "center",
        paddingBottom: "10px",
      }}>
        {[
          { l: "Today", active: true },
          { l: "Trainees" },
          { l: "Reports" },
          { l: "More" },
        ].map((t, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{
              width: "20px", height: "20px",
              margin: "0 auto 3px",
              borderRadius: "5px",
              background: t.active ? "#c8501e" : "#c7c7cc",
            }} />
            <div style={{
              fontSize: "10px",
              color: t.active ? "#c8501e" : "#8e8e93",
              fontWeight: t.active ? 600 : 500,
            }}>{t.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrchestratorUI() {
  return (
    <div style={{ height: "100%", background: "#0a0a0a", paddingTop: "48px", fontFamily: FONT_DISPLAY, color: "#fff" }}>
      <div style={{ padding: "14px 18px 10px" }}>
        <div style={{ fontSize: "10px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.1em", marginBottom: "3px" }}>
          ORCHESTRATOR · v2.4
        </div>
        <div style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "-0.02em" }}>Agents</div>
        <div style={{ fontSize: "12px", color: "#888", marginTop: "2px" }}>DeepSeek-49B · 3 active</div>
      </div>

      <div style={{ padding: "0 18px" }}>
        {[
          { name: "doc_generator", status: "running", task: "Generating API docs", progress: 0.74, color: "#22c55e" },
          { name: "dod_validator", status: "queued", task: "Schema validation pending", progress: 0.0, color: "#f59e0b" },
          { name: "api_wrapper", status: "complete", task: "Wrapped 12 endpoints", progress: 1.0, color: "#3b82f6" },
        ].map((a, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: "11px",
            padding: "11px 13px",
            marginBottom: "7px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "7px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: a.color, boxShadow: `0 0 6px ${a.color}` }} />
                <span style={{ fontFamily: FONT_MONO, fontSize: "11px", fontWeight: 500 }}>{a.name}</span>
              </div>
              <span style={{ fontSize: "9px", color: a.color, fontFamily: FONT_MONO, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {a.status}
              </span>
            </div>
            <div style={{ fontSize: "10px", color: "#888", marginBottom: "5px" }}>{a.task}</div>
            <div style={{ height: "3px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", overflow: "hidden" }}>
              <div style={{ width: `${a.progress * 100}%`, height: "100%", background: a.color }} />
            </div>
          </div>
        ))}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px", marginTop: "10px" }}>
          <div style={{ background: "rgba(255,255,255,0.03)", padding: "10px", borderRadius: "9px", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: "9px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.05em" }}>LATENCY</div>
            <div style={{ fontSize: "16px", fontWeight: 700, marginTop: "3px" }}>142ms</div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.03)", padding: "10px", borderRadius: "9px", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: "9px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.05em" }}>TOK/SEC</div>
            <div style={{ fontSize: "16px", fontWeight: 700, marginTop: "3px" }}>2,841</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FastAPIUI() {
  return (
    <div style={{ height: "100%", background: "#0d0a14", paddingTop: "48px", fontFamily: FONT_DISPLAY, color: "#fff" }}>
      <div style={{ padding: "14px 18px 10px" }}>
        <div style={{ fontSize: "10px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.1em", marginBottom: "3px" }}>
          API · PRODUCTION
        </div>
        <div style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "-0.02em" }}>Endpoints</div>
        <div style={{ fontSize: "12px", color: "#888", marginTop: "2px" }}>FastAPI · AWS Lambda</div>
      </div>

      <div style={{ padding: "0 18px" }}>
        <div style={{
          background: "linear-gradient(135deg, rgba(168,85,247,0.12) 0%, rgba(168,85,247,0.04) 100%)",
          border: "1px solid rgba(168,85,247,0.2)",
          borderRadius: "14px",
          padding: "14px",
          marginBottom: "10px",
        }}>
          <div style={{ fontSize: "10px", color: "#a855f7", fontFamily: FONT_MONO, letterSpacing: "0.05em", marginBottom: "7px" }}>
            P95 LATENCY
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "7px" }}>
            <div style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>82</div>
            <div style={{ fontSize: "14px", color: "#888" }}>ms</div>
            <div style={{ marginLeft: "auto", fontSize: "10px", color: "#22c55e", fontFamily: FONT_MONO }}>↓ 35%</div>
          </div>
        </div>

        <div style={{ fontSize: "10px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.05em", marginBottom: "8px" }}>
          LIVE ROUTES
        </div>

        {[
          { method: "GET", path: "/api/v1/query", ms: "82" },
          { method: "POST", path: "/api/v1/ingest", ms: "143" },
          { method: "GET", path: "/api/v1/search", ms: "61" },
          { method: "POST", path: "/api/v1/embed", ms: "211" },
        ].map((e, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: "9px",
            padding: "9px 11px",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.05)",
            borderRadius: "9px",
            marginBottom: "5px",
            fontFamily: FONT_MONO,
            fontSize: "10px",
          }}>
            <span style={{
              padding: "3px 6px",
              background: e.method === "GET" ? "rgba(34,197,94,0.18)" : "rgba(200,80,30,0.18)",
              color: e.method === "GET" ? "#22c55e" : "#c8501e",
              borderRadius: "4px",
              fontWeight: 600,
              fontSize: "8px",
              minWidth: "30px",
              textAlign: "center",
            }}>{e.method}</span>
            <span style={{ color: "#ccc", flex: 1, fontSize: "10px" }}>{e.path}</span>
            <span style={{ color: "#888", fontVariantNumeric: "tabular-nums" }}>{e.ms}ms</span>
          </div>
        ))}

        <div style={{
          marginTop: "10px",
          padding: "9px 11px",
          background: "rgba(168,85,247,0.08)",
          border: "1px solid rgba(168,85,247,0.18)",
          borderRadius: "9px",
        }}>
          <div style={{ fontSize: "10px", color: "#a855f7", fontFamily: FONT_MONO, letterSpacing: "0.05em", fontWeight: 600 }}>
            GPT-RAG · 60% AUTOMATED
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PYRONIS DASHBOARD — NOT a phone. It's an infra dashboard.
// ═══════════════════════════════════════════════════════════════
function PyronisDashboard() {
  return (
    <div style={{
      width: "100%",
      maxWidth: "640px",
      borderRadius: "16px",
      overflow: "hidden",
      boxShadow: "0 30px 80px rgba(26,24,21,0.18), 0 12px 30px rgba(26,24,21,0.08)",
      background: "#0d0d10",
      border: "1px solid rgba(0,0,0,0.1)",
      fontFamily: FONT_DISPLAY,
      color: "#fff",
    }}>
      {/* Window chrome */}
      <div style={{
        height: "36px",
        background: "#16161a",
        display: "flex",
        alignItems: "center",
        padding: "0 14px",
        gap: "8px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}>
        <div style={{ display: "flex", gap: "6px" }}>
          <div style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#ff5f57" }} />
          <div style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#febc2e" }} />
          <div style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#28c840" }} />
        </div>
        <div style={{
          marginLeft: "auto",
          fontFamily: FONT_MONO,
          fontSize: "10px",
          color: "#666",
          letterSpacing: "0.05em",
        }}>
          pyronis-infra · hgx-cluster-04
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "5px" }}>
          <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 5px #22c55e" }} />
          <span style={{ fontFamily: FONT_MONO, fontSize: "10px", color: "#888" }}>healthy</span>
        </div>
      </div>

      <div style={{ padding: "20px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "18px" }}>
          <div>
            <div style={{ fontSize: "10px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.1em", marginBottom: "3px" }}>
              HGX GPU CLUSTER
            </div>
            <div style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "-0.02em" }}>vLLM Inference</div>
            <div style={{ fontSize: "12px", color: "#888", marginTop: "2px" }}>600B+ parameter model · distributed</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "10px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.05em" }}>UPTIME</div>
            <div style={{ fontSize: "18px", fontWeight: 700, color: "#22c55e" }}>99.97%</div>
          </div>
        </div>

        {/* Top metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "16px" }}>
          {[
            { label: "THROUGHPUT", val: "12.4k", unit: "req/min", trend: "↑ 23%", trendColor: "#22c55e" },
            { label: "P95 LATENCY", val: "89", unit: "ms", trend: "↓ 18%", trendColor: "#22c55e" },
            { label: "TOKENS/SEC", val: "8,420", unit: "agg", trend: "stable", trendColor: "#888" },
          ].map((m, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "10px",
              padding: "12px",
            }}>
              <div style={{ fontSize: "9px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.1em", marginBottom: "6px" }}>{m.label}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "5px" }}>
                <div style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.02em" }}>{m.val}</div>
                <div style={{ fontSize: "10px", color: "#888" }}>{m.unit}</div>
              </div>
              <div style={{ fontSize: "10px", color: m.trendColor, marginTop: "4px", fontFamily: FONT_MONO }}>{m.trend}</div>
            </div>
          ))}
        </div>

        {/* GPU utilization chart */}
        <div style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.05)",
          borderRadius: "10px",
          padding: "14px",
          marginBottom: "14px",
        }}>
          <div style={{ fontSize: "10px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.1em", marginBottom: "10px" }}>
            GPU UTILIZATION · 8 × H100
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: "5px", height: "70px", alignItems: "flex-end" }}>
            {[0.91, 0.87, 0.94, 0.83, 0.89, 0.92, 0.86, 0.95].map((v, i) => (
              <div key={i} style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                <div style={{
                  height: `${v * 100}%`,
                  background: "linear-gradient(180deg, #c8501e 0%, #8b3914 100%)",
                  borderRadius: "3px 3px 0 0",
                  position: "relative",
                }}>
                  <div style={{
                    position: "absolute",
                    top: "-14px", left: "50%",
                    transform: "translateX(-50%)",
                    fontFamily: FONT_MONO,
                    fontSize: "8px",
                    color: "#fff",
                  }}>{Math.round(v * 100)}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: "5px", marginTop: "5px" }}>
            {[0,1,2,3,4,5,6,7].map(i => (
              <div key={i} style={{ fontFamily: FONT_MONO, fontSize: "8px", color: "#666", textAlign: "center" }}>
                gpu{i}
              </div>
            ))}
          </div>
        </div>

        {/* CI/CD pipeline status */}
        <div style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.05)",
          borderRadius: "10px",
          padding: "12px 14px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <div style={{ fontSize: "10px", color: "#666", fontFamily: FONT_MONO, letterSpacing: "0.1em" }}>
              CI/CD PIPELINE
            </div>
            <div style={{ fontSize: "9px", color: "#22c55e", fontFamily: FONT_MONO }}>ALL PASSING</div>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", fontFamily: FONT_MONO, fontSize: "10px" }}>
            {[
              { stage: "build", color: "#22c55e" },
              { stage: "test", color: "#22c55e" },
              { stage: "fine-tune", color: "#22c55e" },
              { stage: "deploy", color: "#3b82f6" },
              { stage: "serve", color: "#3b82f6" },
            ].map((s, i, arr) => (
              <React.Fragment key={i}>
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: s.color }} />
                  <span style={{ color: "#ccc" }}>{s.stage}</span>
                </div>
                {i < arr.length - 1 && <span style={{ color: "#444" }}>→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PROJECT SECTION — phone version (uses 220vh, tightened spacing)
// ═══════════════════════════════════════════════════════════════
function ProjectPhoneSection({ index, label, title, subtitle, description, stack, AppUI, alignment = "left" }) {
  const ref = useRef(null);
  const p = useScrollProgress(ref);

  const phaseA = clamp(p / 0.4, 0, 1);
  const phaseAEased = ease(phaseA);
  const phaseC = clamp((p - 0.85) / 0.15, 0, 1);

  const phoneScale = lerp(0.75, 1, phaseAEased) * (1 - phaseC * 0.12);
  const phoneTy = lerp(50, 0, phaseAEased);
  const phoneOpacity = clamp(phaseA * 1.5, 0, 1) * (1 - phaseC * 1.5);

  const textOpacity = clamp((p - 0.18) / 0.18, 0, 1) * (1 - phaseC * 1.5);
  const textTx = lerp(alignment === "left" ? -25 : 25, 0, ease(textOpacity));

  return (
    <section ref={ref} style={{
      height: "220vh",
      position: "relative",
      background: T.bg,
    }}>
      <div className="project-grid" style={{
        position: "sticky",
        top: 0,
        height: "100vh",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        alignItems: "center",
        padding: "0 6vw",
        gap: "3rem",
        overflow: "hidden",
      }}>
        <div className="project-text" style={{
          order: alignment === "left" ? 1 : 2,
          opacity: textOpacity,
          transform: `translateX(${textTx}px)`,
          willChange: "transform, opacity",
        }}>
          <div style={{
            fontFamily: FONT_MONO,
            fontSize: "11px",
            letterSpacing: "0.25em",
            color: T.inkFaint,
            marginBottom: "1.25rem",
            textTransform: "uppercase",
          }}>
            {String(index).padStart(2, "0")} — {label}
          </div>
          <h2 style={{
            fontFamily: FONT_DISPLAY,
            fontSize: "clamp(40px, 5vw, 76px)",
            fontWeight: 600,
            lineHeight: 0.98,
            letterSpacing: "-0.035em",
            color: T.ink,
            margin: 0,
          }}>
            {title}
          </h2>
          <div style={{
            fontFamily: FONT_SERIF,
            fontStyle: "italic",
            fontSize: "clamp(20px, 2vw, 28px)",
            color: T.accent,
            marginTop: "0.4rem",
            fontWeight: 400,
          }}>
            {subtitle}
          </div>
          <p style={{
            fontSize: "clamp(15px, 1.15vw, 17px)",
            color: T.inkSoft,
            lineHeight: 1.6,
            marginTop: "1.5rem",
            maxWidth: "440px",
            fontFamily: FONT_DISPLAY,
            fontWeight: 400,
          }}>
            {description}
          </p>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "1.5rem", maxWidth: "440px" }}>
            {stack.map(s => (
              <span key={s} style={{
                fontFamily: FONT_MONO,
                fontSize: "11px",
                color: T.inkSoft,
                padding: "0.4rem 0.8rem",
                border: `1px solid ${T.border}`,
                borderRadius: "999px",
                background: "rgba(255,255,255,0.5)",
              }}>{s}</span>
            ))}
          </div>
        </div>

        <div style={{
          order: alignment === "left" ? 2 : 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transform: `translateY(${phoneTy}px) scale(${phoneScale})`,
          opacity: phoneOpacity,
          willChange: "transform, opacity",
        }}>
          <PhoneFrame scale={1}>
            <AppUI />
          </PhoneFrame>
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PROJECT SECTION — dashboard version (for Pyronis)
// ═══════════════════════════════════════════════════════════════
function ProjectDashboardSection({ index, label, title, subtitle, description, stack, alignment = "left" }) {
  const ref = useRef(null);
  const p = useScrollProgress(ref);

  const phaseA = clamp(p / 0.4, 0, 1);
  const phaseAEased = ease(phaseA);
  const phaseC = clamp((p - 0.85) / 0.15, 0, 1);

  const dashScale = lerp(0.85, 1, phaseAEased) * (1 - phaseC * 0.1);
  const dashTy = lerp(40, 0, phaseAEased);
  const dashOpacity = clamp(phaseA * 1.5, 0, 1) * (1 - phaseC * 1.5);

  const textOpacity = clamp((p - 0.18) / 0.18, 0, 1) * (1 - phaseC * 1.5);
  const textTx = lerp(alignment === "left" ? -25 : 25, 0, ease(textOpacity));

  return (
    <section ref={ref} style={{
      height: "220vh",
      position: "relative",
      background: T.bg,
    }}>
      <div className="project-grid" style={{
        position: "sticky",
        top: 0,
        height: "100vh",
        display: "grid",
        gridTemplateColumns: "1fr 1.2fr",
        alignItems: "center",
        padding: "0 6vw",
        gap: "3rem",
        overflow: "hidden",
      }}>
        <div className="project-text" style={{
          order: alignment === "left" ? 1 : 2,
          opacity: textOpacity,
          transform: `translateX(${textTx}px)`,
          willChange: "transform, opacity",
        }}>
          <div style={{
            fontFamily: FONT_MONO,
            fontSize: "11px",
            letterSpacing: "0.25em",
            color: T.inkFaint,
            marginBottom: "1.25rem",
            textTransform: "uppercase",
          }}>
            {String(index).padStart(2, "0")} — {label}
          </div>
          <h2 style={{
            fontFamily: FONT_DISPLAY,
            fontSize: "clamp(40px, 5vw, 76px)",
            fontWeight: 600,
            lineHeight: 0.98,
            letterSpacing: "-0.035em",
            color: T.ink,
            margin: 0,
          }}>
            {title}
          </h2>
          <div style={{
            fontFamily: FONT_SERIF,
            fontStyle: "italic",
            fontSize: "clamp(20px, 2vw, 28px)",
            color: T.accent,
            marginTop: "0.4rem",
            fontWeight: 400,
          }}>
            {subtitle}
          </div>
          <p style={{
            fontSize: "clamp(15px, 1.15vw, 17px)",
            color: T.inkSoft,
            lineHeight: 1.6,
            marginTop: "1.5rem",
            maxWidth: "440px",
            fontFamily: FONT_DISPLAY,
            fontWeight: 400,
          }}>
            {description}
          </p>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "1.5rem", maxWidth: "440px" }}>
            {stack.map(s => (
              <span key={s} style={{
                fontFamily: FONT_MONO,
                fontSize: "11px",
                color: T.inkSoft,
                padding: "0.4rem 0.8rem",
                border: `1px solid ${T.border}`,
                borderRadius: "999px",
                background: "rgba(255,255,255,0.5)",
              }}>{s}</span>
            ))}
          </div>
        </div>

        <div style={{
          order: alignment === "left" ? 2 : 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transform: `translateY(${dashTy}px) scale(${dashScale})`,
          opacity: dashOpacity,
          willChange: "transform, opacity",
        }}>
          <PyronisDashboard />
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  SECTION HEADER (compact, less padding)
// ═══════════════════════════════════════════════════════════════
function SectionHeader({ id, eyebrow, title, italicWord }) {
  const ref = useRef(null);
  const inView = useInView(ref, 0.3);

  return (
    <section id={id} ref={ref} style={{
      background: T.bg,
      padding: "5rem 6vw 3rem",
    }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        <div style={{
          opacity: inView ? 1 : 0,
          transform: inView ? "translateY(0)" : "translateY(15px)",
          transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
          fontFamily: FONT_MONO,
          fontSize: "11px",
          letterSpacing: "0.25em",
          color: T.inkFaint,
          marginBottom: "1.5rem",
          textTransform: "uppercase",
        }}>
          {eyebrow}
        </div>
        <h2 style={{
          opacity: inView ? 1 : 0,
          transform: inView ? "translateY(0)" : "translateY(25px)",
          transition: "all 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.1s",
          fontFamily: FONT_DISPLAY,
          fontSize: "clamp(48px, 7vw, 110px)",
          fontWeight: 600,
          lineHeight: 0.95,
          letterSpacing: "-0.04em",
          color: T.ink,
          margin: 0,
        }}>
          {title}{" "}
          <span style={{
            fontFamily: FONT_SERIF,
            fontStyle: "italic",
            fontWeight: 400,
            color: T.accent,
          }}>
            {italicWord}
          </span>
          .
        </h2>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  EXPERIENCE
// ═══════════════════════════════════════════════════════════════
function Experience() {
  const ref = useRef(null);
  const p = useScrollProgress(ref);

  const items = [
    {
      company: "University of Texas at San Antonio",
      role: "iOS Engineer / Engineering Lead",
      date: "Oct 2025 — Present",
      location: "Dallas, TX",
      points: [
        "Building and shipping iOS features in SwiftUI, Objective-C, and AWS for 230+ families with real-time interaction workflows.",
        "Owned full lifecycle — design, architecture, deployment — improving app performance by 30% and reducing costs by 25%.",
        "Built NLP, speech recognition, and LLM features at 97% accuracy. Integrated React/TypeScript dashboards.",
      ],
    },
    {
      company: "Pyronis Inc.",
      role: "Software Engineer / Analytics Engineer",
      date: "May 2025 — Oct 2025",
      location: "Dallas, TX",
      points: [
        "Built AI infrastructure and CI/CD pipelines for HGX GPU systems supporting 600B+ parameter models.",
        "Deployed LLM fine-tuning and inference systems with PyTorch and vLLM for low-latency serving.",
        "Integrated RAG pipelines and React tooling to automate workflows and improve engineering productivity.",
      ],
    },
    {
      company: "Tata Consultancy Services",
      role: "Backend Developer Intern",
      date: "Mar 2022 — Dec 2022",
      location: "Indore, MP",
      points: [
        "Built FastAPI microservices on AWS, reducing API latency by 35%.",
        "Developed a GPT-powered RAG system reducing manual content work by 60%.",
        "Created secure REST APIs and contributed to Agile-based feature delivery.",
      ],
    },
  ];

  return (
    <section id="experience-list" ref={ref} style={{ background: T.bg, padding: "0 6vw 5rem" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        {items.map((item, i) => {
          const threshold = 0.05 + i * 0.12;
          const ip = clamp((p - threshold) / 0.1, 0, 1);
          const eased = easeOut(ip);
          return (
            <div key={i} className="experience-item" style={{
              borderTop: `1px solid ${T.border}`,
              borderBottom: i === items.length - 1 ? `1px solid ${T.border}` : "none",
              padding: "2.5rem 0",
              display: "grid",
              gridTemplateColumns: "minmax(170px, 1fr) 3fr",
              gap: "2.5rem",
              opacity: eased,
              transform: `translateY(${lerp(15, 0, eased)}px)`,
              alignItems: "start",
            }}>
              <div>
                <div style={{
                  fontFamily: FONT_MONO,
                  fontSize: "11px",
                  color: T.inkDim,
                  letterSpacing: "0.1em",
                  marginBottom: "0.4rem",
                }}>
                  {item.date}
                </div>
                <div style={{
                  fontFamily: FONT_MONO,
                  fontSize: "11px",
                  color: T.inkFaint,
                  letterSpacing: "0.1em",
                }}>
                  {item.location}
                </div>
              </div>
              <div>
                <h3 style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: "clamp(22px, 2.4vw, 32px)",
                  fontWeight: 600,
                  margin: 0,
                  letterSpacing: "-0.02em",
                  color: T.ink,
                  marginBottom: "0.3rem",
                }}>
                  {item.company}
                </h3>
                <div style={{
                  fontFamily: FONT_SERIF,
                  fontStyle: "italic",
                  fontSize: "17px",
                  color: T.accent,
                  marginBottom: "1.25rem",
                }}>
                  {item.role}
                </div>
                <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {item.points.map((pt, j) => (
                    <li key={j} style={{
                      display: "flex",
                      gap: "0.65rem",
                      fontSize: "15px",
                      lineHeight: 1.6,
                      color: T.inkSoft,
                      fontFamily: FONT_DISPLAY,
                      marginBottom: "0.5rem",
                      fontWeight: 400,
                    }}>
                      <span style={{ color: T.inkFaint, marginTop: "0.4em" }}>—</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  STATS
// ═══════════════════════════════════════════════════════════════
function Stats() {
  const stats = [
    { num: 230, suffix: "+", label: "Families using Employ210" },
    { num: 600, suffix: "B+", label: "Parameter models in production" },
    { num: 97, suffix: "%", label: "NLP classification accuracy" },
    { num: 35, suffix: "%", label: "API latency reduction" },
    { num: 60, suffix: "%", label: "Manual work eliminated" },
    { num: 30, suffix: "%", label: "iOS performance improvement" },
  ];

  return (
    <section style={{ background: T.bg, padding: "0 6vw 5rem" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          borderTop: `1px solid ${T.border}`,
          borderLeft: `1px solid ${T.border}`,
        }}>
          {stats.map((s, i) => (
            <div key={i} style={{
              padding: "2.5rem 1.75rem",
              borderRight: `1px solid ${T.border}`,
              borderBottom: `1px solid ${T.border}`,
              transition: "background 0.3s ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = T.bgRaised)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
              <div style={{
                fontFamily: FONT_DISPLAY,
                fontSize: "clamp(52px, 6.5vw, 88px)",
                fontWeight: 600,
                color: T.ink,
                letterSpacing: "-0.04em",
                lineHeight: 1,
                marginBottom: "0.75rem",
              }}>
                <CountUp end={s.num} suffix={s.suffix} />
              </div>
              <div style={{
                fontFamily: FONT_DISPLAY,
                fontSize: "14px",
                color: T.inkDim,
              }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  STACK
// ═══════════════════════════════════════════════════════════════
function Stack() {
  const ref = useRef(null);
  const inView = useInView(ref, 0.1);

  const groups = [
    { title: "Mobile", items: ["Swift", "SwiftUI", "UIKit", "Objective-C", "Xcode", "TestFlight"] },
    { title: "AI / ML", items: ["PyTorch", "vLLM", "TensorFlow", "NLP", "RAG", "LLMs", "Distributed Inference"] },
    { title: "Backend", items: ["Python", "FastAPI", "Node.js", "PostgreSQL", "MongoDB", "Redis", "DynamoDB"] },
    { title: "Cloud / DevOps", items: ["AWS Amplify", "Cognito", "Lambda", "S3", "API Gateway", "Docker", "GitHub Actions"] },
    { title: "Frontend", items: ["React", "React Native", "TypeScript", "JavaScript"] },
    { title: "Data", items: ["Pandas", "NumPy", "Scikit-learn", "Power BI", "Tableau", "SQL"] },
  ];

  return (
    <section id="stack" ref={ref} style={{ background: T.bg, padding: "0 6vw 5rem" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "2.5rem",
        }}>
          {groups.map((g, gi) => (
            <div key={gi} style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(20px)",
              transition: `all 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${gi * 0.08}s`,
            }}>
              <div style={{
                fontFamily: FONT_MONO,
                fontSize: "11px",
                letterSpacing: "0.2em",
                color: T.inkFaint,
                marginBottom: "1rem",
                paddingBottom: "0.85rem",
                borderBottom: `1px solid ${T.border}`,
                textTransform: "uppercase",
              }}>
                {g.title}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                {g.items.map(item => (
                  <span key={item} style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: "13px",
                    color: T.inkSoft,
                    padding: "0.4rem 0.8rem",
                    background: T.bgCard,
                    border: `1px solid ${T.border}`,
                    borderRadius: "8px",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = T.borderStrong;
                    e.currentTarget.style.color = T.ink;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = T.border;
                    e.currentTarget.style.color = T.inkSoft;
                  }}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  EDUCATION
// ═══════════════════════════════════════════════════════════════
function Education() {
  const ref = useRef(null);
  const inView = useInView(ref, 0.2);

  const items = [
    {
      degree: "M.S. Computer Science",
      spec: "AI Specialization",
      school: "Southern Methodist University",
      location: "Dallas, TX",
      date: "May 2025",
      gpa: "3.78",
    },
    {
      degree: "B.E. Honors, Computer Science",
      spec: "Distinguished Graduate",
      school: "Symbiosis University of Applied Science",
      location: "Indore, MP",
      date: "April 2023",
      gpa: "3.92",
    },
  ];

  return (
    <section ref={ref} style={{ background: T.bg, padding: "0 6vw 5rem" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
          gap: "1.25rem",
        }}>
          {items.map((ed, i) => (
            <div key={i} style={{
              background: T.bgCard,
              border: `1px solid ${T.border}`,
              borderRadius: "18px",
              padding: "2.25rem",
              opacity: inView ? 1 : 0,
              transform: inView ? "translateY(0)" : "translateY(25px)",
              transition: `all 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.12}s`,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.borderStrong; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.border; }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: "1.5rem",
              }}>
                <span style={{
                  fontFamily: FONT_MONO,
                  fontSize: "11px",
                  color: T.inkFaint,
                  letterSpacing: "0.15em",
                }}>
                  {ed.date}
                </span>
                <div style={{
                  fontFamily: FONT_SERIF,
                  fontStyle: "italic",
                  fontSize: "44px",
                  color: T.accent,
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                }}>
                  {ed.gpa}
                </div>
              </div>
              <h3 style={{
                fontFamily: FONT_DISPLAY,
                fontSize: "24px",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: T.ink,
                margin: 0,
                lineHeight: 1.2,
              }}>
                {ed.degree}
              </h3>
              <div style={{
                fontFamily: FONT_SERIF,
                fontStyle: "italic",
                fontSize: "16px",
                color: T.inkDim,
                marginTop: "0.4rem",
                marginBottom: "1.5rem",
              }}>
                {ed.spec}
              </div>
              <div style={{
                fontFamily: FONT_DISPLAY,
                fontSize: "15px",
                color: T.inkSoft,
                paddingTop: "1.25rem",
                borderTop: `1px solid ${T.border}`,
              }}>
                {ed.school}
              </div>
              <div style={{
                fontFamily: FONT_MONO,
                fontSize: "11px",
                color: T.inkFaint,
                letterSpacing: "0.1em",
                marginTop: "0.4rem",
                textTransform: "uppercase",
              }}>
                {ed.location}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  CONTACT
// ═══════════════════════════════════════════════════════════════
function Contact() {
  const ref = useRef(null);
  const inView = useInView(ref, 0.15);

  return (
    <section id="contact" ref={ref} style={{
      background: T.bg,
      padding: "5rem 6vw 3rem",
      borderTop: `1px solid ${T.border}`,
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute",
        bottom: "-300px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "900px",
        height: "900px",
        background: "radial-gradient(circle, rgba(200,80,30,0.08) 0%, transparent 60%)",
        filter: "blur(80px)",
        pointerEvents: "none",
      }} />

      <div style={{ maxWidth: "1280px", margin: "0 auto", position: "relative" }}>
        <div style={{
          opacity: inView ? 1 : 0,
          transform: inView ? "translateY(0)" : "translateY(15px)",
          transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
          fontFamily: FONT_MONO,
          fontSize: "11px",
          letterSpacing: "0.25em",
          color: T.inkFaint,
          marginBottom: "1.5rem",
          textTransform: "uppercase",
        }}>
          08 — Contact
        </div>
        <h2 style={{
          opacity: inView ? 1 : 0,
          transform: inView ? "translateY(0)" : "translateY(25px)",
          transition: "all 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.1s",
          fontFamily: FONT_DISPLAY,
          fontSize: "clamp(56px, 11vw, 170px)",
          fontWeight: 600,
          margin: 0,
          lineHeight: 0.9,
          letterSpacing: "-0.045em",
          color: T.ink,
        }}>
          Let's build{" "}
          <span style={{
            fontFamily: FONT_SERIF,
            fontStyle: "italic",
            fontWeight: 400,
            color: T.accent,
          }}>
            something
          </span>
          .
        </h2>

        <div style={{
          marginTop: "3.5rem",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          border: `1px solid ${T.border}`,
          borderRadius: "18px",
          overflow: "hidden",
          background: T.bgCard,
          opacity: inView ? 1 : 0,
          transform: inView ? "translateY(0)" : "translateY(15px)",
          transition: "all 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.2s",
        }}>
          {[
            { label: "Email", value: "shuklam@smu.edu", href: "mailto:shuklam@smu.edu" },
            { label: "Phone", value: "+1 469 988 9637", href: "tel:+14699889637" },
            { label: "GitHub", value: "MananShukla", href: "https://github.com/MananShukla" },
            { label: "LinkedIn", value: "MananShukla", href: "https://linkedin.com/in/MananShukla" },
          ].map((c, i, arr) => (
            <a key={i} href={c.href}
              target={c.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              style={{
                padding: "2.25rem 1.75rem",
                background: "transparent",
                borderRight: i < arr.length - 1 ? `1px solid ${T.border}` : "none",
                textDecoration: "none",
                color: "inherit",
                display: "block",
                transition: "background 0.3s ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = T.bgRaised; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}>
              <div style={{
                fontFamily: FONT_MONO,
                fontSize: "11px",
                color: T.inkFaint,
                letterSpacing: "0.2em",
                marginBottom: "0.85rem",
                textTransform: "uppercase",
              }}>
                {c.label}
              </div>
              <div style={{
                fontFamily: FONT_DISPLAY,
                fontSize: "19px",
                fontWeight: 500,
                color: T.ink,
                letterSpacing: "-0.015em",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}>
                {c.value}
                <span style={{ fontSize: "15px", color: T.accent }}>→</span>
              </div>
            </a>
          ))}
        </div>

        <div style={{
          marginTop: "5rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: "2rem",
          paddingTop: "2.5rem",
          borderTop: `1px solid ${T.border}`,
        }}>
          <div>
            <div style={{
              fontFamily: FONT_DISPLAY,
              fontSize: "20px",
              fontWeight: 600,
              color: T.ink,
              letterSpacing: "-0.015em",
            }}>
              Manan Shukla
            </div>
            <div style={{
              fontFamily: FONT_MONO,
              fontSize: "11px",
              color: T.inkFaint,
              letterSpacing: "0.1em",
              marginTop: "0.4rem",
              textTransform: "uppercase",
            }}>
              Dallas, TX · 2026
            </div>
          </div>
          <div style={{
            fontFamily: FONT_MONO,
            fontSize: "11px",
            color: T.inkFaint,
            letterSpacing: "0.1em",
            textAlign: "right",
            textTransform: "uppercase",
          }}>
            <div>Designed & built by Manan</div>
            <div style={{ marginTop: "0.4rem" }}>© 2026 — All rights reserved</div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════════════════════
export default function App() {
  return (
    <div style={{
      background: T.bg,
      color: T.ink,
      minHeight: "100vh",
      overflowX: "hidden",
      fontFamily: FONT_DISPLAY,
      WebkitFontSmoothing: "antialiased",
      MozOsxFontSmoothing: "grayscale",
    }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" />
      <style>{`
        ::selection {
          background: ${T.accent};
          color: ${T.bg};
        }
        html { scroll-behavior: smooth; }
        body { background: ${T.bg}; }
        a:hover { color: ${T.ink} !important; }
        @media (max-width: 900px) {
          .project-grid {
            grid-template-columns: 1fr !important;
            gap: 2.5rem !important;
            padding: 3rem 6vw !important;
          }
          .project-text { order: 1 !important; }
          .experience-item {
            grid-template-columns: 1fr !important;
            gap: 0.85rem !important;
          }
          .nav-links { display: none !important; }
        }
      `}</style>

      <Nav />
      <Hero />
      <Statement />

      <SectionHeader id="work" eyebrow="02 — Selected Work" title="Things I've" italicWord="built" />

      <ProjectPhoneSection
        index={1}
        label="Healthcare iOS · UTSA"
        title="Employ210"
        subtitle="Production app, real users."
        description="iOS app for UTSA healthcare teams. Therapist-trainee session management with secure AWS-backed storage, real-time progress reporting, and workflows that cut manual paperwork by 40%. Used daily by 230+ Texas families."
        stack={["SwiftUI", "Objective-C", "AWS Amplify", "Cognito", "S3", "API Gateway"]}
        AppUI={Employ210UI}
        alignment="left"
      />

      <ProjectPhoneSection
        index={2}
        label="Multi-Agent LLM"
        title="Orchestrator"
        subtitle="Agents at scale."
        description="Multi-agent framework with specialized agents — documentation generator, DoD validator, API wrapper — using JSON schema validation for task allocation. Dynamic prompt-based routing across LLM workflows on DeepSeek-49B."
        stack={["Python", "DeepSeek-49B", "JSON Schema", "vLLM"]}
        AppUI={OrchestratorUI}
        alignment="right"
      />

      <ProjectDashboardSection
        index={3}
        label="Pyronis · AI Infrastructure"
        title="HGX Inference"
        subtitle="600 billion parameters."
        description="AI infrastructure and CI/CD pipelines for HGX GPU clusters at Pyronis. Deployed LLM fine-tuning and inference systems with PyTorch and vLLM, optimized for low-latency serving. Integrated RAG pipelines and React tooling to automate engineering workflows."
        stack={["PyTorch", "vLLM", "RAG", "CI/CD", "HGX", "React"]}
        alignment="left"
      />

      <ProjectPhoneSection
        index={4}
        label="TCS · RAG Microservices"
        title="FastAPI Stack"
        subtitle="Latency, refined."
        description="FastAPI microservices on AWS reducing API latency by 35%. GPT-powered RAG system that cut manual content work by 60%. Secure REST APIs delivered in Agile sprints during my time at Tata Consultancy Services."
        stack={["Python", "FastAPI", "AWS", "GPT", "REST"]}
        AppUI={FastAPIUI}
        alignment="right"
      />

      <SectionHeader eyebrow="03 — Impact" title="By the" italicWord="numbers" />
      <Stats />

      <SectionHeader id="experience" eyebrow="04 — Experience" title="Where I've" italicWord="worked" />
      <Experience />

      <SectionHeader eyebrow="05 — Stack" title="Tools of the" italicWord="trade" />
      <Stack />

      <SectionHeader eyebrow="06 — Education" title="The" italicWord="foundation" />
      <Education />

      <Contact />
    </div>
  );
}
