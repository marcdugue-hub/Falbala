// agent-settings.jsx — Account screens: Settings (language, RAG, calendars) + About.
// Exposes window.SettingsView, window.AboutView
const { useState: useSet } = React;

function detectOS() {
  const p = (navigator.platform || "") + " " + (navigator.userAgent || "");
  const isMac = /Mac/i.test(p) && !/iPhone|iPad|iPod/i.test(p);
  const isWindows = /Win/i.test(p);
  const isLinux = /Linux|X11/i.test(p) && !/Android/i.test(p);
  return { isMac, isWindows, isLinux };
}

function SettingCard({ icon, title, sub, right, children }) {
  return (
    <Card pad={0} style={{ marginBottom: 18, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, padding: "18px 22px", borderBottom: children ? "1px solid var(--border)" : "none" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <span style={{ flex: "none", width: 38, height: 38, borderRadius: "var(--r-sm)", background: "rgba(233,114,45,0.10)", color: "var(--orange-vif)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name={icon} size={19} />
          </span>
          <div>
            <h3 style={{ margin: 0, fontSize: 20, color: "var(--charbon)", lineHeight: 1.15 }}>{title}</h3>
            {sub && <div style={{ fontSize: 13, color: "var(--fg-muted)", marginTop: 3, maxWidth: "52ch" }}>{sub}</div>}
          </div>
        </div>
        {right}
      </div>
      {children && <div style={{ padding: "16px 22px" }}>{children}</div>}
    </Card>
  );
}

function RagStat({ value, label }) {
  return (
    <div style={{ minWidth: 96 }}>
      <div style={{ fontFamily: "var(--serif-display)", fontSize: 34, lineHeight: 1, color: "var(--charbon)" }}>{value}</div>
      <div style={{ fontFamily: "var(--mono)", fontSize: 11, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--fg-muted)", marginTop: 5 }}>{label}</div>
    </div>
  );
}

function CalRow({ name, sub, isDefault, disabled, connected, onToggle, t, ink }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 2px", opacity: disabled ? 0.55 : 1 }}>
      <span style={{ flex: "none", width: 36, height: 36, borderRadius: "var(--r-sm)", background: `${ink}1a`, color: ink, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="calendar" size={18} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 15, color: "var(--charbon)" }}>{name}</span>
          {isDefault && <Pill ink="var(--gris-chaud)" soft="rgba(40,32,28,0.06)">{t("set_default")}</Pill>}
          {connected && !disabled && <Pill ink="#5fa83f" soft="rgba(95,168,63,0.13)"><Icon name="check" size={10} />{t("set_connected")}</Pill>}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--fg-muted)", marginTop: 2 }}>{sub}</div>
      </div>
      {disabled ? (
        <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--gris-chaud)", textTransform: "uppercase", letterSpacing: ".04em", textAlign: "right", maxWidth: 130 }}>{t("set_unavailable")}</span>
      ) : (
        <Button kind={connected ? "soft" : "ghost"} onClick={onToggle}>{connected ? t("set_disconnect") : t("set_connect")}</Button>
      )}
    </div>
  );
}

function SettingsView({ lang, t, onSetLang }) {
  const D = window.AGENT_DATA;
  const { isMac } = detectOS();
  const docCount = D.docs.length;
  const totalWords = D.docs.reduce((a, b) => a + (b.words || 0), 0);
  const chunks = Math.max(docCount, Math.round(totalWords / 220));
  const nf = (n) => n.toLocaleString(lang === "fr" ? "fr-FR" : "en-US");

  const [conns, setConns] = useSet({ ical: isMac, google: false, exchange: false });
  const toggle = (id) => setConns((c) => ({ ...c, [id]: !c[id] }));

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", paddingBottom: 40 }}>
      <ModuleHead icon="settings" title={lang === "fr" ? "Compte" : "Account"} sub={t("acct_settings")} />
      <p style={{ color: "var(--fg-muted)", marginTop: -10, marginBottom: 24 }}>{t("set_sub")}</p>

      {/* Language */}
      <SettingCard icon="today" title={t("set_lang")} sub={t("set_lang_sub")}
        right={<Segmented value={lang} onChange={(v) => onSetLang && onSetLang(v)} options={[
          { id: "fr", label: "Français" }, { id: "en", label: "English" }]} />} />

      {/* Document heap / RAG */}
      <SettingCard icon="docs" title={t("set_rag")} sub={t("set_rag_sub")}
        right={<Pill ink="#5fa83f" soft="rgba(95,168,63,0.13)"><Icon name="check" size={11} />{t("set_rag_ready")}</Pill>}>
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "flex-end" }}>
          <RagStat value={docCount} label={t("set_docs_word")} />
          <RagStat value={nf(totalWords)} label={`${t("set_words")} ${t("set_indexed")}`} />
          <RagStat value={nf(chunks)} label={t("set_chunks")} />
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ height: 8, borderRadius: 999, background: "rgba(40,32,28,0.08)", overflow: "hidden" }}>
              <div style={{ width: "100%", height: "100%", background: "linear-gradient(90deg, var(--ciel-profond), #5fa83f)" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--fg-muted)" }}>100% · {t("set_rag_ready").toLowerCase()}</span>
              <button onClick={() => {}} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "var(--sans)", fontSize: 12.5, color: "var(--link)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Icon name="routines" size={13} />{t("set_reindex")}
              </button>
            </div>
          </div>
        </div>
      </SettingCard>

      {/* Calendars */}
      <SettingCard icon="calendar" title={t("set_cal")} sub={t("set_cal_sub")}>
        <CalRow t={t} name={t("set_ical")} sub={t("set_ical_sub")} isDefault ink="#28201c"
          disabled={!isMac} connected={conns.ical} onToggle={() => toggle("ical")} />
        <div style={{ height: 1, background: "var(--border)" }} />
        <CalRow t={t} name="Google Calendar" sub={t("set_google_sub")} ink="#4aadcc"
          connected={conns.google} onToggle={() => toggle("google")} />
        <div style={{ height: 1, background: "var(--border)" }} />
        <CalRow t={t} name="Microsoft Exchange" sub={t("set_exchange_sub")} ink="#E9722D"
          connected={conns.exchange} onToggle={() => toggle("exchange")} />
      </SettingCard>
    </div>
  );
}

function AboutView({ lang, t }) {
  const D = window.AGENT_DATA;
  return (
    <div style={{ maxWidth: 620, margin: "0 auto", paddingBottom: 40 }}>
      <ModuleHead icon="sparkle" title={t("acct_about")} sub={L(D.brand ? { fr: "Le sens de mes journées", en: "The sense of my days" } : "", lang)} />
      <Card pad={0} style={{ overflow: "hidden" }}>
        <div className="wash wash--sauge" style={{ padding: "34px 30px 26px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 14 }}>
          <img src="assets/avatars/friendly.png" alt={t("agent_title")}
            style={{ width: 90, height: 90, borderRadius: "var(--r-lg)", objectFit: "cover", objectPosition: "center 8%", border: "1.5px solid var(--border)", display: "block", background: "var(--lin)" }} />
          <div>
            <div style={{ fontFamily: "var(--serif-display)", fontSize: 30, color: "var(--charbon)", lineHeight: 1 }}>
              {t("agent_title")}
            </div>
            <div style={{ fontSize: 13.5, color: "var(--fg-muted)", marginTop: 4 }}>{t("agent_status")}</div>
          </div>
        </div>
        <div style={{ padding: "22px 30px 26px" }}>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: "var(--charbon)", margin: "0 0 20px", textAlign: "center" }}>{t("about_lead")}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 14, borderTop: "1px solid var(--border)" }}>
              <span style={{ fontFamily: "var(--mono)", fontSize: 12, textTransform: "uppercase", letterSpacing: ".06em", color: "var(--fg-muted)" }}>{t("about_version")}</span>
              <span style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--charbon)" }}>1.0 · juin 2026</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 14, borderTop: "1px solid var(--border)" }}>
              <span style={{ fontFamily: "var(--mono)", fontSize: 12, textTransform: "uppercase", letterSpacing: ".06em", color: "var(--fg-muted)" }}>{t("about_by")}</span>
              <a href="https://lesensdelia.fr" target="_blank" rel="noreferrer" style={{ fontSize: 13.5 }}>lesensdelia.fr</a>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

Object.assign(window, { SettingsView, AboutView });
