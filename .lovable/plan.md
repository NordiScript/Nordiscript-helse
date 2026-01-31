# 🚀 Prosjektsplitting: NordiScript → B2C + B2B

## Oversikt

Dette dokumentet beskriver den fullstendige planen for å splitte det eksisterende monolittiske NordiScript-prosjektet i to separate frontend-prosjekter, mens de deler samme Supabase-backend.

---

## 📋 Arkitekturbeslutninger

### 1. Prosjektstruktur

| Prosjekt | Personas | Domene (anbefalt) | Formål |
|----------|----------|-------------------|--------|
| **StudieScript (B2C)** | Student | `studiescript.no` | Selvbetjening for studenter |
| **NordiScript (B2B)** | Helse, Business, Felt | `nordiscript.no` | Profesjonelle brukere + SuperAdmin |

**Begrunnelse:**
- Studenter har helt ulik UX (farge, meny, funksjoner) enn profesjonelle
- B2C-studenter bruker selvbetjening; B2B krever organisasjonsadministrasjon
- Separasjon eliminerer "conditional hell" i koden (`if (persona === 'student')`)
- Enklere i18n-filer (ingen namespace-kollisjoner)

### 2. SuperAdmin Plassering

**Beslutning:** SuperAdmin forblir i B2B-prosjektet (`nordiscript.no/superadmin`)

**Begrunnelse:**
- Alle data (studenter inkludert) ligger i samme Supabase-database
- SuperAdmin trenger tilgang til alt, uavhengig av frontend-prosjekt
- Unngår duplisering av admin-kode
- Enklere vedlikehold med én admin-portal

### 3. Delt Backend

**Beslutning:** Begge prosjekter kobler til SAMME Supabase-prosjekt

**Begrunnelse:**
- Én database = én sannhetskilde
- RLS-policyer fungerer identisk for begge frontends
- Edge Functions deles (process-audio, send-invitation, etc.)
- Ingen data-synkronisering nødvendig
- Make.com-integrasjoner påvirkes ikke

### 4. Domene-strategi

**Fase 1 (nå):** Path-basert routing under ett domene
- `nordiscript.no/student` → StudieScript-prosjekt
- `nordiscript.no/helse` → NordiScript B2B
- `nordiscript.no/business` → NordiScript B2B
- `nordiscript.no/field` → NordiScript B2B (eller egen app senere)

**Fase 2 (fremtidig, valgfritt):** Separate domener
- `studiescript.no` → Student-prosjektet
- `helsescript.no` → Helse-prosjekt
- osv.

**Teknisk fleksibilitet:**
- Domene-endringer krever kun DNS-konfigurasjon (A-record → 185.158.133.1)
- Ingen kodeendringer nødvendig
- Supabase-backend er domene-agnostisk
- Kan gjøres på 15 minutter per domene

### 5. Utviklingsstandarder

**Obligatoriske krav for alle prosjekter:**

| Krav | Beskrivelse |
|------|-------------|
| **Filstørrelse** | Maks 400 linjer per fil |
| **i18n** | Alle UI-strenger via i18n-nøkler (NO/EN/SV) |
| **Komponenter** | Modulær arkitektur med fokuserte sub-komponenter |
| **Hooks** | Kompleks logikk ekstraheres til egne hooks |
| **Semantiske tokens** | Bruk design tokens fra index.css/tailwind.config.ts |

---

## 📁 Hva som splittes

### Forblir i BEGGE prosjekter (kopieres)

```
src/integrations/supabase/     # Supabase-klient (identisk)
src/lib/formatUtils.ts         # Delte utilities
src/lib/utils.ts               # cn() og andre helpers
src/components/ui/             # Shadcn-komponenter
src/hooks/useAuth.ts           # Auth-hook
```

### Kun i B2C (StudieScript)

```
src/pages/student/             # Alle student-sider
src/components/student/        # Student-komponenter
src/hooks/student/             # Student-hooks
src/contexts/                  # (kun student-relevante)
public/locales/*/student.json  # Student-oversettelser
```

### Kun i B2B (NordiScript)

```
src/pages/helse/               # Helse-sider
src/pages/business/            # Business-sider  
src/pages/field/               # Felt-sider
src/pages/superadmin/          # SuperAdmin
src/components/helse/          # Helse-komponenter
src/components/business/       # Business-komponenter
src/components/field/          # Felt-komponenter
src/components/superadmin/     # SuperAdmin-komponenter
src/hooks/consultation/        # Helse-hooks
src/hooks/meeting/             # Business-hooks
src/hooks/field/               # Felt-hooks
public/locales/*/              # Alle unntatt student.json
```

### Database-tabeller (INGEN ENDRING)

Tabellene er allerede persona-separert:

| Tabell | Persona | Endring |
|--------|---------|---------|
| `student_sessions` | Student | Ingen |
| `consultation_sessions` | Helse | Ingen |
| `business_sessions` | Business | Ingen |
| `field_sessions` | Felt | Ingen |
| `profiles` | Alle | Ingen (har `persona`-kolonne) |
| `organizations` | B2B | Ingen |
| `pricing_plans` | Alle | Ingen (har `persona`-kolonne) |

---

## 🔧 i18n-forenkling

### Nåværende (kompleks)
```typescript
// src/lib/i18n.ts - 314 linjer med namespace-merge-logikk
resources: {
  no: {
    ...commonCore,
    ...commonRecording,
    ...student,  // Kan kollidere!
    ...superadmin,
    // ... mange flere
  }
}
```

### Etter splitting (enkel)

**B2C (StudieScript):**
```typescript
// ~80 linjer
resources: {
  no: { common, student },
  en: { common, student },
  sv: { common, student }
}
```

**B2B (NordiScript):**
```typescript
// ~100 linjer
resources: {
  no: { common, helse, business, field, superadmin },
  en: { common, helse, business, field, superadmin },
  sv: { common, helse, business, field, superadmin }
}
```

---

## ✅ Migreringssjekkliste

### Fase 1: Forberedelse (1-2 timer)

- [ ] **1.1** Opprett nytt Lovable-prosjekt for StudieScript (B2C)
- [ ] **1.2** Koble nytt prosjekt til eksisterende Supabase-prosjekt
- [ ] **1.3** Verifiser at Supabase-tilkobling fungerer (test en enkel query)
- [ ] **1.4** Kopier `src/integrations/supabase/` til nytt prosjekt
- [ ] **1.5** Kopier `src/components/ui/` (Shadcn-komponenter)
- [ ] **1.6** Kopier `tailwind.config.ts` og `index.css` (design tokens)

### Fase 2: Student-migrering (3-4 timer)

- [ ] **2.1** Kopier `src/pages/student/` til B2C-prosjekt
- [ ] **2.2** Kopier `src/components/student/` til B2C-prosjekt
- [ ] **2.3** Kopier `src/hooks/student/` til B2C-prosjekt
- [ ] **2.4** Kopier student-relaterte contexts:
  - [ ] `DevModeContext.tsx`
  - [ ] `TutorialContext.tsx`
  - [ ] `HeaderContext.tsx`
  - [ ] `SidebarContext.tsx`
- [ ] **2.5** Oppdater `PersonaContext.tsx` - fjern andre personas
- [ ] **2.6** Kopier `public/locales/*/student.json`
- [ ] **2.7** Kopier `public/locales/*/common-*.json`
- [ ] **2.8** Forenkle `src/lib/i18n.ts` (kun student + common)
- [ ] **2.9** Oppdater `App.tsx` - fjern ikke-student ruter
- [ ] **2.10** Oppdater `AnimatedRoutes.tsx` - kun student-ruter

### Fase 3: B2B-opprydding (2-3 timer)

- [ ] **3.1** I originalt prosjekt: Fjern `src/pages/student/`
- [ ] **3.2** Fjern `src/components/student/`
- [ ] **3.3** Fjern `src/hooks/student/`
- [ ] **3.4** Fjern student-relaterte ruter fra `AnimatedRoutes.tsx`
- [ ] **3.5** Oppdater `PersonaContext.tsx` - fjern student
- [ ] **3.6** Fjern `public/locales/*/student.json`
- [ ] **3.7** Forenkle `src/lib/i18n.ts` (fjern student-namespace)
- [ ] **3.8** Oppdater `DashboardRedirect.tsx` - fjern student-case

### Fase 4: Verifisering (1-2 timer)

#### B2C (StudieScript)
- [ ] **4.1** Test innlogging/registrering
- [ ] **4.2** Test student dashboard
- [ ] **4.3** Test opptak og transkribering
- [ ] **4.4** Test flashcards og quiz
- [ ] **4.5** Test Teams-funksjonalitet
- [ ] **4.6** Test kalender
- [ ] **4.7** Verifiser at alle i18n-nøkler fungerer
- [ ] **4.8** Test lys/mørk modus

#### B2B (NordiScript)
- [ ] **4.9** Test Helse-dashboard og konsultasjoner
- [ ] **4.10** Test Business-dashboard og møter
- [ ] **4.11** Test Felt-dashboard og inspeksjoner
- [ ] **4.12** Test SuperAdmin komplett
- [ ] **4.13** Verifiser alle i18n-nøkler
- [ ] **4.14** Test organisasjonsadministrasjon

### Fase 5: Domene-konfigurasjon (15 min per domene)

- [ ] **5.1** Publiser B2C-prosjekt
- [ ] **5.2** Legg til `studiescript.no` i Lovable Domains
- [ ] **5.3** Konfigurer DNS A-record → 185.158.133.1
- [ ] **5.4** Legg til `www.studiescript.no`
- [ ] **5.5** Publiser B2B-prosjekt
- [ ] **5.6** Konfigurer `nordiscript.no` (hvis ønskelig)

---

## ⚠️ Risikovurdering

| Risiko | Sannsynlighet | Konsekvens | Mitigering |
|--------|---------------|------------|------------|
| Manglende komponent | Medium | Lav | Kopieres fra original |
| Ødelagt import | Høy | Lav | TypeScript viser feil umiddelbart |
| i18n-nøkkel mangler | Medium | Lav | Vises som nøkkelnavn i UI |
| Styling-problemer | Lav | Lav | Design tokens kopieres |
| Auth-problemer | Lav | Medium | Supabase-klient er identisk |
| Data-tap | **Null** | - | Database røres ikke |

---

## 📊 Estimert tidsbruk

| Fase | Tid | Kompleksitet |
|------|-----|--------------|
| Forberedelse | 1-2 timer | Lav |
| Student-migrering | 3-4 timer | Medium |
| B2B-opprydding | 2-3 timer | Medium |
| Verifisering | 1-2 timer | Lav |
| Domener | 30 min | Lav |
| **Total** | **8-12 timer** | - |

---

## 🎯 Forventet resultat

### Før splitting
```
nordiscript-app/
├── src/pages/
│   ├── student/     # 🟢
│   ├── helse/       # 🔴
│   ├── business/    # 🔵
│   ├── field/       # 🟠
│   └── superadmin/  # ⚫
├── src/lib/i18n.ts  # 314 linjer, kompleks merge-logikk
└── Mange if (persona === 'X') conditionals
```

### Etter splitting
```
studiescript-app/               nordiscript-app/
├── src/pages/                  ├── src/pages/
│   └── student/     # 🟢      │   ├── helse/       # 🔴
├── src/lib/i18n.ts  # 80 linjer│   ├── business/    # 🔵
└── Ingen conditionals          │   ├── field/       # 🟠
                                │   └── superadmin/  # ⚫
                                ├── src/lib/i18n.ts  # 100 linjer
                                └── Minimale conditionals
```

---

## 🔜 Neste steg

### Migrasjonsrekkefølge (sekvensiell)

1. **Student (B2C)** ← VI ER HER
2. **Field** (forberedes for native app)
3. **Helse**
4. **Business** (forblir som base i NordiScript)

---

## 📂 Student-filer kartlagt (Steg 1.1 - FULLFØRT)

### Pages (15 filer)
```
src/pages/
├── FlashcardsHub.tsx
├── QuizHub.tsx
├── NewStudentSession.tsx
├── StudentArchive.tsx
├── StudentDashboardHome.tsx
├── StudentDemo.tsx
├── StudentDocumentLibrary.tsx
├── StudentDocumentView.tsx
├── StudentLanding.tsx
├── StudentManualNote.tsx
├── StudentNoteEditor.tsx
├── StudentSessionView.tsx
├── StudentSubjectView.tsx
├── StudentTeamView.tsx
├── StudentTeams.tsx
└── TeamInvitePage.tsx
```

### Components (55+ filer)
```
src/components/student/
├── calendar/          # 14 filer (kalender-system)
├── dashboard/         # 10 filer (dashboard-widgets)
├── freeform/          # 17+ filer (freeform-editor)
│   ├── canvas/        # 4 filer
│   ├── textblock/     # 4 filer
│   └── toolbar/       # 5 filer
├── tabs/              # 11 filer (session-tabs)
├── teams/             # 22+ filer (team-system)
│   └── quiz-battle/   # 6 filer
└── 27 rot-komponenter
```

### Hooks - Student-spesifikke (33 filer)
```
src/hooks/student/     # 18 filer
src/hooks/
├── useStudentButtonStyles.ts
├── useStudentCalendar.ts
├── useStudentDashboardData.ts
├── useStudentQuickNotes.ts
├── useStudentRecommendations.ts
├── useStudentSession.ts
├── useStudentStreak.ts
├── useStudentStudyHub.ts
├── useStudentTeams.ts
├── useTeamChat.ts
├── useTeamChatNotifications.ts
├── useTeamChatReactions.ts
├── useTeamDocuments.ts
├── useTeamNotes.ts
├── useTeamNotifications.ts
├── useTeamQuizBattle.ts
├── useTeamSharedDocuments.ts
└── useTeamTasks.ts
```

### i18n (4 filer per språk = 12 totalt)
```
src/locales/{no,en,sv}/
├── student.json
├── student-calendar.json
├── demo-student.json
└── tutorial.json (delvis student-spesifikk)
```

### Delte avhengigheter (må kopieres til nytt prosjekt)
```
src/integrations/supabase/   # Supabase-klient
src/lib/
├── utils.ts                 # cn() helper
├── formatUtils.ts           # Formattering
└── i18n.ts                  # Forenklet versjon
src/components/ui/           # Shadcn-komponenter
src/hooks/
├── useAuth.tsx
├── useAudioCapture.ts
├── useFlashcardProgress.ts
├── useQuizProgress.ts
├── useFreeformNote.ts
├── useTranscriptionCountdown.ts
└── useWakeLock.ts
src/contexts/
├── DevModeContext.tsx
├── HeaderContext.tsx
├── SidebarContext.tsx
└── TutorialContext.tsx
tailwind.config.ts
index.css
```

---

## ✅ Steg 1.2: Opprett StudieScript-prosjekt — FULLFØRT

- [x] Opprettet Lovable-prosjekt "Studiescript AI"
- [x] Koblet til Supabase-prosjekt (wwlcaeeubhqokcizmetr)

---

## 🔄 Steg 1.3: Kopier delte avhengigheter (NESTE)

**Åpne StudieScript-prosjektet i Lovable og be meg om følgende:**

```
Kopier følgende filer fra NordiScript-prosjektet:
- src/integrations/supabase/ (hele mappen)
- src/lib/utils.ts
- src/lib/formatUtils.ts  
- src/components/ui/ (hele mappen)
- tailwind.config.ts
- index.css (design tokens)
```

**Deretter:**
- src/hooks/useAuth.tsx
- src/contexts/ (DevMode, Header, Sidebar, Tutorial)
- Forenklet src/lib/i18n.ts (kun student + common)

---

*Sist oppdatert: 30. januar 2026*
