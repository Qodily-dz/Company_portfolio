# Admin dashboard form inventory

This is the validation pass order for the admin dashboard. A form is complete only when required fields are marked, submit/Save exposes inline red errors, the API error is mapped back to the field, and the success/error path is verified.

## Native form flows

1. Login — `LoginScreen.tsx`
2. Finance transaction — `sections/Finance.tsx`
3. Freelancer profile and payout — `sections/Freelancers.tsx`
4. Client-project execution — `sections/ProjectExecution.tsx` (phase, deliverable, task, edit drawers)
5. Client-project workspace — `sections/ProjectWorkspace.tsx` (changes, meetings, communications, decisions, delays, payments, closeout, support)
6. Proposal creation — `sections/Proposals.tsx`, `ProposalCreateEditor.tsx`, `ProposalCreateWorkspace.tsx`, `ProposalDirectEditor.tsx`
7. Team messages — `sections/TeamMessages.tsx` and `sections/Messages.tsx`

## Drawer and save-button CRUD flows

8. Projects and case studies — `sections/Projects.tsx` (case-study slug is mandatory)
9. Client projects — `sections/ClientProjects.tsx`
10. Insights/articles — `sections/Insights.tsx`
11. Services and service pillars — `sections/Services.tsx`
12. Navigation links — `sections/Navigation.tsx`
13. Users — `sections/Users.tsx`
14. Website content — `sections/Website.tsx`
15. SEO — `sections/Seo.tsx`
16. Leads and clients — `sections/Leads.tsx`
17. Campaigns and campaign content — `sections/Campaigns.tsx`
18. Settings — `sections/Settings.tsx`
19. Media library uploads — `sections/Media.tsx`
20. Proposal detail translation editor — `sections/ProposalEditor.tsx`

## Shared acceptance criteria

- Required fields have a red `*` and are marked `required` or validated before the request.
- A submit attempt with a missing value keeps the drawer open, focuses the first invalid field, and shows a red inline message.
- Server validation uses the same rule and returns field-level errors rather than an opaque JSON toast.
- A successful save clears the field errors and closes or transitions the drawer as designed.
- RTL uses the same field/error placement and does not move focus to the wrong language tab.
