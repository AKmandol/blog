# Laravel + React Blog Project Blueprint

## 1. Purpose and scope

Build a production-ready editorial blog with a public reading experience and an administration workspace. Readers can browse articles in English and Bangla. Administrators can manage reader accounts, site settings, editorial content, and discussion according to their permissions.

This file is the working roadmap for `C:\laragon\www\lara-react-blog`. Keep milestone scope, implementation decisions, and delivery status here. Use `AGENTS.md` for repository engineering instructions. Use the existing project at `C:\laragon\www\AI` as a read-only reference for useful patterns.

**Working agreement.** Follow this blueprint throughout implementation. When we agree to add a feature or change a decision, update the affected milestone and its acceptance criteria here. Record what changed and why, then update the milestone status after verification.

**Test authoring.** During feature implementation, use relevant existing checks and manual verification. Write new automated test cases together in Milestone 9, after feature implementation and before release.

The project owner is learning Laravel with React and Inertia. Each substantial change should explain the request flow, the React component responsibilities, and how to verify the result.

## 2. Architecture

- **Application.** One Laravel 13 application on PHP 8.3 with React 19, TypeScript, Inertia 3, Vite, and Tailwind CSS. Local development uses Laragon MySQL. The automated feature suite uses isolated SQLite. Check MySQL for changes that depend on its schema or query behavior.
- **Routing and data.** Laravel owns the URLs, sessions, validation, and authorization. It returns Inertia pages with typed props. React renders those props and manages UI state. Wayfinder supplies typed frontend route references.
- **Public rendering.** Keep Inertia SSR for the home page and article routes. Each public route owns its document title, metadata, and status code. Verify the initial HTML after deploying SSR.
- **Admin navigation.** Keep server routes for protected screens, data loads, and mutations. Use local React state for drawers, filters over already-loaded data, and tabs that share the current page's data and permission boundary. Where a local tab needs a shareable URL, keep the corresponding Laravel URL working on a direct visit.
- **Authorization.** Use the existing `users` table, `admin_roles`, Laravel gates, and admin session middleware. The three administrator roles are Super Admin, Admin, and Manager. React uses published permission flags to show available actions. Laravel authorizes the underlying operations.
- **Scope of new tooling.** Evaluate new packages when a milestone needs them and follow the repository's dependency approval process.

### Repository map

| Path | Responsibility |
| --- | --- |
| `routes/web.php` | Public, reader, and administration routes |
| `app/Http/Controllers` and `app/Http/Middleware` | Request handling, Inertia responses, sessions, and route protection |
| `app/Models`, `app/Services`, and `database` | Data, relationships, domain operations, migrations, and fixtures |
| `resources/js/admin` | Admin pages, layouts, navigation, tables, and forms |
| `resources/js/frontend` | Public pages, blog layout, cards, language handling, and discussion |
| `resources/js/shared` and `resources/css/app.css` | Shared UI controls, theme logic, and design tokens |
| `tests/Feature` | Route, permission, validation, and persistence coverage |

## 3. Current implementation

| Area | Current state |
| --- | --- |
| Foundation | Laravel, React, TypeScript, Inertia, Vite, Tailwind, and the SSR build are in place. |
| Public site | `/` and `/blog/{slug}` render the designed homepage and article detail. English and Bangla content currently comes from `resources/blog-posts.php` and `resources/blog-posts.bn.php`. The header, footer, article cards, category and tag filters, and navigation skeletons are in place. |
| Admin workspace | `/dashbord` is the current dashboard URL. The responsive sidebar, breadcrumbs, light and dark themes, and section routes are in place. Users, Settings, and Blog have preview screens. |
| Admin access | `/admin-login`, `/admin/access`, `/admin/access/permissions`, and signed-in password changes are implemented. Admin accounts and role permissions persist in MySQL. |
| Logs | Successful admin logins and supported access and security changes are stored in `admin_activities`. Dedicated screens use recent database records. The overview still uses preview data. |
| Reader access | `/login` has the reader sign-in and registration design. Reader authentication and account management are planned for Milestone 2. |
| Discussion | Authenticated comments and replies persist through `BlogCommentController`. `blog_comments` currently links discussions to a post slug. Editorial moderation and migration to database-backed posts are pending. |

The existing database migration history includes the users, sessions, comments, and admin access tables. The local mailer uses `log`. Verify inbox delivery for reader emails in the release milestone.

## 4. Milestone order

| Milestone | Status | Outcome |
| --- | --- | --- |
| 0. Foundation and UI baseline | Complete for development | A running application with public and admin layouts. |
| 1. Admin Accounts & Permissions | Complete for development | Admin sign-in, account security, role permissions, and the account lifecycle are verified. |
| 2. Users | Planned | Manage reader accounts and connect public authentication. |
| 3. Settings | Planned | Edit and persist the blog's branding, contact details, and defaults. |
| 4. Blog | Planned | Run the editorial workflow from the database and admin workspace. |
| 5. AI Blogging | Planned | Generate an editable article draft, featured image, and SEO suggestions from an admin's inputs. |
| 6. Public Blog & SEO | Planned | Publish database-backed articles to crawlable, usable public pages. |
| 7. Discussion & Moderation | Planned | Connect reader participation with an admin moderation workflow. |
| 8. Overview & Operations | Planned | Show real editorial totals and improve operational log views. |
| 9. Consolidated Testing | Planned | Write and run the deferred automated tests across the completed features. |
| 10. Release & Deployment | Planned | Verify staging, deployment, recovery, and production behavior. |

### Milestone 1 — Admin Accounts & Permissions

**Implemented**

- Admin email and password sign-in, logout, session verification, and signed-in password changes.
- Administrator listing, account creation, access for existing verified users, profile and role edits, suspension, and revocation. Revocation removes the admin assignment while keeping the user account and comments.
- Permission editing for Admin and Manager, protection for Super Admin, and rank checks on account management. The sidebar and action controls use the permission flags returned by Laravel.
- Local demo account seeder, explicit Super Admin provisioning command, login records, and admin audit events. Database tables are `users`, `admin_roles`, and `admin_activities`.

**Account security decision.** Administrator sign-in uses email and password with login rate limits and role checks. The owner removed two-factor setup and challenges from the admin workflow. Administrator passwords are set during provisioning, changed from a signed-in session, or replaced through the authorized administrator account edit flow. Reader password recovery belongs to Milestone 2.

**Closeout checklist**

- [x] Review the default role matrix using Super Admin, Admin, and Manager. Check direct URLs and write requests as well as the visible menu.
- [x] Verify create, grant, edit, suspension, reactivation, and revocation through the UI. Check that a revoked or suspended administrator loses workspace access and that an old session does not restore access.
- [x] Verify password sign-in, signed-in password changes, and protected-account behavior.
- [x] Review navigation responsiveness on the local server. Check request timing, show page and table skeletons while waiting for data, and make eligible tabs switch locally where their data and permissions are already available.
- [x] Run the existing focused admin and auth tests, check desktop and mobile, and record the remaining release items here.

Chrome checks used a disposable database. They verified admin and table loading states, local Blog and Settings tab switches, direct Blog tab reload, and account management permissions. The existing admin and authentication suite passed. Production provisioning and account-security checks remain in the release milestone.

**Done when** the three roles pass the access matrix, the account lifecycle works through the UI, protected accounts stay protected, and an unauthorized direct request is refused by Laravel.

### Milestone 2 — Users

- Connect the **Users** preview to real reader accounts. Keep administrator accounts in **Admin Access** and enforce that boundary when listing, loading, editing, and suspending users.
- Decide which fields the blog needs for reader profiles. Reuse the existing `users` data wherever possible. Add reader lifecycle fields and indexes when the list and suspension behavior are defined. Preserve user IDs and existing discussions.
- Provide server-side search, status filtering, sorting, and pagination. Connect the detail and edit drawers, suspension and reactivation, and permission checks for mutations. Keep exports within the authorized filter scope if included.
- Connect the reader sign-in and registration UI, logout, email verification, and password recovery. Check the session flow for guests, readers, suspended readers, and administrators. A reader session has only reader permissions.
- Scope reader password recovery to eligible reader accounts and confirm eligibility again when redeeming a reset link.
- Apply reader eligibility to authenticated actions, including comments. Verify duplicate email handling, refused admin routes, and access loss after suspension.

**Done when** an authorized admin can manage real readers, a reader can complete the sign-in and recovery flow, and reader access never grants administration privileges.

### Milestone 3 — Settings

- Connect the current Settings screen using `settings.view` for access and `settings.update` for writes. Use typed sections and server validation for every save.
- Deliver site name, tagline, contact details, light and dark logos, favicon, social links, and default SEO fields first. Use existing public header and footer components to consume approved public values.
- Review the Head Office, Regional Office, and WhatsApp forms against the blog's contact needs. Connect the fields that readers will use. Evaluate Google and Facebook sign-in separately when reader auth and provider configuration are ready.
- Define defaults for a fresh install and a storage strategy for settings and branding assets. Validate uploads and links. Keep the previous asset available until its replacement is saved successfully.
- Send an allowlist of public settings to the frontend. Store any provider credentials server-side and return only safe configuration state to the browser.

**Done when** settings persist after refresh, valid branding updates appear in the public layout, invalid input produces field errors, and direct updates require the correct permission.

### Milestone 4 — Blog

**Data and editorial workflow**

- Replace the admin preview data with categories, tags, posts, and `post_tag` assignments. Reuse `users` for authors and keep the existing one-category-per-post structure. Require unique slugs and a unique post/tag pair.
- Define the English and Bangla content model before the migration. Keep the existing article paths and language links working during the import. Decide how translations fall back and which details editors can change independently.
- Connect post, category, and tag lists, drawers, the post editor, image uploads, post/tag assignment, and appropriate empty and error states. Use `blog.view`, `blog.manage`, and `blog.publish` on the relevant Laravel operations.
- Store title, slug, excerpt, body, author, category, featured image and alt text, publication status and date, and SEO overrides. Start with draft and published states. Define a reusable publication rule before connecting any public queries.
- Choose the editor and stored body format during this milestone. Validate structured content on the server. If the stored format includes HTML, sanitize it before public rendering.
- Plan a repeatable import of the existing English and Bangla PHP content. Preserve published URLs and associate existing comment threads with stable post IDs. Reconcile any unmatched slugs before the public cutover.

**Done when** a permitted editor can manage categories, tags, and drafts, a permitted publisher can publish a post, and a direct publish request without permission is refused.

### Milestone 5 — AI Blogging

**Editorial workflow**

1. In the existing post editor, an admin enters the title, selects an existing category and tags, and chooses the English or Bangla draft language.
2. The admin clicks **Generate draft**. Laravel validates the selections and starts a generation job linked to that draft.
3. The AI service returns an editable article body with an outline and headings, an excerpt, a featured image, suggested image alt text, and suggested SEO title and description. Keep the admin's selected title, category, and tags as the post's values.
4. The editor previews and edits the generated material, checks factual claims and image accuracy, and accepts the sections and image they want to use. The post remains a draft until someone with publishing permission explicitly publishes it through the existing workflow.

**Integration and verification**

- Use `blog.manage` for generation and draft edits. Keep `blog.publish` for publishing. Perform provider requests on the Laravel side and keep API credentials server-side.
- Use queued jobs with progress and clear failure messages. An admin should be able to retry text or image generation separately. Prevent duplicate clicks from starting duplicate jobs and keep existing edits available when a job fails.
- Validate generated text against the post editor's stored format. Save approved images through the blog's media storage workflow and keep alt text editable. Applying a generated result should be an explicit action in the editor.
- Set usage limits appropriate to the selected provider. During implementation, verify permissions, draft privacy, and retry behavior. Include automated provider success, partial-result, timeout, and retry coverage in Milestone 9.

**Done when** an authorized admin can select a title, category, and tags, generate an article and featured image, edit and save both in a draft, and publish only through the existing publishing action.

### Milestone 6 — Public Blog & SEO

- Switch the homepage, blog listing, and article detail to the published-post query. Keep the featured section, recommended articles, category header, tag filters, Bangla language option, and responsive design.
- Provide a paginated `/blog` listing and preserve `/blog/{slug}`. Return a genuine `404` for missing or unpublished posts. If published slugs can change, keep a permanent redirect from each previous URL.
- Add per-page titles, descriptions, canonical URLs, language alternatives for available translations, Open Graph metadata, and article structured data. Use Settings for site-wide defaults.
- Generate the XML sitemap from published, indexable URLs and reference it in `robots.txt`. Define the index behavior for filtered listings and paginated pages. Check that canonical targets and redirects resolve consistently.
- Verify initial SSR HTML for published articles, headings, metadata, and social images. Check mobile reading, image sizes, loading behavior, and accessible keyboard navigation.

**Done when** publishing in the admin panel creates a crawlable public article, drafts stay private, and the sitemap and language links match the publication rules.

### Milestone 7 — Discussion & Moderation

- Connect posting and replies to the verified reader workflow and stable post IDs. Preserve existing replies and author attribution during the transition.
- Add the moderation queue, clear public visibility rules, and permission checks for moderation actions. Define the moderation statuses and choose how approved, pending, and removed comments appear.
- Verify rate limits, plain-text rendering or safe formatting, blocked reader behavior, and rejection of replies to comments on a different post. Record moderator actions where useful for review.

**Done when** eligible readers can comment and reply, administrators can moderate through the approved workflow, and existing discussions retain their history.

### Milestone 8 — Overview & Operations

- Connect Overview cards and recent activity to real user, post, and discussion data. Define what each count represents and display a clear empty state.
- Review the existing Login Records and Admin Audit Logs screens. Add server-owned filters, pagination, event details, and scoped CSV downloads where the volume warrants them.
- Review sidebar and route responsiveness after real data is connected. Measure response time separately from browser rendering and fix the largest measured delays.

**Done when** dashboard figures match their source records and authorized staff can find and review relevant login and audit events.

### Milestone 9 — Consolidated Testing

- Review the acceptance criteria for the completed milestones and the coverage already in the suite. Write the pending automated test cases together in this phase.
- Cover admin permissions and account security, reader access, settings and uploads, publishing, AI draft generation, public routes and SEO, discussion, and operations. Use fake provider responses for automated AI tests.
- Run the completed suite, resolve failures, and verify production-style behavior where SQLite or the test environment differs from deployment.

**Done when** the consolidated suite passes and its results are recorded before the release milestone starts.

### Milestone 10 — Release & Deployment

- Prepare staging with production-style MySQL, HTTPS, a working SSR process, email delivery, and the intended file storage. Verify branding uploads, reader email delivery, and account security.
- Build the assets, review pending migrations against representative data, and record the database backup and recovery steps. Verify the deployment and rollback path on staging.
- Run the launch checks for guest, reader, editor, and administrator journeys, public SSR and metadata, sitemap, uploads, rate limits, and error handling. Verify the approved domain and language URLs.
- Confirm production provisioning, logs, error monitoring, backups, and operational ownership. Provision production administrators explicitly. Keep demo account seeding in the local environment.

**Done when** staging passes the launch checks and the production release can be deployed, monitored, and recovered using the recorded steps.

## 5. Module workflow and design standards

Implement each milestone as a vertical slice. Design, persistence, Laravel behavior, React integration, and verification belong to the same module.

1. **Agree on the workflow.** Review the existing UI, name the people and permissions involved, document page URLs and the data each screen needs, and define acceptance checks.
2. **Design the data.** Add the tables and fields needed by the milestone. Use foreign keys, uniqueness constraints, and indexes that match real queries. Choose delete and archive behavior around the records that need to survive, and preserve existing user data with additive migrations and explicit backfills.
3. **Build the Laravel behavior.** Use validation and server-side authorization at entry points. Put shared domain rules in models, policies, services, or actions where they make the code easier to follow. Keep related writes consistent when an operation fails or is retried.
4. **Connect the React screens.** Keep layouts and reusable controls in their existing folders. Explain which values come from props, which live in local state, and how a click or form submit reaches Laravel.
5. **Verify and hand off.** Exercise the normal flow, validation failures, permissions, and persistence with manual verification and applicable existing checks. Explain the files, data flow, and results. Update the milestone status in this document.

### UI and data lists

- Keep the public blog's editorial typography and the admin panel's compact layout. Reuse semantic theme tokens for light and dark modes, with visible focus and usable keyboard navigation.
- Use the existing sidebar, breadcrumbs, panels, drawers, and form controls for consistent administration screens. Keep buttons, status badges, and images readable at supported widths.
- Consider pending, empty, validation, success, failed, and forbidden states on connected screens. Keep users informed when a save is in progress and preserve their input when validation fails.
- For growing lists, let Laravel own search, filters, allowlisted sorting, and bounded pagination. Keep shareable filters in the URL where useful, and label CSV exports according to their scope.

### Skeleton loading

- Show a skeleton on every public or admin page while its content is loading, including navigation between pages. Keep the shared header or sidebar visible and make the placeholders match the incoming layout so the page stays steady.
- For tables, keep the column headings and controls visible and show placeholder rows during the initial load and while search, filters, sorting, pagination, or refresh fetch new data.
- Reuse the shared Skeleton component and existing blog skeletons. When the request finishes, replace the placeholders with the results, empty state, or error state.
- Check skeletons at mobile and desktop widths in light and dark mode. Mark the loading region with `aria-busy`, hide decorative placeholders from screen readers, and respect reduced-motion preferences.

### Definition of done

- [ ] The module works from its normal public or admin entry points with real data where required.
- [ ] Authorization and validation are exercised through direct requests as well as the UI.
- [ ] Migrations, imports, uploads, and related writes preserve existing data and handle failures.
- [ ] The screen works on desktop and mobile in light and dark mode, with appropriate feedback and keyboard access.
- [ ] Page and table loading show skeletons while waiting for data and transition to the appropriate content, empty, or error state.
- [ ] Applicable existing tests, formatting, type checks, and build or SSR checks pass.
- [ ] The owner has a short explanation of the data flow, changed files, verification, and remaining items.

## 6. Development commands

Run these from the project root. The existing Composer development command starts the defined development processes; the split commands can be used in separate terminals when troubleshooting.

```powershell
composer run dev

# Separate Laravel terminal
php artisan serve --no-interaction

# Separate frontend terminal
npm.cmd run dev
```

```powershell
php artisan migrate:status --no-interaction
php artisan route:list --no-interaction
php artisan wayfinder:generate --with-form --no-interaction
php vendor/bin/pest --compact tests/Feature/AdminAccessTest.php
vendor\bin\pint.bat --dirty --format agent
composer types:check --no-interaction
npm.cmd run types:check
npm.cmd run build:ssr
```

After a successful SSR build, start the built SSR server with `php artisan inertia:start-ssr --no-interaction` and check it from a separate terminal with `php artisan inertia:check-ssr --no-interaction`. Inspect a public article's initial HTML as part of the smoke test.

Use `php artisan admin:provision` for interactive Super Admin setup. Use `php artisan db:seed --class=DemoAdminAccountSeeder --no-interaction` for the local development accounts. Review the target and pending schema changes before running a new migration.

## 7. Decisions to make when needed

| Milestone | Decision |
| --- | --- |
| Users | Reader profile fields, account lifecycle, and whether self-service profile management is part of the first release. |
| Settings | Final branding, contact sections, and whether social login is part of launch. |
| Blog | Editor, stored body format, translation workflow, and whether scheduled publishing is included in the first editorial release. |
| AI Blogging | Text and image providers, model choices, usage and cost limits, and the tone and length expected for generated drafts. |
| Discussion | Publication and retention rules for moderated comments. |
| Release | Public domain, email and storage providers, hosting setup, and backup and monitoring arrangements. |
