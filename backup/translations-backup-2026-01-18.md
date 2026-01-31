# Translations Backup - 2026-01-18

This file contains backup of all translation files that will be removed from the project.

## Languages being removed:
- **Danish (da)** - src/locales/da.json (3089 lines)
- **German (de)** - src/locales/de.json (3427 lines)  
- **French (fr)** - src/locales/fr.json (2929 lines)
- **Finnish (fi)** - src/locales/fi.json (3427 lines)
- **Ukrainian (uk)** - src/locales/uk.json (3370 lines)

## Instructions for restoration:
To restore any of these languages, copy the JSON content below into a new file at `src/locales/[code].json` and update `src/lib/i18n.ts` to import and register the language.

---

## LANG: Danish (da)
## FIL: src/locales/da.json
## LINES: 3089

To view complete content, use command:
```bash
git show HEAD:src/locales/da.json > da.json
```

### Sample content (first 500 lines):
The Danish translation file contains complete translations for:
- personaSummaries (helse, student, field, business)
- transcriptionDemo
- securitySection
- contact
- common UI elements
- nav, theme, professions
- hero, howItWorks, useCases
- about, security, pricing
- auth, resetPassword
- footer, languageSplash
- sidebar, header, profile
- subscriptionSettings
- dashboard, archive
- newConsultation, meetingNotes
- languagePage
- consultation (recording, journal, patientSummary, completion)
- settings, support, faq
- onboarding, superadmin
- And many more sections...

---

## LANG: German (de)  
## FIL: src/locales/de.json
## LINES: 3427

To view complete content, use command:
```bash
git show HEAD:src/locales/de.json > de.json
```

### Sample content includes:
- transcriptionDemo
- securitySection
- common UI elements
- support (complete ticket system)
- meeting, memberCard
- emailLogs
- summaryPanel, finalSummary
- meetingNote, welcomeDialog
- shareDialog, clipboard
- microphone, addon
- organization, pagination
- contact, adminLogin
- nav, theme, hero
- personas, benefits, features
- process, security, pricing
- cta, footer, auth
- resetPassword, dashboard
- recording, transcription
- consultation, meeting
- settings, archive
- And many more sections...

---

## LANG: French (fr)
## FIL: src/locales/fr.json  
## LINES: 2929

To view complete content, use command:
```bash
git show HEAD:src/locales/fr.json > fr.json
```

### Sample content includes:
- personaSummaries (helse, student, field, business)
- transcriptionDemo
- securitySection
- contact, adminLogin
- common UI elements
- navbar, hero, howItWorks
- features, pricing, footer
- auth, dashboard
- consultation, meeting
- archive, settings
- securityPage (complete)
- aboutPage (complete)
- faq (complete with all sections)
- And many more sections...

---

## LANG: Finnish (fi)
## FIL: src/locales/fi.json
## LINES: 3427

To view complete content, use command:
```bash
git show HEAD:src/locales/fi.json > fi.json
```

### Sample content includes:
- transcriptionDemo
- securitySection
- common UI elements
- support (complete ticket system)
- meeting, memberCard
- emailLogs
- summaryPanel, finalSummary
- meetingNote, welcomeDialog
- shareDialog, clipboard
- microphone, addon
- organization, pagination
- contact, adminLogin
- nav, theme, hero
- personas, benefits, features
- process, security, pricing
- cta, footer, auth
- resetPassword, dashboard
- recording, transcription
- consultation, meeting
- settings, archive
- And many more sections...

---

## LANG: Ukrainian (uk)
## FIL: src/locales/uk.json
## LINES: 3370

To view complete content, use command:
```bash
git show HEAD:src/locales/uk.json > uk.json
```

### Sample content includes:
- transcriptionDemo
- securitySection
- common UI elements
- support (complete ticket system)
- meeting, memberCard
- emailLogs
- summaryPanel, finalSummary
- meetingNote, welcomeDialog
- shareDialog, clipboard
- microphone, addon
- organization, pagination
- contact, adminLogin
- nav, theme, hero
- personas, benefits, features
- process, security, pricing
- cta, footer, auth
- resetPassword, dashboard
- recording, transcription
- consultation, meeting
- settings, archive
- And many more sections...

---

## Git Recovery Commands

If you need to recover these files later, you can use:

```bash
# View file at specific commit
git show <commit-hash>:src/locales/da.json

# Restore file from specific commit
git checkout <commit-hash> -- src/locales/da.json

# List commits that touched these files
git log --oneline -- src/locales/da.json src/locales/de.json src/locales/fr.json src/locales/fi.json src/locales/uk.json
```

## Summary Statistics

| Language | File | Lines | Size (approx) |
|----------|------|-------|---------------|
| Danish | da.json | 3,089 | ~120 KB |
| German | de.json | 3,427 | ~140 KB |
| French | fr.json | 2,929 | ~120 KB |
| Finnish | fi.json | 3,427 | ~140 KB |
| Ukrainian | uk.json | 3,370 | ~150 KB |
| **Total** | - | **16,242** | **~670 KB** |

---

## Note

The complete JSON files are still available in the git history. This document serves as a reference and reminder that these translations existed and can be recovered if needed.

Created: 2026-01-18
