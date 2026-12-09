# Plan: User Management screens in the POC

Sources: FRS-UDP-UM rev 1.1, SRS-SS-AUTHZ rev 0.6 (Appendix B), SRS-SS-IAMAUTH rev 2.2.
Request: the team leader's e-mail (Phase 1 now, Phase 2 next).

**Ground rules from the documents, applied to every screen**
- Arabic and English everywhere (FRS 3.6, AS-NFR-07, NFR-10).
- An action a person may not take is **hidden, not disabled** (B.6 rules, UM-FR-027).
- Messages never show a permission key, rule id, reason code or trace (AS-DEC-15, FRS ch. 12, SDK-AUTH-FR-099).
  - Staff see the name of a role that would allow the action.
  - Customers see a plain message and a remedy.
  - Reason codes appear only in the admin Simulator.
- Every list can be exported by those allowed to read it. Dates are dd.mm.yyyy.
- Every change goes to the audit log (who, when, what, approved by whom).
- Masked values say they are hidden (UM-FR-046, AS-DEC-13).
- The wireframes set content and flow, not the look. We keep our own design system.

---

## Phase 1: private portal (staff, DGE sign-in)

The e-mail says **no sign-in screen is needed**, because staff sign in with DGE SSO and MFA.
- The POC keeps the persona picker as a test tool only, marked "simulation".
- The DGE sign-in page you asked for earlier would be a simulated Microsoft-style redirect with number matching, like UAE PASS.
- That is optional and contradicts "no sign-in screen". **Decision needed (see the end).**

### 1. Roles and permissions (screen map B.1)

Done this session:
- Six admin roles.
- Page keys and numbered actions, built like Digital Contracts.
- A `UserTypeEnum` id: 1 internal, 2 external, 3 legacy account.
- Dummy permissions per role.
- Menu filtering and the page guard.

Still to fix, so it matches the full B.1 table:

| Page | Platform admin | Domain admin | Domain owner | InfoSec | Auditor | Delegation officer |
|---|---|---|---|---|---|---|
| Home | Yes | Yes | Yes | Yes | Yes | Yes |
| People | Read | Read; interim form | Read (own domain) | Read | Read | No |
| Approvals | Platform items | Own domain items | High-risk roles | InfoSec items | Read all | No |
| Roles | Platform roles | Create, change (own) | Read | Read | Read | No |
| Policies | Platform policies | Create, change (own) | Read | Read | Read | No |
| Services | Read; reconciliation | Read | Read | Read | Read | No |
| Delegations | Read | No | No | Read | Read | Read |
| Portal groups | Change | Read | Read | Approve external | Read | No |
| Reports | Yes | Own domain | Own domain | Yes | Yes | Delegations only |
| Simulator | Yes | Own domain | Own domain | Yes | Yes | No |
| Birthright rules | Platform roles | Create, change (own) | Read | Read; approve high-risk | Read | No |

Fixes needed:
- The domain admin must **not** see Delegations.
- The delegation officer must see **Reports** (delegations only).
- Add the new pages (Policies, Portal groups, Reports, Business tasks, Birthright) to the table.
- **Saviynt page stays** in admin, as you asked. It becomes the "Reconciliation" tab of Reports (B.6.18) and also keeps its own page.

### 2. Pages B.6.1 to B.6.19

✅ exists · 🟡 exists, needs work · ❌ new

| # | Page | Now | Work |
|---|---|---|---|
| B.6.1 | No access (B-01) | 🟡 | Show name, roles (none), pending requests (none), identity source. Add **Request access in Saviynt** and **Contact service desk**. No menu at all. |
| B.6.2 | Home (B-02) | 🟡 | Counters: waiting for me, submitted by me, registration alerts, staff not in Saviynt, expiring soon. Top of the queue. Only the person's domains. |
| B.6.3 | People directory (B-03) | 🟡 | Add the access status column (No access / Active / Expiring / Suspended), last sign-in, filters (domain, unit, status) and export. |
| B.6.4 | Person with no access (B-04) | 🟡 | Expected birthright role, the interim option (interim mode only), **Request in Saviynt**, **Simulate a role**. |
| B.6.5 | Person with access (B-05) | 🟡 | Tabs: Assignments (version, scope, source Saviynt/Birthright/Interim, dates, last use, status), Effective permissions, Delegations held, History. Suspended assignments show the reason and date. |
| B.6.6 | Interim assignment (B-06) | ❌ | Form: role, scope, start and end date (required), justification, live checks, risk, approver, Submit. Only in interim-mode domains. |
| B.6.7 | Approvals inbox (B-07) | 🟡 | Add all item types, next approver, waiting time, a "Submitted by me" tab with **Withdraw**, and per-role visibility (B.5). |
| B.6.8 | Approval detail (B-08) | 🟡 | Approval path (done, current, next), diff against the published version, people affected, what happens on publish. Add **Request changes**. A comment is required for Request changes and Reject. |
| B.6.9 | Services and permissions (B-09) | 🟡 | Per-service version in UAT and production, status (In sync, Blocked, Not promoted), version diff, registration log for the platform admin. |
| B.6.10 | Resource detail (B-10) | ❌ | Own page: owner attribute, actions (portals, sensitivity, roles using each), policy attributes, masked fields. |
| B.6.11 | Business tasks (B-11) | ❌ | Task list and detail: required and optional permissions with domain and share status, audiences, roles using it, status. Data owners **approve or refuse a share**. |
| B.6.12 | Roles list (B-12) | 🟡 | Add risk, holders, owner and status filters. **New from a template** (Viewer, Officer, Reviewer, Approver, Domain Admin), **New version**, **Retire** (no holders only). |
| B.6.13 | Role builder (B-13) | 🟡 | Description, scope types, owner, direct permission with a reason, attach policies, **Save draft**. Live checks: risk, conflicts, fields revealed, holders. **Shows which screens and tasks the role opens** (AS-NFR-07). |
| B.6.14 | Policy editor (B-14) | ❌ | List and editor: name in English and Arabic, permissions, effect, condition rows (attribute, operator, value; AND/OR groups), denial message in English and Arabic, test cases with **Run tests**. Submit only when allow and deny tests pass. |
| B.6.15 | Simulator (B-15/16) | 🟡 | Explain mode (all failures), the user message and the remedy, **what-if** with a draft role or policy, and **task mode** (B-16). |
| B.6.16 | Delegations (B-17) | 🟡 | Add the mapped platform role, case reference, "what the representative sees", filters, open in simulator. |
| B.6.17 | Portal resource groups (B-18) | ❌ | Grid of actions × portals (in, out, not allowed). The platform admin changes it, InfoSec approves external entries, and there is a per-portal report export. |
| B.6.18 | Reports and reconciliation (B-19) | ❌ | Tabs: Who can do what · Reconciliation (from the Saviynt page) · Dormant access (90 days) · Denials · Audit log. All with export. |
| B.6.19 | Birthright rules (B-20) | 🟡 | Today it is a read-only list in Saviynt. Add a full page with the rule editor (designation, grade, unit and below, roles and scope), an **effect preview** (who gains or loses, conflicts, risk, approvers), versions, and submit for approval. |

### 3. Journeys (B.2 to B.5)

- **B.2 lifecycle:**
  - Show the person's state (No access → Requested → Pending → Birthright/Active → Expiring → Suspended → Ended) on the person page.
  - Show the FRS three-status split: identity account, UDP access, and each assignment.
- **B.3 registration:** a demo button that "registers" a new service version, which shows the added/removed diff and a blocked state.
- **B.4 policies:** in the policy editor.
- **B.5 approvals:** each item type routes to the right approvers. Maker ≠ checker everywhere.

### 4. Shared work for Phase 1

- A **message catalogue**: one English and Arabic text per decision step (0 to 9), with the role name for staff and no codes.
- An **export** button on every list (CSV).
- **dd.mm.yyyy** dates everywhere.
- **Domain scoping**: a domain admin sees only their domain's people, roles and items.
- **Interim mode per domain** (interim → cut-over → enforced) in the dummy data, so the interim form appears only where allowed.
- **Dummy data** for the new pages: policies, tasks with share status, portal groups, report rows, versions.

---

## Phase 2: public portal (next, after Phase 1 is approved)

| Screen | Now | Source |
|---|---|---|
| Sign-in with both options (UAE PASS, username/e-mail/mobile + password) | ✅ | UC-02, UC-14, FR-LOC-01 |
| One-time code by e-mail **or SMS** as the second factor (pick channel, resend) | ❌ | FR-LOC-04, UM-FR-058, AC-20 |
| Wrong password → after N tries, offer a reset | 🟡 | AC-23, UM-FR-057 |
| **Forgot password** link and flow (code, then new password) | 🟡 | UC-12, FR-LOC-03 |
| **Link existing account to UAE PASS** (prove both in one session) and its result | ❌ | FR-LOC-07, AC-22, UM-FR-061 |
| **Upgrade required**: SOP1 (upgrade in UAE PASS) and local account (link UAE PASS) | ❌ | FR-CU-06, AC-09, FR-LOC-06, AC-21 |
| **Choose an establishment** after sign-in, and a **header switcher** back to individual | 🟡 | FR-EST-01/02, UC-03 |
| Local account refused outside its own app | ❌ | BR-UM-17, AC-UM-32 |
| UAE PASS number matching | ✅ | (built this session) |

Open points, waiting for the client:
- New-user registration (UM-OP-27, Q-LOC-03).
- Who owns the delegation screens (AS-Q-19).
- Profile/onboarding after the first UAE PASS sign-in (UM-OP-02).
- Number of attempts, code length and code lifetime: not specified anywhere.

---

## Order of work

1. Fix the B.1 permission table and add page keys for the new pages.
2. Shared pieces: message catalogue, export, dates, domain scoping, interim mode.
3. Improve the existing pages: B.6.1–B.6.5, B.6.7, B.6.8, B.6.12, B.6.13, B.6.15, B.6.16.
4. New pages: Interim assignment, Business tasks, Policy editor, Portal groups, Reports (with Saviynt reconciliation), Birthright rules, Resource detail.
5. Check every role persona in Arabic and English, then push.
6. Phase 2 screens, after you approve Phase 1.

---

## Decisions needed before starting

1. **Internal sign-in page:**
   - The e-mail says Phase 1 needs no sign-in screen.
   - Earlier you asked for a simulated DGE sign-in page.
   - Should we keep it as a demo-only page, or drop it?
2. **Saviynt page:** keep it as its own page **and** show reconciliation inside Reports (recommended), or merge them?
