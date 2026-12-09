# Vikasita Keralam Mobile App — Complete Product, Functional, UI/UX and Technical Documentation

> **Work in progress — not a complete inventory.** This document records the source findings verified so far. It is not yet the requested single source of truth: screen-by-screen coverage, field and action inventories, permission enforcement, flows, API analysis, screenshots, QA traceability and totals remain to be verified. Do not interpret omitted functionality as absent.

## Document information

| Item | Value |
|---|---|
| Scope | Existing mobile experience and directly supporting shared code |
| Review date | 8 December 2026 |
| Method | Read-only inspection of selected source files; no interactive acceptance testing |
| Evidence | Repository source paths and line numbers below; working-tree contents, including pre-existing modifications |
| Status | Partial draft; counts and completeness are not certified |

## How to use this handbook

Start with the overview and sitemap for a quick introduction. Product and design teams can then follow the navigation and user-flow sections. Developers and QA can use the source references, validation tables and test scenarios. “Verified” means observed in source; it does not mean a test was run. “Simulated” means the code uses sample data or local behavior. “Unable to verify” means the available evidence is insufficient.

### Contents

- [Product and implementation overview](#product-and-implementation-overview)
- [Mobile sitemap](#mobile-sitemap)
- [Login and OTP](#authentication-flow--verified-code-behavior)
- [Guest eligibility and assistance](#guest-eligibility-and-assistance--detailed-flow)
- [Application collection and actions](#application-collection-status-and-document-actions)
- [Roles and permissions](#configured-permission-actions-and-role-presets)
- [Location models](#location-models-and-designation-catalogue)
- [Reports and notifications](#reports-screen-state-and-drill-down)
- [Technical evidence](#technical-evidence-and-limitations)
- [QA scenarios](#candidate-qa-scenarios--not-executed)
- [Coverage checklist](#coverage-checklist)

## Mobile sitemap

**Figure FIG-001 — Source-observed mobile views.** Solid arrows show a documented navigation or container relationship; dotted arrows indicate a conditional branch. This is a working map, not a certified inventory of every popup or route. Source: `src/routes/mobile.tsx`, `AdminMobilePreviewModal.tsx:14390–14590`, `AdminMobileAppBottomNav.tsx`.

```mermaid
flowchart TD
    Start([Open /mobile]) --> Shell[Mobile preview]
    Shell -. Guest .-> Guest[Guest home]
    Shell -. Non-guest .-> Home[Dashboard]
    Guest --> Browse[Browse schemes]
    Guest --> About[About and contact]
    Guest --> Auth[Login and OTP]
    Browse --> Detail[Scheme details]
    Detail -. Guest .-> Eligibility[Eligibility questions and results]
    Eligibility --> Help[Assistance form and demo OTP]
    Home --> Apps[Applications list]
    Home --> Applicants[Applicants list and profile]
    Home --> Beneficiaries[Beneficiaries list]
    Home --> Users[Users and worker profile]
    Home --> Reports[Reports and drill-down]
    Home --> Settings[Settings, profile, roles and designations]
    Home --> Notices[Notifications and activity]
    Apps --> AppDetail[Application detail tabs]
    Home --> Create[Create applicant]
    Create --> Collection[Scheme selection and collection]
    Collection --> AppDetail
    Home --> Schemes[Scheme catalogue]
    Schemes --> Detail
    Home --> Requests[Requests and assignment]
```

The application contains both sample information and local browser state. A screen or button shown in this map is not proof that it connects to a production service.

## Product and implementation overview

The repository exposes `/mobile` through TanStack Router. That route renders `AdminMobilePreviewModal` with `standalone` and `isOpen` set to true. This is a browser-based mobile preview in a React/TypeScript application; a separately packaged native mobile application has not been established by this review. The preview contains both a guest experience and administrative/party-worker experiences. Source: `src/routes/mobile.tsx:1`, `src/components/admin/AdminMobilePreviewModal.tsx:3498`.

The examined implementation includes seeded application records, generated beneficiary examples and initial mock helpdesk requests. These demonstrate interface behavior and must not be treated as evidence of production data or a live service. Source: `AdminMobilePreviewModal.tsx:85, 885, 2263, 2332, 3823`.

## Initial information architecture

The following is a source-verified partial inventory, not a complete sitemap. Individual conditional views and permissions require further tracing.

| Reference | Area or view | Evidence |
|---|---|---|
| SCR-001 | Standalone mobile preview | `src/routes/mobile.tsx:4` |
| SCR-002 | Mobile login | `src/components/admin/MobileAuthFlow.tsx:22` |
| SCR-003 | OTP entry | `MobileAuthFlow.tsx:22` |
| SCR-004 | Home / overview | `AdminMobileAppBottomNav.tsx` |
| SCR-005 | Applications | `AdminMobileAppBottomNav.tsx` |
| SCR-006 | Create applicant profile | `AdminMobileAppBottomNav.tsx` |
| SCR-007 | Schemes | `AdminMobileAppBottomNav.tsx` |
| SCR-008 | Requests / helpdesk | `AdminMobileAppBottomNav.tsx` |
| SCR-009 | Guest eligibility questionnaire | `MobileGuestEligibilityQuestionnaire.tsx:406` |
| SCR-010 | Party-worker flow | `MobileCreatePartyWorkerFlow.tsx:902` |
| SCR-011 | Scheme creation flow | `MobileCreateSchemeFlow.tsx:436` |
| SCR-012 | Roles | `MobileRolesPage.tsx:93` |
| SCR-013 | Users list | `MobileUsersListTab.tsx:59` |
| SCR-014 | Settings | `MobileSettingsPage.tsx:147` |
| SCR-015 | Reports | `MobileReportsPage.tsx:1153` |

The bottom navigation component has five displayed actions: Home, Applications, Create, Schemes and Requests. Its `AdminMobileTab` type also contains `users`, though the five-item navigation array does not display a Users item. The Create button is labelled as creating an applicant profile. Source: `src/components/admin/AdminMobileAppBottomNav.tsx`.

## Authentication flow — verified code behavior

**SCR-002 Login.** The mobile number accepts digits and is truncated to ten characters. An empty number produces a required error; a number must match `^[6-9]\\d{9}$`. The request action schedules the OTP view after a client-side delay. The screen supports language switching, back navigation, guest continuation and a support callback. Source: `MobileAuthFlow.tsx:29–145`.

**SCR-003 OTP.** Six digit inputs are maintained in component state. A missing or incomplete code triggers a required error; the local expiry interval is five minutes. Resending is initially delayed for 30 seconds. On a six-digit, unexpired value, the component calls `onAuthenticated` after a delay; the inspected handler does not compare the code with a server-issued value. This is simulated UI verification, not evidence of secure authentication. Source: `MobileAuthFlow.tsx:26–28, 165–207`.

```mermaid
flowchart TD
  A[Mobile number] --> B{Valid Indian mobile format?}
  B -- No --> C[Show validation error]
  B -- Yes --> D[OTP entry after simulated delay]
  D --> E{Six digits and not expired?}
  E -- No --> F[Show required or expired error]
  E -- Yes --> G[Call authenticated callback]
  D --> H[Change number or resend after countdown]
```

## Application status terminology

The mobile list defines `application_received`, `document_verification_completed`, `applied`, `review`, `beneficiary`, `rejected`, `pending` and `assisted`. The list's visible status constant contains the first six; pending and assisted are excluded from that constant. The separate detail record status type includes `pending`, `in_review`, `approved`, `rejected` and `disbursed`. The stage configuration maps verification completed to detail status `approved` and beneficiary to `disbursed`; these labels should not be assumed to describe an authoritative government decision. The actual transition handlers and eligibility rules have not yet been completely traced. Source: `AdminMobilePreviewModal.tsx:817–867, 1210–1285`.

## Access-control model — partial

The preview's local role state begins as `state_admin` and can also represent `party_worker`; this does not by itself establish server-side authorisation. The shared role model defines administrative permissions for role management, access assignment and delegation. It defines data scopes `own_records`, `below_level`, `same_level` and `above_level`, while the mobile role permission matrix filters out `above_level` from its displayed choices. Default role data access assigns own records per permission module. Actual enforcement across mobile screens and server operations remains unverified. Sources: `AdminMobilePreviewModal.tsx:3500`, `src/data/role-management.ts:106–200`, `MobileRolePermissionMatrix.tsx:131–135`.

## Locations — partial

Application and report filters define organisational levels state, region, organisational district, mandalam, area and ward. The preview also maintains separate district, local body type, local body and ward selections. Parent-child relationships, the full assignment model and distinctions between organisational and administrative locations require further verification. Sources: `AdminMobilePreviewModal.tsx:1287, 3643–3661, 3704–3725`; `MobileReportsPage.tsx:153`.

## Technical evidence and limitations

The package lists React 19, TanStack Router/Start, Vite, TypeScript, Tailwind CSS, Radix UI, Lucide icons and Recharts. Package presence alone does not establish use on every mobile screen. Several features use React component state; application view preferences and role configuration use browser local storage. `role-management.ts` describes its local persistence as best-effort in a prototype. API endpoints, transport security, production authentication, deployment, accessibility and offline capabilities have not been comprehensively inspected. Sources: `package.json`; `AdminMobilePreviewModal.tsx:3374–3390, 3500`; `src/data/role-management.ts:23–70`.

The mobile codebase is substantial: the main preview component exceeds two million bytes, with separate large components for worker creation, scheme creation, reports and guest eligibility. This draft does not certify that all branches have been inspected. No screenshot, complete form inventory, test execution, definitive totals, ERD or API catalogue has been produced.

## Coverage checklist

| Topic | Current status |
|---|---|
| Mobile entry point, navigation bar, login/OTP | Partially documented from source |
| Application status types and sample data | Partially documented from source |
| Role scopes, organisation levels, technical stack | Partially documented from source |
| Every screen, modal, action, field, workflow and state | Not yet verified |
| Complete permissions matrix, data model, APIs and integrations | Not yet verified |
| Screenshots, QA cases, traceability and exact totals | Not yet produced |

## Additional navigation and conditional views

The preview stores navigation in component state as well as the `/mobile` route. The declared `mobileSubPage` alternatives include leaderboard, needs attention, recent activity, beneficiaries, users, applicants, user detail, notifications, applications, events and announcements, application detail, category schemes, scheme details, guest popular schemes, guest schemes, about, contact, scheme creation, settings and reports. These identifiers establish available view branches, not that every branch is reachable under every role. Application detail tracks its return destination among applications, user detail, reports, applicants and beneficiaries; applicant profile tracks whether it came from applicants or application detail. Application detail tabs are overview, applicant, scheme, documents, history and support; its collected-data subsection has details and files. Scheme detail maintains about and eligibility tabs. Sources: `AdminMobilePreviewModal.tsx:6854–6856, 7086–7092, 7694–7709`.

| Source | Trigger or state | Destination or behavior | Qualification |
|---|---|---|---|
| `/mobile` | Route load | Standalone preview | Source-level observation |
| Bottom bar | Home / Applications / Create / Schemes / Requests | Corresponding tab state | Role and conditional overrides require further review |
| Applicant profile | Tab selection | Applications or Information | `applicantProfileTab` |
| Application detail | Tab selection | Overview, Applicant, Scheme, Documents, History or Support | `appDetailView` |
| Application detail | Return | Stored originating subpage | Runtime back-button behavior not fully checked |
| Scheme detail | Tab selection | About or Eligibility | `schemeDetailTab` |
| Contact | Tab selection | State or District | `contactTab` |
| Events and announcements | Tab selection | Events or Announcements | `eventsSubTab` |

The applicant creation flow declares form, checking, eligibility result, eligible schemes, selected schemes, scheme details, collection saved, follow-up scheduled, collection record and applicant applications steps. This enumeration does not prove every transition is reachable or persisted. Source: `AdminMobilePreviewModal.tsx:797–815`.

## Forms and data collected — partial field inventory

These are component state identifiers, not a complete specification of field labels, requiredness or persistence. A blank default does not mean a field is optional. Do not infer production data storage from these state variables.

| Reference | Form | Observed fields | Evidence |
|---|---|---|---|
| FRM-001 | Mobile login | Mobile number; six OTP digit slots | `MobileAuthFlow.tsx:37–46` |
| FRM-002 | Applicant create | Full name, Aadhaar, country code (default `+91`), phone, email, date of birth, gender, religion, caste, marital status, occupation, minority, disability, student status and income range | `AdminMobilePreviewModal.tsx:4097–4100, 4150–4169` |
| FRM-003 | Applicant address | District, local body type, local body, ward, mandalam, house number, house name, street/locality, PIN; state fixed in this form as Kerala | `AdminMobilePreviewModal.tsx:4171–4181` |
| FRM-004 | Guest eligibility | Gender, date of birth, age, social category, religion, minority and disability status, disability percentage, student and employment status, marital status, occupation, current situation, BPL status, family income and location identifiers | `MobileGuestEligibilityQuestionnaire.tsx:42–63` |
| FRM-005 | Scheme creation | Three-step flow; benefit configuration, location selection, eligibility rules and custom fields are represented in state | `MobileCreateSchemeFlow.tsx:445–673` |
| FRM-006 | Worker | Two form steps, role and assignment levels, permissions, grants and data-access scope | `MobileCreatePartyWorkerFlow.tsx:915–916, 1148–1168` |

**BR-001 — Applicant matching.** After a phone value contains at least ten digits, the inspected code looks for exact digit matches in helpdesk requests and deduplicates matches by name. It also includes hard-coded demonstration matches for specific numbers. This is not evidence of a comprehensive duplicate-detection service. Source: `AdminMobilePreviewModal.tsx:4104–4145`.

**BR-002 — Address cascade.** Selecting a district clears the selected local body, ward and mandalam and clears the mandalam autofill flag. The remaining cascade and validations need separate verification. Source: `AdminMobilePreviewModal.tsx:4188–4196`.

**BR-003 — Guest eligibility.** The questionnaire declares 12 steps and the views questions, loading, results, browse, error and success. It maintains a separate assistance form/OTP/success state. Exact per-question visibility, matching rules and submission behavior have not been completely traced. Source: `MobileGuestEligibilityQuestionnaire.tsx:73–101, 406–449`.

**BR-004 — Scheme custom field defaults.** The scheme editor initializes accepted formats to PDF and JPG, maximum size to 5 MB, maximum count to one and a character limit to 250. These are editor defaults, not proven application-wide upload restrictions. Its preview state explicitly names simulated uploaded files and verified documents. Source: `MobileCreateSchemeFlow.tsx:634–673`.

## Lists, reports and filters — additional source findings

| Area | Source-observed controls and defaults | Limits |
|---|---|---|
| Applicants | Filter categories status, view as, location, group/sort and scheme; work view supports my work and team | Exact options, application and reset behavior require tracing |
| Users | Filter categories status, location, user, scheme and group/sort; separate draft and applied states; initial grouping none, sorting applications ascending; manual sort flag and expanded groups | Initial state does not by itself establish all runtime outcomes |
| Workers | Form, profile and list phases; profile tabs information and applications; assisted views applications and schemes; initial worker sorting name ascending and grouping none | User-visible labels and full permission checks remain unverified |
| Requests | Filter categories location, assignment, scheme and group/sort; separate pending and applied states; initial sort requested date descending; my-work/team state | Initial request records are mock data |
| Reports | Scheme and category selection; scheme status filters, grouping state, location and scheme filter drafts and applied filters | Source includes generated sample applications and location assignments, so displayed figures are not established as production metrics |

Sources: `AdminMobilePreviewModal.tsx:3823–3925, 7013–7030`; `MobileUsersListTab.tsx:57–110`; `MobileCreatePartyWorkerFlow.tsx:915–930, 1119–1135`; `MobileReportsPage.tsx:831–924, 1190–1290`.

## Profile, settings and roles — additional source findings

The settings component declares settings, roles, designations and user views. It loads custom designation records and overrides from browser storage, and maintains profile photo, name, role, phone, level and assignment override state. It defines application display modes `application_card` and `scheme_wise`. Their precise visibility and save behavior need further tracing. Source: `MobileSettingsPage.tsx:65–76, 96–147, 201–234`.

The roles component declares list, form and assign views, plus edit and deletion targets, a draft, scoped permissions and worker assignment selections. The shared model describes role management as creating, editing, duplicating and deactivating custom roles; access assignment and delegation are separate administrative permission IDs. This description is configuration evidence, not proof that every path is securely enforced. Sources: `MobileRolesPage.tsx:93–113`; `src/data/role-management.ts:106–135`.

## Security and persistence observations

The examined mobile login handler validates length and expiry locally, then invokes its callback without a server comparison. It should therefore be treated as a simulated flow until a separate authentication service is verified. The worker flow reads and writes worker records in browser local storage; settings and application-view preferences also use browser local storage. Browser storage should not be assumed to provide server-side access control or durable shared records. Sources: `MobileAuthFlow.tsx:165–207`; `MobileCreatePartyWorkerFlow.tsx:235–258`; `MobileSettingsPage.tsx:96–112`; `AdminMobilePreviewModal.tsx:3374–3390, 3637`.

The guest questionnaire removes its selected-scheme session-storage key on a code path; its full lifecycle has not been reviewed. A targeted search found no direct `fetch` call in the inspected mobile components, but dependencies can perform network calls; therefore the absence of direct calls is not a complete API inventory. Source: `MobileGuestEligibilityQuestionnaire.tsx:822`.

## Candidate QA scenarios — not executed

| ID | Area | Scenario and expected result | Priority |
|---|---|---|---|
| TC-001 | Login | Submit empty mobile number; required validation appears | High |
| TC-002 | Login | Enter a number outside the ten-digit 6–9 prefix format; invalid validation appears | High |
| TC-003 | OTP | Submit fewer than six digits; required error appears | High |
| TC-004 | OTP | Submit after local five-minute expiry; expired error appears | High |
| TC-005 | Applicant | Change district after selecting lower location fields; local body, ward and mandalam clear | High |
| TC-006 | Users | Change draft filter selections and compare with applied list before and after applying | Medium; exact expected behavior needs handler review |
| TC-007 | Navigation | Open application detail from each declared source and exercise back navigation | High; exact expected behavior needs runtime verification |
| TC-008 | Roles | Verify effective access for each configured permission and scope, including direct navigation | High; enforcement unverified |
| TC-009 | Guest eligibility | Exercise questions, loading, result, browse, error and success branches | High; conditions require tracing |

No test in this table has been marked passed or failed. These scenarios are a starting point, not the requested complete QA suite or requirements traceability matrix.

## Dashboard calculations and reporting classifications

The preview defines period-specific `MobileMetricsSnapshot` values for users, beneficiaries, pending, assisted, rejected, schemes, booth coverage, converted booths and SLA breaches. The preset figures are literal sample values. For an explicit range, `computeRawMetrics` multiplies fixed daily figures by `max(1, daysCount || 3)`, leaving scheme count and coverage fixed; for a single day it calculates a deterministic variation from day and month. Other periods use a preset, falling back to this month. These calculations produce demonstration values and are not verified operational statistics. Source: `AdminMobilePreviewModal.tsx:3193–3372`.

The report's `getApplicationBucket` tests statuses in order: rejected; received, verified or pending as pending; applied/review/in-progress as in review; beneficiary, approved, assisted or disbursed as approved; otherwise pending. Because tests are ordered, a workflow status can determine the bucket before a different detail status is considered. `getSchemeStats` counts the resulting buckets and uses array length for total. The filter matching helper separately maps received, verified, applied and review; its categories should not be presumed identical to the summary buckets. Source: `MobileReportsPage.tsx:997–1091`.

## Configured permission actions and role presets

The following table describes configuration in `src/data/party-workers.ts`, not verified authorization decisions. A permission entry or role label does not establish a backend restriction.

| Module identifier | Configured actions |
|---|---|
| `schemes` | `view_list`, `view_details`, `create`, `edit`, `delete` |
| `party_workers` (labelled Users) | `view`, `create`, `edit`, `delete`, `view_teams` |
| `applications` | `view`, `create`, `edit`, `delete` |
| `help_desk` | `view`, `assign_team_member`, `respond_reply` |
| `applicant_profile` | `create`, `edit`, `view`, `delete` |
| `roles` | `view`, `create`, `edit`, `delete` |
| `designations` | `view`, `create`, `edit`, `delete` |

| Preset ID | Schemes | Users | Applications |
|---|---|---|---|
| `state_admin` | List, detail, create, edit | View, create, edit, teams | View, create, edit |
| `district_admin` | List, detail | View, create, edit, teams | View, create, edit |
| `constituency_admin` | List, detail | View, create, edit, teams | View, create, edit |
| `local_body_admin` | List, detail | View, create | View, create, edit |
| `booth_admin` | List, detail | View | View, create |
| `party_worker` | List, detail | No keys in preset | View, create |
| `custom` | Empty initial preset | Empty initial preset | Empty initial preset |

The above is the literal initial preset array; other configuration, grants, custom roles or prerequisite handling may change effective permissions. The `state_admin` description says full module access, but the listed preset does not include every defined action. No role-by-screen enforcement matrix is verified. Sources: `party-workers.ts:455–790, 886–963`.

The mobile permission editor displays Create, View, Edit and Delete columns for its primary module rows. It displays separate Request and Team rows with View, Assign and Respond/Reply columns; Request maps Assign to `assign_team_member` and Respond/Reply to `respond_reply`, and Team View maps to `view_teams`. The editor excludes the above-level data scope from its selectable choices. During role save, selecting either role management or access assignment causes both administrative permission IDs to be retained; delegation remains separate. These describe the editor's configuration, not proof of server-side enforcement. Sources: `MobileRolePermissionMatrix.tsx:81–135`; `MobileRolesPage.tsx:68–90`.

## Location models and designation catalogue

The shared type includes state, region, district, mandalam, area, assembly constituency, local body, ward, booth and organisational unit. The role organisation list specifically uses state → region → organisational district → mandalam → area → booth. This ordered list represents a model's levels; it does not by itself prove a universal geographic parent relationship. Separately, the assignment option hints describe government district → assembly constituency and district → local-body type → local body → ward, as well as district → assembly constituency → booth. The same identifier `district` is labelled government district in one option list and organisational district in the role-level list; context matters. Source: `party-workers.ts:14–105`.

The static designation catalogue contains state general secretary and committee member; region president, in-charge and coordinator; district president, vice president, general secretary, secretary, treasurer and committee member; mandalam president, vice president, general secretary, secretary, treasurer, committee member, in-charge and coordinator; area coordinator and committee member; booth president, secretary and committee member; constituency president, in-charge and coordinator; and local-body president, convener and panchayat convener. Custom designations and overrides are also supported in settings, so the static list is not a guaranteed total. Source: `party-workers.ts:112–320`, `MobileSettingsPage.tsx:115–147`.

## Mobile data structures — source-level relationships

These are TypeScript structures used by the UI, not a verified database schema. References and embedded objects do not establish database foreign keys or referential integrity.

| Structure | Selected verified fields and relationships | Source |
|---|---|---|
| `MobileApplicationRecord` | Reference, optional tracking ID/URL, bilingual scheme and applicant names, category, status, contact and location values, dates, pending documents, audit log, optional workflow status, decision reason and assisting worker | `AdminMobilePreviewModal.tsx:831–867` |
| `MobileCollectionRecord` | Reference and timestamps, applicant name and optional location, embedded scheme, collection status and missing items, follow-up, uploaded-document names, bank and eligibility-related fields, optional PM-Kisan details and declaration | `AdminMobilePreviewModal.tsx:769–795` |
| `WorkerProfile` | Identifier, name, designation, mobile, location labels and IDs, permissions, optional data scope, access grants, status, creation metadata and optional preset | `MobileCreatePartyWorkerFlow.tsx:145–182` |
| `CreatedSchemePayload` | ID, creation date, bilingual names, category and department, description and website, benefits, contribution, eligibility rules, exclusions, locations and custom fields | `MobileCreateSchemeFlow.tsx:102–133` |
| `CustomField` | Type, bilingual label, required flag, optional conditional visibility, applicant-attribute reuse and type-specific upload/text/options settings | `MobileCreateSchemeFlow.tsx:59–100` |
| `GuestEligibilityAnswers` | Demographic, employment, income and location values | `MobileGuestEligibilityQuestionnaire.tsx:42–63` |

```mermaid
flowchart LR
  A[Applicant information in UI] --> C[Collection record]
  C --> S[Embedded eligible scheme]
  C --> M[Missing items and document names]
  R[Application record] --> N[Applicant and scheme names]
  R --> H[Audit log and workflow status]
  W[Worker profile] --> G[Access grants and permissions]
  P[Created scheme payload] --> E[Eligibility rules and custom fields]
```

The diagram represents verified UI structures and associations only. It is not a database ERD. A durable applicant-to-beneficiary relationship, database keys and backend consistency remain unverified.

## Traceability examples

| Requirement reference | Observed feature | Screen or form | Rule or evidence | Candidate test | Status |
|---|---|---|---|---|
| REQ-001 | Validate mobile number | SCR-002 / FRM-001 | `MobileAuthFlow.tsx:90–103` | TC-001, TC-002 | Source verified; test not run |
| REQ-002 | Check OTP input completeness and expiry | SCR-003 / FRM-001 | `MobileAuthFlow.tsx:175–190` | TC-003, TC-004 | Simulated verification; test not run |
| REQ-003 | Clear dependent applicant address selections on district change | FRM-003 | BR-002 | TC-005 | Source verified; test not run |
| REQ-004 | Navigate to application detail and return to stored origin | Application detail view | `AdminMobilePreviewModal.tsx:7092` | TC-007 | Return state defined; full behavior unverified |

These examples are not a complete requirements traceability matrix. Full coverage requires tracing each rendered view and handler, access condition, model and test scenario.

## Guest eligibility and assistance — detailed flow

The questionnaire's twelve numbered topics are gender, date of birth, social category, religion, minority status, disability status, student status, employment status, occupation, marital status, BPL status and annual family income. A student answer of yes at step 7 advances to step 10, skipping employment and occupation. A future date of birth is rejected and age is cleared. On completing or skipping the final step, the UI waits 650 ms, converts answers and calls the local eligibility engine against the imported schemes; results with `not-matched` are excluded. If a target scheme matches, it is selected; otherwise strong matches are selected. Exceptions show a retry message. Sources: `MobileGuestEligibilityQuestionnaire.tsx:594–601, 645–696, 826–841`.

Assistance requires at least one selected scheme, a trimmed name of at least two characters, a ten-digit mobile number, district, local-body type, local body and ward. Changing a parent location clears its dependent selections. The next step asks for a demo OTP; the handler compares against the displayed hard-coded demo code. Success calls `sendGuestAssistanceRequest`, then updates the local profile, clears the guest handoff session key and displays a reference; storage failure shows a retry message. Sources: `MobileGuestEligibilityQuestionnaire.tsx:609–640, 726–824`.

`sendGuestAssistanceRequest` is a local async helper, not a verified HTTP API. It builds a request with a generated reference, first and all scheme IDs, contact information, location and eligibility details, waits 650 ms and saves it via the helpdesk storage helper. The helper writes the latest 20 requests to browser local storage and dispatches a browser event. The stored record includes the full contact mobile even though its separate display mobile is masked; file contents are explicitly not stored by this helper. Sources: `src/lib/guest-assistance.ts:20–100`; `src/lib/helpdesk-requests.ts:1–89`.

```mermaid
flowchart TD
  Q[Questionnaire] --> E[Local eligibility evaluation]
  E -->|matches| R[Results and scheme selection]
  E -->|exception| X[Retry message]
  R --> A[Assistance details]
  A -->|invalid| V[Field errors]
  A -->|valid| O[Demo OTP]
  O -->|invalid| V
  O -->|valid| L[Save prototype request in browser]
  L -->|success| S[Show reference]
  L -->|failure| X
```

## Scheme and role form actions

| Form / action | Verified validation and resulting behavior | Evidence |
|---|---|---|
| Scheme step 1 / Continue | Requires English name, category, department, about text and at least one benefit type; custom department or benefit text is required when its Other option is chosen. Valid input advances to step 2. | `MobileCreateSchemeFlow.tsx:779–807` |
| Scheme step 2 / Continue | Sets step 3; this handler itself does not call validation. | `MobileCreateSchemeFlow.tsx:808–812` |
| Scheme / Preview | Validates eligibility conditions; a disability-percentage restriction conflicts with Disability Status set to Must be No. Failure returns to step 2. | `MobileCreateSchemeFlow.tsx:814–846` |
| Scheme / Save draft | Sets a draft notice in the inspected handler; persistence is not established by this handler. | `MobileCreateSchemeFlow.tsx:848–850` |
| Scheme / Publish | Revalidates step 1 and eligibility, builds a `CreatedSchemePayload`, then calls the supplied success callback or closes. Whether a backend persists the result is not established. | `MobileCreateSchemeFlow.tsx:852–930` |
| Role / Save | Requires a nonempty name, rejects duplicate names case-insensitively, and requires at least one module permission. A new role is committed and opens user assignment; an edited role is committed and closes the form. | `MobileRolesPage.tsx:176–270` |

## Filter and back actions — verified examples

On the Users filter sheet, Apply copies draft criteria to applied state and closes the sheet. If the sort order was manually chosen, it is preserved; otherwise an active filter changes a numeric sort to descending, while name sort retains the draft order. Reset All resets the draft, including grouping and sorting; Clear All resets applied filters, category, search, grouping and sort. Source: `MobileUsersListTab.tsx:207–299`.

The preview header's back handler is contextual: from applicant creation it returns to application detail when editing, to schemes if a scheme had been selected, or to overview otherwise. From a scheme detail subpage it restores the stored return subpage; from an application detail tab it normally returns to the overview tab, with a special user-detail return path. Returning to beneficiaries requests restoration of the saved list scroll position. Source: `AdminMobilePreviewModal.tsx:14135–14183`. This is the specific header handler; other back controls may implement different behavior.

## Integration catalogue — verified subset

| Integration | Type and trigger | Request / authentication | Verification limit |
|---|---|---|---|
| Guest assistance helper | In-process function invoked after demo OTP; stores a request locally | No HTTP method or endpoint in this helper | Not evidence that a remote helpdesk receives the request |
| Scheme portal links | Scheme-name-to-website mappings and tracking URL in preview | User navigation to external websites; no API request contract established | Portal availability and current destinations not tested |
| Contact maps and social links | External links constructed or displayed in contact view | Browser navigation | Delivery and external content not tested |
| User WhatsApp link | `wa.me` link constructed from selected user's mobile | Browser navigation | Messaging outcome not tested |

Sources: `src/lib/guest-assistance.ts`; `AdminMobilePreviewModal.tsx:1208, 1953–1993, 13317–13324`; `MobileUsersListTab.tsx:1373`. A repository-wide mobile dependency and network audit remains outstanding; these entries are not an exhaustive API catalogue.

## Application collection, status and document actions

| Action | Preconditions and behavior observed in handler | State / limitation |
|---|---|---|
| Select document | Checks filename extension PDF, JPG, JPEG or PNG and rejects files larger than 5 MiB; stores the filename in `uploadedDocuments` state and clears that document's error. | The inspected handler does not upload file contents. Source: `AdminMobilePreviewModal.tsx:5953–5982`. |
| Remove selected document | Removes the document ID from the filename and error state. | Local component state; `AdminMobilePreviewModal.tsx:5984–5997`. |
| Save collected details | Runs final-details validation. If valid, builds a complete collection record, updates a selected application with workflow status `document_verification_completed`, and opens application detail. If invalid with missing items, records an incomplete collection and opens the follow-up sheet. | This source path constructs preview state; durable server persistence is not established. `AdminMobilePreviewModal.tsx:6163–6280`. |
| Save follow-up | Requires a date on or after the local current date and an active collection record; saves incomplete status, missing items, date and trimmed notes. | Local state path; `AdminMobilePreviewModal.tsx:6309–6338`. |
| Save tracking ID | Requires nonblank trimmed text; appends an audit entry and changes `document_verification_completed` to `applied`; closes the sheet and opens a success view. | The handler updates selected record state; external submission and persistence are not established. `AdminMobilePreviewModal.tsx:7767–7795`. |
| Open scheme portal | Marks `applicationPortalOpened` and appends an audit entry. | The handler's state change is not itself proof that an official application was submitted. `AdminMobilePreviewModal.tsx:8570–8587`. |
| Record decision | Requires a selected decision. Approved sets workflow status `assisted`; rejected sets `rejected` and stores trimmed notes; an audit entry is appended. | No mandatory rejection note is enforced in the inspected handler. `AdminMobilePreviewModal.tsx:7814–7848`. |
| Close decision sheet | Clears the choice and notes; if the current workflow status is `applied`, it changes it to `review`. | A close action can therefore change local workflow state. `AdminMobilePreviewModal.tsx:7803–7812`. |
| View document | Opens preview metadata derived from the filename. | Actual file contents have not been verified. `AdminMobilePreviewModal.tsx:7853–7859`. |
| Download document | Shows a download success notice and toast. | The inspected handler does not perform a file download. `AdminMobilePreviewModal.tsx:7861–7873`. |
| Share document | Uses the Web Share API with title and text, or attempts clipboard text fallback. | The shared payload in this handler is metadata, not a file; clipboard failures are ignored. `AdminMobilePreviewModal.tsx:7875–7908`. |

The statuses and transitions above are the observed actions, not a complete application lifecycle: other paths may set status and should be reviewed before using this as a workflow specification.

## Worker delegation checks

When creating a worker, the inspected client-side handler validates the first step and requires an app role. It then rejects any selected action that the actor cannot delegate, a statewide grant when statewide delegation is disallowed, and access-management authority when delegation of that authority is disallowed. The configured preview policy gives `state_admin` wildcard action delegation, statewide access and access-management delegation; `party_worker` has no delegable action keys and neither of those authorities. This is a client-side policy and does not establish server enforcement. Sources: `MobileCreatePartyWorkerFlow.tsx:1781–1829`; `src/data/party-workers.ts:975–996`.

The preview logout handler switches to guest state, clears selected UI menus and returns to overview, while showing a splash for three seconds. No server token revocation or browser-storage clearing is demonstrated by this handler. Source: `AdminMobilePreviewModal.tsx:4004–4017`.

## Dashboard drill-down — worker variation

The worker overview defines six KPI cards. Applications Received opens the applications list filtered to `application_received`; Submitted opens `applied`; In Review opens `review`; Ready to Apply opens `document_verification_completed`; Rejected opens `rejected`; Beneficiaries opens the beneficiaries subpage. Ready to Apply uses a rounded proportion of the worker's pending metric based on the demo verified and received record counts, each clamped to at least one. These are preview calculations, not a verified backend aggregation. Source: `AdminMobilePreviewModal.tsx:4274–4396`.

## Applicant form: observed gating and navigation

The initial name/mobile section has a ten-character telephone input that removes non-digits, and a full-name text input. Send OTP is disabled until the trimmed name is nonempty and the phone has at least ten characters; its click handler waits 800 ms before showing the OTP state. If an existing applicant is found for the number, the user can select a match and continue with that person, which sets the verification state to verified and opens profile step 2, or choose to add another applicant and enter the OTP path. These are client-side preview branches, not proof of a real OTP or identity verification service. Source: `AdminMobilePreviewModal.tsx:21242–21420`.

The `isCreateFormValid` predicate requires nonblank name, Aadhaar, phone, date of birth, gender, religion, caste, marital status, minority, disability, student status, income range, district, local-body type, local body, ward, mandalam, street/locality and PIN. It also requires either house number or house name; occupation is required unless student status is `Yes`. Email is not included in this predicate. This predicate checks nonblank values, not full format validity. Source: `AdminMobilePreviewModal.tsx:5120–5142`.

**Important observed inconsistency:** `handleStartEligibilityCheck` checks `isCreateFormValid`, but the inspected profile form's Continue button advances from step 1 to step 2 without invoking that predicate, and its Save Profile handler directly sets the checking step. Do not assume the predicate guards this button. Further tracing is needed to establish the consequences of the checking view and all other submission paths. Sources: `AdminMobilePreviewModal.tsx:6557–6597, 22055–22087`.

When `handleStartEligibilityCheck` is used, it shows checking for 2.2 seconds. With a selected scheme it looks for a name match in a mock eligible list and otherwise constructs a fallback scheme labelled 100% match; without one it opens the eligible-schemes view. This path should not be interpreted as an authoritative eligibility decision. Source: `AdminMobilePreviewModal.tsx:6557–6597`.

## Worker form validation and location dependencies

| Field / condition | Validation in `validateStep1` |
|---|---|
| Name | Trimmed length must be at least three characters. |
| Mobile | Must match ten digits beginning 6–9; an existing matching worker other than the edited record is rejected. |
| Organisation level | Required. |
| Region | At least one region is required at region level; the area branch also checks its `districtId` and displays a region error when absent. |
| Organisational district | Required for district or area level. |
| District | Required for levels other than state, region, district and area. |
| Constituency / mandalam | Required for assembly constituency, mandalam and area; also required at booth level. |
| Local-body type and local body | Both required at local-body or ward level. |
| Ward / booth / organisational unit | Each is required at its corresponding level. |

Changing local-body type clears the local body and ward; changing local body clears ward. Continue calls this validator before opening step 2; Create revalidates it and separately requires a role and delegation checks. Source: `MobileCreatePartyWorkerFlow.tsx:1596–1719, 1781–1829`.

## API audit boundary

A text search for direct `fetch`, Axios, XMLHttpRequest, server-function declarations and WebSocket usage in the inspected `src/lib`, `src/data` and admin component files returned no matches. This is a search result, not proof that no network operation exists: imported packages, routes, server code, browser links and indirect dependencies require separate review. The documented guest helpdesk helper is local storage, while external portal, map, social and WhatsApp links are navigations rather than verified API integrations. No endpoint, method, request or response contract has been verified for a mobile backend.

## Further application and role actions

| Action | Observed behavior | Scope and qualification |
|---|---|---|
| Delete selected application | Removes the reference from saved application state, adds it to deleted-reference state, closes the confirmation/menu, clears the selected record and returns to the stored source. | `AdminMobilePreviewModal.tsx:8169–8185`; no backend deletion is established by this handler. |
| Save edited application | Requires an edit reference, existing collected details and `isCreateFormValid`. It updates collected detail and application state, then returns to application overview and shows a notice. Student occupation is saved as `Student`; otherwise the selected occupation is used. | `AdminMobilePreviewModal.tsx:8187–8259`; this is a distinct path from new-profile Save. |
| Add or replace collected file | File picker accepts extensions PDF, JPG, JPEG and PNG; it records name, derived kind and formatted size in per-record row state. A new row gets an `upload-` ID. | `AdminMobilePreviewModal.tsx:9210–9268`. Unlike the separate collection upload handler, no size check is present in this inspected picker handler; it stores metadata rather than showing a network upload. |
| Delete collected file | Newly added rows are removed; original rows are cleared and marked not uploaded. | `AdminMobilePreviewModal.tsx:9270–9279`; state-only behavior in the inspected handler. |
| Assign role users | Replaces the role's assigned worker IDs and count with the selection, commits the role list and closes the dialog. | `MobileRolesPage.tsx:276–292`; backend account authorization is not established. |
| Duplicate role | Creates a non-system active copy with copied permissions and scopes, zero assigned users and fresh timestamps. | `MobileRolesPage.tsx:294–316`. |
| Delete role | Requires a reason of at least three trimmed characters, marks the role ID deleted and removes it from the current role list. | `MobileRolesPage.tsx:321–343`. The displayed success message says deletion awaits higher-authority approval, but the inspected handler immediately changes local state; a real approval workflow is unverified. |
| Create or update worker | After validation and delegation checks, adds or updates the session worker array, calls browser-storage persistence and activity recording, then opens the profile. Update retains the existing ID, status and creation metadata. | `MobileCreatePartyWorkerFlow.tsx:1781–1857`; storage and activity are prototype behavior. |

Managed roles and deleted role IDs have distinct browser-storage keys; designation settings have separate custom, override and hidden-ID keys. These are browser-local UI data stores, not proof of shared server records. Source: `src/data/role-management.ts:729–750, 826–862`.

## Settings and profile actions

| Screen / action | Inputs and behavior | Persistence and limits |
|---|---|---|
| Settings / profile | Selecting the profile card opens the user view. The component has role-dependent sample name, role, location, phone and avatar defaults. | `MobileSettingsPage.tsx:240–267, 1185–1220`; sample identity is not evidence of authenticated account data. |
| Settings / language | Toggles English and Malayalam via the language provider. | `MobileSettingsPage.tsx:1223–1250`; the provider saves the choice in browser local storage under `vk_lang`. |
| Settings / notifications | Switch updates `notificationsEnabled`, initialized true. | The inspected handler is local component state; push registration or a persisted preference is not established. `MobileSettingsPage.tsx:156, 1252–1275`. |
| Profile / photo | Reads a selected file with `FileReader` into component state. | The inspected handler shows no validation or persistent upload. `MobileSettingsPage.tsx:269–275`. |
| Profile / edit | Draft fields are name, role, mobile and secondary mobile. A nonblank trimmed name is required to save; blank role falls back to the sample default. | Name, role and primary mobile are state overrides; secondary number is written to browser storage keyed by preview role. `MobileSettingsPage.tsx:277–293`. |
| Profile / access area | Edits level and assignment; blank assignment falls back to the default. | The inspected save updates local display state, not a verified access grant. `MobileSettingsPage.tsx:295–305`. |
| Application view | Selects application-card or scheme-wise mode; parent callback receives the change. The initial fallback is scheme-wise for state admin and application-card for party worker. | Parent stores role-specific preference locally. `MobileSettingsPage.tsx:157–165`; `AdminMobilePreviewModal.tsx:3621–3640`. |
| Designation / create or edit | Name is required; create generates an ID, uses the same name for both languages, and saves the chosen level; edit stores an override. | Browser-local storage; `MobileSettingsPage.tsx:307–347`. |
| Designation / delete | Requires a reason of at least three trimmed characters, adds the ID to the hidden list and saves it. | The toast says deletion awaits higher-authority approval, but the handler immediately hides it locally; an approval service is not established. `MobileSettingsPage.tsx:349–370`. |
| Settings / log out | Calls the parent logout callback. | Parent behavior is described above; no token revocation verified. |

## Requests: list, assignment and editing

The request list begins with mock requests and responds to the local helpdesk-change event by loading browser-stored requests. The inspected effect uses stored requests only when at least 20 are present; otherwise it replaces the display with the initial mock requests. This means a local queue containing fewer than 20 requests does not necessarily appear in the list. Source: `AdminMobilePreviewModal.tsx:3823, 3988–4000`.

Request cards support assigning to the current user and unassigning through per-reference metadata held in component state. The assignment sheet accepts one or more names and writes joined names and an ID into metadata for a single request or selected requests; bulk assignment clears the selection. The edit sheet exposes New, In Progress, Completed and Closed statuses and a notes text area. Save updates status metadata and notes in the in-memory request list; Cancel or closing the sheet dismisses the edit. The inspected handlers do not establish remote assignment, notifications to assignees or durable persistence of edits. Sources: `AdminMobilePreviewModal.tsx:24712–24747, 25832–25982`.

The request's base data type has a `helpdesk_request_created` status, while the preview maintains separate display/edit metadata for the four statuses above. These are distinct representations and should not be conflated with an authoritative service workflow. Sources: `src/lib/helpdesk-requests.ts:37–55`; `AdminMobilePreviewModal.tsx:25920–25975`.

## Scheme catalogue and details interactions

The category-scheme list searches bilingual scheme titles and department names using a case-insensitive substring. The scheme filter sheet offers ministry/department and category pickers. Its selections directly update the selected filter state; Reset All sets both to `all`, while Apply Filters and Close close the sheet. Ministry filtering checks whether the bilingual department name includes the selected identifier; category filtering checks the English category string. This string matching may not behave like an authoritative taxonomy. The category list's sort sheet offers scheme name and A–Z or Z–A; Apply stores the draft sort. Default sort leaves original order unchanged. Source: `AdminMobilePreviewModal.tsx:19494–19536, 31066–31125`.

Selecting a scheme card opens its detail view. The details' primary action branches by context: a guest opens the eligibility questionnaire targeted to that scheme; a user already in the creation flow selects the scheme and returns to its stored context; otherwise it starts the applicant creation form with that scheme selected. Detail tabs include About and Eligibility. Source: `AdminMobilePreviewModal.tsx:10557–10576, 10622–10645, 19537–19540`.

The detail menu can open a scheme editor using current data and overrides; saving the compact edit sheet updates the `schemeDetailsOverrides` component state and shows a toast. Share uses the current page URL with Web Share, or copies that URL if Web Share is unavailable. Visit website opens the configured portal, falling back to `https://india.gov.in` when absent. A current-page URL is not proof of an implemented scheme-specific deep link. Source: `AdminMobilePreviewModal.tsx:10223–10330`.

## Application-list search, filtering and card actions

The application search helper matches case-insensitive substrings in scheme name, applicant name and type in English or Malayalam, plus reference. It first checks selected status filters. Filter categories are Status, Location, View, Scheme and Sort; when the scheme-wise view is active, the section selected on opening can be remapped according to whether the user has drilled into a scheme. Applicant list grouping state includes none, mandalam, region, organisational district, area, ward and organisational level. Its initial sort is `count_asc`, with separate draft sort and grouping state. Source: `AdminMobilePreviewModal.tsx:6941–7052`.

The simple application card menu contains Edit, View, Upload Pending Files, Call, Share Scheme and Delete. View selects the record and opens application overview. Call strips non-digits, rejects a number with fewer than ten digits and otherwise opens a `tel:+91` link with the last ten digits. Share uses the scheme title and current page URL with Web Share, falling back to copying text; Delete opens the confirmation state. These actions depend on browser capabilities and are not proof of calls, sharing or file transfer completing. Source: `AdminMobilePreviewModal.tsx:12475–12580`.

## Beneficiary and applicant grouping

The beneficiary list in the inspected preview is generated by `createBeneficiarySamples()`. Its filter checks region, organisational district, mandalam, area, ward, department, category and scheme; it also checks a period, minimum benefits and search. Search matches bilingual name, ID, bilingual scheme name and location. Sorting supports dates and benefit counts in both directions and name ordering; group sorting also handles group counts. The default beneficiary sort is recent descending and grouping is none. Several preset periods use a fixed October 2026 reference date in this sample filter, so results are not a reliable live-time report. Source: `AdminMobilePreviewModal.tsx:7107–7113, 12960–13005`.

The following grouping options are computed from the current level. `org_level` is available at state level only when that level was not explicitly chosen. If the current grouping is no longer allowed after changing level, it is reset to none.

| Level | Applicant grouping | Beneficiary grouping |
|---|---|---|
| State, implicit | None, region, organisational district, organisational level | None, scheme, region, organisational district, organisational level |
| State, explicit | None, region, organisational district | None, scheme, region, organisational district |
| Region | None, organisational district | None, scheme, organisational district |
| Organisational district | None, mandalam | None, scheme, mandalam |
| Mandalam | None, area | None, scheme, area |
| Area | None, ward | None, scheme, ward |
| Ward | None | None, scheme |

Sources: `src/components/admin/applicantGrouping.mjs`; `src/components/admin/beneficiaryGrouping.mjs`; `AdminMobilePreviewModal.tsx:11973–11977, 13019–13020`. Applicant grouping includes a helper named `mockApplicantAreaWard` that derives area, ward and level from an ID index; these generated values should not be treated as verified organisational assignments.

The beneficiary filter opens with draft copies of the current filter, sort and grouping; Apply copies them back and closes the sheet. Removing an organisational district chip also clears mandalam, area and ward; removing mandalam clears area and ward; removing area clears ward. The list header displays the filtered row count and has search and back actions; cancelling search clears the query. Sources: `AdminMobilePreviewModal.tsx:17608–17680, 18038`.

The selected applicant profile uses Applications and Information tabs. Some paths derive the profile selection identifier by lowercasing a name. Names are therefore not demonstrated to be stable unique database identifiers, and an authoritative applicant–beneficiary linkage is still unverified. Source: `AdminMobilePreviewModal.tsx:8474, 12426, 18773–18821`.

## Reports: screen state and drill-down

The reports component accepts an application array and callbacks for selecting, editing, calling, checking eligibility, verifying documents and deleting applications, as well as scheme detail, apply and share callbacks. The existence of a callback in its interface does not prove it is supplied in every context or that its action succeeds. It maintains selected category and scheme state, search, grouping, group status filters, sort and a scheme application drill-down. Selecting a scheme reports drill-down state to its parent; unmount resets that signal. Sources: `MobileReportsPage.tsx:95–130, 1153–1250`.

The default report filter is My Work, no selected statuses, state level, empty lower location selections, all categories/departments/schemes and scheme-wise view. The parent may supply initial location, status or view values. Scheme-card sort starts at total descending; drill-down status starts at all and date order at newest. A location-level change resets grouping and collapsed-group and group-status state. Source: `MobileReportsPage.tsx:175–209, 1245–1299`.

The report includes static scheme/category definitions and sample application generation. As described in the dashboard section, counts may therefore include demonstrative data; no export service or live reporting endpoint has been verified in this review. Source: `MobileReportsPage.tsx:352–612, 831–997`.

## Notifications: observed preview behavior

The notification page has All, Unread, Applications, Schemes and Support filter buttons. The labels and the header use hard-coded counts, while the page also renders pending deletion requests from local state. The sample notification cards and timestamps are hard-coded JSX. The conditional rendering groups cards by Today, Yesterday and older sections; selecting a filter changes the visible groups or cards. At least the deletion-request card opens a selected-request state. The inspected sample cards have cursor styling but do not establish a click action, delivery event or per-item read update. Source: `AdminMobilePreviewModal.tsx:7165, 14244–14246, 16811–17130`.

The notification setting switch changes component state as documented above. Push registration, delivery, durable read/unread state, server-generated counts and notification deep links remain unverified. The displayed counts should not be treated as computed totals.

## Scheme collection field validation

`getFinalDetailsValidation` checks required documents for a selected scheme and records missing filenames. For non-PM-KISAN schemes, a required bank account must contain 9–18 digits and a required IFSC must match four uppercase letters, zero, then six uppercase letters or digits. PM-KISAN account and IFSC values are validated against the same patterns when present, with missing values separately flagged by its own required-field helper. Source: `AdminMobilePreviewModal.tsx:6016–6055`.

When the scheme requires the respective fields, minority and disability status must be selected. Student status is required, and a `no` answer requires employment status. BPL status is required; `yes` requires financial-hardship status, while `no` requires nonnegative numeric annual family income. Residence area is required when configured. A declaration is required for non-PM-KISAN. Validation succeeds only when both the missing-item and invalid-field arrays are empty. Source: `AdminMobilePreviewModal.tsx:6058–6099`.

PM-KISAN collection state includes land ownership, owner, land location, survey and thandaper numbers, land area and unit, bank details, Aadhaar authentication, eKYC, farmer ID availability, existing-beneficiary status and registration number. The missing-item helper requires ownership, landowner name, district, taluk, revenue village, land area and unit, bank name, account-holder name, account number, IFSC, Aadhaar authentication status, eKYC status, farmer-ID availability and existing-beneficiary status. It additionally requires the registration number when existing beneficiary is `yes`. The helper does not list survey or thandaper number as mandatory. Source: `AdminMobilePreviewModal.tsx:591–618, 5428–5459`. These are implementation rules, not verified government eligibility requirements.

## Scheme custom-field editor validation

| Field type | Save requirements in the editor |
|---|---|
| All | Nonblank English label; Malayalam label falls back to English when blank. |
| Dropdown | At least one option with a nonblank English label; English labels must be unique ignoring case. |
| Descriptive text | Character limit from 1 to 10,000. |
| Single-line text | Character limit from 1 to 500. |
| File upload | At least one accepted format, maximum file size 1–100 MB, maximum file count 1–20. |
| Yes/no with follow-up enabled | Follow-up text for the selected trigger is required. |

The editor can retain conditional field/value visibility, applicant-attribute reuse and type-specific settings. On valid save it adds or replaces a custom-field item in component state and closes the editor. Its configured file limits are separate from the fixed checks in the collection and collected-file handlers. Source: `MobileCreateSchemeFlow.tsx:1163–1292`.

## Header, drawer and preview role controls

The mobile header shows a menu, light/dark logo variant and English/Malayalam switch. Guest mode shows Log in; the non-guest header shows the notification bell and profile control. The bell badge is the literal number 4. The drawer has guest navigation to Home, About, Contact and Schemes, and non-guest entries to Dashboard, Applicants, Users, Schemes, Applications, Beneficiaries, Requests and Settings. The Users entry invokes `onOpenPartyWorkers`. Navigation invokes parent callbacks and closes the menu. Source: `AdminMobileAppHeader.tsx:110–200, 390–620`.

The profile menu includes a preview role-switch callback between `state_admin` and `party_worker`; role state initially defaults to `state_admin` in the preview. The switch is a client-side demonstration control, not an authenticated role assignment. Its dark-mode control adds or removes the `dark` class on the document root; the header observes class changes to update its indicator. Persistence of that theme preference is not established by this handler. Sources: `AdminMobileAppHeader.tsx:78–106, 252–292`; `AdminMobilePreviewModal.tsx:3500`.

The reusable applied-filter strip is hidden if the scope is the default and there are no applied chips. It renders up to six chips by default, a count for overflow, optional individual reset controls and an optional Clear All callback. The actual filter reset behavior depends on the callbacks supplied by its parent. Source: `MobileAppliedFiltersScope.tsx:20–130`.

The preview has distinct guest and non-guest render branches, and the main overview uses a party-worker-specific variation. This establishes UI branching, not comprehensive permission enforcement. The code also conditionally presents some location controls by preview role; the safety and scope of actual data access require independent server-side verification. Source: `AdminMobilePreviewModal.tsx:14517–14603, 27602–27784`.

## Guest questionnaire: field gating and selection

The Next control requires a value for each current question: gender; valid date of birth and calculated age; social category; religion; minority status; disability status; student status; employment status; occupation or current situation; marital status; BPL status; and annual family income, respectively. There is also a separate Skip handler. Students skip steps 8 and 9, so the displayed total becomes ten rather than twelve. Back from step 10 returns to step 7 for a student; back from results/error returns to the final question; back while loading does nothing. Source: `MobileGuestEligibilityQuestionnaire.tsx:535–593, 679–700`.

Results and browse search match bilingual scheme name, benefit and ministry strings. Browse additionally filters by category. Select All affects only the currently filtered result or browse set: if every visible item is selected it removes those IDs, otherwise it adds them while preserving other selections. Assistance location choices depend on district, local-body type and local body. Source: `MobileGuestEligibilityQuestionnaire.tsx:465–535`.

## Scheme editor fields and initial values

The three-step editor's source state groups fields as follows. These are creation defaults; an existing scheme can populate different values.

| Step | Fields | Selected initial values |
|---|---|---|
| 1: basic information | English and Malayalam names, short name, logo, category, department/custom department, about text, card description, official website | Health & Medical; Department of Health & Family Welfare |
| 2: benefits and eligibility | Benefit types and custom type, summary, amount mode and values, frequency, duration, coverage, contribution, eligibility summary, exclusions, locations, local-body types, block/taluk, manual review, grouping and rules | Financial Assistance, fixed amount, Monthly, contribution None, all locations, ALL grouping |
| 3: details and documents | Custom fields and their type, labels, requiredness, conditions and type-specific properties | The source seeds two example document fields and a yes/no pension question |
| Preview | Public and worker preview tabs with simulated field responses | Simulation state, not evidence of submission |

The source initializes example income and age rules. They are draft defaults in this editor and do not establish eligibility criteria for all schemes. Sources: `MobileCreateSchemeFlow.tsx:445–673`.

## Rendered view map and parent wiring

The following list records distinct rendered branches identified in the audited components. A branch is a useful navigation reference, but is not a verified count of every dialog or conditional screen.

| View | Source condition or component | Parent transition / behavior |
|---|---|---|
| Scheme editor, three steps and preview | `mobileSubPage === create_scheme`; `currentStep` 1–3 and `isPreviewMode` | Close returns to scheme detail for an edit or to the parent view for creation. Publish callback adds or replaces the payload in `createdSchemes` state and opens its detail. |
| Logout splash | `isLogoutSplashScreen` | Displayed for three seconds by logout handler. |
| Login and OTP | `isMobileAuthOpen` | Back and guest continuation return to guest; authenticated callback enters non-guest preview. |
| Guest questions, loading, error, success, results and browse | `isGuestEligibilityOpen` and questionnaire `view` | Can open scheme detail; on close returns to guest view. |
| Settings, profile, designations and roles | Settings `activeView`; Roles `activeView` list/form/assign | Parent back returns to overview. |
| Reports and scheme drill-down | `mobileSubPage === reports` | Receives saved plus preview records excluding locally deleted IDs. Selecting an application sets report as the return subpage. |
| Worker list, form and profile | Worker flow `phase` list/form/profile | Header Users callback opens worker flow in list phase. |
| Overview, leaderboard, needs attention, recent activity, applicants, beneficiaries, user detail, notifications, events and announcements | Corresponding `mobileSubPage` rendering branches | Entry and return conditions vary; see navigation sections and source. |
| Schemes, category schemes and scheme detail | Schemes tab and category/detail branches | Scheme cards open details; detail can launch eligibility or applicant flow. |
| Applications and application detail | Applications tab or overview subpage; detail's six tab states | Card and report selection open overview; stored source controls back behavior. |
| Applicant form, checking, eligibility result/list, selected schemes, scheme collection, saved/follow-up and collection record | `createFlowStep` branches | Branches and validation are documented above; not all transitions have been exercised. |

Sources: `AdminMobilePreviewModal.tsx:14390–14590, 14600–14603, 15298–15300, 15845–15846, 16597–16598, 16808–16811, 17153–17154, 17596–17597, 18048–18049, 18644–18645, 19059–19060, 19374–19378, 19841–19844, 21239–21242, 22096–22097, 22192–22193, 22308–22309, 22491–22492, 22626–22627, 22793–22794, 23726–23727, 23855–23856, 23952–23953`; `MobileCreateSchemeFlow.tsx:1481–1526, 1876, 2187, 2344`; `MobileCreatePartyWorkerFlow.tsx:6010–6285`; `MobileRolesPage.tsx:388, 550, 758`; `MobileSettingsPage.tsx:371, 380, 794`.

In the reports parent wiring, the `onShareScheme` callback displays a notice; it does not call a share API. The callback named `onCheckEligibility` opens document verification in this wiring. These behaviors differ from what the labels alone may suggest. Source: `AdminMobilePreviewModal.tsx:14551–14591`.

## Design system and presentation evidence

The shared CSS defines a base radius of `0.75rem`, Instrument Sans with system sans-serif fallback, semantic background, foreground, card, primary, secondary, muted, accent, destructive, border, input and ring tokens, and five chart tokens. Light values use a warm off-white background, navy foreground, white cards, saffron primary and green secondary. Warning, danger and success are represented by semantic tokens. A `.dark` block supplies alternate background, foreground, card, muted, border and input values. The mobile header explicitly toggles the root `dark` class even though an older CSS comment says dark is not used; visual completeness and contrast have not been tested. Source: `src/styles.css:1–158`; `AdminMobileAppHeader.tsx:78–106`.

Mobile source uses responsive utility classes, rounded cards, orange action accents, navy headings, Lucide icons, light/dark variants, sheets, dialogs, badges and chip controls. These observations are not a verified exhaustive component inventory or accessibility audit. The header and bottom bar include named navigation controls, and some controls use ARIA labels and radio/tab roles; consistent labelling, contrast, keyboard support and touch-target compliance require testing. Sources: `AdminMobileAppHeader.tsx`; `AdminMobileAppBottomNav.tsx`; `MobileAppliedFiltersScope.tsx`.

The language provider starts with Malayalam, loads a saved English or Malayalam selection from `vk_lang`, and saves a changed selection in local storage; setting the language also updates the document's `lang` attribute. Loading the stored choice does not itself call that setter in the inspected effect. Source: `src/i18n/LanguageProvider.tsx:13–31`.

## Additional sorting configuration

The worker list defines name, benefits, applications, pending, in-review and rejected sort metrics in ascending and descending variants. Its grouping type supports none, region, organisational district, mandalam, area, ward and level. The report scheme-card configuration defines applications, beneficiaries, pending, in review, rejected and scheme name, each in ascending or descending order. Sources: `MobileCreatePartyWorkerFlow.tsx:886–900`; `MobileReportsPage.tsx:302–317`.

The applicant flow's checking state also has a separate effect that waits 1.8 seconds and, for a selected scheme, chooses a matching mock entry or the first mock entry. This is distinct from the 2.2-second handler documented above; the overlapping paths warrant runtime verification. Source: `AdminMobilePreviewModal.tsx:5353–5370, 6557–6597`.

## Reusable picker and application-count behavior

The single-select picker opens a searchable dialog, matches option labels case-insensitively, invokes `onChange` and closes on selection. The multi-select picker invokes `onToggle` per selection and closes on Done, close button or backdrop. Both render through a portal only when a `[data-mobile-preview-shell]` element exists and display “No matching options” for an empty search result. Source: `MobileFilterPicker.tsx:7–25`.

The application-count helper normalizes received/pending to `application_received` and verified variants to `document_verification_completed`. A Pending filter matches either intake state; Beneficiary and Assisted filters both match beneficiary, assisted, approved or disbursed; Review matches review or in-review. Scope calculation removes deleted references, deduplicates records by reference using a map and then applies the supplied scope predicate. The helper's ready and pending counts count verified and received intake states respectively. Source: `mobileApplicationCounts.mjs`.

## Supporting data and session storage

The `AppUser` UI type contains bilingual identity, category, designation, contact and geographic fields; statuses are Active, Verified, Pending and Inactive. This is distinct from worker-profile status, which uses Deactivated rather than Inactive. `src/data/applications.ts` defines a separate application type and creates 80 generated records; that number is a seed-data construction count, not a total for the mobile application or its users. Sources: `src/data/users.ts:3–43`; `src/data/applications.ts:4–25`; `MobileCreatePartyWorkerFlow.tsx:145–182`.

The eligibility-profile helper stores a merged string map in session storage. Guest assistance uses it for name and mobile prefill and updates it after the local request is saved. Session storage is browser-session scoped; it is not a verified backend profile. Sources: `src/lib/citizen-profile.ts`; `MobileGuestEligibilityQuestionnaire.tsx:702–724, 817–824`.

## Guest about, contact and scheme browsing

The guest About view describes scheme discovery, eligibility checks and application assistance and provides a Contact Us button. The Contact view has state and district tabs, a district selector/search, office details and links for telephone, email, maps and social sites. These initiate external apps or browser navigation; availability and communication delivery were not tested. Source: `AdminMobilePreviewModal.tsx:13240–13350, 13637`.

The guest schemes and popular-schemes branches search case-insensitive English and Malayalam scheme name, ministry, description and category. A no-match message appears when the filtered array is empty; a scheme card opens scheme details. Source: `AdminMobilePreviewModal.tsx:13707–13775`.

### Guest home: content and destinations

The guest home contains a banner, a horizontally scrolling Popular Schemes section, an eligibility banner, and an Events & Announcements section. Popular Schemes **View All** opens the guest popular-schemes list; selecting an individual scheme opens its details. **Check Now** opens the guest eligibility questionnaire when the preview is in guest mode. The banner's “100+ Welfare Schemes” is display copy, not a verified count. Source: `AdminMobilePreviewModal.tsx:13775–13944`.

Both **View All** and the slide action in the guest Events & Announcements component set the preview's `isGuest` state to false, select overview, and open the events/announcements subpage. The inspected callbacks do not invoke the login flow. This is an observed preview-state transition, not proof of an authenticated session. Source: `AdminMobilePreviewModal.tsx:13935–13949`.

### Guest scheme-list sample data

The guest list's local `guestSchemesFullList` array contains the following eight entries. These are the app's displayed sample content, not independently verified descriptions of current government schemes.

| Scheme | Displayed ministry/authority | Displayed category |
|---|---|---|
| PM Kisan Samman Nidhi | Ministry of Agriculture & Farmers Welfare | Agriculture |
| Ayushman Bharat - PM-JAY | National Health Authority, Govt of India | Health |
| PM Ujjwala Yojana | Ministry of Petroleum & Natural Gas | Energy & Gas |
| PM Awas Yojana (PMAY) | Ministry of Housing & Urban Affairs | Housing |
| Atal Pension Yojana (APY) | Pension Fund Regulatory & Development Authority | Pension & Welfare |
| PM Jan Dhan Yojana (PMJDY) | Ministry of Finance, Govt of India | Financial Inclusion |
| PM Surya Ghar: Muft Bijli Yojana | Ministry of New & Renewable Energy | Energy & Solar |
| PM Vishwakarma Scheme | Ministry of Micro, Small & Medium Enterprises | Skill & Artisans |

Each entry has an ID, English and Malayalam names, ministry, description and category, plus a logo path. Search and card behavior are described above. This eight-item array is distinct from the full imported scheme data used elsewhere; it is not a count of every scheme in the app. Source: `AdminMobilePreviewModal.tsx:13102–13200`.

### Guest questionnaire: income and occupation choices

| Field | Choices shown in source |
|---|---|
| Annual family income | Below ₹1 lakh; ₹1–2.5 lakh; ₹2.5–5 lakh; ₹5–8 lakh; above ₹8 lakh; not sure |
| Occupation | Farmer/agriculture; daily wage worker; construction worker; private salaried employee; government salaried employee; self-employed/business; homemaker; student; unemployed; retired; other; not applicable |

For evaluation, the guest component converts answers into the eligibility engine's expected values. For example, BPL yes maps to `bpl`, BPL no to `apl`, and a panchayat maps to rural while other selected local-body types map to urban. Age is calculated from date of birth, adjusting for whether the birthday has occurred this year. These are local application mappings and do not establish official eligibility. Source: `MobileGuestEligibilityQuestionnaire.tsx:103–194`.

The local engine labels a scheme **not matched** if any criterion fails, **possible** if none fails but at least one is unknown, and **strong** if all checked criteria are met. When no rule exists for a scheme, it returns **possible** with a note that detailed rules need verification. Results are sorted strong, possible, then not matched, with more matched criteria first within a status. The guest view removes not-matched results from its displayed matches. These labels are preliminary app output, not an official decision. Sources: `src/lib/eligibility-engine.ts:613–641`; `MobileGuestEligibilityQuestionnaire.tsx:645–663`.

## Applicant profile actions

The Applicants header shows the filtered list count and search input placeholder for name, location or phone; cancelling search clears the query. The profile back button returns to the originating application detail or applicant list. Its actions menu offers Edit Applicant and Delete. Edit uses the first associated application when present; otherwise it starts a new applicant form and prefills the displayed name and normalized phone. Delete opens a confirmation state; deletion's full downstream effects remain unverified. Source: `AdminMobilePreviewModal.tsx:18048–18135, 18644–18730`.

## Worker list filter configuration

The worker list filter state includes status (all, Active, Inactive), assignment level, designation, region, district, constituency, local-body type and ID, ward, booth, organisational unit, application role and status, scheme, department, category and benefit sort. Defaults are all status, state level, all designation and role, empty lower locations, all application/scheme classifications and benefit descending for the filter's `sortBy`. The separate worker-list sort state begins at name ascending. These are separate state values; their exact combined effect should be tested rather than assumed. Source: `MobileCreatePartyWorkerFlow.tsx:530–547, 631–650, 1119–1135`.

## Deletion request and offline document verification

The application/applicant confirmation sheet requires a nonblank deletion reason before enabling Delete Request. Submitting prepends a request to `pendingDeletionRequests`, clears the form and shows a submitted confirmation. The constructed request uses an application-style title and falls back to a sample reference when no selected application exists, including when the sheet was opened for an applicant. The selected-request sheet offers Reject Request, which removes it from pending state, and Approve Deletion, which adds the request's target reference to locally deleted application references and removes a matching saved application. Neither handler establishes a server-side approval or applicant-record deletion. Source: `AdminMobilePreviewModal.tsx:25383–25535, 25670–25703`.

The document-verification skip sheet states that the user can continue without uploaded copies. Confirm closes the sheet and calls `buildCollectionRecord("complete", [])`, bypassing the normal missing-item validation path; it then constructs a verified application preview. Cancel or backdrop closes the sheet. This describes a local workflow, not confirmation that documents were verified by an external authority. Source: `AdminMobilePreviewModal.tsx:30816–30900`.

The worker photo handler requires a file whose MIME type begins with `image/` and rejects files over 8 MiB. It shows an error when reading or decoding fails. The helper scales the image's longest side to at most 360 pixels and encodes JPEG at quality 0.86 when a canvas context is available; it falls back to the original data URL if no context is available. On success it updates the worker profile, calls local persistence and records activity. The error text names JPG, PNG and WebP, although the inspected type check accepts any `image/` MIME type. Source: `MobileCreatePartyWorkerFlow.tsx:261–293, 1983–2021`.

## Guest events and announcements component

The guest events component selects a slide from a hard-coded array using the supplied slide index modulo the array length. Its View All button calls a parent callback; a banner or event call-to-action calls a separate slide-action callback. The displayed badge is the literal value 3, not a count calculated in this component. The source includes sample event dates and content; registration or event delivery is not established by the component itself. Source: `MobileGuestEventsSection.tsx:4–104, 130–135`.

## Screenshot and read-only verification boundary

An isolated Chrome profile was opened on 8 December 2026 and the `/mobile` dashboard was inspected visually. It opened in Malayalam and showed the sample overview, header, KPI cards, events, attention items and bottom navigation. The observation is not an acceptance test of the underlying data. No screenshot has yet been saved or annotated in this document. Some mobile views can write browser storage: for example, opening the designation view calls `loadCustomOrganisationLevels`, which can rewrite stored organisation levels while removing retired entries. Capturing every screen in the user's existing browser profile could therefore change application data. The remaining visual audit should stay in the isolated profile and mask personal information in documentation images. Sources: visual inspection; `MobileSettingsPage.tsx:380–382`; `src/data/role-management.ts:29–58`.

## Request Support dialog: fields and outcome

**Evidence: source verified; submission delivery unable to verify.** This dialog collects details of a person's need. Its submit handler only changes the dialog to its confirmation state; the inspected handler does not send or save the form. The message saying the request was shared is therefore interface copy, not evidence of delivery.

| Field | Input and options | Required in inspected markup |
|---|---|---|
| Help needed | Select: Financial assistance, Medical support, Education support, Housing support, Scheme assistance, Other | Yes |
| Describe your need | Multiline text | Yes |
| Name | Text | Yes |
| Mobile number | Telephone input | Yes; no number-length rule is present on this input |
| Location | Kerala label, Local Body and Ward text inputs | The section is marked with an asterisk; the two inspected inputs have no HTML `required` attribute |
| Address / landmark | Text | No |
| Add documents | Multiple-file picker | Optional |

**Steps:** Choose a help category, describe the need, enter the required contact fields and any optional details, then submit. Browser-required field validation may prevent submission when a required input is empty. A successful form submission displays a confirmation. The close control dismisses the dialog and resets its submitted state. The form's downstream delivery, document upload and any resulting record are not established by this handler. Source: `src/components/admin/AdminMobilePreviewModal.tsx:30540–30815`.

