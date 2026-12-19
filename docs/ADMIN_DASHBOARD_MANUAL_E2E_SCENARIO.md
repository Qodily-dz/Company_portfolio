# Qodily Admin Dashboard — Manual End-to-End Scenario

**Purpose:** a single realistic story that you enter manually to exercise the whole dashboard from account setup through project closeout.

**Scenario ID:** `QA-ATLAS-001`  
**Client:** Atlas Mobility  
**Project:** Fleet Dispatch Console  
**Currency:** DZD  
**Test languages:** English → French → Arabic (repeat the critical path in Arabic/RTL)

This is intentionally a manual workbook. Do not import it automatically. Create each record through the dashboard and tick the expected result only after you see it.

## How to use this workbook

1. Start with a fresh admin session and record the browser/device used.
2. Follow the order below; later records reference IDs created earlier.
3. After every Save, refresh the page and confirm the value persisted.
4. For every edit, first confirm the field is read-only, then use the edit icon, save, and confirm it locks again.
5. Repeat each important drawer/table in English, French, and Arabic. In Arabic confirm RTL, right-side navigation, tabs, toggles, and table columns.
6. Record the created ID beside each item. Never delete the main scenario until the final section.

### Test record

- Tester:
- Date:
- Desktop browser:
- Phone/browser:
- Railway URL:
- Result: ☐ Pass ☐ Partial ☐ Blocked
- Notes / screenshots:

## 1. Accounts and access

Create these accounts from **Users**. Use test-only email addresses.

| Name | Email | Role | Status | Purpose |
|---|---|---|---|---|
| Nadia Benali | `qa.nadia+admin@example.com` | Admin | Active | Main tester and project owner |
| Karim Haddad | `qa.karim+editor@example.com` | Editor | Active | Website/content permissions |
| Lina Ferrat | `qa.lina+freelancer@example.com` | Freelancer | Active | Assigned delivery work |
| Sami Touati | `qa.sami+freelancer@example.com` | Freelancer | Active | Second assignee and payout test |

Check:

- [ ] Create each account; the success message and row appear without a reload.
- [ ] Edit Karim’s display name, save through the edit icon, refresh, and confirm it persists.
- [ ] Confirm the current admin cannot delete their own account.
- [ ] Confirm role/status labels are translated in all three locales.
- [ ] Confirm a non-admin cannot see admin-only controls (if role switching/login testing is available).

## 2. Workspace, settings, and website controls

Use **Settings** and enter:

| Field | Value |
|---|---|
| Workspace name | Qodily Dev Agency |
| Legal name | Qodily Dev Agency EURL |
| Contact email | `hello@qodily.dz` |
| Phone | `+213 555 010 202` |
| Country | Algeria |
| City | Algiers |
| Currency | DZD |
| Time zone | Africa/Algiers |
| Weekend | Friday + Saturday |
| Default language | English |
| Date format | DD/MM/YYYY |
| Theme | Light, then Dark, then Light |

Check:

- [ ] Values are visibly read-only until the section edit icon is clicked.
- [ ] Cancel restores the last saved value; Save locks the section again.
- [ ] Weekend changes affect date/calendar displays.
- [ ] Arabic changes direction without moving content outside the viewport.

In **Website content**, update the homepage hero and contact details using all three languages:

| Locale | Hero title | Hero description |
|---|---|---|
| English | Build the operating system for your next stage | Digital products, campaigns, and systems that move your business forward. |
| Français | Construisez le système qui accompagne votre prochaine étape | Produits numériques, campagnes et systèmes pour faire avancer votre activité. |
| العربية | ابنِ النظام الذي يدعم مرحلتك القادمة | منتجات رقمية وحملات وأنظمة تدفع أعمالك إلى الأمام. |

Then verify **Navigation** and **SEO**: add one footer link (`Client portal — coming later`, URL `#`), edit the homepage meta title/description, and confirm the fields remain locked after saving.

## 3. Public-facing content records

### Projects / portfolio

Create a project:

- Title: `Fleet Dispatch Console`
- Slug: `fleet-dispatch-console`
- Category: `Operations · Software`
- Status: Draft, then Published
- Highlight: on
- Accent colors: `#2B2A91` and `#FFC229`
- Technologies: Next.js, Node.js, PostgreSQL, Maps API
- English summary: `A dispatch console that maps vehicle availability and flags late pickups.`
- French summary: `Une console de dispatch qui cartographie les véhicules disponibles et signale les retards.`
- Arabic summary: `وحدة تحكم للتوزيع تعرض المركبات المتاحة وتنبّه إلى عمليات الاستلام المتأخرة.`

Check preview, edit, publish, archive, restore, and delete protection. Repeat once on mobile.

### Case study

Create `From missed pickups to one live dispatch view`:

- Client: Mina Mobility
- Challenge: dispatchers used calls and spreadsheets with no shared live status.
- Solution: one map, vehicle availability, pickup status, and late-pickup alerts.
- Result: a single operational view for dispatchers and managers.
- Technologies: Next.js, Node.js, PostgreSQL, Maps API
- Status: Draft → Published
- Add one image and one PDF case-study attachment; preview both.

### Services and insights

- Add service pillar: `Operations Systems`.
- Add capability: `Fleet dispatch consoles`.
- Add article: `How a live dispatch view reduces missed pickups`.
- Add the English, French, and Arabic title/excerpt.
- Publish the article, preview it, then return it to Draft.

## 4. Relationship intake: contact, client, and lead

### Contact request

Create a contact request:

| Field | Value |
|---|---|
| Name | Ali Sahraoui |
| Email | `ali.sahraoui@example.com` |
| Company | Mina Mobility |
| Phone | `+213 555 010 303` |
| Project | Fleet dispatch console |
| Budget | 1,800,000 DZD |
| Timeline | 12–16 weeks |
| Request | Map vehicle availability and flag late pickups. Waiting for GPS vendor access. |
| Source | LinkedIn |

Check details view, reply-by-email area, status edit icon, notes, delete hold, and mobile layout.

### Convert to client and lead

- Convert the contact to client: `Mina Mobility`, country `Algeria`, city `Oran`, email `office@minamobility.example`.
- Set lead type: `Client project`.
- Set source: `LinkedIn`.
- Set stage: New → Qualified.
- Set next action: `Confirm GPS vendor access` for seven days from today.
- Add a note: `Decision maker is Salim K.; finance contact is Warda B.`

Check that dynamic names remain unchanged while static labels translate.

## 5. Campaign and content workspace

Create campaign:

- Name: `Mina Mobility — Dispatch Launch`
- Channel: Instagram + Facebook + TikTok
- Status: Planning
- Objective: Qualified fleet-operations leads
- Start: 2026-12-21
- End: 2027-01-31
- Owner: Nadia Benali

Add three content items:

1. Instagram carousel — `Three signs your dispatch desk is overloaded` — Planned.
2. TikTok video — `Late pickup alert in 15 seconds` — In review.
3. Facebook post — `See every vehicle on one map` — Published.

Attach one JPG, one MP4, one PDF script, and one XLSX content calendar. Verify the dedicated campaign page, folder-card hover, card/table/calendar modes, RTL layout, and in-page readers.

## 6. Proposal lifecycle (three languages)

Create proposal from the dedicated proposal authoring page:

- Title: `Fleet Dispatch Console — Delivery Proposal`
- Client: Mina Mobility
- Prepared by: Nadia Benali
- Date: 18/12/2026
- Valid until: 18/01/2027
- Currency: DZD
- Warranty: 20 days
- Status: Draft

Use the same content in all three translations. The wording can be entered manually as follows:

**Executive summary**

- EN: `Mina Mobility needs one reliable view of vehicle availability and late pickups. Qodily will design and build a dispatch console that brings operations into one live workflow, reducing missed pickups and giving managers clear status at a glance.`
- FR: `Mina Mobility a besoin d'une vue fiable de la disponibilité des véhicules et des retards. Qodily concevra et développera une console de dispatch qui réunit les opérations dans un flux en temps réel.`
- AR: `تحتاج Mina Mobility إلى عرض موثوق لتوفر المركبات وعمليات الاستلام المتأخرة. ستصمم Qodily وحدة تحكم للتوزيع تجمع العمليات في سير عمل مباشر وتقلل عمليات الاستلام الفائتة.`

**Vision**

- EN: `Create a calm, fast web application where dispatchers can see vehicles, pickups, delays, and next actions in one place.`
- FR: `Créer une application web claire et rapide où les répartiteurs voient les véhicules, les collectes, les retards et les prochaines actions au même endroit.`
- AR: `إنشاء تطبيق ويب واضح وسريع يرى فيه الموزعون المركبات وعمليات الاستلام والتأخيرات والإجراءات التالية في مكان واحد.`

Add three objectives, each with at least one measurable criterion:

1. Live vehicle view — Must — first status visible in under 3 seconds.
2. Pickup monitoring — Must — late pickup alert appears within 60 seconds.
3. Operations reporting — Should — manager can export a weekly report.

Add these phases and fixed prices:

| # | Phase | Price |
|---:|---|---:|
| 1 | Discovery and architecture | 180,000 DZD |
| 2 | UX/UI and prototype | 260,000 DZD |
| 3 | Frontend dispatch console | 520,000 DZD |
| 4 | Backend, database, and GPS integration | 620,000 DZD |
| 5 | QA, deployment, and handover | 220,000 DZD |

Subtotal: `1,800,000 DZD`  
Remise: `100,000 DZD` fixed  
Total: `1,700,000 DZD`

Payment milestones:

- Deposit: 30% — `510,000 DZD` — due on acceptance.
- Phase 2 acceptance: 20% — `340,000 DZD`.
- Phase 4 acceptance: 30% — `510,000 DZD`.
- Final handover: 20% — `340,000 DZD`.

Add the fixed boundaries: major architecture changes require a change request/new proposal; accepted phases do not reopen without a priced change; warranty covers in-scope defects only; cancellation retains the deposit; delays record whether the client, Qodily, or a third party caused them.

Check:

- [ ] Edit the live branded preview rather than a disconnected form.
- [ ] Attempt to send with Arabic missing; it is rejected or clearly warned.
- [ ] Save version 1, create revision version 2 with `GPS vendor scope clarified`, then accept version 2.
- [ ] Confirm version 1 remains visible and immutable.

## 7. Convert proposal into a client project

Convert the accepted proposal once:

- Project name: `Fleet Dispatch Console`
- Client: Mina Mobility
- Status: Awaiting deposit / Planning
- Agreed price: 1,700,000 DZD
- Start: 2027-01-05
- Target finish: 2027-04-02
- Deposit status: Pending

Expected: accepted proposal snapshot is visible; a second conversion attempt is rejected.

## 8. Project execution: phases, deliverables, tasks

Create these phases:

| Phase | Status | Price | Target |
|---|---|---:|---|
| Discovery and architecture | In progress | 180,000 | 2027-01-16 |
| UX/UI and prototype | Planning | 260,000 | 2027-01-30 |
| Frontend dispatch console | Planning | 520,000 | 2027-02-20 |
| Backend and GPS integration | Planning | 620,000 | 2027-03-20 |
| QA, deployment, handover | Planning | 220,000 | 2027-04-02 |

Under phase 1 add:

- Deliverable: `Approved operations map` — PDF — required — acceptance: all dispatcher states mapped.
- Deliverable: `Technical architecture note` — PDF — required — acceptance: frontend/backend/data boundaries approved.
- Task: `Interview dispatcher workflow` — Lina Ferrat — In progress.
- Task: `Document GPS vendor contract` — Sami Touati — Available/claimable.

Test direct assignment, claiming, status transitions, blockers, internal review, client review, revision requested, and completion.

Try to approve phase 1 before both required deliverables are accepted. It must be rejected. Then submit, add a client note, revise, resubmit, and accept.

## 9. Project detail subpages and records

On the dedicated project page, check every tab/page:

### Timeline

- Add milestone `Architecture approval` for 16/01/2027.
- Add one delay of 2 days owned by `Client`, then revise the target.

### Issues / changes

- Add issue `GPS vendor access pending`, status Blocked, owner Third party.
- Add major change request `Add automatic driver rerouting` with price impact `180,000 DZD`, timeline impact `10 days`, warranty impact `Review required`.
- Leave it pending; confirm it cannot silently alter the accepted baseline.

### Meetings and communications

- Online meeting: 06/01/2027, participants Nadia/Lina/Salim, notes `Confirmed dispatcher roles`, decision `Mina approves the first workflow draft`.
- In-person meeting: 20/01/2027, location `Mina Mobility — Oran`, notes `Reviewed prototype`, follow-up `Return consolidated feedback`.
- Communication: email from Salim, request `Move late pickup alert above the fold`, status Open.

### Payments

Record manually as admin:

1. Deposit — 510,000 DZD — 07/01/2027 — BaridiMob — Verified — reference `BM-ATLAS-001` — attach optional PDF proof.
2. Phase 2 milestone — 340,000 DZD — 02/02/2027 — Cash — Recorded — note `Receipt to follow`.
3. Phase 4 milestone — 510,000 DZD — 25/03/2027 — Bank transfer — Planned/then Verified.

Check balance, milestone status, edit reason/history, CSV export, and print/PDF output.

### Files

Add `requirements.pdf`, `architecture.pdf`, `meeting-notes.docx`, `dispatch-screenshot.png`, and `content-calendar.xlsx`. Preview each supported type and delete only a test file.

### Closeout and support

Do not close the project while a required phase, payment, approval, or change request is open. After completing all phases:

- Final approval evidence: `Mina Mobility acceptance email — 02/04/2027`.
- Final payment: 340,000 DZD — 03/04/2027 — BaridiMob — Verified.
- Handover: `Admin guide and deployment credentials delivered`.
- Warranty: 20 days from final acceptance.
- Case-study permission: Allowed.
- Close project and open support request `Map marker alignment on Safari` marked warranty eligible.

Expected: status becomes Closed, warranty starts, audit entry identifies Nadia, and support request is linked to the project.

## 10. Freelancers, payouts, and finance

### Freelancer assignment and payout

- Assign Lina Ferrat 45% pool share to Fleet Dispatch Console.
- Assign Sami Touati 20% pool share.
- Create payout for Lina: `Discovery delivery`, 76,500 DZD, due 2027-01-20, Planned → Paid.
- Create payout for Sami: `GPS vendor research`, 34,000 DZD, due 2027-02-05, Planned.

Check freelancer detail, assigned projects, payout tab, edit icon, and export menu.

### General finance transactions

Create these transactions:

| Direction | Category | Amount | Date | Status | Note |
|---|---|---:|---|---|---|
| Income | Client deposit | 510,000 DZD | 07/01/2027 | Verified | Atlas deposit |
| Income | Phase payment | 340,000 DZD | 02/02/2027 | Verified | Prototype accepted |
| Expense | Freelancer payout | 76,500 DZD | 20/01/2027 | Recorded | Lina Ferrat |
| Expense | Hosting | 18,000 DZD | 01/02/2027 | Verified | Railway + storage |
| Income | Final payment | 340,000 DZD | 03/04/2027 | Verified | Final handover |

Test large-number cards, transaction history, edit/void protection, CSV, and print/PDF.

## 11. Messages and notifications

From Nadia send Karim:

> The Atlas architecture note is ready for review. Please check the Arabic headings before Friday.

Attach `architecture.pdf` and `dispatch-screenshot.png`.

From Karim reply:

> Reviewed. Arabic headings are aligned; I left one note on the phase table.

Check inbox/chat/details tabs, attachment cards, unread count in the sidebar, notification bell count, fixed Messages block, and desktop details panel open/close.

## 12. Dashboard and final verification

Return to Dashboard and confirm the new data is reflected in:

- Portfolio pulse and project counts
- Recent activity (created/updated project, phase, payment, freelancer, and message)
- Attention cards (blocked GPS access, pending change request, overdue/next action)
- Finance income/expense/net movement
- Notification and Messages counters

Repeat the following critical path in Arabic on a phone viewport:

`Sign in → create user → client request → lead/client → proposal → project → phase → deliverable/task → payment → approval → closeout → support`

Final acceptance:

- [ ] No page freezes while switching tabs.
- [ ] No horizontal clipping in Arabic or mobile.
- [ ] Every edit required the edit icon and locked again after Save.
- [ ] Every destructive action explained its consequence and required the hold gesture.
- [ ] All static labels translated; user-created names and notes remain unchanged.
- [ ] Refreshing any page preserves saved data.
- [ ] Exported CSV/PDF contains complete values, even when cards abbreviate large numbers.
- [ ] Every failure is recorded below with page, action, expected result, actual result, and screenshot.

## Failure log

| # | Page/action | Expected | Actual | Severity | Screenshot/link | Retest |
|---:|---|---|---|---|---|---|
| 1 |  |  |  |  |  |  |
| 2 |  |  |  |  |  |  |
| 3 |  |  |  |  |  |  |
