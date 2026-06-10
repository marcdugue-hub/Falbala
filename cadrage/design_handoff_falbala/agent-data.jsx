// agent-data.jsx — mock data + bilingual strings for the day-organizing agent
// Exposes (to window): AGENT_DATA, makeT, AGENT_NAME

const AGENT_NAME = "Falbala";

// ---------- i18n strings (UI chrome) ----------
const I18N = {
  // top-level / nav
  brand: { fr: "Le sens de mes journées", en: "The sense of my days" },
  nav_today: { fr: "Aujourd'hui", en: "Today" },
  nav_calendar: { fr: "Agenda", en: "Calendar" },
  nav_tasks: { fr: "Tâches", en: "Tasks" },
  nav_habits: { fr: "Habitudes", en: "Habits" },
  nav_logs: { fr: "Journal", en: "Journal" },
  nav_docs: { fr: "Documents", en: "Documents" },
  nav_autos: { fr: "Routines", en: "Routines" },
  nav_settings: { fr: "Réglages", en: "Settings" },

  greeting_morning: { fr: "Bonne matinée", en: "Good morning" },
  greeting_after: { fr: "Bel après-midi", en: "Good afternoon" },
  greeting_evening: { fr: "Bonne soirée", en: "Good evening" },

  today_sub: { fr: "Voici le cap pour aujourd'hui.", en: "Here's the bearing for today." },
  now: { fr: "Maintenant", en: "Now" },
  next: { fr: "À suivre", en: "Up next" },
  free_until: { fr: "Libre jusqu'à", en: "Free until" },
  urgent: { fr: "urgent", en: "urgent" },
  join: { fr: "Rejoindre", en: "Join" },

  agenda: { fr: "Déroulé du jour", en: "Day's flow" },
  priorities: { fr: "Trois priorités", en: "Three priorities" },
  habits_today: { fr: "Habitudes du jour", en: "Today's habits" },
  focus_load: { fr: "Charge de la journée", en: "Day's load" },
  streak: { fr: "série", en: "streak" },
  days: { fr: "jours", en: "days" },
  new_habit: { fr: "Nouvelle habitude", en: "New habit" },
  habit_name_ph: { fr: "Nom de l'habitude…", en: "Habit name…" },
  habit_unit_ph: { fr: "Unité (ex. 10 min)", en: "Unit (e.g. 10 min)" },
  btn_add: { fr: "Ajouter", en: "Add" },
  btn_cancel: { fr: "Annuler", en: "Cancel" },

  // tasks
  view_list: { fr: "Liste", en: "List" },
  view_board: { fr: "Tableau", en: "Board" },
  col_todo: { fr: "À faire", en: "To do" },
  col_doing: { fr: "En cours", en: "Doing" },
  col_review: { fr: "En revue", en: "Review" },
  col_done: { fr: "Fait", en: "Done" },
  add_task: { fr: "Ajouter une tâche", en: "Add a task" },
  due: { fr: "échéance", en: "due" },
  today_word: { fr: "auj.", en: "today" },
  tomorrow_word: { fr: "demain", en: "tomorrow" },
  yesterday_word: { fr: "hier", en: "yesterday" },
  assign_to: { fr: "Déléguer à", en: "Delegate to" },
  assign_me: { fr: "Reprendre pour moi", en: "Take back" },
  delegated_to: { fr: "Déléguée à", en: "Delegated to" },

  // calendar
  cal_day: { fr: "Jour", en: "Day" },
  cal_week: { fr: "Semaine", en: "Week" },
  cal_agenda: { fr: "Liste", en: "Agenda" },
  weekend: { fr: "Week-end", en: "Weekend" },

  // logs
  logs_title: { fr: "Journal de bord", en: "Logbook" },
  logs_sub: { fr: "Vos notes, restitutions et fils de pensée.", en: "Your notes, recaps and threads of thought." },
  write_entry: { fr: "Écrire une entrée", en: "Write an entry" },
  draft: { fr: "brouillon", en: "draft" },
  add_entry: { fr: "Ajouter une entrée", en: "Add an entry" },
  new_entry_title: { fr: "Nouvelle entrée", en: "New entry" },
  new_entry_body: { fr: "Brouillon — dictez vos trois lignes à Falbala.", en: "Draft — dictate your three lines to Falbala." },
  mood_focused: { fr: "Concentré", en: "Focused" },
  mood_curious: { fr: "Curieux", en: "Curious" },
  mood_calm: { fr: "Calme", en: "Calm" },
  mood_tired: { fr: "Fatigué", en: "Tired" },

  // docs
  docs_title: { fr: "Tas de documents", en: "Document heap" },
  docs_sub: { fr: "Recherche sémantique dans tout ce que vous avez gardé.", en: "Semantic search across everything you've kept." },
  search_ph: { fr: "Demandez plutôt qu'un mot-clé : « notes sur la gouvernance IA »…", en: "Ask, don't keyword: \u201cnotes on AI governance\u201d\u2026" },
  relevance: { fr: "pertinence", en: "relevance" },
  results_for: { fr: "Résultats pour", en: "Results for" },
  add_file: { fr: "Ajouter un fichier", en: "Add a file" },
  add_dir: { fr: "Ajouter un répertoire", en: "Add a folder" },
  doc_added: { fr: "Ajouté à l'instant · en cours d'indexation…", en: "Just added · indexing…" },

  // automations
  autos_title: { fr: "Routines programmées", en: "Scheduled routines" },
  autos_sub: { fr: "Des consignes que Falbala exécute toute seule, à l'heure dite.", en: "Prompts Falbala runs on its own, on schedule." },
  new_routine: { fr: "Nouvelle routine", en: "New routine" },
  keep_awake: { fr: "Garder éveillé", en: "Keep awake" },
  keep_awake_sub: { fr: "Maintient l'ordinateur allumé écran éteint, pour que les routines s'exécutent.", en: "Keeps the computer running with the screen off, so routines can run." },
  next_run: { fr: "Prochaine exécution", en: "Next run" },
  uses_tools: { fr: "Outils", en: "Tools" },
  active: { fr: "active", en: "active" },
  paused: { fr: "en pause", en: "paused" },

  // agent panel
  agent_title: { fr: "Falbala", en: "Falbala" },
  agent_status: { fr: "Votre copilote du quotidien", en: "Your everyday copilot" },

  // account menu + settings
  acct_about: { fr: "À propos", en: "About" },
  acct_settings: { fr: "Réglages", en: "Settings" },
  set_sub: { fr: "Langue, mémoire documentaire et calendriers.", en: "Language, document memory and calendars." },
  set_lang: { fr: "Langue de l'outil", en: "Tool language" },
  set_lang_sub: { fr: "S'applique à toute l'interface.", en: "Applies to the whole interface." },
  set_rag: { fr: "Tas de documents", en: "Document heap" },
  set_rag_sub: { fr: "État de l'index sémantique qui nourrit Falbala (RAG).", en: "Status of the semantic index that feeds Falbala (RAG)." },
  set_indexed: { fr: "indexés", en: "indexed" },
  set_docs_word: { fr: "documents", en: "documents" },
  set_words: { fr: "mots", en: "words" },
  set_chunks: { fr: "fragments", en: "chunks" },
  set_rag_ready: { fr: "Index à jour", en: "Index up to date" },
  set_reindex: { fr: "Réindexer", en: "Re-index" },
  set_cal: { fr: "Calendriers", en: "Calendars" },
  set_cal_sub: { fr: "Gérez les sources de votre agenda.", en: "Manage your calendar sources." },
  set_connected: { fr: "Connecté", en: "Connected" },
  set_connect: { fr: "Connecter", en: "Connect" },
  set_disconnect: { fr: "Déconnecter", en: "Disconnect" },
  set_default: { fr: "Par défaut", en: "Default" },
  set_unavailable: { fr: "Indisponible sur ce système", en: "Unavailable on this system" },
  set_ical: { fr: "Calendrier macOS", en: "macOS Calendar" },
  set_ical_sub: { fr: "Accès via les fonctions natives de macOS (iCal).", en: "Access through native macOS functions (iCal)." },
  set_google_sub: { fr: "Connexion directe à votre compte Google.", en: "Direct connection to your Google account." },
  set_exchange_sub: { fr: "Connexion directe à Microsoft Exchange.", en: "Direct connection to Microsoft Exchange." },
  about_lead: { fr: "Falbala est votre copilote du quotidien — elle lit votre agenda, vos tâches et votre journal pour vous aider à tenir le cap, sans jamais décider à votre place.", en: "Falbala is your everyday copilot — it reads your calendar, tasks and journal to help you hold your bearing, without ever deciding for you." },
  about_version: { fr: "Version", en: "Version" },
  about_by: { fr: "Une démarche de Marc Dugué", en: "A practice by Marc Dugué" },
  agent_ph: { fr: "Demandez, planifiez, déléguez…", en: "Ask, plan, delegate\u2026" },
  agent_thinking: { fr: "Falbala réfléchit", en: "Falbala is thinking" },
  send: { fr: "Envoyer", en: "Send" },
  suggested: { fr: "Suggestions", en: "Suggestions" },
  collapse: { fr: "Réduire", en: "Collapse" },
  new_chat: { fr: "Nouvelle conversation", en: "New conversation" },
  chat_history: { fr: "Historique", en: "History" },
  chat_history_full: { fr: "Historique des conversations", en: "Conversation history" },
};

function makeT(lang) {
  return function t(key) {
    const e = I18N[key];
    if (!e) return key;
    return e[lang] || e.en || key;
  };
}

// helper to make bilingual content fields
const bi = (fr, en) => ({ fr, en });

const AGENT_DATA = {
  user: { name: "Camille", initials: "C", email: "camille@lesensdelia.fr" },
  team: [
    { name: "Léa", initials: "L" },
    { name: "Tom", initials: "T" },
    { name: "Inès", initials: "I" },
  ],
  dateISO: "2026-06-10",
  dateLabel: bi("Mercredi 10 juin", "Wednesday, June 10"),

  // ---------- Calendar events (today) ----------
  events: [
    { id: "e1", start: 8.0, end: 8.5, title: bi("Revue du matin", "Morning review"), kind: "focus", where: bi("Seul · café", "Solo · coffee") },
    { id: "e2", start: 9.0, end: 9.25, title: bi("Stand-up équipe", "Team stand-up"), kind: "meeting", where: bi("Visio", "Video"), people: 6, video: true },
    { id: "e3", start: 9.5, end: 11.0, title: bi("Atelier cadrage IA — Orano", "AI framing workshop — Orano"), kind: "workshop", where: bi("Salle Boussole", "Compass room"), people: 9 },
    { id: "e4", start: 12.5, end: 13.5, title: bi("Déjeuner", "Lunch"), kind: "break", where: bi("Dehors", "Outside") },
    { id: "e5", start: 14.0, end: 14.5, title: bi("1:1 avec Léa", "1:1 with Léa"), kind: "meeting", where: bi("Visio", "Video"), people: 2, video: true },
    { id: "e6", start: 15.0, end: 16.5, title: bi("Bloc focus — rédaction manifeste", "Focus block — writing the manifesto"), kind: "focus", where: bi("Ne pas déranger", "Do not disturb") },
    { id: "e7", start: 17.0, end: 17.75, title: bi("Appel client — Orano", "Client call — Orano"), kind: "meeting", where: bi("Visio", "Video"), people: 4, video: true },
    { id: "e8", start: 18.5, end: 19.5, title: bi("Course à pied", "Evening run"), kind: "personal", where: bi("Parc", "Park") },
  ],

  // ---------- Tasks ----------
  tasks: [
    { id: "t1", title: bi("Finaliser la trame de l'atelier Orano", "Finalize the Orano workshop outline"), status: "doing", priority: "high", project: bi("Orano", "Orano"), due: "2026-06-10", est: "45m" },
    { id: "t2", title: bi("Relire le manifeste — section « discernement »", "Proofread manifesto — \u201cdiscernment\u201d section"), status: "todo", priority: "high", project: bi("Manifeste", "Manifesto"), due: "2026-06-10", est: "1h" },
    { id: "t3", title: bi("Répondre à la proposition de date de Léa", "Reply to Léa's date proposal"), status: "todo", priority: "med", project: bi("Équipe", "Team"), due: "2026-06-10", est: "5m" },
    { id: "t4", title: bi("Préparer 3 questions pour le 1:1", "Prepare 3 questions for the 1:1"), status: "doing", priority: "med", project: bi("Équipe", "Team"), due: "2026-06-10", est: "15m" },
    { id: "t5", title: bi("Synthèse des retours atelier (avril)", "Synthesis of workshop feedback (April)"), status: "review", priority: "med", project: bi("Ateliers", "Workshops"), due: "2026-06-11", est: "30m", assignee: "Léa" },
    { id: "t6", title: bi("Mettre à jour la page Démarche du site", "Update the Approach page of the site"), status: "todo", priority: "low", project: bi("Site", "Website"), due: "2026-06-12", est: "40m" },
    { id: "t7", title: bi("Envoyer la facture mai", "Send May invoice"), status: "review", priority: "med", project: bi("Admin", "Admin"), due: "2026-06-11", est: "10m" },
    { id: "t8", title: bi("Réserver la salle pour juillet", "Book the room for July"), status: "done", priority: "low", project: bi("Ateliers", "Workshops"), due: "2026-06-09", est: "10m" },
    { id: "t9", title: bi("Lire l'article sur la gouvernance IA", "Read the AI governance article"), status: "done", priority: "low", project: bi("Veille", "Watch"), due: "2026-06-09", est: "25m" },
    { id: "t10", title: bi("Esquisser 2 dessins pour le chapitre 3", "Sketch 2 drawings for chapter 3"), status: "todo", priority: "low", project: bi("Manifeste", "Manifesto"), due: "2026-06-13", est: "1h" },
  ],

  // ---------- Habits ----------
  habits: [
    { id: "h1", name: bi("Méditation", "Meditation"), streak: 12, week: [1,1,1,1,1,0,0], doneToday: true, unit: "10 min" },
    { id: "h2", name: bi("Lecture", "Reading"), streak: 5, week: [1,1,0,1,1,0,0], doneToday: true, unit: "20 p." },
    { id: "h3", name: bi("Course / sport", "Run / sport"), streak: 3, week: [0,1,1,0,1,0,0], doneToday: false, unit: "30 min" },
    { id: "h4", name: bi("Journal du soir", "Evening journal"), streak: 21, week: [1,1,1,1,0,0,0], doneToday: false, unit: "1 entrée" },
    { id: "h5", name: bi("Pas d'écran avant 9h", "No screen before 9am"), streak: 8, week: [1,1,1,0,1,0,0], doneToday: true, unit: "matin" },
  ],
  weekDays: bi(["L","M","M","J","V","S","D"], ["M","T","W","T","F","S","S"]),

  // ---------- Logs / journal ----------
  logs: [
    { id: "l1", date: "2026-06-10", time: "08:12", title: bi("Intention du jour", "Intention for the day"),
      mood: "focused", tags: ["intention","orano"], draft: true,
      body: bi("Garder l'atelier Orano simple : une seule question structurante, pas dix. Si je sens la salle se disperser, revenir au cap.",
               "Keep the Orano workshop simple: one structuring question, not ten. If the room scatters, come back to the bearing.") },
    { id: "l2", date: "2026-06-09", time: "21:40", title: bi("Revue du soir", "Evening review"),
      mood: "tired", tags: ["bilan"], draft: false,
      body: bi("Journée dense mais juste. La synthèse des retours d'avril a pris plus de temps que prévu — découper en deux la prochaine fois.",
               "Dense but fair day. The April feedback synthesis took longer than planned — split it in two next time.") },
    { id: "l3", date: "2026-06-09", time: "12:30", title: bi("Note d'atelier — gouvernance", "Workshop note — governance"),
      mood: "curious", tags: ["atelier","veille"], draft: false,
      body: bi("Idée vue en séance : cartographier les décisions « assistées » vs « déléguées ». À creuser pour le manifeste.",
               "Idea from the session: map \u201cassisted\u201d vs \u201cdelegated\u201d decisions. Worth digging into for the manifesto.") },
    { id: "l4", date: "2026-06-08", time: "18:05", title: bi("Fil de pensée — le cap", "Thread — the bearing"),
      mood: "calm", tags: ["manifeste"], draft: false,
      body: bi("Le rôle n'est pas de prédire, mais de tenir un cap quand la mer bouge. C'est ça, le sens.",
               "The role isn't to predict, but to hold a bearing when the sea moves. That's the sense of it.") },
  ],

  // ---------- Document heap ----------
  docs: [
    { id: "d1", title: bi("Charte — gouvernance de l'IA", "Charter — AI governance"), type: "pdf", date: "2026-05-28", words: 2400,
      tags: ["gouvernance","cadre"], snippet: bi("Distinguer décision assistée et décision déléguée ; tracer qui répond de quoi…", "Distinguish assisted from delegated decisions; trace who answers for what\u2026") },
    { id: "d2", title: bi("Trame d'atelier — cadrage", "Workshop outline — framing"), type: "doc", date: "2026-06-02", words: 900,
      tags: ["atelier","orano"], snippet: bi("Une question structurante par séance ; restitution sous forme de croquis…", "One structuring question per session; recap as a sketch\u2026") },
    { id: "d3", title: bi("Notes — entretien Léa", "Notes — Léa interview"), type: "note", date: "2026-06-05", words: 480,
      tags: ["équipe"], snippet: bi("Léa veut plus d'autonomie sur les ateliers clients ; lui confier le module 2…", "Léa wants more autonomy on client workshops; hand her module 2\u2026") },
    { id: "d4", title: bi("Manifeste — brouillon v3", "Manifesto — draft v3"), type: "doc", date: "2026-06-07", words: 5200,
      tags: ["manifeste","cap"], snippet: bi("L'IA n'est pas une fin, c'est un miroir. Le discernement reste humain…", "AI isn't an end, it's a mirror. Discernment stays human\u2026") },
    { id: "d5", title: bi("Veille — papier sur l'agentique", "Watch — paper on agentic AI"), type: "pdf", date: "2026-06-01", words: 3100,
      tags: ["veille","agent"], snippet: bi("Les agents planifient des tâches sur plusieurs étapes via des outils externes…", "Agents plan multi-step tasks via external tools\u2026") },
    { id: "d6", title: bi("Compte-rendu — atelier avril", "Recap — April workshop"), type: "doc", date: "2026-04-22", words: 1600,
      tags: ["atelier","bilan"], snippet: bi("Les participants ont surtout retenu la métaphore de la boussole…", "Participants mostly remembered the compass metaphor\u2026") },
    { id: "d7", title: bi("Devis — accompagnement Orano", "Quote — Orano engagement"), type: "pdf", date: "2026-05-15", words: 700,
      tags: ["orano","admin"], snippet: bi("Trois ateliers, une restitution, un manifeste interne sur six semaines…", "Three workshops, one recap, an internal manifesto over six weeks\u2026") },
    { id: "d8", title: bi("Croquis — la mascotte au travail", "Sketch — the mascot at work"), type: "image", date: "2026-03-30", words: 0,
      tags: ["dessin","marque"], snippet: bi("Scène : l'humain et l'écran peignent ensemble le même portrait…", "Scene: human and screen paint the same portrait together\u2026") },
  ],

  // ---------- Scheduled routines (prompt-based cron jobs) ----------
  automations: [
    { id: "a1", title: bi("Cadrer ma journée", "Frame my day"), schedule: bi("Tous les jours · 7:00", "Every day · 7:00"),
      active: true, lastRun: bi("ce matin", "this morning"), next: bi("demain 7:00", "tomorrow 7:00"),
      prompt: bi("Lis mon agenda et mes tâches, propose 3 priorités et signale les conflits d'horaire.",
                 "Read my calendar and tasks, propose 3 priorities and flag scheduling conflicts."),
      tools: ["Calendar", "Tasks"] },
    { id: "a2", title: bi("Revue de la semaine", "Weekly review"), schedule: bi("Vendredi · 17:00", "Friday · 17:00"),
      active: true, lastRun: bi("ven. dernier", "last Fri"), next: bi("ven. 17:00", "Fri 17:00"),
      prompt: bi("À partir de mes entrées de journal et de mes tâches faites, rédige une revue de semaine en 5 points.",
                 "From my journal entries and completed tasks, write a 5-point weekly review."),
      tools: ["Journal", "Tasks", "Skills"] },
    { id: "a3", title: bi("Rituel du soir", "Evening ritual"), schedule: bi("Tous les jours · 21:00", "Every day · 21:00"),
      active: true, lastRun: bi("hier 21:00", "yesterday 21:00"), next: bi("ce soir 21:00", "tonight 21:00"),
      prompt: bi("Demande-moi mes 3 gratitudes et crée une entrée de journal datée.",
                 "Ask me for 3 gratitudes and create a dated journal entry."),
      tools: ["Journal"] },
    { id: "a4", title: bi("Veille Orano", "Orano watch"), schedule: bi("Quand un email d'Orano arrive", "When an Orano email arrives"),
      active: false, lastRun: bi("mar.", "Tue"), next: bi("sur événement", "on event"),
      prompt: bi("Crée une tâche, résume l'email en 2 lignes et préviens-moi dans le fil.",
                 "Create a task, summarize the email in 2 lines and ping me in the thread."),
      tools: ["Email (MCP)", "Tasks"] },
  ],

  // ---------- Seeded agent conversation ----------
  chat: [
    { role: "agent", text: bi(
      "Bonjour Camille ☼ Votre matinée est dense : l'atelier Orano démarre à 9h30. J'ai préparé trois priorités et bloqué un focus à 15h. On regarde ?",
      "Morning, Camille ☼ Your morning is dense: the Orano workshop starts at 9:30. I've drafted three priorities and held a focus block at 15:00. Shall we look?") },
  ],
  suggestions: [
    bi("Résume ma journée", "Summarize my day"),
    bi("Déplace le focus à demain", "Move the focus to tomorrow"),
    bi("Prépare le 1:1 avec Léa", "Prep the 1:1 with Léa"),
    bi("Cherche mes notes sur la gouvernance", "Find my notes on governance"),
  ],
};

Object.assign(window, { AGENT_DATA, makeT, AGENT_NAME });
