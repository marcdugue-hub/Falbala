// agent-ui.jsx — shared primitives + helpers. Exposes several components to window.
const { useState, useEffect, useRef } = React;

// ---- content helpers ----
const L = (field, lang) => (field && typeof field === "object" ? (field[lang] ?? field.en) : field);

function fmtHour(h) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${hh}:${mm.toString().padStart(2, "0")}`;
}

// ---- event-kind visual mapping (warm, brand-aligned) ----
const KIND = {
  focus:    { ink: "#E9722D", soft: "rgba(233,114,45,0.12)",  label: { fr: "Focus", en: "Focus" } },
  meeting:  { ink: "#4aadcc", soft: "rgba(74,173,204,0.14)",  label: { fr: "Réunion", en: "Meeting" } },
  workshop: { ink: "#7d9a3e", soft: "rgba(125,154,62,0.15)",  label: { fr: "Atelier", en: "Workshop" } },
  break:    { ink: "#7a6e65", soft: "rgba(122,110,101,0.12)", label: { fr: "Pause", en: "Break" } },
  personal: { ink: "#b8743a", soft: "rgba(184,116,58,0.13)",  label: { fr: "Perso", en: "Personal" } },
};
const PRIORITY = {
  high: { ink: "#E9722D", label: { fr: "haute", en: "high" } },
  med:  { ink: "#4aadcc", label: { fr: "moyenne", en: "med" } },
  low:  { ink: "#7a6e65", label: { fr: "basse", en: "low" } },
};

// ---- the brand mascotte as agent avatar ----
function Mascotte({ size = 40, halo = true, style }) {
  return (
    <span style={{
      position: "relative", display: "inline-flex", width: size, height: size,
      alignItems: "center", justifyContent: "center", flex: "none", ...style,
    }}>
      {halo && <span className="halo-round" style={{
        position: "absolute", inset: -size * 0.06, borderRadius: "50%", zIndex: 0,
      }} />}
      <img src="assets/mascotte.png" alt="Falbala" style={{
        position: "relative", zIndex: 1, width: "100%", height: "100%",
        objectFit: "cover", borderRadius: "50%",
      }} />
    </span>
  );
}

// ---- eyebrow / kicker ----
function Eyebrow({ children, style }) {
  return <div className="eyebrow" style={{ display: "flex", alignItems: "center", gap: 8, ...style }}>{children}</div>;
}

// ---- pill / chip ----
function Pill({ children, ink, soft, style, onClick }) {
  return (
    <span onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      padding: "3px 10px", borderRadius: "var(--r-pill)",
      fontFamily: "var(--mono)", fontSize: 11, letterSpacing: ".02em",
      color: ink || "var(--gris-chaud)", background: soft || "rgba(40,32,28,0.05)",
      cursor: onClick ? "pointer" : "default", whiteSpace: "nowrap", ...style,
    }}>{children}</span>
  );
}

// ---- soft card ----
function Card({ children, style, pad = 20, onClick, hover, className }) {
  const [h, setH] = useState(false);
  return (
    <div
      className={className}
      onClick={onClick}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        background: "var(--bg-card)", borderRadius: "var(--r-md)",
        border: "1px solid var(--border)", padding: pad,
        boxShadow: hover && h ? "var(--shadow-md)" : "var(--shadow-xs)",
        transform: hover && h ? "translateY(-2px)" : "none",
        transition: "box-shadow var(--dur-med) var(--ease-soft), transform var(--dur-med) var(--ease-soft)",
        cursor: onClick ? "pointer" : "default", ...style,
      }}>
      {children}
    </div>
  );
}

// ---- small round icon button ----
function IconBtn({ name, size = 18, onClick, title, active, style }) {
  const [h, setH] = useState(false);
  return (
    <button title={title} onClick={onClick}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        width: 34, height: 34, borderRadius: 10, border: "1px solid transparent",
        background: active ? "rgba(233,114,45,0.12)" : (h ? "rgba(40,32,28,0.06)" : "transparent"),
        color: active ? "var(--orange-vif)" : "var(--charbon)",
        cursor: "pointer", transition: "background var(--dur-fast)", ...style,
      }}>
      <Icon name={name} size={size} />
    </button>
  );
}

// ---- primary / ghost button ----
function Button({ children, kind = "primary", onClick, icon, style }) {
  const [h, setH] = useState(false);
  const base = {
    display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer",
    fontFamily: "var(--sans)", fontWeight: 500, fontSize: 14, letterSpacing: ".01em",
    padding: "9px 16px", borderRadius: "var(--r-pill)",
    transition: "all var(--dur-fast) var(--ease-soft)", border: "1px solid transparent",
  };
  const kinds = {
    primary: { background: h ? "#d96420" : "var(--orange-vif)", color: "#fff",
      boxShadow: h ? "var(--shadow-md)" : "none", transform: h ? "translateY(-1px)" : "none" },
    ghost: { background: h ? "var(--charbon)" : "transparent", color: h ? "var(--creme)" : "var(--charbon)",
      borderColor: "var(--border-strong)" },
    soft: { background: h ? "rgba(40,32,28,0.09)" : "rgba(40,32,28,0.05)", color: "var(--charbon)" },
  };
  return (
    <button onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ ...base, ...kinds[kind], ...style }}>
      {icon && <Icon name={icon} size={16} />}{children}
    </button>
  );
}

// ---- ink ring (habit progress) ----
function InkRing({ filled, size = 22, streak }) {
  const r = size / 2 - 2.5;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(40,32,28,0.14)" strokeWidth="2.4" />
      {filled && <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--orange-vif)"
        strokeWidth="2.6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={0}
        transform={`rotate(-90 ${size/2} ${size/2})`} />}
      {filled && <path d={`M${size/2-3.4} ${size/2+0.2}l2.4 2.5 4.2-4.6`} fill="none"
        stroke="var(--orange-vif)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

Object.assign(window, { L, fmtHour, KIND, PRIORITY, Mascotte, Eyebrow, Pill, Card, IconBtn, Button, InkRing });
