// agent-dashboard.jsx — the "Today" home view, with 3 composition modes.
// Exposes window.Dashboard
const NOW_H = 10.25; // pretend it's 10:15 — mid-workshop

// "Now" / current-state highlight — always blue (ciel profond), not the event-kind color
const NOW_INK = "#4aadcc";
const NOW_SOFT = "rgba(74,173,204,0.14)";

// clickable video-call location (e.g. "Visio")
function MeetLink({ label, t }) {
  const [h, setH] = React.useState(false);
  return (
    <a href="#" onClick={(e) => e.preventDefault()}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      title={t ? t("join") : undefined}
      style={{
        display: "inline-flex", alignItems: "center", gap: 4, color: "var(--link)",
        fontFamily: "inherit", fontSize: "inherit", cursor: "pointer",
        textDecoration: h ? "underline" : "none", textUnderlineOffset: 3,
        textDecorationColor: "rgba(74,173,204,0.5)",
      }}>
      <Icon name="video" size={13} />{label}
    </a>
  );
}

function Greeting({ lang, t, big }) {
  const D = window.AGENT_DATA;
  const g = NOW_H < 12 ? "greeting_morning" : NOW_H < 18 ? "greeting_after" : "greeting_evening";
  return (
    <div>
      <Eyebrow style={{ marginBottom: 10 }}>
        <Icon name="today" size={14} style={{ color: "var(--orange-vif)" }} />
        {L(D.dateLabel, lang)}
      </Eyebrow>
      <h1 style={{ fontSize: big ? "clamp(2.4rem,4vw,3.4rem)" : "2.1rem", margin: "0 0 6px", color: "var(--charbon)" }}>
        {t(g)}, <span className="italic-serif">{D.user.name}</span>.
      </h1>
      <p style={{ margin: 0, color: "var(--fg-muted)", fontSize: 16, maxWidth: "56ch" }}>{t("today_sub")}</p>
    </div>);

}

function NextUp({ lang, t }) {
  const D = window.AGENT_DATA;
  const cur = D.events.find((e) => NOW_H >= e.start && NOW_H < e.end);
  const next = D.events.find((e) => e.start >= NOW_H);
  return (
    <div style={{ display: "flex", gap: 14, alignItems: "stretch" }}>
      <div style={{ flex: 1, background: NOW_SOFT, borderRadius: "var(--r-md)", padding: "14px 16px", border: `1px solid ${NOW_INK}33` }}>
        <Eyebrow style={{ color: NOW_INK, marginBottom: 6 }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: NOW_INK }} />{t("now")}
        </Eyebrow>
        {cur ?
        <>
            <div style={{ fontFamily: "var(--serif-display)", fontSize: 21, lineHeight: 1.1, color: "var(--charbon)" }}>{L(cur.title, lang)}</div>
            <div style={{ fontSize: 13, color: "var(--fg-muted)", marginTop: 4 }}>{fmtHour(cur.start)}–{fmtHour(cur.end)} · {cur.video ? <MeetLink label={L(cur.where, lang)} t={t} /> : L(cur.where, lang)}</div>
          </> :
        <div style={{ fontFamily: "var(--serif-display)", fontSize: 20, color: "var(--fg-muted)" }}>—</div>}
      </div>
      <div style={{ flex: 1, background: "var(--bg-card)", borderRadius: "var(--r-md)", padding: "14px 16px", border: "1px solid var(--border)" }}>
        <Eyebrow style={{ marginBottom: 6 }}><Icon name="arrowR" size={13} />{t("next")}</Eyebrow>
        {next ?
        <>
            <div style={{ fontFamily: "var(--serif-display)", fontSize: 21, lineHeight: 1.1, color: "var(--charbon)" }}>{L(next.title, lang)}</div>
            <div style={{ fontSize: 13, color: "var(--fg-muted)", marginTop: 4 }}>{fmtHour(next.start)} · {next.video ? <MeetLink label={L(next.where, lang)} t={t} /> : L(next.where, lang)}</div>
          </> :
        <div style={{ fontFamily: "var(--serif-display)", fontSize: 20, color: "var(--fg-muted)" }}>—</div>}
      </div>
    </div>);

}

function Agenda({ lang, t, onNav }) {
  const D = window.AGENT_DATA;
  return (
    <div>
      <SectionHead t={t} icon="calendar" title={t("agenda")} action={t("nav_calendar")} onAction={() => onNav && onNav("calendar")} />
      <div style={{ position: "relative" }}>
        {D.events.map((e, i) => {
          const k = KIND[e.kind];
          const isNow = NOW_H >= e.start && NOW_H < e.end;
          const past = e.end <= NOW_H;
          const prev = D.events[i - 1];
          const showNowLine = prev && prev.end <= NOW_H && e.start > NOW_H;
          return (
            <React.Fragment key={e.id}>
              {showNowLine && <NowLine t={t} />}
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "9px 0", opacity: past ? 0.5 : 1 }}>
                <div style={{ width: 46, flex: "none", textAlign: "right", fontFamily: "var(--mono)", fontSize: 12.5, color: "var(--fg-muted)", paddingTop: 3 }}>{fmtHour(e.start)}</div>
                <div style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 4 }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: isNow ? NOW_INK : "var(--bg-card)", border: `2px solid ${isNow ? NOW_INK : k.ink}`, boxShadow: isNow ? `0 0 0 4px ${NOW_SOFT}` : "none" }} />
                  {i < D.events.length - 1 && <span style={{ width: 2, flex: 1, minHeight: 18, background: "var(--border)", marginTop: 2 }} />}
                </div>
                <div style={{ flex: 1, paddingBottom: 2 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "var(--serif-display)", fontSize: 18, color: "var(--charbon)", lineHeight: 1.2 }}>{L(e.title, lang)}</span>
                    {isNow && <Pill ink={NOW_INK} soft={NOW_SOFT}>{t("now")}</Pill>}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 3, fontSize: 12.5, color: "var(--fg-muted)" }}>
                    <span>{L(k.label, lang)}</span><span>·</span>
                    {e.video ? <MeetLink label={L(e.where, lang)} t={t} /> : <span>{L(e.where, lang)}</span>}
                    {e.people && <><span>·</span><span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="people" size={13} />{e.people}</span></>}
                  </div>
                </div>
              </div>
            </React.Fragment>);

        })}
      </div>
    </div>);

}

function NowLine({ t }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "4px 0 4px 60px" }}>
      <span style={{ fontFamily: "var(--hand)", fontSize: 17, color: NOW_INK }}>{fmtHour(NOW_H)}</span>
      <span style={{ flex: 1, height: 2, background: `repeating-linear-gradient(90deg, ${NOW_INK} 0 7px, transparent 7px 13px)` }} />
      <span style={{ width: 8, height: 8, borderRadius: "50%", background: NOW_INK }} />
    </div>);

}

function SectionHead({ t, icon, title, action, onAction }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <Icon name={icon} size={18} style={{ color: "var(--charbon)" }} />
        <h3 style={{ margin: 0, fontSize: 20, color: "var(--charbon)" }}>{title}</h3>
      </div>
      {action &&
      <button onClick={onAction} style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "none", border: "none", cursor: "pointer", fontFamily: "var(--sans)", fontSize: 13, color: "var(--link)" }}>
          {action}<Icon name="arrowR" size={14} />
        </button>
      }
    </div>);

}

function Priorities({ lang, t, onNav }) {
  const D = window.AGENT_DATA;
  const isUrgent = (x) => x.due === D.dateISO; // due today
  const score = (x) => (x.priority === "high" ? 0 : x.priority === "med" ? 1 : 2) + (isUrgent(x) ? -0.5 : 0);
  const top = D.tasks.filter((x) => x.status !== "done").sort((a, b) => score(a) - score(b)).slice(0, 3);
  return (
    <div>
      <SectionHead t={t} icon="flag" title={t("priorities")} action={t("nav_tasks")} onAction={() => onNav && onNav("tasks")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {top.map((task, i) => {
          const p = PRIORITY[task.priority];
          const urgent = isUrgent(task);
          return (
            <div key={task.id} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <span style={{ fontFamily: "var(--serif-display)", fontSize: 30, lineHeight: 0.9, color: "rgba(40,32,28,0.18)", width: 26, flex: "none" }}>{i + 1}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, color: "var(--charbon)", lineHeight: 1.4 }}>{L(task.title, lang)}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                  {urgent && <Pill ink="#c0533f" soft="rgba(192,83,63,0.13)"><Icon name="clock" size={11} />{t("urgent")}</Pill>}
                  <Pill ink={p.ink} soft={`${p.ink}1f`}><Icon name="flag" size={11} />{L(p.label, lang)}</Pill>
                  <span style={{ fontSize: 12, color: "var(--fg-muted)", fontFamily: "var(--mono)" }}>{task.est}</span>
                  <span style={{ fontSize: 12, color: "var(--fg-muted)" }}>· {L(task.project, lang)}</span>
                </div>
              </div>
            </div>);

        })}
      </div>
    </div>);

}

function Habits({ lang, t, onNav, row }) {
  const D = window.AGENT_DATA;
  return (
    <div>
      <SectionHead t={t} icon="habits" title={t("habits_today")} action={t("nav_habits")} onAction={() => onNav && onNav("habits")} />
      <div style={{ display: row ? "flex" : "flex", flexDirection: row ? "row" : "column", flexWrap: row ? "wrap" : "nowrap", gap: row ? 18 : 12 }}>
        {D.habits.map((hb) =>
        <div key={hb.id} style={{ display: "flex", alignItems: "center", gap: 10, minWidth: row ? 150 : "auto" }}>
            <InkRing filled={hb.doneToday} size={26} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, color: hb.doneToday ? "var(--charbon)" : "var(--fg-muted)", lineHeight: 1.2 }}>{L(hb.name, lang)}</div>
              <div style={{ fontSize: 11.5, color: "var(--fg-muted)", fontFamily: "var(--mono)", display: "flex", alignItems: "center", gap: 4, marginTop: 1 }}>
                <Icon name="habits" size={11} style={{ color: "var(--orange-vif)" }} />{hb.streak} {t("days")}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>);

}

function DayLoad({ lang, t }) {
  const D = window.AGENT_DATA;
  const totals = {};
  D.events.forEach((e) => {totals[e.kind] = (totals[e.kind] || 0) + (e.end - e.start);});
  const order = ["meeting", "workshop", "focus", "break", "personal"];
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  return (
    <div>
      <SectionHead t={t} icon="clock" title={t("focus_load")} />
      <div style={{ display: "flex", height: 14, borderRadius: 999, overflow: "hidden", border: "1px solid var(--border)" }}>
        {order.filter((k) => totals[k]).map((k) =>
        <div key={k} title={L(KIND[k].label, lang)} style={{ width: `${totals[k] / sum * 100}%`, background: KIND[k].ink }} />
        )}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px", marginTop: 12 }}>
        {order.filter((k) => totals[k]).map((k) =>
        <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "var(--fg-muted)" }}>
            <span style={{ width: 9, height: 9, borderRadius: 3, background: KIND[k].ink }} />
            {L(KIND[k].label, lang)} <span style={{ fontFamily: "var(--mono)", color: "var(--charbon)" }}>{totals[k].toFixed(1).replace(".0", "")}h</span>
          </div>
        )}
      </div>
    </div>);

}

function Dashboard({ lang, t, onNav, composition }) {
  const card = (children, style) => <Card pad={22} style={style}>{children}</Card>;

  if (composition === "editorial") {
    return (
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "8px 8px 60px" }}>
        <div style={{ marginBottom: 30 }}><Greeting lang={lang} t={t} big /></div>
        <div style={{ marginBottom: 28 }}><NextUp lang={lang} t={t} /></div>
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 26, marginBottom: 28 }}><Priorities lang={lang} t={t} onNav={onNav} /></div>
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 26, marginBottom: 28 }}><Agenda lang={lang} t={t} onNav={onNav} /></div>
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 26, marginBottom: 28 }}><Habits lang={lang} t={t} onNav={onNav} row /></div>
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 26 }}><DayLoad lang={lang} t={t} /></div>
      </div>);

  }

  if (composition === "cards") {
    return (
      <div style={{ padding: "4px 4px 40px" }}>
        <div style={{ marginBottom: 22, display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20, flexWrap: "wrap" }}>
          <Greeting lang={lang} t={t} />
          <div style={{ minWidth: 320, flex: 1, maxWidth: 460 }}><NextUp lang={lang} t={t} /></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18, gridAutoRows: "min-content" }}>
          {card(<Agenda lang={lang} t={t} onNav={onNav} />, { gridColumn: "span 1", gridRow: "span 2" })}
          {card(<Priorities lang={lang} t={t} onNav={onNav} />)}
          {card(<Habits lang={lang} t={t} onNav={onNav} />)}
          {card(<DayLoad lang={lang} t={t} />)}
        </div>
      </div>);

  }

  // default: "timeline" — agenda spine left, side cards right
  return (
    <div style={{ padding: "4px 4px 40px" }}>
      <div style={{ marginBottom: 22 }}><Greeting lang={lang} t={t} /></div>
      <div style={{ marginBottom: 20 }}><NextUp lang={lang} t={t} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1fr)", gap: 18, alignItems: "start" }}>
        {card(<Agenda lang={lang} t={t} onNav={onNav} />)}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {card(<Priorities lang={lang} t={t} onNav={onNav} />)}
          {card(<Habits lang={lang} t={t} onNav={onNav} />)}
          {card(<DayLoad lang={lang} t={t} />)}
        </div>
      </div>
    </div>);

}

Object.assign(window, { Dashboard, SectionHead, NOW_H, Agenda });