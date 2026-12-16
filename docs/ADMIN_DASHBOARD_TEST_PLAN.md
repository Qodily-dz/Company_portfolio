# Admin dashboard release test plan

This is the manual acceptance sequence for the combined release. Run it in this
order and record the result before moving to the next step. Use the same seeded
admin account for the whole pass, then repeat the Arabic/RTL checks with an
Arabic locale selected.

## 0. Release and session baseline

- Open the Railway dashboard URL in a private browser window.
- Sign in as an admin and confirm the header, sidebar, theme switch, language
  selector, search, account menu, and notification bell render.
- Refresh once and confirm the session remains active.
- Expected: no console error, no horizontal overflow, and the current page title
  matches the selected navigation item.

## 1. Navigation, responsive behavior, and localization

- Test every sidebar item once on desktop.
- On a phone viewport, tap the menu icon to open the full sidebar, tap outside to
  close it, then swipe from the correct edge to open the rail and swipe again to
  expand it.
- Switch English → French → Arabic. In Arabic, confirm the sidebar is on the
  right, the page title and controls are translated, and text direction is RTL.
- Repeat one drawer and one table on mobile in each language.

## 2. Dashboard

- Confirm the featured metric, supporting metrics, line chart, donut chart,
  attention links, activity, loading skeleton, and empty states.
- Refresh and switch theme. Confirm the header stays above content and no chart
  or card overflows.

## 3. Leads and contact requests

- Create a lead with source, type, received date, follow-up, notes, company,
  budget, and timeline.
- Open its view, edit it, change stage, add a note, and delete only after the
  hold-to-confirm interaction completes.
- Open a contact request. Confirm details, description, status read-only mode,
  edit icon, notes, and delete icon.
- Confirm the request list is one row/block per request on mobile.

## 4. Projects and proposals

- Create a project linked to a client or lead. Verify the dedicated project page
  opens instead of a drawer.
- Confirm Details, Execution, and Workspace tabs render immediately with a
  skeleton while data loads.
- Edit only through the pencil icon, save, refresh, and verify persistence.
- Try deleting an active project. It must be rejected. Cancel it first; verify
  freelancers are unlinked and tasks are cancelled, then hold to delete.
- Create a proposal from the dedicated authoring page. Edit the live branded
  preview, select a client/lead, complete English/French/Arabic mandatory fields,
  save, revise, and verify the version history.
- Attempt to send with one mandatory translation missing; the API must reject it.
- Accept only with acceptance language and evidence, then convert once to a
  project. A second conversion must be rejected.

## 5. Execution workflow

- Add a phase, deliverable, and task. Assign a freelancer directly.
- Walk a task through valid states and confirm invalid transitions are rejected.
- Try to approve a phase while a required deliverable is not accepted; it must
  be rejected.
- Record internal approval, client changes, resubmission, and client acceptance
  evidence. Confirm the deliverable history remains visible.
- Record a major architecture change request and verify price/timeline/warranty
  impact fields are retained.

## 6. Workspace, payments, and closeout

- Open Meetings, Communications, Decisions, Delays, Payments, Closeout, and
  Support one at a time. Confirm each tab shows its own skeleton and only its
  own data request.
- Record a deposit, milestone, and cash/mobile/bank transaction with an admin
  note and optional proof.
- Try to close a project with an open change, incomplete phase, missing final
  approval evidence, missing final payment verification, or unchecked warranty;
  each must be rejected.
- Complete the closeout checklist, set a project-specific warranty duration,
  and verify the project becomes closed with an audit entry.

## 7. Finance and freelancers

- Switch between Finance and Payouts tabs.
- Create, edit, void, export CSV, and print/save PDF for a transaction.
- Confirm large DZD values abbreviate safely on cards and remain fully readable
  in history/export output.
- Create/edit/view/delete a freelancer, assign projects, add a document, create a
  payout, and verify the payout appears in its tab.

## 8. Campaigns, media, and website controls

- Switch campaign cards/table/calendar views. Create a campaign and content item.
- Open the dedicated campaign page and preview an image, video, PDF, and
  spreadsheet in the in-page reader.
- Confirm folder hover motion, reduced-motion behavior, and Arabic RTL layout.
- Check Media, Website content, Navigation, and SEO CRUD plus mobile drawers.

## 9. Messages and notifications

- Open Messages and confirm Inbox, Chat, and Details tabs on mobile.
- Send a message between two seeded admin accounts and attach a PDF/image.
- Confirm the sidebar unread badge increments, the notification bell shows a
  count, and the fixed Messages block links to Messages without duplicating
  messages in the notification feed.
- Open/close the desktop details panel and confirm it is hidden by default.

## 10. Final regression and release gate

- Run frontend typecheck, lint, and production build.
- Run backend typecheck and production build.
- Run the API health check and smoke-test protected admin endpoints.
- Repeat the critical path in Arabic on mobile: sign in → lead → proposal →
  project → phase → payment → closeout.
- Ship only when all steps above pass or a failure is explicitly recorded as a
  deferred issue. The known project-tab latency issue remains a must-fix item
  until measured otherwise; it must not be marked resolved by deployment alone.
