# Laravel + React Blog Project Blueprint

## Goal and working agreement

Build an SEO-friendly public blog and an admin panel in one Laravel application using React, TypeScript, Inertia, and server-side rendering (SSR). The public site has a home page, a blog listing, and an article details page. The admin panel has four sections: Overview, Admin Access, Blog, and Settings.

Follow the seven phases in order. For each implementation lesson, ask for copyable commands and code in chat, with the exact destination paths and an explanation of what the code does. The project owner writes or copies the code into the workspace. Complete each phase's checks before starting the next phase.

Use `C:\laragon\www\AI` as a read-only reference. Its Laravel backend and React frontend are separate applications. Reuse the ideas in its blog publishing scope, policies, slug redirects, sitemap, settings, and tests. In this project, Laravel routes return Inertia pages, and React receives data as props.

## 1. Install Laravel, React, TypeScript, Inertia, and SSR

- [ ] Check Laragon's active PHP, Composer, Node.js, npm, and MySQL versions against the chosen starter kit's requirements.
- [ ] Scaffold the Laravel React starter kit in `C:\laragon\www\lara-react-blog`. Use the kit's authentication, TypeScript, Inertia, and frontend tooling.
- [ ] Create a local MySQL database, configure the connection and `APP_URL` in `.env`, and run the starter kit's base migrations.
- [ ] Install dependencies and start the Laravel and Vite development processes using the generated project's scripts.
- [ ] Check the generated SSR entry, build command, and start command. Build and run SSR for a smoke test. Open page source or use PowerShell's `Invoke-WebRequest` and confirm a visible heading exists as HTML markup outside the serialized Inertia data.
- [ ] Record the exact install, development, and SSR commands used so they can be repeated later.

Start with the starter kit dependencies. Add the chosen permission package, such as Spatie Laravel Permission, in phase 3. Add a rich-text editor such as Tiptap in phase 5 if required. A same-origin Inertia admin panel can use Laravel sessions and CSRF protection.

**Done when** the starter site loads, its React assets build without errors, the database connection works, and the SSR smoke test passes.

## 2. Build the static home, admin login, and dashboard

- [ ] Keep page routes in `routes/web.php` and put React screens in the starter kit's page directory. Match filenames and case to the Inertia page resolver.
- [ ] Add `/` with static home copy and a simple public layout. Add navigation to the blog when that route becomes available.
- [ ] Add `/admin/login` using the starter kit's auth flow as the reference. Make the labels, validation message area, and submit state visible.
- [ ] Add `/admin` with a basic admin layout and sample overview cards. Use the starter kit's session guard for the dashboard while developing it.

Follow one request end to end. Laravel matches the URL, a controller or route returns `Inertia::render(...)`, and the React page reads its props. A direct browser refresh should also work.

**Done when** the home and login routes render, an authenticated development user can open the dashboard, and a guest is redirected to login.

## 3. Complete admin authentication, permissions, and access UI

- [ ] Wire login and logout to Laravel session authentication. Configure password reset and verify its mail setup before a deployment that offers it.
- [ ] Review public registration for this admin-only workflow and provision the first admin through a controlled setup step.
- [ ] Install and migrate the permission package. Define a small initial role set such as Super Admin and Editor. Assign explicit permissions for overview, access management, blog management and publishing, and settings.
- [ ] Enforce permissions in Laravel routes, controllers, or policies. Send the relevant permission flags to React so menus and actions reflect what each user can do.
- [ ] Build Admin Access at `/admin/access`. Show administrator names, emails, and roles. Connect account and role management actions according to the permissions defined above.
- [ ] Protect the last administrator who can manage access from accidental removal or demotion. Keep local setup credentials out of committed files.

**Done when** valid credentials start a session, logout ends it, a guest is redirected to login, and an authenticated user lacking a permission receives a `403` when opening its protected route directly.

## 4. Build the full admin UI with sample data

- [ ] Finish the shared admin layout, responsive sidebar, and navigation for all four sections.
- [ ] **Overview** at `/admin`. Show sample totals for posts, drafts, and published posts, plus a recent-posts list.
- [ ] **Admin Access** at `/admin/access`. Review the working phase 3 screens in the final layout and check which controls each role sees.
- [ ] **Blog** at `/admin/blog`. Design the post list, create and edit forms, categories, tags, publishing controls, and SEO fields.
- [ ] **Settings** at `/admin/settings`. Design forms for site identity, branding files, default SEO, and social links.
- [ ] Use typed sample props for Blog, Settings, and any Overview data awaiting its backend. Sketch empty lists, invalid forms, and confirmation states where relevant.
- [ ] For each screen, write down which fields are displayed, what users can edit, which values Laravel derives, what validation applies, and which permission controls the action.

For example, a post list may show title, category, author, status, and publication date. The category is a relationship, the author can come from the signed-in admin on creation, and the publication date comes from the publish action. Use these distinctions when designing the database in phase 5.

**Done when** you can navigate all four sections and describe the data and permissions each screen needs.

## 5. Implement the Blog admin backend

- [ ] Create `categories`, `tags`, `posts`, and `post_tag` migrations in dependency order. Use the existing users table for authors. Add a unique post slug and an index for the public publication query.
- [ ] Define relationships: each post belongs to an author, can belong to a category, and can have many tags. Add foreign keys and prevent duplicate post/tag pairs.
- [ ] Store the title, slug, excerpt, body, featured image path and alt text, status, publication date, and the SEO fields needed by the UI. Support draft and published states first.
- [ ] Connect post, category, and tag forms to Laravel validation and policies. Validate image uploads and store them through Laravel's filesystem.
- [ ] Choose a body format. If the editor produces HTML, sanitize it on the server before rendering it as HTML.
- [ ] Set the publication date on publish and centralize public visibility in a `published()` query scope. Require published status and a publication date at or before the current time.
- [ ] Keep published slugs stable. If published slugs become editable, preserve old public URLs with permanent redirects.
- [ ] Replace Blog sample data and Overview post counts with database queries.

**Done when** an authorized admin can create, edit, and publish a draft, manage categories and tags, and see actual Overview counts. Check that a user without publishing permission cannot publish through a direct request.

## 6. Implement Settings

- [ ] Create settings storage for the fields agreed in phase 4. Define defaults that work before the first save.
- [ ] Connect forms for site name, logo, favicon, default SEO title and description, and social links. Validate fields and uploaded assets.
- [ ] Enforce settings permissions on the server. Share only the public branding and default SEO values needed by the public layouts.

**Done when** an authorized admin can save changes, they persist after refresh, and the public home page can read the saved site identity.

## 7. Design and connect the public blog

- [ ] Refine the home page, then build the paginated list at `/blog` and the article page at `/blog/{slug}`. Use accessible headings, meaningful links, and image alt text.
- [ ] Apply the publication scope to both queries. For the detail page, look up the slug within the scoped query and return `404` for a missing or non-public post.
- [ ] Add unique titles and descriptions, absolute canonical URLs, Open Graph and social card metadata, and article structured data. Use site defaults where appropriate. Treat each paginated listing URL consistently with its own canonical.
- [ ] Add `/sitemap.xml` with canonical, published, indexable URLs and reference it in `robots.txt`. For public posts marked `noindex`, omit them from the sitemap and let crawlers reach the page to read the directive.
- [ ] Verify the production-style SSR build and runtime. Check the initial HTML for the article body and metadata, and check response codes for public, missing, and draft URLs.

**Done when** a post published through the admin panel appears on the public listing and has a crawlable article page. Drafts return `404` and the sitemap excludes drafts and posts marked `noindex`.

## Database checkpoints

| Phase | Database work |
| --- | --- |
| 1 | Starter kit tables for users and base application services |
| 3 | Roles, permissions, and assignments |
| 5 | Posts, categories, tags, and their relationships |
| 6 | Site settings |

Scheduling, separate author profiles, category and tag archive pages, RSS, and an SEO scoring dashboard can follow the seven-phase baseline if needed.
