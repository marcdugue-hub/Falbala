// agent-panel.jsx — persistent agent chat side-panel. Exposes window.AgentPanel
const { useState: useStateP, useEffect: useEffectP, useRef: useRefP } = React;

// tiny canned-response engine — brand voice, optional handwritten note + action chips
function botReply(text, lang) {
  const q = text.toLowerCase();
  const has = (...ws) => ws.some((w) => q.includes(w));
  if (has("résume", "resume", "summar", "journée", "day", "cap")) {
    return {
      text: L({ fr: "Aujourd'hui : 3 réunions, un atelier Orano à 9h30, et un focus protégé à 15h. Deux tâches « hautes » à boucler avant midi. Le reste peut glisser à demain sans casse.",
        en: "Today: 3 meetings, an Orano workshop at 9:30, and a protected focus block at 15:00. Two \u201chigh\u201d tasks to close before noon. The rest can slip to tomorrow without harm." }, lang),
      note: L({ fr: "garder de l'air entre 11h et 12h30", en: "keep some air between 11:00 and 12:30" }, lang),
      actions: [L({ fr: "Voir l'agenda", en: "Open calendar" }, lang), L({ fr: "Voir les priorités", en: "See priorities" }, lang)]
    };
  }
  if (has("focus", "déplace", "deplace", "move", "demain", "tomorrow", "reschedul")) {
    return {
      text: L({ fr: "C'est fait — j'ai déplacé le bloc focus à demain 10h, quand votre matinée est plus calme. J'ai prévenu personne, c'était un créneau perso.",
        en: "Done — I moved the focus block to tomorrow at 10:00, when your morning is calmer. No one to notify, it was a personal slot." }, lang),
      note: L({ fr: "déplacé : Rédaction manifeste → demain 10h", en: "moved: Manifesto writing → tomorrow 10:00" }, lang),
      actions: [L({ fr: "Annuler", en: "Undo" }, lang)]
    };
  }
  if (has("1:1", "léa", "lea", "prép", "prep")) {
    return {
      text: L({ fr: "Pour le 1:1 avec Léa, j'ai repris vos notes du 5 juin : elle veut plus d'autonomie sur les ateliers. Trois questions prêtes dans une nouvelle entrée de journal.",
        en: "For the 1:1 with Léa, I pulled your notes from June 5: she wants more autonomy on workshops. Three questions ready in a new journal entry." }, lang),
      actions: [L({ fr: "Ouvrir le journal", en: "Open journal" }, lang), L({ fr: "Voir les notes", en: "See notes" }, lang)]
    };
  }
  if (has("gouvernance", "governance", "cherche", "find", "search", "note", "document")) {
    return {
      text: L({ fr: "J'ai trouvé 3 documents pertinents sur la gouvernance — dont la Charte du 28 mai, qui distingue décision « assistée » et « déléguée ». Je vous ouvre le tas ?",
        en: "I found 3 relevant documents on governance — including the May 28 Charter, which separates \u201cassisted\u201d from \u201cdelegated\u201d decisions. Open the heap?" }, lang),
      actions: [L({ fr: "Ouvrir les documents", en: "Open documents" }, lang)]
    };
  }
  if (has("routine", "automat", "chaque", "every", "programm", "schedul")) {
    return {
      text: L({ fr: "Je peux créer une routine : une consigne que j'exécute toute seule à l'heure dite, avec accès à vos outils. Dites-moi quand, et quoi.",
        en: "I can create a routine: a prompt I run on my own at a set time, with access to your tools. Tell me when, and what." }, lang),
      actions: [L({ fr: "Voir les routines", en: "Open routines" }, lang)]
    };
  }
  return {
    text: L({ fr: "Bien noté. Je garde ça en tête et je l'articule avec votre journée. Voulez-vous que j'en fasse une tâche ou une note ?",
      en: "Noted. I'll keep it in mind and weave it into your day. Want me to make it a task or a note?" }, lang),
    actions: [L({ fr: "En faire une tâche", en: "Make a task" }, lang), L({ fr: "En faire une note", en: "Make a note" }, lang)]
  };
}

function AgentPanel({ lang, t, onNavigate, compact }) {
  const D = window.AGENT_DATA;
  const [msgs, setMsgs] = useStateP(() => D.chat.map((m) => ({ role: m.role, text: L(m.text, lang) })));
  const [input, setInput] = useStateP("");
  const [thinking, setThinking] = useStateP(false);
  const [avatarMood, setAvatarMood] = useStateP("friendly");
  const scrollRef = useRefP(null);

  useEffectP(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [msgs, thinking]);

  const navFor = (label) => {
    const map = {
      "Voir l'agenda": "calendar", "Open calendar": "calendar",
      "Voir les priorités": "today", "See priorities": "today",
      "Ouvrir le journal": "logs", "Open journal": "logs", "Voir les notes": "logs", "See notes": "logs",
      "Ouvrir les documents": "docs", "Open documents": "docs",
      "Voir les routines": "autos", "Open routines": "autos"
    };
    return map[label];
  };

  const send = (text) => {
    const value = (text ?? input).trim();
    if (!value) return;
    setMsgs((m) => [...m, { role: "user", text: value }]);
    setInput("");
    setThinking(true);
    setAvatarMood("concentrated");
    setTimeout(() => {
      const r = botReply(value, lang);
      setThinking(false);
      setMsgs((m) => [...m, { role: "agent", text: r.text, note: r.note, actions: r.actions }]);
      setAvatarMood("thumbsup");
      setTimeout(() => setAvatarMood("friendly"), 2200);
    }, 950 + Math.random() * 500);
  };

  const newChat = () => {
    setMsgs(D.chat.map((m) => ({ role: m.role, text: L(m.text, lang) })));
    setInput("");
    setThinking(false);
  };

  const headerBtn = (primary) => ({
    display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
    width: 28, height: 28, borderRadius: 8,
    background: primary ? "rgba(233,114,45,0.12)" : "var(--bg-card)",
    color: primary ? "var(--orange-vif)" : "var(--charbon)",
    border: `1px solid ${primary ? "rgba(233,114,45,0.28)" : "var(--border)"}`,
    transition: "background var(--dur-fast)"
  });

  return (
    <aside style={{
      display: "flex", flexDirection: "column", height: "100%",
      background: "var(--bg-alt)", color: "var(--charbon)", overflow: "hidden"
    }}>
      {/* header */}
      <div style={{ padding: "20px 18px 16px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
          {/* Avatar photo with status dot */}
          <div style={{ position: "relative", flex: "none" }}>
            <img key={avatarMood} src={`assets/avatars/${avatarMood}.png`} alt={t("agent_title")} className="avatar-anim"
            style={{ width: 74, height: 74, borderRadius: "var(--r-lg)", objectFit: "cover", objectPosition: "center 8%", border: "1.5px solid var(--border)", display: "block", background: "var(--lin)" }} />
            <span title={t("agent_status")}
            style={{ position: "absolute", bottom: 3, right: 3, width: 11, height: 11, borderRadius: "50%", background: "#5fa83f", border: "2.5px solid var(--bg-alt)", boxShadow: "0 0 0 2px rgba(95,168,63,0.18)" }} />
          </div>
          {/* Right: name + subtitle + controls */}
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 74 }}>
            <div>
              <div style={{ fontFamily: "var(--serif-display)", fontSize: 22, lineHeight: 1, color: "var(--charbon)" }}>{t("agent_title")}</div>
              <div style={{ fontSize: 12.5, color: "var(--fg-muted)", marginTop: 4, lineHeight: 1.3 }}>{t("agent_status")}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button onClick={newChat} title={t("new_chat")} aria-label={t("new_chat")} style={headerBtn(true)}
              onMouseEnter={(e) => e.currentTarget.style.background = "rgba(233,114,45,0.18)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "rgba(233,114,45,0.12)"}>
                <Icon name="chatplus" size={16} />
              </button>
              <button onClick={() => {}} title={t("chat_history_full")} aria-label={t("chat_history_full")} style={headerBtn(false)}
              onMouseEnter={(e) => e.currentTarget.style.background = "rgba(40,32,28,0.05)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "var(--bg-card)"}>
                <Icon name="clock" size={15} />
              </button>
              {onNavigate && <IconBtn name="collapse" size={16} onClick={() => onNavigate("__collapse")} title={t("collapse")} style={{ color: "var(--fg-muted)", width: 28, height: 28, marginLeft: "auto" }} />}
            </div>
          </div>
        </div>
      </div>

      {/* thread */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: "18px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
        {msgs.map((m, i) =>
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start", gap: 6 }}>
            <div style={{
            maxWidth: "88%", padding: "11px 14px", borderRadius: 16,
            borderBottomRightRadius: m.role === "user" ? 5 : 16,
            borderBottomLeftRadius: m.role === "user" ? 16 : 5,
            fontSize: 14, lineHeight: 1.55,
            background: m.role === "user" ? "var(--orange-vif)" : "var(--bg-card)",
            color: m.role === "user" ? "#fff" : "var(--charbon)",
            border: m.role === "user" ? "none" : "1px solid var(--border)"
          }}>
              {m.text}
            </div>
            {m.note &&
          <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 4 }}>
                <Icon name="check" size={14} style={{ color: "#5fa83f" }} />
                <span style={{ fontFamily: "var(--hand)", fontSize: 18, color: "var(--link)" }}>{m.note}</span>
              </div>
          }
            {m.actions &&
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, paddingLeft: 2 }}>
                {m.actions.map((a, j) => {
              const dest = navFor(a);
              return (
                <button key={j} onClick={() => {if (dest && onNavigate) onNavigate(dest);}}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5, cursor: "pointer",
                  padding: "5px 11px", borderRadius: 999, fontSize: 12.5, fontFamily: "var(--sans)",
                  background: "var(--bg-card)", color: "var(--link)", border: "1px solid var(--border)"
                }}>
                      {a} <Icon name="arrowR" size={13} />
                    </button>);

            })}
              </div>
          }
          </div>
        )}
        {thinking &&
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div className="dots" style={{ display: "flex", gap: 4, padding: "11px 14px", borderRadius: 16, background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <span /><span /><span />
            </div>
            <span style={{ fontSize: 12, color: "var(--fg-muted)", fontStyle: "italic" }}>{t("agent_thinking")}…</span>
          </div>
        }
      </div>

      {/* suggestions */}
      <div style={{ padding: "0 14px 10px", display: "flex", flexWrap: "wrap", gap: 6 }}>
        {D.suggestions.slice(0, compact ? 2 : 4).map((s, i) =>
        <button key={i} onClick={() => send(L(s, lang))}
        style={{
          display: "inline-flex", alignItems: "center", gap: 5, cursor: "pointer",
          padding: "6px 11px", borderRadius: 999, fontSize: 12.5, fontFamily: "var(--sans)",
          background: "rgba(40,32,28,0.04)", color: "var(--charbon)", border: "1px solid var(--border)",
          transition: "background var(--dur-fast)"
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(40,32,28,0.09)"}
        onMouseLeave={(e) => e.currentTarget.style.background = "rgba(40,32,28,0.04)"}>
            <Icon name="sparkle" size={13} style={{ color: "var(--link)" }} />{L(s, lang)}
          </button>
        )}
      </div>

      {/* input */}
      <div style={{ padding: "10px 14px 16px", borderTop: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: "6px 6px 6px 14px" }}>
          <textarea
            value={input} rows={1}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {if (e.key === "Enter" && !e.shiftKey) {e.preventDefault();send();}}}
            placeholder={t("agent_ph")}
            style={{
              flex: 1, resize: "none", border: "none", outline: "none", background: "transparent",
              color: "var(--charbon)", fontFamily: "var(--sans)", fontSize: 14, lineHeight: 1.5,
              padding: "6px 0", maxHeight: 120
            }} />
          <button onClick={() => send()} title={t("send")}
          style={{
            flex: "none", width: 38, height: 38, borderRadius: 12, border: "none", cursor: "pointer",
            background: "var(--orange-vif)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center"
          }}>
            <Icon name="send" size={18} />
          </button>
        </div>
      </div>
    </aside>);

}

Object.assign(window, { AgentPanel, botReply });