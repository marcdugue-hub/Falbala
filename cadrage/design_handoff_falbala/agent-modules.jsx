// agent-modules.jsx — Calendar, Tasks, Habits, Logs, Docs, Routines views.
const { useState: useS, useMemo: useM } = React;

function ModuleHead({ icon, title, sub, right }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, marginBottom: 22, flexWrap: "wrap" }}>
      <div>
        <Eyebrow style={{ marginBottom: 8 }}><Icon name={icon} size={14} style={{ color: "var(--orange-vif)" }} />{title}</Eyebrow>
        <h1 style={{ margin: 0, fontSize: "2.1rem", color: "var(--charbon)" }}>{sub}</h1>
      </div>
      {right}
    </div>);

}

function Segmented({ options, value, onChange }) {
  return (
    <div style={{ display: "inline-flex", background: "rgba(40,32,28,0.05)", borderRadius: 999, padding: 3, gap: 2 }}>
      {options.map((o) =>
      <button key={o.id} onClick={() => onChange(o.id)} style={{
        display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 999, border: "none", cursor: "pointer",
        fontFamily: "var(--sans)", fontSize: 13, fontWeight: 500,
        background: value === o.id ? "var(--bg-card)" : "transparent",
        color: value === o.id ? "var(--charbon)" : "var(--fg-muted)",
        boxShadow: value === o.id ? "var(--shadow-xs)" : "none", transition: "all var(--dur-fast)"
      }}>
          {o.icon && <Icon name={o.icon} size={15} />}{o.label}
        </button>
      )}
    </div>);

}

/* ---------------- CALENDAR ---------------- */
const WEEK_EVENTS = {
  // simplified other-day blocks for the week view (kind, start, end, title)
  Mon: [{ k: "meeting", s: 9, e: 10 }, { k: "focus", s: 11, e: 12.5 }, { k: "workshop", s: 14, e: 16 }],
  Tue: [{ k: "meeting", s: 9, e: 9.5 }, { k: "meeting", s: 10, e: 11 }, { k: "focus", s: 15, e: 17 }],
  Thu: [{ k: "workshop", s: 9.5, e: 11.5 }, { k: "break", s: 12.5, e: 13.5 }, { k: "meeting", s: 16, e: 16.5 }],
  Fri: [{ k: "focus", s: 9, e: 11 }, { k: "meeting", s: 14, e: 14.5 }, { k: "personal", s: 17, e: 18 }],
  Sat: [{ k: "personal", s: 10, e: 11.5 }, { k: "break", s: 13, e: 14 }],
  Sun: [{ k: "personal", s: 11, e: 12 }, { k: "focus", s: 17.5, e: 18.5 }]
};

function WeekendToggle({ on, onChange, lang }) {
  return (
    <button onClick={() => onChange(!on)} style={{
      display: "inline-flex", alignItems: "center", gap: 9, cursor: "pointer",
      padding: "6px 13px", borderRadius: 999, border: `1px solid ${on ? "rgba(233,114,45,0.28)" : "var(--border)"}`,
      background: on ? "rgba(233,114,45,0.12)" : "var(--bg-card)",
      color: on ? "var(--orange-vif)" : "var(--fg-muted)",
      fontFamily: "var(--sans)", fontSize: 13, fontWeight: 500, transition: "all var(--dur-fast)"
    }}>
      <span style={{ position: "relative", width: 30, height: 17, borderRadius: 999, flex: "none", background: on ? "var(--orange-vif)" : "rgba(40,32,28,0.18)", transition: "background var(--dur-fast)" }}>
        <span style={{ position: "absolute", top: 2, left: on ? 15 : 2, width: 13, height: 13, borderRadius: "50%", background: "#fff", transition: "left var(--dur-fast) var(--ease-soft)" }} />
      </span>
      {t_weekend(lang)}
    </button>);

}
function t_weekend(lang) {return lang === "fr" ? "Week-end" : "Weekend";}

function Calendar({ lang, t }) {
  const D = window.AGENT_DATA;
  const [mode, setMode] = useS("day");
  const [showWeekend, setShowWeekend] = useS(false);
  const dayStart = 7,dayEnd = 20,pxH = 112;
  const hours = [];for (let h = dayStart; h <= dayEnd; h++) hours.push(h);

  const DayGrid = ({ events, dim, showLabels = true }) =>
  <div style={{ position: "relative", height: (dayEnd - dayStart) * pxH }}>
      {hours.map((h) =>
    <div key={h} style={{ position: "absolute", top: (h - dayStart) * pxH, left: 0, right: 0, height: 1, background: "var(--border)" }}>
          {showLabels && <span style={{ position: "absolute", top: -8, left: -52, width: 44, textAlign: "right", fontFamily: "var(--mono)", fontSize: 11.5, color: "var(--fg-muted)" }}>{fmtHour(h)}</span>}
        </div>
    )}
      {!dim && NOW_H >= dayStart && NOW_H <= dayEnd &&
    <div style={{ position: "absolute", top: (NOW_H - dayStart) * pxH, left: 0, right: 0, height: 2, background: "var(--orange-vif)", zIndex: 5 }}>
          <span style={{ position: "absolute", left: -6, top: -4, width: 9, height: 9, borderRadius: "50%", background: "var(--orange-vif)" }} />
        </div>
    }
      {events.map((e) => {
      const k = KIND[e.kind || e.k];
      const top = ((e.start ?? e.s) - dayStart) * pxH;
      const ht = ((e.end ?? e.e) - (e.start ?? e.s)) * pxH;
      const short = ht < 56;
      return (
        <div key={e.id || `${e.s}`} style={{
          position: "absolute", top: top + 2, height: ht - 4, left: 6, right: 8,
          background: k.soft, borderLeft: `3px solid ${k.ink}`, borderRadius: 8,
          padding: short ? "3px 9px" : "7px 10px", overflow: "hidden",
          display: "flex", flexDirection: "column", justifyContent: short ? "center" : "flex-start"
        }}>
            <div style={{ fontFamily: "var(--serif-display)", fontSize: ht > 70 ? 16 : 14, color: "var(--charbon)", lineHeight: 1.12, whiteSpace: short ? "nowrap" : "normal", overflow: "hidden", textOverflow: "ellipsis" }}>
              {e.title ? L(e.title, lang) : L(k.label, lang)}
            </div>
            {ht > 56 && <div style={{ fontSize: 11.5, color: "var(--fg-muted)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{fmtHour(e.start ?? e.s)}–{fmtHour(e.end ?? e.e)}{e.where ? ` · ${L(e.where, lang)}` : ""}</div>}
          </div>);

    })}
    </div>;


  return (
    <div>
      <ModuleHead icon="calendar" title={t("nav_calendar")} sub={L(D.dateLabel, lang)}
      right={
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            {mode === "week" && <WeekendToggle on={showWeekend} onChange={setShowWeekend} lang={lang} />}
            <Segmented value={mode} onChange={setMode} options={[
        { id: "day", label: t("cal_day"), icon: "today" },
        { id: "week", label: t("cal_week"), icon: "board" },
        { id: "agenda", label: t("cal_agenda"), icon: "list" }]
        } />
          </div>
      } />
      {mode === "day" &&
      <Card pad={0} style={{ padding: "20px 20px 20px 60px" }}><DayGrid events={D.events} /></Card>
      }
      {mode === "week" &&
      <Card pad={0} style={{ padding: "16px 16px 16px 58px", overflowX: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${showWeekend ? 7 : 5}, minmax(${showWeekend ? 112 : 150}px, 1fr))`, gap: 10 }}>
            {(showWeekend ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["Mon", "Tue", "Wed", "Thu", "Fri"]).map((d, i) => {
            const labels = L(D.weekDays, lang);
            const isToday = d === "Wed";
            const isWeekend = d === "Sat" || d === "Sun";
            const evs = d === "Wed" ? D.events : WEEK_EVENTS[d] || [];
            return (
              <div key={d}>
                  <div style={{ textAlign: "center", marginBottom: 8 }}>
                    <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: isWeekend ? "var(--gris-neutre)" : "var(--fg-muted)", textTransform: "uppercase" }}>{labels[i]}</div>
                    <div style={{ fontFamily: "var(--serif-display)", fontSize: 22, color: isToday ? "var(--orange-vif)" : isWeekend ? "var(--gris-chaud)" : "var(--charbon)", lineHeight: 1 }}>{8 + i}</div>
                  </div>
                  <DayGrid events={evs} dim={!isToday} showLabels={i === 0} />
                </div>);

          })}
          </div>
        </Card>
      }
      {mode === "agenda" &&
      <Card><Agenda lang={lang} t={t} /></Card>
      }
    </div>);

}

/* ---------------- TASKS ---------------- */
const COLS = [
{ id: "todo", key: "col_todo" }, { id: "doing", key: "col_doing" },
{ id: "review", key: "col_review" }, { id: "done", key: "col_done" }];

function Grip({ active }) {
  return (
    <div title="Glisser-déposer" style={{ display: "grid", gridTemplateColumns: "repeat(2, 3px)", gap: 3, padding: 2, cursor: "grab" }}>
      {Array.from({ length: 6 }).map((_, i) => <span key={i} style={{ width: 3, height: 3, borderRadius: "50%", background: active ? "var(--orange-vif)" : "var(--gris-neutre)" }} />)}
    </div>);

}

const MONTHS = {
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
};
function dueInfo(due, lang, t) {
  if (!due) return null;
  const d = new Date(due + "T00:00:00");
  const t0 = new Date(window.AGENT_DATA.dateISO + "T00:00:00");
  const days = Math.round((d - t0) / 86400000);
  let text;
  if (days === 0) text = t("today_word");else
  if (days === 1) text = t("tomorrow_word");else
  if (days === -1) text = t("yesterday_word");else
  text = `${d.getDate()} ${(MONTHS[lang] || MONTHS.en)[d.getMonth()]}`;
  return { text, urgent: days <= 0 };
}

function AssignControl({ task, team, onAssign, t }) {
  const [open, setOpen] = useS(false);
  const row = (key, label, initials, active, onClick) => {
    return (
      <button key={key} onClick={(e) => {e.stopPropagation();onClick();setOpen(false);}}
      style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", cursor: "pointer", padding: "7px 9px", borderRadius: 7, border: "none",
        background: active ? "rgba(233,114,45,0.10)" : "transparent", color: "var(--charbon)", fontFamily: "var(--sans)", fontSize: 13.5, textAlign: "left" }}
      onMouseEnter={(e) => {if (!active) e.currentTarget.style.background = "rgba(40,32,28,0.05)";}}
      onMouseLeave={(e) => {if (!active) e.currentTarget.style.background = "transparent";}}>
        <span style={{ flex: "none", width: 22, height: 22, borderRadius: "50%", background: initials ? "var(--charbon)" : "rgba(40,32,28,0.10)", color: initials ? "var(--creme)" : "var(--gris-chaud)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--serif-display)", fontSize: 12 }}>{initials || "—"}</span>
        {label}{active && <Icon name="check" size={13} style={{ marginLeft: "auto", color: "var(--orange-vif)" }} />}
      </button>);

  };
  return (
    <div style={{ position: "relative" }}>
      <button onClick={(e) => {e.stopPropagation();setOpen((o) => !o);}} title={t("assign_to")}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, borderRadius: 7, cursor: "pointer",
        border: "1px solid var(--border)", background: task.assignee ? "var(--charbon)" : "var(--bg-card)", color: task.assignee ? "var(--creme)" : "var(--fg-muted)", padding: 0, fontFamily: "var(--serif-display)", fontSize: 12 }}>
        {task.assignee ? task.assignee.trim()[0].toUpperCase() : <Icon name="person" size={14} />}
      </button>
      {open &&
      <>
          <div onClick={(e) => {e.stopPropagation();setOpen(false);}} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
          <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", zIndex: 41, top: "calc(100% + 6px)", right: 0, minWidth: 168, background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--r-sm)", boxShadow: "var(--shadow-lg)", padding: 5 }}>
            <div style={{ fontFamily: "var(--mono)", fontSize: 10.5, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--fg-muted)", padding: "5px 9px 6px" }}>{t("assign_to")}</div>
            {team.map((m) => row(m.name, m.name, m.initials, task.assignee === m.name, () => onAssign(task.id, m.name)))}
            {task.assignee && <>
              <div style={{ height: 1, background: "var(--border)", margin: "4px 0" }} />
              {row("__me", t("assign_me"), "", false, () => onAssign(task.id, null))}
            </>}
          </div>
        </>
      }
    </div>);

}

function TaskCard({ task, lang, t, onMove, board, onDragStart, onDragEnd, dragging, onAssign }) {
  const p = PRIORITY[task.priority];
  const idx = COLS.findIndex((c) => c.id === task.status);
  const team = window.AGENT_DATA.team || [];
  const due = dueInfo(task.due, lang, t);
  const assigned = !!task.assignee;
  return (
    <div
      draggable={board || undefined}
      onDragStart={board ? (e) => {e.dataTransfer.effectAllowed = "move";e.dataTransfer.setData("text/plain", task.id);onDragStart && onDragStart(task.id);} : undefined}
      onDragEnd={board ? () => onDragEnd && onDragEnd() : undefined}
      style={{ background: assigned ? "var(--lin)" : "var(--bg-card)", border: `1px solid ${dragging ? "var(--orange-vif)" : assigned ? "rgba(40,32,28,0.18)" : "var(--border)"}`, borderRadius: "var(--r-sm)", padding: "11px 13px", boxShadow: dragging ? "var(--shadow-md)" : assigned ? "none" : "var(--shadow-xs)", marginBottom: board ? 10 : 0, cursor: board ? "grab" : "default", opacity: dragging ? 0.45 : 1, transition: "box-shadow var(--dur-fast), border-color var(--dur-fast), opacity var(--dur-fast)" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 9 }}>
        <button onClick={() => onMove(task.id, task.status === "done" ? "todo" : "done")} style={{ marginTop: 1, flex: "none", width: 20, height: 20, borderRadius: 6, border: `1.6px solid ${task.status === "done" ? "var(--orange-vif)" : "var(--border-strong)"}`, background: task.status === "done" ? "var(--orange-vif)" : "transparent", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", padding: 0 }}>
          {task.status === "done" && <Icon name="check" size={12} />}
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, color: "var(--charbon)", lineHeight: 1.4, textDecoration: task.status === "done" ? "line-through" : "none", opacity: task.status === "done" ? 0.55 : 1 }}>{L(task.title, lang)}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 7, flexWrap: "wrap" }}>
            <Pill ink={p.ink} soft={`${p.ink}1f`}><Icon name="flag" size={10} />{L(p.label, lang)}</Pill>
            {due && <Pill ink={due.urgent ? "#c0533f" : "var(--gris-chaud)"} soft={due.urgent ? "rgba(192,83,63,0.13)" : "rgba(40,32,28,0.05)"}><Icon name="calendar" size={10} />{due.text}</Pill>}
            <Pill>{L(task.project, lang)}</Pill>
            <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--fg-muted)" }}>{task.est}</span>
            {assigned && <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--charbon)" }}>
              <span style={{ flex: "none", width: 18, height: 18, borderRadius: "50%", background: "var(--charbon)", color: "var(--creme)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--serif-display)", fontSize: 11 }}>{task.assignee.trim()[0].toUpperCase()}</span>
              {task.assignee}
            </span>}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flex: "none" }}>
          <AssignControl task={task} team={team} onAssign={onAssign} t={t} />
          {board && <>
            <Grip active={dragging} />
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <button disabled={idx === 0} onClick={() => onMove(task.id, COLS[idx - 1].id)} style={mvBtn(idx === 0)}><Icon name="chevL" size={14} /></button>
              <button disabled={idx === COLS.length - 1} onClick={() => onMove(task.id, COLS[idx + 1].id)} style={mvBtn(idx === COLS.length - 1)}><Icon name="chevR" size={14} /></button>
            </div>
          </>}
        </div>
      </div>
    </div>);

}
const mvBtn = (dis) => ({ width: 22, height: 18, border: "none", background: "transparent", cursor: dis ? "default" : "pointer", color: dis ? "var(--border-strong)" : "var(--fg-muted)", padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" });

function Tasks({ lang, t }) {
  const [view, setView] = useS("board");
  const [tasks, setTasks] = useS(() => window.AGENT_DATA.tasks.map((x) => ({ ...x })));
  const [dragId, setDragId] = useS(null);
  const [overCol, setOverCol] = useS(null);
  const move = (id, status) => setTasks((ts) => ts.map((x) => x.id === id ? { ...x, status } : x));
  const assign = (id, name) => setTasks((ts) => ts.map((x) => x.id === id ? { ...x, assignee: name || undefined } : x));
  const dragged = tasks.find((x) => x.id === dragId);

  return (
    <div>
      <ModuleHead icon="tasks" title={t("nav_tasks")} sub={L({ fr: "Ce qui compte", en: "What matters" }, lang)}
      right={<div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Segmented value={view} onChange={setView} options={[
        { id: "list", label: t("view_list"), icon: "list" }, { id: "board", label: t("view_board"), icon: "board" }]} />
          <Button kind="primary" icon="plus">{t("add_task")}</Button>
        </div>} />

      {view === "board" ?
      <>
          {dragId &&
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, fontFamily: "var(--mono)", fontSize: 12, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--orange-vif)" }}>
              <Icon name="arrowR" size={14} />{lang === "fr" ? "Déposez la carte dans une colonne" : "Drop the card into a column"}
            </div>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(220px, 1fr))", gap: 14, overflowX: "auto" }}>
            {COLS.map((c) => {
            const items = tasks.filter((x) => x.status === c.id);
            const isTarget = overCol === c.id && dragId;
            const canDrop = dragId && dragged && dragged.status !== c.id;
            return (
              <div key={c.id}
              onDragOver={(e) => {if (dragId) {e.preventDefault();e.dataTransfer.dropEffect = "move";if (overCol !== c.id) setOverCol(c.id);}}}
              onDragLeave={(e) => {if (!e.currentTarget.contains(e.relatedTarget)) setOverCol((o) => o === c.id ? null : o);}}
              onDrop={(e) => {e.preventDefault();if (dragId && dragged && dragged.status !== c.id) move(dragId, c.id);setOverCol(null);setDragId(null);}}
              style={{
                background: isTarget ? "rgba(233,114,45,0.08)" : "rgba(40,32,28,0.03)",
                borderRadius: "var(--r-md)", padding: 12, minHeight: 200,
                border: dragId ? `1.5px dashed ${isTarget ? "var(--orange-vif)" : "var(--border-strong)"}` : "1.5px solid transparent",
                transition: "background var(--dur-fast) var(--ease-soft), border-color var(--dur-fast)"
              }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, padding: "0 2px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.id === "done" ? "var(--orange-vif)" : c.id === "doing" ? "var(--ciel-profond)" : "var(--gris-chaud)" }} />
                      <span style={{ fontFamily: "var(--sans)", fontWeight: 500, fontSize: 13.5, color: "var(--charbon)" }}>{t(c.key)}</span>
                    </div>
                    <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--fg-muted)" }}>{items.length}</span>
                  </div>
                  {isTarget && canDrop &&
                <div style={{ height: 38, marginBottom: 10, borderRadius: "var(--r-sm)", border: "1.5px dashed var(--orange-vif)", background: "rgba(233,114,45,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono)", fontSize: 11.5, color: "var(--orange-vif)", letterSpacing: ".04em" }}>
                      {lang === "fr" ? "Déposer ici" : "Drop here"}
                    </div>}
                  {items.map((task) => <TaskCard key={task.id} task={task} lang={lang} t={t} onMove={move} onAssign={assign} board onDragStart={setDragId} onDragEnd={() => {setDragId(null);setOverCol(null);}} dragging={dragId === task.id} />)}
                  {!items.length && !isTarget &&
                <div style={{ height: 38, borderRadius: "var(--r-sm)", border: "1.5px dashed var(--border)", opacity: dragId ? 1 : 0.5, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono)", fontSize: 11, color: "var(--fg-muted)" }}>
                      {dragId ? lang === "fr" ? "Déposer ici" : "Drop here" : "—"}
                    </div>}
                </div>);

          })}
          </div>
        </> :

      <Card pad={8}>
          {COLS.filter((c) => c.id !== "done").concat(COLS.filter((c) => c.id === "done")).map((c) => {
          const items = tasks.filter((x) => x.status === c.id);
          if (!items.length) return null;
          return (
            <div key={c.id} style={{ marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px 6px" }}>
                  <span style={{ fontFamily: "var(--mono)", fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--fg-muted)" }}>{t(c.key)}</span>
                  <span style={{ flex: 1, height: 1, background: "var(--border)" }} />
                  <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--fg-muted)" }}>{items.length}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "0 6px" }}>
                  {items.map((task) => <div key={task.id} style={{ padding: "0 6px" }}><TaskCard task={task} lang={lang} t={t} onMove={move} onAssign={assign} /></div>)}
                </div>
              </div>);

        })}
        </Card>
      }
    </div>);

}

/* ---------------- HABITS ---------------- */
function HabitsView({ lang, t }) {
  const D = window.AGENT_DATA;
  const [habits, setHabits] = useS(() => D.habits.map((x) => ({ ...x })));
  const [adding, setAdding] = useS(false);
  const [name, setName] = useS("");
  const [unit, setUnit] = useS("");
  const labels = L(D.weekDays, lang);
  const toggle = (id) => setHabits((hs) => hs.map((h) => h.id === id ? { ...h, doneToday: !h.doneToday, streak: h.doneToday ? h.streak - 1 : h.streak + 1 } : h));
  const addHabit = () => {
    const nm = name.trim();
    if (!nm) return;
    setHabits((hs) => [...hs, { id: "h" + Date.now(), name: nm, unit: unit.trim() || (lang === "fr" ? "chaque jour" : "daily"), week: [0, 0, 0, 0, 0, 0, 0], doneToday: false, streak: 0 }]);
    setName(""); setUnit(""); setAdding(false);
  };
  const cancelAdd = () => { setName(""); setUnit(""); setAdding(false); };
  const inputStyle = { border: "1px solid var(--border)", borderRadius: "var(--r-sm)", padding: "9px 12px", fontFamily: "var(--sans)", fontSize: 15, color: "var(--charbon)", background: "var(--bg-card)", outline: "none" };
  return (
    <div>
      <ModuleHead icon="habits" title={t("nav_habits")} sub={L({ fr: "Ce qui me tient", en: "What holds me" }, lang)}
        right={<Button kind="primary" icon="plus" onClick={() => setAdding(true)}>{t("new_habit")}</Button>} />
      <Card pad={0}>
        {adding &&
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 22px", borderBottom: habits.length ? "1px solid var(--border)" : "none", background: "rgba(233,114,45,0.05)", flexWrap: "wrap" }}>
          <InkRing filled={false} size={30} />
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={t("habit_name_ph")}
            onKeyDown={(e) => { if (e.key === "Enter") addHabit(); if (e.key === "Escape") cancelAdd(); }}
            style={{ ...inputStyle, flex: 1, minWidth: 180 }} />
          <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder={t("habit_unit_ph")}
            onKeyDown={(e) => { if (e.key === "Enter") addHabit(); if (e.key === "Escape") cancelAdd(); }}
            style={{ ...inputStyle, width: 150 }} />
          <Button kind="primary" onClick={addHabit}>{t("btn_add")}</Button>
          <button onClick={cancelAdd} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "var(--sans)", fontSize: 13.5, color: "var(--fg-muted)" }}>{t("btn_cancel")}</button>
        </div>}
        {habits.map((h, i) =>
        <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 22px", borderBottom: i < habits.length - 1 ? "1px solid var(--border)" : "none" }}>
            <button onClick={() => toggle(h.id)} style={{ border: "none", background: "transparent", cursor: "pointer", padding: 0 }}><InkRing filled={h.doneToday} size={30} /></button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "var(--serif-display)", fontSize: 19, color: "var(--charbon)", lineHeight: 1.1 }}>{L(h.name, lang)}</div>
              <div style={{ fontSize: 12.5, color: "var(--fg-muted)", marginTop: 2 }}>{h.unit}</div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {h.week.map((d, j) =>
            <div key={j} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--fg-muted)" }}>{labels[j]}</span>
                  <span style={{ width: 16, height: 16, borderRadius: 5, background: d ? "var(--orange-vif)" : "rgba(40,32,28,0.07)", border: d ? "none" : "1px solid var(--border)" }} />
                </div>
            )}
            </div>
            <div style={{ textAlign: "right", minWidth: 64 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 4, fontFamily: "var(--serif-display)", fontSize: 26, color: "var(--charbon)" }}>
                <Icon name="habits" size={18} style={{ color: "var(--orange-vif)" }} />{h.streak}
              </div>
              <div style={{ fontFamily: "var(--mono)", fontSize: 10.5, color: "var(--fg-muted)", textTransform: "uppercase", letterSpacing: ".08em" }}>{t("streak")}</div>
            </div>
          </div>
        )}
      </Card>
    </div>);

}

/* ---------------- LOGS ---------------- */
const MOOD = { focused: "#E9722D", tired: "#7a6e65", curious: "#4aadcc", calm: "#7d9a3e" };
const MOOD_ORDER = ["focused", "curious", "calm", "tired"]; // orange, bleu, vert, charbon
function Logs({ lang, t }) {
  const D = window.AGENT_DATA;
  const [logs, setLogs] = useS(() => D.logs.map((x) => ({ ...x })));
  const addEntry = (mood) => {
    setLogs((ls) => [{
      id: "l" + Date.now(), date: D.dateISO, time: fmtHour(NOW_H),
      title: { fr: t("new_entry_title"), en: t("new_entry_title") }, mood, tags: [], draft: true,
      body: { fr: t("new_entry_body"), en: t("new_entry_body") },
    }, ...ls]);
  };
  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <ModuleHead icon="journal" title={t("logs_title")} sub={L({ fr: "Au fil des jours", en: "Day by day" }, lang)}
      right={
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <span style={{ fontFamily: "var(--mono)", fontSize: 11, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--fg-muted)" }}>{t("add_entry")}</span>
          <div style={{ display: "flex", gap: 8 }}>
            {MOOD_ORDER.map((mood) =>
            <button key={mood} onClick={() => addEntry(mood)} title={t("mood_" + mood)} aria-label={`${t("add_entry")} — ${t("mood_" + mood)}`}
              style={{ width: 34, height: 34, borderRadius: "50%", border: "none", cursor: "pointer", background: MOOD[mood], color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow-xs)", transition: "transform var(--dur-fast) var(--ease-soft)" }}
              onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-1px)"}
              onMouseLeave={(e) => e.currentTarget.style.transform = "none"}>
              <Icon name="plus" size={16} />
            </button>
            )}
          </div>
        </div>
      } />
      <p style={{ color: "var(--fg-muted)", marginTop: -10, marginBottom: 24 }}>{t("logs_sub")}</p>

      <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--r-md)", padding: "16px 18px", marginBottom: 26, display: "flex", gap: 12, alignItems: "flex-start" }}>
        <Mascotte size={34} />
        <div style={{ flex: 1 }}>
          <div style={{ fontStyle: "italic", fontFamily: "var(--serif-display)", fontSize: 18, color: "var(--charbon)" }}>
            {L({ fr: "Comment s'est passé l'atelier ? J'en fais une entrée si vous me dictez trois lignes.", en: "How did the workshop go? I'll draft an entry if you dictate three lines." }, lang)}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {logs.map((e) =>
        <div key={e.id} style={{ display: "flex", gap: 16 }}>
            <div style={{ flex: "none", width: 56, textAlign: "right", paddingTop: 2 }}>
              <div style={{ fontFamily: "var(--serif-display)", fontSize: 24, color: "var(--charbon)", lineHeight: 1 }}>{e.date.slice(8)}</div>
              <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--fg-muted)" }}>{e.time}</div>
            </div>
            <div style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ width: 11, height: 11, borderRadius: "50%", background: MOOD[e.mood], marginTop: 5 }} />
              <span style={{ width: 2, flex: 1, background: "var(--border)", marginTop: 3 }} />
            </div>
            <div style={{ flex: 1, paddingBottom: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 5 }}>
                <h3 style={{ margin: 0, fontSize: 19, color: "var(--charbon)" }}>{L(e.title, lang)}</h3>
                {e.draft && <Pill ink="var(--orange-vif)" soft="rgba(233,114,45,0.12)">{t("draft")}</Pill>}
              </div>
              <p style={{ margin: "0 0 8px", color: "var(--fg)", fontSize: 14.5, lineHeight: 1.65 }}>{L(e.body, lang)}</p>
              <div style={{ display: "flex", gap: 6 }}>{e.tags.map((tag) => <Pill key={tag}>#{tag}</Pill>)}</div>
            </div>
          </div>
        )}
      </div>
    </div>);

}

/* ---------------- DOCS (semantic search) ---------------- */
const DOC_ICON = { pdf: "docs", doc: "journal", note: "journal", image: "pin", folder: "folder" };
function Docs({ lang, t }) {
  const D = window.AGENT_DATA;
  const [q, setQ] = useS("");
  const [docs, setDocs] = useS(() => D.docs.map((x) => ({ ...x })));
  const fileRef = React.useRef(null);
  const dirRef = React.useRef(null);
  const typeFor = (name) => /\.pdf$/i.test(name) ? "pdf" : /\.(png|jpe?g|gif|webp|svg)$/i.test(name) ? "image" : /\.(docx?|txt|md|rtf|pages)$/i.test(name) ? "doc" : "note";
  const addFiles = (fileList) => {
    const arr = Array.from(fileList || []);
    if (!arr.length) return;
    const items = arr.slice(0, 12).map((f, i) => ({
      id: "u" + Date.now() + i, title: f.name, type: typeFor(f.name),
      date: D.dateISO, words: 0, tags: [lang === "fr" ? "ajouté" : "added"],
      snippet: { fr: t("doc_added"), en: t("doc_added") },
    }));
    setDocs((ds) => [...items, ...ds]);
  };
  const addDir = (fileList) => {
    const arr = Array.from(fileList || []);
    if (!arr.length) return;
    const folder = (arr[0].webkitRelativePath || "dossier").split("/")[0];
    setDocs((ds) => [{
      id: "d" + Date.now(), title: folder, type: "folder",
      date: D.dateISO, words: 0, tags: [lang === "fr" ? "répertoire" : "folder"],
      snippet: { fr: `${arr.length} fichiers · ${t("doc_added")}`, en: `${arr.length} files · ${t("doc_added")}` },
    }, ...ds]);
  };
  const darkToolBtn = { display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "9px 15px", borderRadius: "var(--r-pill)", fontFamily: "var(--sans)", fontSize: 13.5, fontWeight: 500, background: "rgba(247,237,225,0.08)", color: "var(--creme)", border: "1px solid var(--border-dark)", transition: "background var(--dur-fast)" };
  const scored = useM(() => {
    if (!q.trim()) return null;
    const STOP = ["sur", "les", "des", "une", "mon", "mes", "dans", "pour", "the", "and", "notes", "note", "about", "avec", "quoi"];
    const ql = q.toLowerCase();
    const terms = ql.split(/\s+/).filter((w) => w.length > 1 && !STOP.includes(w));
    // concept graph — pulls in semantically-near docs (by tag) so it's not pure keyword
    const RELATED = {
      gouvernance: ["cadre", "manifeste", "agent", "cap", "veille"], governance: ["cadre", "manifeste", "agent", "cap", "veille"],
      ia: ["agent", "veille", "cap", "manifeste"], ai: ["agent", "veille", "cap", "manifeste"],
      agent: ["agent", "veille", "gouvernance"], agentique: ["agent", "veille"],
      manifeste: ["cap", "manifeste", "dessin", "atelier"], manifesto: ["cap", "manifeste", "dessin", "atelier"],
      orano: ["orano", "admin", "atelier"], atelier: ["atelier", "bilan", "orano"], workshop: ["atelier", "bilan", "orano"],
      léa: ["équipe"], lea: ["équipe"], cap: ["cap", "manifeste"], veille: ["veille", "agent"]
    };
    const score = (d) => {
      const title = L(d.title, lang).toLowerCase();
      const body = (L(d.snippet, lang) + " " + d.tags.join(" ")).toLowerCase();
      let s = 0.12,related = false;
      terms.forEach((tm) => {
        if (title.includes(tm)) s += 0.27;else
        if (body.includes(tm)) s += 0.13;
        const rel = RELATED[tm];
        if (rel && rel.some((tag) => d.tags.includes(tag))) {s += 0.14;related = true;}
      });
      s += (parseInt(d.id.slice(1), 10) * 7 % 9 - 4) * 0.009; // stable jitter
      return { s: Math.max(0.05, Math.min(0.96, s)), related };
    };
    return docs.map((d) => ({ d, ...score(d) })).
    filter((x) => x.s > 0.3).
    sort((a, b) => b.s - a.s).slice(0, 6);
  }, [q, lang, docs]);

  return (
    <div style={{ maxWidth: 820, margin: "0 auto" }}>
      <ModuleHead icon="docs" title={t("docs_title")} sub={L({ fr: "Tout retrouver", en: "Find anything" }, lang)} />
      <p style={{ color: "var(--fg-muted)", marginTop: -10, marginBottom: 18 }}>{t("docs_sub")}</p>

      <div style={{ background: "var(--charbon)", borderRadius: "var(--r-lg)", padding: 14, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(247,237,225,0.08)", border: "1px solid var(--border-dark)", borderRadius: "var(--r-pill)", padding: "11px 16px" }}>
          <Icon name="search" size={20} style={{ color: "var(--bleu-ciel)" }} />
          <input className="docs-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search_ph")} style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontFamily: "var(--sans)", fontSize: 15.5, color: "var(--creme)" }} />
          {q && <IconBtn name="close" size={16} onClick={() => setQ("")} style={{ color: "var(--fg-on-dark-muted)" }} />}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <button onClick={() => fileRef.current && fileRef.current.click()} style={darkToolBtn}
            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(247,237,225,0.15)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "rgba(247,237,225,0.08)"}>
            <Icon name="fileplus" size={16} />{t("add_file")}
          </button>
          <button onClick={() => dirRef.current && dirRef.current.click()} style={darkToolBtn}
            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(247,237,225,0.15)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "rgba(247,237,225,0.08)"}>
            <Icon name="folder" size={16} />{t("add_dir")}
          </button>
          <input ref={fileRef} type="file" multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} style={{ display: "none" }} />
          <input ref={dirRef} type="file" webkitdirectory="" directory="" multiple onChange={(e) => { addDir(e.target.files); e.target.value = ""; }} style={{ display: "none" }} />
        </div>
      </div>

      {scored && <div style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--fg-muted)", marginBottom: 12, textTransform: "uppercase", letterSpacing: ".08em" }}>{t("results_for")} « {q} »</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {(scored ? scored.map((x) => x.d) : docs).map((d, i) => {
          const rel = scored ? scored[i].s : null;
          const isRelated = scored ? scored[i].related : false;
          return (
            <Card key={d.id} hover pad={16} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ flex: "none", width: 40, height: 40, borderRadius: 10, background: "rgba(40,32,28,0.05)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--charbon)" }}>
                <Icon name={DOC_ICON[d.type] || "docs"} size={20} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                  <h3 style={{ margin: 0, fontSize: 18, color: "var(--charbon)" }}>{L(d.title, lang)}</h3>
                  {rel != null &&
                  <span style={{ flex: "none", display: "flex", alignItems: "center", gap: 6 }}>
                      {isRelated && rel < 0.7 && <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--ciel-profond)", letterSpacing: ".04em" }}>{L({ fr: "proche", en: "near" }, lang)}</span>}
                      <span style={{ width: 56, height: 5, borderRadius: 3, background: "rgba(40,32,28,0.08)", overflow: "hidden", display: "inline-block" }}>
                        <span style={{ display: "block", height: "100%", width: `${rel * 100}%`, background: "var(--orange-vif)" }} />
                      </span>
                      <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--fg-muted)" }}>{Math.round(rel * 100)}%</span>
                    </span>
                  }
                </div>
                <p style={{ margin: "5px 0 9px", color: "var(--fg-muted)", fontSize: 13.5, lineHeight: 1.55 }}>{L(d.snippet, lang)}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--fg-muted)", textTransform: "uppercase" }}>{d.type}</span>
                  <span style={{ color: "var(--border-strong)" }}>·</span>
                  <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--fg-muted)" }}>{d.date}</span>
                  {d.tags.map((tag) => <Pill key={tag}>#{tag}</Pill>)}
                </div>
              </div>
            </Card>);

        })}
      </div>
    </div>);

}

/* ---------------- ROUTINES ---------------- */
function Routines({ lang, t }) {
  const D = window.AGENT_DATA;
  const [autos, setAutos] = useS(() => D.automations.map((x) => ({ ...x })));
  const [awake, setAwake] = useS(false);
  const toggle = (id) => setAutos((a) => a.map((x) => x.id === id ? { ...x, active: !x.active } : x));
  return (
    <div style={{ maxWidth: 880, margin: "0 auto" }}>
      <ModuleHead icon="routines" title={t("nav_autos")} sub={L({ fr: "Ce qui tourne pour moi", en: "What runs for me" }, lang)}
      right={
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <button onClick={() => setAwake((a) => !a)} title={t("keep_awake_sub")} style={{
          display: "inline-flex", alignItems: "center", gap: 9, cursor: "pointer",
          padding: "6px 13px", borderRadius: 999,
          border: `1px solid ${awake ? "rgba(233,114,45,0.28)" : "var(--border)"}`,
          background: awake ? "rgba(233,114,45,0.12)" : "var(--bg-card)",
          color: awake ? "var(--orange-vif)" : "var(--fg-muted)",
          fontFamily: "var(--sans)", fontSize: 13, fontWeight: 500, transition: "all var(--dur-fast)"
        }}>
              <span style={{ position: "relative", width: 30, height: 17, borderRadius: 999, flex: "none", background: awake ? "var(--orange-vif)" : "rgba(40,32,28,0.18)", transition: "background var(--dur-fast)" }}>
                <span style={{ position: "absolute", top: 2, left: awake ? 15 : 2, width: 13, height: 13, borderRadius: "50%", background: "#fff", transition: "left var(--dur-fast) var(--ease-soft)" }} />
              </span>
              {t("keep_awake")}
            </button>
            <Button kind="primary" icon="plus">{t("new_routine")}</Button>
          </div>
      } />
      <p style={{ color: "var(--fg-muted)", marginTop: -10, marginBottom: 24 }}>{t("autos_sub")}</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 16 }}>
        {autos.map((a) =>
        <Card key={a.id} pad={18} style={{ display: "flex", flexDirection: "column", gap: 12, opacity: a.active ? 1 : 0.72 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon name="routines" size={18} style={{ color: a.active ? "var(--orange-vif)" : "var(--gris-chaud)" }} />
                  <h3 style={{ margin: 0, fontSize: 19, color: "var(--charbon)" }}>{L(a.title, lang)}</h3>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, fontFamily: "var(--mono)", fontSize: 12, color: "var(--fg-muted)" }}>
                  <Icon name="clock" size={13} />{L(a.schedule, lang)}
                </div>
              </div>
              <button onClick={() => toggle(a.id)} title={a.active ? t("active") : t("paused")} style={{
              flex: "none", width: 44, height: 26, borderRadius: 999, border: "none", cursor: "pointer", position: "relative",
              background: a.active ? "var(--orange-vif)" : "rgba(40,32,28,0.16)", transition: "background var(--dur-fast)"
            }}>
                <span style={{ position: "absolute", top: 3, left: a.active ? 21 : 3, width: 20, height: 20, borderRadius: "50%", background: "#fff", transition: "left var(--dur-fast) var(--ease-soft)", boxShadow: "var(--shadow-xs)" }} />
              </button>
            </div>

            <div style={{ background: "rgba(40,32,28,0.04)", borderRadius: "var(--r-sm)", padding: "11px 13px", borderLeft: "3px solid var(--bleu-ciel)" }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: 10.5, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--fg-muted)", marginBottom: 5 }}>prompt</div>
              <div style={{ fontSize: 13.5, color: "var(--charbon)", lineHeight: 1.5, fontStyle: "italic" }}>« {L(a.prompt, lang)} »</div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontFamily: "var(--mono)", fontSize: 10.5, textTransform: "uppercase", letterSpacing: ".06em", color: "var(--fg-muted)" }}>{t("uses_tools")}</span>
                {a.tools.map((tool) => <Pill key={tool} ink="var(--ciel-profond)" soft="rgba(74,173,204,0.12)"><Icon name="sparkle" size={10} />{tool}</Pill>)}
              </div>
              <div style={{ fontSize: 12, color: "var(--fg-muted)" }}>{t("next_run")} <span style={{ color: "var(--charbon)" }}>{L(a.next, lang)}</span></div>
            </div>
          </Card>
        )}
      </div>
    </div>);

}

Object.assign(window, { Calendar, Tasks, HabitsView, Logs, Docs, Routines, Segmented, ModuleHead });