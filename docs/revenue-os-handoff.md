# Revenue OS · Developer handoff

**Core flow** — Choose a workspace → open Pipeline → find a lead → log a call → schedule a demo → record the outcome → track the agreement.

Revenue OS is a React and TypeScript CRM demo. Use sample data. The sign-in, Google access and dialer controls demonstrate the interface. Production authentication, authorization and webhook delivery require separate verification.

## 1. Landing page and entry

| Section | User action and result |
| --- | --- |
| Hero · `/` | Scroll to Benefits or select **Sign in** to open `/login`. The ribbon follows the scroll position. |
| Benefits · `#benefits` | Read how Today, demo scheduling and Pipeline fit into a rep’s day. |
| Walkthrough · `#walkthrough` | Select a step to see Westbridge College’s first call, callback and demo booking. |
| Agreement · `#agreement` | Continue the example through demo notes, proposal follow-up and signature. Both chapters change only the sample card. |
| Workspaces · `#workspaces` | Choose a card to preview its workspace on the login screen. |
| FAQ · `#faq` | Expand answers or use **Open your workspace** to reach login. |
| Login · `/login` | Choose a workspace directly or select the email/Google demo path. Successful entry opens `/pipeline` in board view. |

| Workspace | Login link | Primary action | Plan | Agreement page |
| --- | --- | --- | --- | --- |
| Campus OS | `/login?team=campus` | Add College | Campus Plan | Deals & MOU |
| Hack My Website | `/login?team=security` | Add Account | Audit Plan | Deals & MSA |

Use the active workspace’s labels, plans and records. Both agreement labels share the route `/deals-mou`. A login query selects the preview. It does not start a session.

## 2. Daily sales workflow

| Screen | What the user does | What to verify |
| --- | --- | --- |
| Pipeline · `/pipeline` | Filter by source, state or partner. Open a card or drag it to a new stage. | Recalculate lane counts and values. Keep closed deals out of the seven open lanes. |
| Leads · `/leads` | Search by organisation, contact, city, email or owner. Open the lead drawer to review the record. | The drawer and Pipeline show the same stage and owner. |
| Today · `/today` | Work through due callbacks, review the next meeting and record field visits. | Show **All caught up** when the call queue is empty. |
| Call log · `/calls` | Pick a lead, record the conversation and set the next callback. Filter history by date, outcome or search text. | The call belongs to the selected lead. The callback appears in Today when due. |
| Meetings · `/meetings` | Create a meeting or book a 45-minute demo. Select the lead, date, time and optional HTTPS video link. | Use Asia/Kolkata time. A demo sets stage 5, saves the start and link, sets the callback date and clears the completed flag. |
| Demos · `/demos` | Review leads awaiting scheduling, upcoming demos and past demos missing outcomes. Record the result. | A completed demo leaves the pending list and appears in completed demos. |
| Agreements · `/deals-mou` | Filter by agreement stage and review outstanding or signed deals. | Signed records remain accessible after leaving the open board. |

**Stage reference** — The open board uses IDs 1–7. In Campus OS these are Start → Follow-up → Email Sent → Scheduling Demo → Scheduled Demo → MOU Sent → Follow-up MOU Sent. ID 0 is Not Interested. IDs 8–10 cover MOU Signed, Free Pilot Session and Final Stage. These are board categories, not a requirement to visit every stage.

## 3. Reporting, management and preferences

| Screen | Features and access |
| --- | --- |
| Dashboard · `/dashboard` | Review callbacks, call activity by period, upcoming work and pipeline performance. |
| Team · `/team` | Admins compare reps by calls, pipeline value, signed deals and overdue work. |
| Attendance · `/attendance` | Admins review monthly attendance and shift status. Shift controls cover working, away and off shift. |
| Playbook · `/playbook` | Review workspace-specific sales guidance, pricing and pitch material. |
| Settings · `/settings` | **Workspace** switches between left and top navigation immediately. The sidebar can collapse to icons. **Save settings** applies the daily call target of 10–200. Treat dialer values as demo configuration. |

**Access and state**

- Associates who visit Team or Attendance are redirected to Today. Unknown routes fall back to Dashboard for Admins and Today for Associates. Normal workspace entry always opens Pipeline.
- The shell provides navigation, search, workspace-specific creation and feedback through toasts. Preserve the current page when changing navigation layout.
- The active workspace uses sessionStorage. Navigation uses localStorage per workspace and role. The daily target is shared on the device. Filters and onboarding preferences also use localStorage. Do not assume edits sync across devices.

## 4. Blue glass design system

Use the existing CSS variables and shared components first. The values below describe the rendered light-blue CRM, including rules scoped under the legacy `.dark` class.

| Element | Implementation guidance |
| --- | --- |
| Colour | Background `#EDF3FF`, card base `#F3F7FF`, primary text `#101F40`, secondary text `#455779`, primary action `#244FC6`, focus ring `#2756CF`. |
| Glass surfaces | Use a 125° gradient from `#FFFFFFBF` to `#FFFFFF78`, a 1px `#FFFFFFC9` border and a soft `0 12px 32px #25448910` shadow. Keep data tables easy to scan. |
| Active state | Use the blue gradient `#2860DD → #687CF3` with white text for selected navigation. Pair stage colours with labels. |
| Typography | Manrope with sans-serif fallback. CRM titles typically 28px bold, panel titles 16px semibold, body and controls 13–15px. Reserve Georgia italic for landing-page emphasis. |
| Layout | Use a 4px spacing grid. Start with 16px mobile and 28px desktop page padding, 16–20px panel padding and 20px CRM panel corners. Public glass cards use 28px corners. |
| Components | Reuse Button, selectors, dialogs, lead drawer, call sheet and Lucide icons. Label icon-only controls. Preserve keyboard focus, empty states and validation messages. |
| Responsive behaviour | Stack public cards on narrow screens. Keep horizontal scrolling inside Pipeline. Test collapsed navigation, mobile menus and long account names. |
| Motion | Landing cards enter once over roughly 0.7s. CSS drives the ribbon. CRM panels rise 20px from 95.5% scale and settle over 540ms, staggered by 32ms. Hover lifts CRM cards 3px on fine pointers. Respect reduced motion. |

## 5. Implementation and smoke test

| Change | Start here |
| --- | --- |
| Routes, guard rules and login | [App.tsx](../src/App.tsx) · [AppShell.tsx](../src/components/shell/AppShell.tsx) |
| Workspace data and preferences | [AppContext.tsx](../src/context/AppContext.tsx) · [mockData.ts](../src/data/mockData.ts) |
| Public site and ribbon | [LandingPage.tsx](../src/pages/LandingPage.tsx) · [story.css](../src/pages/story.css) |
| CRM styling and motion | [index.css](../src/index.css) · [experience.css](../src/experience.css) · [motion.ts](../src/lib/motion.ts) |

Run `npm run dev` and open the local URL printed by Vite. Before handoff, run `npm run build` and check the following with sample data.

1. Enter each workspace from its landing card. Verify the correct creation label and seven open lanes.
2. Log a call, set a callback and book a demo. Confirm the same record appears in Leads, Meetings and Demos.
3. Complete the demo and move the deal to a signed stage. Check Agreements and the open board.
4. Switch to Associate and test both restricted URLs. Change the navigation layout, reload and verify the preference.
5. Repeat navigation at mobile width, with keyboard only and with reduced motion enabled.
