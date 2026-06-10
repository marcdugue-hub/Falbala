// agent-app.jsx — shell, navigation variants, agent dock, tweaks. Mounts the app.
const { useState: useSt, useEffect: useEf } = React;

const NAV = [
  { id: "today", key: "nav_today", icon: "today" },
  { id: "calendar", key: "nav_calendar", icon: "calendar" },
  { id: "tasks", key: "nav_tasks", icon: "tasks" },
  { id: "habits", key: "nav_habits", icon: "habits" },
  { id: "logs", key: "nav_logs", icon: "journal" },
  { id: "docs", key: "nav_docs", icon: "docs" },
  { id: "autos", key: "nav_autos", icon: "routines" },
];

function NavItem({ item, active, t, expanded, onClick }) {
  const [h, setH] = useSt(false);
  const on = active;
  return (
    <button onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} title={t(item.key)}
      style={{
        display: "flex", alignItems: "center", gap: 12, width: "100%", cursor: "pointer",
        padding: expanded ? "10px 14px" : "11px", justifyContent: expanded ? "flex-start" : "center",
        borderRadius: 12, border: "none", position: "relative",
        background: on ? "rgba(233,114,45,0.13)" : (h ? "rgba(40,32,28,0.05)" : "transparent"),
        color: on ? "var(--orange-vif)" : "var(--charbon)", transition: "background var(--dur-fast)",
        fontFamily: "var(--sans)", fontSize: 14, fontWeight: on ? 500 : 400,
      }}>
      {on && !expanded && <span style={{ position: "absolute", left: -8, top: "50%", transform: "translateY(-50%)", width: 3, height: 18, borderRadius: 2, background: "var(--orange-vif)" }} />}
      <Icon name={item.icon} size={20} />
      {expanded && <span>{t(item.key)}</span>}
    </button>
  );
}

function Brand({ expanded }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: expanded ? "4px 8px" : "4px 0", justifyContent: expanded ? "flex-start" : "center" }}>
      {expanded
        ? <img src="assets/logo.png" alt="Le sens de l'IA" style={{ height: 34, width: "auto", objectFit: "contain" }} />
        : <Mascotte size={36} />}
    </div>
  );
}

function MenuItem({ icon, label, onClick }) {
  const [h, setH] = useSt(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", cursor: "pointer",
        padding: "9px 10px", borderRadius: 8, border: "none", background: h ? "rgba(40,32,28,0.06)" : "transparent",
        color: "var(--charbon)", fontFamily: "var(--sans)", fontSize: 14, textAlign: "left" }}>
      <Icon name={icon} size={17} style={{ color: "var(--fg-muted)" }} />{label}
    </button>
  );
}

function AccountMenu({ t, onSelect, expanded, compact, active, placement = "up", align = "left" }) {
  const [open, setOpen] = useSt(false);
  const D = window.AGENT_DATA;
  const avatar = (size) => (
    <span style={{ flex: "none", width: size, height: size, borderRadius: "50%", background: "var(--charbon)", color: "var(--creme)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--serif-display)", fontSize: Math.round(size * 0.5) }}>{D.user.initials}</span>
  );
  const pop = { position: "absolute", zIndex: 41, minWidth: 200, background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--r-md)", boxShadow: "var(--shadow-lg)", padding: 6 };
  pop[placement === "up" ? "bottom" : "top"] = "calc(100% + 8px)";
  pop[align === "right" ? "right" : "left"] = 0;
  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen((o) => !o)} title={D.user.name}
        style={{
          display: "flex", alignItems: "center", gap: 10, cursor: "pointer", border: "none",
          width: compact ? "auto" : "100%", padding: compact ? 0 : (expanded ? "8px 12px" : "8px 0"),
          justifyContent: expanded && !compact ? "flex-start" : "center", borderRadius: 12,
          background: (open || active) ? "rgba(40,32,28,0.06)" : "transparent", transition: "background var(--dur-fast)",
        }}>
        {avatar(compact ? 32 : 30)}
        {!compact && expanded && <span style={{ fontSize: 13.5, color: "var(--charbon)" }}>{D.user.name}</span>}
        {!compact && expanded && <Icon name="chevU" size={14} style={{ marginLeft: "auto", color: "var(--fg-muted)" }} />}
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
          <div style={pop}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px 10px", borderBottom: "1px solid var(--border)", marginBottom: 4 }}>
              {avatar(36)}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: "var(--serif-display)", fontSize: 17, color: "var(--charbon)", lineHeight: 1 }}>{D.user.name}</div>
                <div style={{ fontSize: 12, color: "var(--fg-muted)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{D.user.email}</div>
              </div>
            </div>
            <MenuItem icon="sparkle" label={t("acct_about")} onClick={() => { setOpen(false); onSelect("about"); }} />
            <MenuItem icon="settings" label={t("acct_settings")} onClick={() => { setOpen(false); onSelect("settings"); }} />
          </div>
        </>
      )}
    </div>
  );
}

function LeftNav({ nav, view, setView, t, expanded }) {
  return (
    <nav style={{
      flex: "none", width: expanded ? 220 : 68, background: "var(--bg-alt)",
      borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column",
      padding: expanded ? "18px 14px" : "18px 12px", gap: 4, transition: "width var(--dur-med) var(--ease-soft)",
    }}>
      <div style={{ marginBottom: 18 }}><Brand expanded={expanded} /></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        {NAV.filter((item) => item.id !== "autos").map((item) => <NavItem key={item.id} item={item} active={view === item.id} t={t} expanded={expanded} onClick={() => setView(item.id)} />)}
      </div>
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: 10, marginTop: 8 }}>
        <NavItem item={{ id: "autos", key: "nav_autos", icon: "routines" }} active={view === "autos"} t={t} expanded={expanded} onClick={() => setView("autos")} />
        <NavItem item={{ id: "settings", key: "nav_settings", icon: "settings" }} active={view === "settings"} t={t} expanded={expanded} onClick={() => setView("settings")} />
        <AccountMenu t={t} onSelect={setView} expanded={expanded} active={view === "settings" || view === "about"} placement="up" align="left" />
      </div>
    </nav>
  );
}

function TopNav({ view, setView, t }) {
  return (
    <header style={{ flex: "none", height: 62, background: "var(--bg-alt)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 18, padding: "0 22px" }}>
      <img src="assets/logo.png" alt="Le sens de l'IA" style={{ height: 32, width: "auto", objectFit: "contain" }} />
      <div style={{ display: "flex", gap: 2, flex: 1, marginLeft: 10 }}>
        {NAV.map((item) => {
          const on = view === item.id;
          return (
            <button key={item.id} onClick={() => setView(item.id)} style={{
              display: "inline-flex", alignItems: "center", gap: 7, padding: "8px 14px", borderRadius: 999, border: "none", cursor: "pointer",
              background: on ? "rgba(233,114,45,0.13)" : "transparent", color: on ? "var(--orange-vif)" : "var(--charbon)",
              fontFamily: "var(--sans)", fontSize: 14, fontWeight: on ? 500 : 400,
            }}>
              <Icon name={item.icon} size={17} />{t(item.key)}
            </button>
          );
        })}
      </div>
      <span style={{ flex: "none" }}>
        <AccountMenu t={t} onSelect={setView} compact active={view === "settings" || view === "about"} placement="down" align="right" />
      </span>
    </header>
  );
}

const VIEWS = {
  today: (p) => <Dashboard {...p} composition={p.composition} />,
  calendar: (p) => <Calendar {...p} />, tasks: (p) => <Tasks {...p} />, habits: (p) => <HabitsView {...p} />,
  logs: (p) => <Logs {...p} />, docs: (p) => <Docs {...p} />, autos: (p) => <Routines {...p} />,
  settings: (p) => <SettingsView {...p} />, about: (p) => <AboutView {...p} />,
};

const ACCENTS = {
  orange: { "--orange-vif": "#E9722D" },
  ciel: { "--orange-vif": "#3f93b0" },
  sauge: { "--orange-vif": "#7d9a3e" },
};

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "lang": "fr",
  "nav": "rail",
  "dashboard": "timeline",
  "accent": "orange",
  "agentDock": true,
  "paper": true
}/*EDITMODE-END*/;

function App() {
  const [tw, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [view, setView] = useSt("today");
  const [agentOpen, setAgentOpen] = useSt(true);
  const lang = tw.lang;
  const t = makeT(lang);

  useEf(() => { setAgentOpen(tw.agentDock); }, [tw.agentDock]);

  const handleNav = (dest) => {
    if (dest === "__collapse") { setAgentOpen(false); return; }
    if (VIEWS[dest]) setView(dest);
  };

  const accentVars = ACCENTS[tw.accent] || ACCENTS.orange;
  const viewProps = { lang, t, onNav: handleNav, composition: tw.dashboard, onSetLang: (v) => setTweak("lang", v) };

  const showLeft = tw.nav !== "topbar";
  const expanded = tw.nav === "sidebar";

  return (
    <div style={{ ...accentVars, height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--bg)" }}>
      {tw.nav === "topbar" && <TopNav view={view} setView={setView} t={t} />}
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        {showLeft && <LeftNav nav={tw.nav} view={view} setView={setView} t={t} expanded={expanded} />}

        {/* main content */}
        <main style={{
          flex: 1, minWidth: 0, overflowY: "auto", padding: "30px 34px",
          backgroundImage: tw.paper ? "url('assets/paper-texture.svg')" : "none",
          backgroundSize: "auto", position: "relative",
        }}>
          <div style={{ maxWidth: 1180, margin: "0 auto" }}>
            {VIEWS[view](viewProps)}
          </div>
        </main>

        {/* agent dock */}
        {agentOpen ? (
          <div style={{ flex: "none", width: 372, borderLeft: "1px solid var(--border)" }}>
            <AgentPanel lang={lang} t={t} onNavigate={handleNav} />
          </div>
        ) : (
          <button onClick={() => setAgentOpen(true)} title="Falbala" style={{
            position: "fixed", right: 22, bottom: 22, zIndex: 30, border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 10, padding: "8px 16px 8px 8px", borderRadius: 999,
            background: "var(--charbon)", color: "var(--creme)", boxShadow: "var(--shadow-lg)",
          }}>
            <Mascotte size={38} />
            <span style={{ fontFamily: "var(--serif-display)", fontSize: 18 }}>{AGENT_NAME}</span>
          </button>
        )}
      </div>

      {/* TWEAKS */}
      <TweaksPanel>
        <TweakSection label={lang === "fr" ? "Langue & apparence" : "Language & look"} />
        <TweakRadio label={lang === "fr" ? "Langue" : "Language"} value={tw.lang} options={["fr", "en"]} onChange={(v) => setTweak("lang", v)} />
        <TweakColor label={lang === "fr" ? "Accent" : "Accent"} value={ACCENTS[tw.accent]["--orange-vif"]}
          options={["#E9722D", "#3f93b0", "#7d9a3e"]}
          onChange={(hex) => setTweak("accent", hex === "#3f93b0" ? "ciel" : hex === "#7d9a3e" ? "sauge" : "orange")} />
        <TweakToggle label={lang === "fr" ? "Grain papier" : "Paper grain"} value={tw.paper} onChange={(v) => setTweak("paper", v)} />

        <TweakSection label={lang === "fr" ? "Navigation" : "Navigation"} />
        <TweakRadio label={lang === "fr" ? "Disposition" : "Layout"} value={tw.nav}
          options={[{ value: "rail", label: lang === "fr" ? "Rail" : "Rail" }, { value: "sidebar", label: lang === "fr" ? "Volet" : "Sidebar" }, { value: "topbar", label: lang === "fr" ? "Barre" : "Top bar" }]}
          onChange={(v) => setTweak("nav", v)} />

        <TweakSection label={lang === "fr" ? "Tableau de bord" : "Dashboard"} />
        <TweakRadio label={lang === "fr" ? "Composition" : "Composition"} value={tw.dashboard}
          options={[{ value: "timeline", label: lang === "fr" ? "Fil" : "Timeline" }, { value: "cards", label: lang === "fr" ? "Cartes" : "Cards" }, { value: "editorial", label: lang === "fr" ? "Édito" : "Editorial" }]}
          onChange={(v) => setTweak("dashboard", v)} />

        <TweakSection label={lang === "fr" ? "Copilote" : "Copilot"} />
        <TweakToggle label={lang === "fr" ? "Volet Falbala visible" : "Falbala panel visible"} value={tw.agentDock} onChange={(v) => setTweak("agentDock", v)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
