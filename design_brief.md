# Design Brief: Gewohnheitstracker

## 1. App Analysis

### What This App Does
The Gewohnheitstracker is a personal habit tracking system. Users define habits they want to build (like exercising, reading, meditating), assign them categories and target frequencies, then track their daily completion through check-ins. The system has three data sources: the habits themselves (Gewohnheiten), tracking entries (Tracking-Einträge) that log which habits were completed on a given date, and daily check-ins (Daily Check-in) for quick daily habit logging with notes.

### Who Uses This
A German-speaking individual focused on personal growth and building consistent routines. They open this dashboard daily — usually in the morning to see their progress and in the evening to log what they completed. They're not data nerds; they want motivation and a quick sense of "Am I on track?"

### The ONE Thing Users Care About Most
**Today's completion rate** — "How many of my habits did I complete today?" This is the instant gratification metric that drives daily engagement. Seeing 5/7 habits done feels rewarding. Seeing 2/7 motivates action.

### Primary Actions (IMPORTANT!)
1. **Tages-Check-in erfassen** → Primary Action Button (Log today's completed habits via Daily Check-in)
2. View habit streaks and weekly progress
3. Browse habits by category

---

## 2. What Makes This Design Distinctive

### Visual Identity
A warm, grounded aesthetic inspired by Japanese stationery and bullet journaling. The palette uses a soft ivory background with a deep forest green as the primary accent — a color associated with growth, renewal, and nature. This isn't a cold productivity tool; it feels like opening a well-loved journal. The typography uses DM Sans for its friendly roundness combined with clear geometric structure, creating warmth without sacrificing readability.

### Layout Strategy
The layout uses an **asymmetric approach** because there's one clear hero: today's completion ring. On mobile, this ring dominates the top fold — large, centered, and impossible to miss. Below it, the week's daily bars create a rhythm of progress. On desktop, the hero sits in a wide left column alongside the weekly chart, while a narrower right column shows the habit list and recent activity. This left-heavy split (roughly 60/40) creates natural visual flow from the hero to the supporting details.

### Unique Element
**The completion ring** — a thick (10px stroke), rounded-cap circular progress indicator showing today's habit completion as a percentage. The ring uses the forest green accent on an ivory background, with the completion count displayed as a large bold number in the center (e.g., "5/7"). When fully complete, the ring fills with a subtle pulse animation. This element makes the dashboard feel almost game-like — it's the first thing users see and the primary source of motivation.

---

## 3. Theme & Colors

### Font
- **Family:** DM Sans
- **URL:** `https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,500;0,9..40,700;1,9..40,300&display=swap`
- **Why this font:** DM Sans has friendly, rounded terminals that feel approachable and warm — perfect for a personal habit journal. Its geometric structure keeps data readable at small sizes, and the weight range (300–700) allows strong typographic hierarchy.

### Color Palette
All colors as complete hsl() functions:

| Purpose | Color | CSS Variable |
|---------|-------|--------------|
| Page background | `hsl(40 30% 97%)` | `--background` |
| Main text | `hsl(160 15% 15%)` | `--foreground` |
| Card background | `hsl(40 30% 99%)` | `--card` |
| Card text | `hsl(160 15% 15%)` | `--card-foreground` |
| Borders | `hsl(40 15% 90%)` | `--border` |
| Primary action (forest green) | `hsl(160 45% 32%)` | `--primary` |
| Text on primary | `hsl(40 30% 98%)` | `--primary-foreground` |
| Accent highlight | `hsl(160 30% 94%)` | `--accent` |
| Muted background | `hsl(40 15% 94%)` | `--muted` |
| Muted text | `hsl(160 8% 50%)` | `--muted-foreground` |
| Success/positive | `hsl(145 50% 42%)` | (component use) |
| Error/negative | `hsl(0 65% 52%)` | `--destructive` |

### Why These Colors
The warm ivory background (slight yellow undertone) combined with forest green creates a natural, earthy palette. It feels like a page from a quality notebook rather than a clinical digital tool. The green isn't the typical "tech green" — it's deeper and more muted, inspired by moss and evergreen forests. This creates a calming, grounded feeling that suits a daily habit of self-reflection.

### Background Treatment
The page background uses a subtle warm ivory (`hsl(40 30% 97%)`) rather than pure white. Cards sit on a nearly-white surface (`hsl(40 30% 99%)`) creating a whisper-thin lift effect. No gradients or textures — the warmth comes purely from the undertone of the off-white. This keeps the design minimal while avoiding the sterile feel of #ffffff.

---

## 4. Mobile Layout (Phone)

### Layout Approach
The mobile layout is designed as a daily journal page. The hero completion ring dominates the first viewport, creating an immediate emotional response. Below it, content flows in a natural vertical rhythm: this week's progress, then today's habits, then recent activity. Visual interest comes from the size contrast between the large hero ring and the compact habit list items below.

### What Users See (Top to Bottom)

**Header:**
A minimal header with the app title "Gewohnheitstracker" in 300-weight (light) text at 16px, left-aligned. On the right, a small circular icon button for the primary action (+ icon). The header has no background — it sits directly on the page background with 16px horizontal padding and 12px vertical padding.

**Hero Section (The FIRST thing users see):**
A large circular progress ring centered on screen, taking approximately 200px × 200px. The ring has a 10px stroke width with rounded line caps. The track (unfilled portion) uses `--border` color. The filled portion uses `--primary` (forest green). Inside the ring, centered:
- The fraction "5/7" (or whatever the real count is) at 42px, 700 weight
- Below it, "heute erledigt" in 13px, 300 weight, `--muted-foreground` color
Below the ring, 8px gap, a small text line: today's date formatted as "Freitag, 6. Feb. 2026" in 14px, `--muted-foreground`.
The hero section has 32px top padding and 24px bottom padding. This is the hero because it answers the #1 question: "How am I doing today?"

**Section 2: Wochenübersicht (Weekly Overview)**
A compact bar chart showing the last 7 days. Each day is a vertical bar where the height represents completion percentage (0–100%). The bars use `--primary` color with 8px border-radius on top. Below each bar, the weekday abbreviation (Mo, Di, Mi, Do, Fr, Sa, So) in 11px `--muted-foreground`. The current day's bar has a slightly wider width and a subtle dot indicator below it. The chart is 120px tall with 16px horizontal padding. A thin card container with light shadow wraps this section. Title "Diese Woche" in 15px, 500 weight, above the chart.

**Section 3: Heutige Gewohnheiten (Today's Habits)**
A list of all active habits. Each habit is a row with:
- A circular checkbox (24px) on the left — filled with `--primary` if completed today, empty with `--border` stroke if not
- Habit name in 15px, 500 weight
- Category shown as a small colored dot (8px) next to the name, using category-specific colors
- Below the name, the target frequency in 12px, `--muted-foreground` (e.g., "Täglich")
Rows have 12px vertical padding and a 1px `--border` bottom separator. The section title "Heute" appears in 15px, 500 weight, with a count badge (e.g., "5 von 7") in `--muted-foreground` next to it.

**Section 4: Letzte Aktivität (Recent Activity)**
The last 5 tracking entries or check-ins, showing:
- Date in 13px, 500 weight
- Number of habits completed that day as a small badge
- Optional note preview (truncated to one line) in 13px, `--muted-foreground`
Each item has 10px vertical padding. Section title "Letzte Einträge" in 15px, 500 weight.

**Bottom Navigation / Action:**
A fixed bottom action button: full-width minus 32px horizontal margin, 48px height, `--primary` background, white text "Tages-Check-in" in 15px 500 weight, 12px border-radius. Sits 16px from bottom edge. The page has 80px bottom padding to prevent content from hiding behind this button.

### Mobile-Specific Adaptations
- Hero ring is centered and large — this is mobile-first design, not a shrunk desktop
- Weekly chart bars are touch-friendly (at least 32px tap width each)
- Habit list items are vertically spacious for easy thumb tapping
- Bottom fixed button for primary action — always in thumb zone

### Touch Targets
- All habit checkboxes: 44px touch target (even though visually 24px)
- Bottom action button: 48px height, full width
- Header action button: 44px × 44px touch target

### Interactive Elements
- Tapping a habit checkbox toggles its completion for today (creates/updates a Daily Check-in record)
- Tapping the bottom "Tages-Check-in" button opens a dialog to log today's habits with a note
- Tapping a recent activity item opens a detail view showing all habits completed that day and the full note

---

## 5. Desktop Layout

### Overall Structure
A two-column layout with a 60/40 split. Maximum width of 1100px, centered on screen with auto margins. Left column holds the hero and weekly chart. Right column holds the habit list and recent activity. The eye flows: hero ring (top-left) → weekly chart (below hero) → habit list (top-right) → recent entries (bottom-right). This creates a Z-pattern reading flow that feels natural.

### Section Layout

**Top area (spans full width):**
Header with "Gewohnheitstracker" in 20px, 300 weight, left-aligned. Primary action button "Tages-Check-in erfassen" in the top-right corner — a standard button with `--primary` background, 14px 500 weight text, and a Plus icon. 24px bottom margin before the columns begin.

**Left column (60%):**
- **Hero card:** The completion ring, same as mobile but slightly larger (220px × 220px). Sits inside a card with generous padding (32px). Below the ring inside the same card, a row of category completion badges — small pill-shaped badges showing completion per category (e.g., "Gesundheit 3/4") in 12px text.
- **Weekly chart card (below hero):** A proper bar chart using recharts, 240px tall. X-axis shows the 7 weekdays (Mo–So), Y-axis shows count of completed habits. Each bar is `--primary` color. Tooltip on hover shows the exact count and date. Chart title "Diese Woche" in 16px, 500 weight.

**Right column (40%):**
- **Habits list card:** Title "Meine Gewohnheiten" in 16px, 500 weight. List of all active habits with checkbox, name, category dot, and frequency. Items have hover effect (subtle background change to `--accent`). A filter badge row at the top lets users filter by category — small horizontally scrollable pills.
- **Recent activity card (below habits):** Title "Letzte Einträge" in 16px, 500 weight. Last 7 entries showing date, completion count badge, and note preview. More spacious than mobile — each item gets its own mini-card feel with padding.

The two columns have a 24px gap between them.

### What Appears on Hover
- Habit list items: background shifts to `--accent`, cursor becomes pointer
- Weekly chart bars: tooltip with exact count and full date
- Recent activity items: subtle shadow lift, cursor pointer
- Category filter pills: background darkens slightly

### Clickable/Interactive Areas
- Habit checkboxes toggle completion (same as mobile)
- Clicking a habit row opens a detail popover showing description, start date, and streak info
- Clicking a recent activity item expands it inline to show the full note and all completed habits

---

## 6. Components

### Hero KPI
- **Title:** Heute erledigt
- **Data source:** Cross-reference Gewohnheiten (active habits) with DailyCheckIn or TrackingEintraege for today's date
- **Calculation:** Count habits completed today / Count active habits. Match today's DailyCheckIn.heutige_gewohnheiten (multipleapplookup array) against all Gewohnheiten where aktiv === true
- **Display:** Large circular progress ring (10px stroke, rounded caps). Fraction number centered inside (e.g., "5/7" at 42px bold). "heute erledigt" label below in muted text.
- **Context shown:** Today's date below the ring. Category completion breakdown on desktop.
- **Why this is the hero:** Users open this daily to check their progress. The completion ring is the single most motivating element — it answers "How am I doing today?" in one glance.

### Secondary KPIs

**Aktive Gewohnheiten (Active Habits Count)**
- Source: Gewohnheiten where aktiv === true
- Calculation: Count
- Format: number
- Display: Inline text inside the habits list header, not a separate card. "12 aktive Gewohnheiten" style.

**Wochenübersicht (Weekly Completion Trend)**
- Source: DailyCheckIn + TrackingEintraege for the last 7 days
- Calculation: For each of the last 7 days, count how many habits were marked complete
- Format: Bar chart (not a KPI card)
- Display: Bar chart in its own card section

### Chart
- **Type:** BarChart — because we're comparing discrete daily values over a week, bars communicate "each day is a separate unit" better than a line
- **Title:** Diese Woche
- **What question it answers:** "Am I building consistency? Are there days I tend to skip?"
- **Data source:** DailyCheckIn and TrackingEintraege for the last 7 days, cross-referenced with Gewohnheiten
- **X-axis:** Weekday (Mo, Di, Mi, Do, Fr, Sa, So) — format dates as weekday abbreviations using date-fns with German locale
- **Y-axis:** Number of habits completed (integer)
- **Mobile simplification:** Compact 120px height, no Y-axis labels, just bars with count on top of each bar. No grid lines.

### Lists/Tables

**Meine Gewohnheiten (My Habits)**
- Purpose: Users need to see all their active habits and quickly check them off for today
- Source: Gewohnheiten (filtered to aktiv === true)
- Fields shown: gewohnheit_name, kategorie (as colored dot), ziel_haeufigkeit (as muted subtitle)
- Mobile style: Simple list with checkboxes
- Desktop style: Enhanced list with hover effects and category filter pills
- Sort: By kategorie (grouped), then alphabetically by name
- Limit: All active habits (no limit)

**Letzte Einträge (Recent Entries)**
- Purpose: Users want to review their recent check-in history to see patterns
- Source: DailyCheckIn, sorted by checkin_datum descending
- Fields shown: checkin_datum (formatted as "Di, 3. Feb"), count of heutige_gewohnheiten, tagesnotiz preview
- Mobile style: Compact list, 5 items
- Desktop style: Mini-card style with more spacing, 7 items
- Sort: By checkin_datum descending (most recent first)
- Limit: 5 on mobile, 7 on desktop

### Primary Action Button (REQUIRED!)

- **Label:** "Tages-Check-in" (mobile), "Tages-Check-in erfassen" (desktop)
- **Action:** add_record
- **Target app:** DailyCheckIn (app_id: 6985abedf2020ef07c88fd97)
- **What data:** The form dialog contains:
  1. Date field (checkin_datum) — pre-filled with today's date, type="date"
  2. Habit checkboxes (heutige_gewohnheiten) — list of all active habits with checkboxes, stored as multipleapplookup URLs
  3. Note textarea (tagesnotiz) — optional daily note
- **Mobile position:** bottom_fixed — full-width button fixed to bottom of viewport
- **Desktop position:** header — button in the top-right of the page header
- **Why this action:** The daily check-in is the core loop of this app. Users do this every day. Making it one tap away ensures consistent usage.

---

## 7. Visual Details

### Border Radius
Rounded (8px) for cards, 12px for the primary action button, full-round for checkboxes and category dots.

### Shadows
Subtle — cards use `0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.03)`. On hover, cards lift to `0 4px 12px rgba(0,0,0,0.06)`. The hero card has a slightly more pronounced shadow: `0 2px 8px rgba(0,0,0,0.05)`.

### Spacing
Spacious — 24px padding inside cards, 16px between list items, 24px gap between cards. The generous spacing creates the "journal page" feeling. On mobile, reduce card padding to 16px and gaps to 16px.

### Animations
- **Page load:** Content fades in with a subtle stagger (hero first, then sections top-to-bottom, 100ms delay each)
- **Hover effects:** Background color transition (150ms ease), shadow lift transition (200ms ease)
- **Tap feedback:** Checkbox fills with a quick scale animation (transform: scale(0.9) → scale(1), 150ms)
- **Completion ring:** Animated on load — the ring fills from 0 to the current percentage over 800ms with an ease-out curve (using CSS stroke-dasharray/stroke-dashoffset animation)

---

## 8. CSS Variables (Copy Exactly!)

The implementer MUST copy these values exactly into `src/index.css`:

```css
:root {
  --radius: 0.5rem;
  --background: hsl(40 30% 97%);
  --foreground: hsl(160 15% 15%);
  --card: hsl(40 30% 99%);
  --card-foreground: hsl(160 15% 15%);
  --popover: hsl(40 30% 99%);
  --popover-foreground: hsl(160 15% 15%);
  --primary: hsl(160 45% 32%);
  --primary-foreground: hsl(40 30% 98%);
  --secondary: hsl(40 20% 95%);
  --secondary-foreground: hsl(160 15% 20%);
  --muted: hsl(40 15% 94%);
  --muted-foreground: hsl(160 8% 50%);
  --accent: hsl(160 30% 94%);
  --accent-foreground: hsl(160 15% 15%);
  --destructive: hsl(0 65% 52%);
  --border: hsl(40 15% 90%);
  --input: hsl(40 15% 90%);
  --ring: hsl(160 45% 32%);
  --chart-1: hsl(160 45% 32%);
  --chart-2: hsl(145 50% 42%);
  --chart-3: hsl(40 60% 55%);
  --chart-4: hsl(200 50% 50%);
  --chart-5: hsl(320 40% 55%);
  --sidebar: hsl(40 30% 97%);
  --sidebar-foreground: hsl(160 15% 15%);
  --sidebar-primary: hsl(160 45% 32%);
  --sidebar-primary-foreground: hsl(40 30% 98%);
  --sidebar-accent: hsl(160 30% 94%);
  --sidebar-accent-foreground: hsl(160 15% 15%);
  --sidebar-border: hsl(40 15% 90%);
  --sidebar-ring: hsl(160 45% 32%);
}
```

---

## 9. Implementation Checklist

The implementer should verify:
- [ ] DM Sans font loaded from URL above
- [ ] All CSS variables copied exactly from Section 8
- [ ] Mobile layout matches Section 4 — hero ring dominant, bottom fixed button
- [ ] Desktop layout matches Section 5 — 60/40 two-column split
- [ ] Hero completion ring is prominent, animated, and shows today's fraction
- [ ] Colors create the warm ivory + forest green mood described in Section 2
- [ ] Weekly bar chart shows last 7 days of completion data
- [ ] Habit list shows all active habits with checkboxes
- [ ] Primary action (Tages-Check-in) dialog works — creates DailyCheckIn records
- [ ] Recent activity shows last check-ins with date and completion count
- [ ] Category dots use distinct colors per category
- [ ] All three data sources (Gewohnheiten, TrackingEintraege, DailyCheckIn) are queried and used
