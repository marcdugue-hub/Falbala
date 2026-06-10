# Handoff : Falbala — Le sens de mes journées

**Prototype haute fidélité → implémentation production**
Version 1.0 · Juin 2026 · Auteur : Marc Dugué

---

## ⚠️ À lire en premier

Les fichiers HTML de ce bundle sont des **prototypes de design haute fidélité** créés dans un environnement de prototypage rapide (React/Babel inline, mock data, pas de backend). Ils servent de **référence visuelle et comportementale exacte**.

Votre mission : **recréer ces designs dans votre stack cible** (Next.js, Nuxt, SvelteKit, React Native, etc.) en utilisant ses conventions, son routing, et ses outils de state management — ne pas shipper le HTML tel quel.

---

## Vue d'ensemble

**Falbala** est un copilote d'organisation personnelle pour Marc Dugué. L'application permet de :
- Visualiser et piloter sa journée (agenda, priorités, habitudes)
- Gérer ses tâches en mode Kanban avec glisser-déposer
- Tenir un journal de bord (humeurs, entrées)
- Retrouver des documents par recherche sémantique
- Programmer des routines automatiques
- Interagir avec un agent conversationnel (Falbala) en temps réel

Identité visuelle : **Le sens de l'IA** par Marc Dugué — registre artisanal, éditorial, humain. Aucun dégradé tech, aucun glass-morphisme.

---

## Fidélité

**Haute fidélité (pixel-perfect).**

Toutes les couleurs (hex exacts), typographies, espacements, états interactifs, animations et micro-comportements sont spécifiés. Respectez-les intégralement.

---

## Stack recommandée

Si vous partez de zéro :
- **Next.js 14+ (App Router)** + TypeScript
- **Tailwind CSS** (ou CSS Modules avec tokens CSS custom properties)
- **Zustand** pour l'état global (vue active, tweaks, messages agent)
- **React Query / SWR** pour les données (agenda, tâches, etc.)
- **DnD Kit** pour le drag-and-drop Kanban
- **date-fns** pour le formatage des dates

---

## Tokens de design

Importez/reproduisez `tokens.css` (fourni). Variables CSS critiques :

### Palette
```css
--charbon:      #28201c;   /* fond principal, titres */
--orange-vif:   #E9722D;   /* accent principal, CTA */
--ciel-profond: #4aadcc;   /* liens, icônes sur clair */
--bleu-ciel:    #84D0E4;   /* UNIQUEMENT sur fond sombre ≥ 36 px */
--creme:        #f7ede1;   /* texte sur sombre, fond main */
--lin:          #ede5d6;   /* fond secondaire (rail, panneau agent) */
--gris-chaud:   #7a6e65;   /* méta, placeholders */
--sauge:        #CDD0AB;   /* halo mascotte */
```

### Sémantique surfaces
```css
--bg:           var(--creme);
--bg-alt:       var(--lin);
--bg-card:      #ffffff;
--border:       rgba(40,32,28,.12);
--border-dark:  rgba(247,237,225,.16);  /* sur fond charbon uniquement */
--border-strong:rgba(40,32,28,.32);
```

### Typographie
```
Titres   → Cormorant Garamond 300, italique pour emphase, min 20 px
Corps    → DM Sans 300/400/500
Codes    → DM Mono (eyebrows, horodatages, chiffres)
Annotat. → Caveat (facilitation seulement)
```
Source : `https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=DM+Sans:wght@300;400;500;700&family=DM+Mono:wght@300;400;500&family=Caveat:wght@400;600&display=swap`

### Rayons de coins
```css
--r-xs: 4px   /* badges compacts */
--r-sm: 8px   /* inputs, cartes tâches */
--r-md: 14px  /* cartes standard */
--r-lg: 22px  /* avatars carrés, panneaux hero */
--r-pill: 999px /* boutons CTA, toggles, chips */
```

### Ombres (toutes teintées charbon, jamais rgba(0,0,0))
```css
--shadow-xs: 0 1px 2px rgba(40,32,28,.06);
--shadow-sm: 0 2px 6px rgba(40,32,28,.08);
--shadow-md: 0 8px 24px rgba(40,32,28,.10);
--shadow-lg: 0 18px 48px rgba(40,32,28,.14);
```

### Timing animations
```css
--dur-fast: 140ms;  /* hover, focus */
--dur-med:  260ms;  /* layout shifts, rail width */
--ease-soft: cubic-bezier(.22,.61,.36,1);
```

---

## Architecture des composants

```
App
├── Shell (layout root, 100vh, no overflow)
│   ├── TopNav         [mode=topbar]
│   ├── LeftNav        [mode=rail|sidebar]
│   │   ├── Brand
│   │   ├── NavItem[]  (today/calendar/tasks/habits/logs/docs)
│   │   └── BottomGroup
│   │       ├── NavItem autos (routines)
│   │       ├── NavItem settings
│   │       └── AccountMenu
│   ├── Main (overflow-y auto, padding 30×34px, max-width 1180px)
│   │   └── [ActiveView]
│   └── AgentPanel (width 372px) | FloatingFAB
│
Views
├── Dashboard          (Greeting, NextUp, Agenda, Priorities, Habits, DayLoad)
├── Calendar           (DayGrid, WeekGrid, AgendaList)
├── Tasks              (KanbanBoard | ListView)
├── HabitsView
├── Logs
├── Docs
├── Routines
├── SettingsView
└── AboutView
```

---

## Shell & Navigation

### Layout racine
```
height: 100vh
display: flex
flex-direction: column
overflow: hidden
background: var(--bg)
```

### Modes de navigation (persistés en settings/localStorage)

| Mode | Largeur | Comportement |
|------|---------|-------------|
| `rail` | 68 px | Icônes seules, indicator orange 3×18 px à gauche de l'actif |
| `sidebar` | 220 px | Icônes + labels, transition `width 260ms ease-soft` |
| `topbar` | 100% × 62 px | Logo + onglets texte + avatar droit |

### NavItem — états
- **Default** : fond transparent, couleur charbon, weight 400
- **Hover** : fond `rgba(40,32,28,.05)`
- **Actif** : fond `rgba(233,114,45,.13)`, couleur orange, weight 500, bar gauche 3×18 px orange (rail seulement)
- **Border-radius** : 12 px, padding 10×14 px (sidebar) / 11 px centré (rail)

### Groupe bas (séparé par border-top 1 px)
Routines → Réglages → AccountMenu (avatar)

---

## AccountMenu

**Déclencheur** : clic sur avatar rond 30 px (charbon, initiale blanche Cormorant 16 px).

**Popover** :
- Position : `bottom: calc(100% + 8px); left: 0` (rail) / `top: calc(100% + 8px); right: 0` (topbar)
- Fond bg-card, border, r-md, shadow-lg, padding 6 px, z-index 41
- Overlay fixe z-40 cliquable pour fermer
- Header : avatar 36 px + nom Camille serif 17 px + email 12 px muted
- Items : `MenuItem` icon+label 14 px, hover `rgba(40,32,28,.06)` r-8

**Items** :
- ✦ À propos → setView("about")
- ⚙ Réglages → setView("settings")

---

## Tableau de bord (vue "Aujourd'hui")

### 3 compositions
```
timeline  : Greeting pleine largeur + NextUp + [Agenda gauche 1.5fr | Priorities+Habits+DayLoad droite 1fr]
cards     : Greeting+NextUp rang haut + grid auto-fit minmax(260px,1fr)
editorial : colonne max 720px centrée, blocs séparés par border-top
```

### Greeting
- Eyebrow : icône today 14 px orange + date (DM Mono uppercase)
- Formule : `< 12h` → « Bonne matinée », `12–18h` → « Bel après-midi », `≥ 18h` → « Bonne soirée »
- Titre Cormorant clamp(2.1–3.4 rem), prénom en `font-style: italic`
- Sous-titre DM Sans 16 px fg-muted max 56 ch

### NextUp (Maintenant / À suivre)
```
Tuile "Maintenant"
  background: rgba(74,173,204,.14)
  border: 1px solid #4aadcc33
  eyebrow: bleu #4aadcc, point 7px bleu

Tuile "À suivre"
  background: var(--bg-card)
  border: var(--border)
```
- Titre événement : Cormorant 21 px
- Lieu "Visio" : lien cliquable, couleur `--link`, icône caméra 13 px, underline hover

### Ligne de temps présent (NowLine)
```
Caveat 17px #4aadcc + tirets répétés bleu 2px + point 8px bleu
Apparaît entre dernier événement passé et prochain
```

### Priorités (3 tâches)
- Algorithme de score : priorité haute=0, med=1, basse=2, due_today −0.5
- Badge **urgent** : `#c0533f` pill, icône horloge, si due === dateISO
- Badge **priorité** : couleur PRIORITY[level] (orange haute, bleu med, gris basse), icône flag

### InkRing (habitudes)
- SVG circle, stroke 2.4 px border quand vide, 2.6 px orange quand rempli
- Filled : path checkmark `M{cx-3.4} {cy+0.2}l2.4 2.5 4.2-4.6`

### Charge (DayLoad)
- Barre 14 px h, r-pill, segments colorés proportionnels aux heures
- Couleurs types : focus orange, réunion bleu, atelier `#7d9a3e`, pause gris chaud, perso brun

---

## Calendrier

### Constantes
```js
dayStart = 7; dayEnd = 20; pxPerHour = 112;
// Un créneau de 15 min = 28 px — lisible
// Hauteur totale 13h × 112 = 1456 px → scroll naturel
```

### DayGrid (composant réutilisé Jour + Semaine + Dashboard)
- Labels heure : mono 11.5 px fg-muted, `left: -52px`, `width: 44px`, `text-align: right`
  - En vue **Semaine** : labels affichés uniquement sur `i === 0` (première colonne)
- Trait "maintenant" : 2 px `--orange-vif` horizontal + point 9 px gauche, z-5

### Bloc événement
```
position: absolute
top: (start - dayStart) * pxH + 2px
height: (end - start) * pxH - 4px
left: 6px; right: 8px
border-left: 3px solid {kind.ink}
border-radius: 8px
overflow: hidden
```
- Court (ht < 56 px) : padding 3×9, titre centré, nowrap ellipsis, pas de méta
- Long (ht ≥ 56 px) : padding 7×10, titre multi-lignes, ligne horaires+lieu
- Font titre : 14 px (< 70 px) / 16 px (≥ 70 px)

### Couleurs par type d'événement
```js
focus:    { ink: "#E9722D", soft: "rgba(233,114,45,.12)" }
meeting:  { ink: "#4aadcc", soft: "rgba(74,173,204,.14)" }
workshop: { ink: "#7d9a3e", soft: "rgba(125,154,62,.15)" }
break:    { ink: "#7a6e65", soft: "rgba(122,110,101,.12)" }
personal: { ink: "#b8743a", soft: "rgba(184,116,58,.13)" }
```

### Vue Semaine
- Grid : `repeat(5|7, minmax(150|112px, 1fr))`, gap 10 px
- Toggle Week-end : pill switch (pattern identique au toggle Garder éveillé)
  - Visible **uniquement** en vue Semaine
  - OFF → 5 colonnes (L–V), ON → 7 colonnes (L–D)
  - Samedi/Dimanche : label gris-neutre, chiffre gris-chaud
- Overflow : `overflowX: auto` sur la Card

---

## Tâches

### Vue Tableau (Kanban)

#### Drag-and-drop
Utiliser **@dnd-kit/core** + **@dnd-kit/sortable** (ou HTML5 natif comme dans le prototype).

**États de colonne** :
```
repos     : border 1.5px transparent
drag actif (toutes): border 1.5px dashed var(--border-strong)
survol    : background rgba(233,114,45,.08) + border orange pointillé + placeholder "Déposer ici"
vide      : zone tiretée 38px h r-sm (devient "Déposer ici" pendant drag)
```

Bandeau pendant drag : mono uppercase « Déposez la carte dans une colonne »

#### TaskCard — états et contenu
```
Fond normal   : bg-card, border, shadow-xs
Fond délégué  : --lin (#ede5d6), border rgba(.18), no shadow
Fond en drag  : border orange, shadow-md, opacity 0.45
cursor        : grab (Tableau) / default (Liste)
```

**Checkbox** (20×20 px, r-6, border-strong) → clic bascule `todo ↔ done`
- Done : rempli orange + icône check blanc 12 px
- Titre done : `text-decoration: line-through; opacity: 0.55`

**Ligne méta** (flexWrap, gap 7) :
1. Pill priorité (couleur PRIORITY)
2. Pill date échéance (si due défini) :
   - Même jour : texte « auj. », couleur `#c0533f`
   - Lendemain : « demain »
   - Hier ou avant : couleur `#c0533f`
   - Autre : « 13 juin » / « Jun 13 »
3. Pill projet
4. Estimation mono 11 px
5. Chip assigné si délégué : avatar initial 18 px charbon + nom 12 px

**Poignée (grip)** — Tableau uniquement :
- Grille 2×3 de points 3 px rond
- Couleur : gris-neutre repos, orange si en cours de drag

**Chevrons** (Tableau uniquement) : ← → déplacent vers colonne précédente/suivante, disabled aux extrêmes

#### AssignControl (délégation)
- Bouton 24×24 px r-8 : icône `person` si non assigné / initiale charbon sur fond charbon si assigné
- Popover z-41 + overlay z-40
- Liste équipe avec avatar 22 px + check orange si déjà sélectionné
- « Reprendre pour moi » avec border-top si assigné → efface `assignee`
- **stopPropagation** sur tous les clics pour ne pas déclencher le DnD

#### Couleurs priorité
```js
high: { ink: "#E9722D" }  // orange
med:  { ink: "#4aadcc" }  // bleu
low:  { ink: "#7a6e65" }  // gris
```

---

## Habitudes

### Bouton « Nouvelle habitude »
- Bouton primaire + icône plus dans ModuleHead droit
- Ouvre composeur **inline** en tête de liste

### Composeur inline
```
background: rgba(233,114,45,.05)
border-bottom: 1px solid var(--border)
```
- InkRing 30 px vide (prévisualisation)
- Input nom (flex 1, min 180 px) + Input unité (150 px) — même style : border r-sm, padding 9×12
- `Enter` → valide, `Escape` → annule
- Validation : nom.trim() non vide requis
- Nouvel objet : `{ id, name, unit, streak: 0, week: [0,0,0,0,0,0,0], doneToday: false }`

### Ligne d'habitude
- **InkRing** 30 px — clic toggle `doneToday` ± streak
- Semaine : 7 cases 16×16 px r-5 (orange plein / border vide) + label mono 10 px
- Streak : flamme 18 px orange + Cormorant 26 px + « SÉRIE » mono 10.5 px uppercase

---

## Journal de bord

### 4 boutons d'ajout (par humeur)
```
Légende: mono 11px uppercase muted "AJOUTER UNE ENTRÉE"
Boutons: 4 cercles 34px, pas de label, icône + blanc 16px

Couleurs:
  focused  → #E9722D  (Concentré)
  curious  → #4aadcc  (Curieux)
  calm     → #7d9a3e  (Calme)
  tired    → #7a6e65  (Fatigué)

Hover: translateY(-1px) 140ms
Tooltip: nom de l'humeur
```

**Click** → prepend entrée `{ date, time: NOW, mood, title: "Nouvelle entrée", body: invite Falbala, tags: [], draft: true }`

### Timeline
- Date : Cormorant 24 px (jour) + mono 11 px (heure)
- Pastille humeur : 11 px cercle couleur humeur + fil vertical 2 px border
- Titre h3 19 px + Pill « brouillon » orange si `draft: true`
- Corps DM Sans 14.5 px line-height 1.65
- Tags : Pills `#tag`

### Bandeau suggestion Falbala
- Card bg-card, padding 16×18 px, flex gap 12
- Mascotte 34 px + texte italique Cormorant 18 px charbon

---

## Tas de documents

### Panneau charcoal (recherche + outils)
```css
background: var(--charbon);
border-radius: var(--r-lg);
padding: 14px;
margin-bottom: 24px;
```

**Barre de recherche** :
```
background: rgba(247,237,225,.08)
border: 1px solid var(--border-dark)
border-radius: var(--r-pill)
padding: 11px 16px
```
- Icône loupe 20 px couleur `#84D0E4` (seul usage légitime sur charbon)
- Input classe `docs-search` : couleur crème, placeholder `rgba(247,237,225,.5)`
- Bouton ✕ IconBtn 16 px fg-on-dark-muted — visible si query non vide

**Boutons outils** (même rangée, marginTop 12 px) :
```
background: rgba(247,237,225,.08)
color: var(--creme)
border: 1px solid var(--border-dark)
border-radius: var(--r-pill)
padding: 9px 15px
hover: rgba(247,237,225,.15)
```
- **Ajouter un fichier** : `<input type="file" multiple>` caché, icône fileplus 16 px
- **Ajouter un répertoire** : `<input type="file" webkitdirectory>` caché, icône folder 16 px

**Ajout fichier(s)** → prepend doc(s) :
```js
type: ext → pdf | image | doc | note
tags: ["ajouté"]
snippet: "Ajouté à l'instant · en cours d'indexation…"
```

**Ajout répertoire** → une entrée type "folder", titre = nom du dossier, snippet = `n fichiers · …`

### Moteur de recherche RAG (simulé)
Score par document :
```
+0.27 terme dans titre
+0.13 terme dans body/tags
+0.14 tag sémantiquement proche (graph RELATED)
±0.009 jitter stable
```
Seuil : `score > 0.3` · max 6 résultats · triés desc

### Carte document
- Icône type 40×40 r-10 fond rgba .05
- Barre pertinence 56×5 px orange × score%, visible si résultats
- Badge « proche » si related && score < 0.7
- Hover : translateY(-2px) + shadow-md

---

## Routines

### Toggle « Garder éveillé »
- Pill switch identique au toggle Week-end : 30×17 px interne
- OFF : fond gris `rgba(40,32,28,.18)`
- ON : fond orange + couleur texte orange-vif + bordure orange teintée
- À brancher sur **Wake Lock API** (`navigator.wakeLock.request('screen')`) en production

### Carte routine
- Opacité : 1 si active, 0.72 si en pause
- Toggle actif : 44×26 px, curseur 20 px blanc, transition `left 260ms ease-soft`
- Zone prompt : fond rgba .04, border-left 3 px `#84D0E4` (sur fond clair c'est ok ici car décoratif)
- Pill outils : `--ciel-profond`, icône sparkle

---

## Panneau Falbala

### En-tête (hauteur ≈ 110 px)
```
padding: 20px 18px 16px
border-bottom: 1px solid var(--border)
```

**Avatar photo** :
```
width: 74px; height: 74px
border-radius: var(--r-lg)  /* carré arrondi 22px */
object-fit: cover
object-position: center 8%
border: 1.5px solid var(--border)
background: var(--lin)  /* fallback pendant chargement */
animation: avatarFade 0.3s ease-soft  /* au changement de mood */
```

**Expressions réactives** :
```
Idle    → assets/avatars/friendly.png
Thinking → assets/avatars/concentrated.png  (dès envoi message)
Replied  → assets/avatars/thumbsup.png  (2200ms après réponse)
```

**Pastille statut** (bottom:3 right:3 sur l'avatar) :
```
width: 11px; height: 11px; border-radius: 50%
background: #5fa83f
border: 2.5px solid var(--bg-alt)
box-shadow: 0 0 0 2px rgba(95,168,63,.18)
```

**Animation de changement d'avatar** :
```css
@keyframes avatarFade {
  from { opacity: 0; transform: scale(0.93); }
  to   { opacity: 1; transform: scale(1); }
}
/* Déclenché via React key={avatarMood} */
```

### Fil de messages
```
Bulle utilisateur : background orange-vif, color #fff, r-16 (r-br 5px)
Bulle agent       : background bg-card, border, color charbon, r-16 (r-bl 5px)
```

**Note manuscrite** : icône check vert + Caveat 18 px couleur link

**Typing indicator** : 3 spans `.dots` animés, bulle bg-card, texte mono italic 12 px fg-muted

### Saisie
- Textarea rows=1, resize none, maxHeight 120 px
- Envoi : `Enter` (sans Shift) ou bouton orange 38 px r-12
- `New chat` : réinitialise les messages, vide l'input, reset avatarMood → "friendly"

---

## Réglages

### Langue
- Segmented Français / English
- Changement instantané de toute l'interface (i18n globale)

### Tas de documents (RAG)
- Pill vert « Index à jour » (haut droit de la carte)
- 3 stats : n docs (Cormorant 34 px), n mots indexés, n fragments
- Chiffres formatés avec locale (fr-FR → espace milliers)
- Barre 8 px `gradient(ciel-profond → #5fa83f)` à 100%
- Bouton « Réindexer » : lien mono fg-muted

### Calendriers
```
Calendrier macOS  : connecté par défaut si macOS (detect navigator.platform /Mac/i sans iPhone/iPad)
                    badge "Par défaut" + badge vert "Connecté"
                    Si non-macOS : opacity 0.55 + texte "Indisponible sur ce système", bouton masqué

Google Calendar   : non connecté par défaut, bouton ghost "Connecter"
Microsoft Exchange: non connecté par défaut, bouton ghost "Connecter"
```

---

## À propos

```
Wash sauge centré
Avatar friendly.png 90×90 px r-lg
Nom "Falbala" Cormorant 30 px
Sous-titre "Votre copilote du quotidien" 13.5 px muted

Corps : description prose 16 px centrée, max 620 px

Ligne Version : mono label uppercase / "1.0 · juin 2026"
Ligne Auteur  : lien lesensdelia.fr → _blank
```

---

## État global à gérer

```ts
// Vue active
view: 'today' | 'calendar' | 'tasks' | 'habits' | 'logs' | 'docs' | 'autos' | 'settings' | 'about'

// Navigation
navMode: 'rail' | 'sidebar' | 'topbar'

// Agent panel
agentOpen: boolean
avatarMood: 'friendly' | 'concentrated' | 'thumbsup'

// Préférences (persistées)
lang: 'fr' | 'en'
accent: 'orange' | 'ciel' | 'sauge'
paperGrain: boolean
dashboardComposition: 'timeline' | 'cards' | 'editorial'

// Données modifiables (côté client en attendant backend)
tasks: Task[]        // statut, assignee
habits: Habit[]      // doneToday, streak
logs: LogEntry[]     // entries créées en session
docs: Doc[]          // ajouts session
calendarConnections: { ical, google, exchange: boolean }
awakeMode: boolean   // Wake Lock
showWeekend: boolean // calendrier semaine
```

---

## Assets

| Chemin | Usage |
|--------|-------|
| `assets/logo.png` | Logo principal (sidebar expanded, topbar) |
| `assets/mascotte.png` | Mascotte ronde (rail collapsed, bouton FAB, journal) |
| `assets/logo-rond.png` | Halo sauge + mascotte |
| `assets/paper-texture.svg` | Grain papier fond main |
| `assets/avatars/friendly.png` | Avatar Falbala (défaut) |
| `assets/avatars/concentrated.png` | Avatar pendant thinking |
| `assets/avatars/thumbsup.png` | Avatar après réponse (2.2 s) |
| `assets/avatars/working.png` | (réserve — calendrier) |
| `assets/avatars/smile_gear.png` | (réserve — routines) |
| `assets/avatars/*.png` | 16 expressions en tout (voir dossier) |

---

## Iconographie

Icônes **monoline faites main** (strokeWidth 1.7, roundCap/Join) dans `agent-icons.jsx`.
Reproduire en SVG dans votre composant Icon, ou exporter comme sprite SVG.

Icônes nommées : `today, calendar, tasks, habits, journal, docs, routines, settings, search, send, plus, close, chevL, chevR, chevD, chevU, list, board, check, flag, clock, sparkle, pin, people, person, arrowR, bell, collapse, menu, brain, video, chatplus, folder, fileplus`

---

## Fichiers de référence

| Fichier | Contenu |
|---------|---------|
| `Sens - copilote du quotidien.html` | **Point d'entrée principal** — charge tous les scripts ci-dessous |
| `tokens.css` | Tokens CSS complets (variables, base styles) |
| `agent-data.jsx` | Données mock + i18n (clés/traductions) |
| `agent-icons.jsx` | Bibliothèque d'icônes SVG monoline |
| `agent-ui.jsx` | Primitives partagées (Card, Button, Pill, Eyebrow, InkRing, Mascotte…) |
| `agent-dashboard.jsx` | Vue Aujourd'hui (3 compositions) |
| `agent-modules.jsx` | Vues Calendar, Tasks, Habits, Logs, Docs, Routines |
| `agent-panel.jsx` | Panneau Falbala (chat + avatars réactifs) |
| `agent-settings.jsx` | Vues Réglages + À propos |
| `agent-app.jsx` | Shell, routing, nav, tweaks |
| `tweaks-panel.jsx` | Composant TweaksPanel (ignorer en prod) |
| `Spécification — Falbala.html` | Documentation fonctionnelle complète (référence) |

---

## Notes d'implémentation

1. **i18n** : toutes les chaînes UI sont dans `agent-data.jsx` objet `I18N`. Migrer vers `i18next` ou `next-intl`.
2. **Données** : `AGENT_DATA` est un mock statique. Brancher une API REST ou GraphQL pour les vraies données.
3. **Agent Falbala** : `botReply()` est un moteur de réponses canned. Brancher l'API Claude via `window.claude.complete()` ou votre backend.
4. **Wake Lock** : le toggle « Garder éveillé » est un état local. En prod : `navigator.wakeLock.request('screen')` avec gestion des erreurs et cleanup.
5. **DnD** : le drag-and-drop utilise les events HTML5 natifs (`dragstart`, `dragover`, `drop`). En prod avec @dnd-kit, la logique de state est identique.
6. **RAG** : le moteur de recherche documentaire est simulé. Brancher un vrai index vectoriel (Pinecone, Weaviate, pgvector).
7. **Calendriers** : détection macOS via `navigator.platform`. En prod, brancher les OAuth flows Google Calendar et Exchange.
8. **Avatar** : l'image change via React `key={avatarMood}` (force unmount/remount pour l'animation). En prod, utiliser une transition CSS ou Framer Motion.

---

*Falbala · Le sens de mes journées · Handoff v1.0 · Juin 2026*
