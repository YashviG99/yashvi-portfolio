# Yashvi Portfolio Studio

A React + Vite portfolio with a Supabase-backed content editor. This package is a development update; deployment is intentionally out of scope.

## Included in this update

- Normal form-based editors for hero, about, skills, projects, experience, education, certifications, achievements, contact, footer, appearance, sections and custom sections.
- Optional project links and media fields (GitHub, live demo, documentation, cover image, video, gallery, role, status and achievements).
- Reordering controls and drag-to-reorder for editor list items.
- Dark/light theme controls and additional typography/layout colour settings.
- Responsive admin workspace for desktop, tablet and mobile.
- Draft autosave, manual save, publish confirmation, undo/redo keyboard shortcuts and unsaved-change warning.
- Draft preview iframe that receives unsaved editor content from the Studio.
- Supabase Storage media library for supported image/video uploads.
- SEO metadata editor.
- Analytics event summary, date filters and CSV export.
- Public rendering for custom sections, education, certifications and achievements.
- Analytics and version-history SQL migrations.

## Setup

1. Make a backup of your current project.
2. Extract this folder and open it in VS Code.
3. Copy your existing `.env.local` into the project root. Do not commit or share it.
4. In Supabase SQL Editor, run `supabase/portfolio_studio_migration.sql` if you have not already run it. The migration is additive and creates history/analytics tables and the `portfolio-media` bucket/policies.
5. Run:

   ```bash
   npm install
   npm run dev
   ```

6. Open `http://localhost:5173/admin/content` and sign in with your existing admin account.

## Supabase requirements

- Existing `admin_users` table and `public.is_portfolio_admin()` helper.
- Existing `portfolio_content` table with `content` JSONB and `status` values `draft` / `published`.
- Existing `publish_portfolio_content()` function; the included migration updates it to archive the previous published snapshot.
- Storage bucket `portfolio-media` is created by the included migration.

If the migration has already been run, running it again is designed to be safe for the objects it creates/updates. Check the Supabase SQL Editor result and Table Editor after running it.

## Editing

Use normal form fields in Portfolio Studio; no JSON editing is required for the included editors. List values such as technologies and gallery URLs are entered as comma-separated text. Save Draft is also automatically triggered after a short pause following edits. Publish only when you are ready.

Media uploads are limited to supported image/video formats and 50 MB per file. After upload, copy the media URL into the relevant project/custom-section field.

## Analytics and privacy

The analytics implementation stores page views, project clicks, resume downloads and contact clicks with a random first-party browser identifier, device category and referrer hostname. It does not collect visitor names, email addresses or IP addresses. Unique visitor figures are estimates. Country and browser-level reporting are not included because the current event schema does not collect those attributes.

## Important implementation boundaries

This update improves the CMS and connects more content to the public site, but it is not a full Wix/Webflow clone. It does not provide direct click-to-edit overlays on the public canvas, a freeform pixel-level drag-and-drop layout designer, guaranteed device-specific layouts for every element, or a full project-detail route builder. The preview is an actual public-site iframe with draft content messaging, but it should be tested in your browser with your Supabase project before relying on it.

Production build and browser-level end-to-end tests still need to be run in your environment. Deployment is intentionally not included.

## Resume Manager and media uploads

The Portfolio Studio now includes a dedicated **Media** workspace at `/admin/content`:

- **Replace Resume PDF** accepts PDF files up to 20 MB from desktop, tablet or mobile.
- **Replace Profile Picture** accepts JPG, PNG, WEBP or GIF images up to 50 MB.
- The general media library accepts images and MP4/WEBM videos up to 50 MB.
- Uploaded resume/profile assets are attached to the private portfolio draft. Click **Save draft**, then **Publish** to make them live on the public website.
- The public Resume buttons and profile photo use the published asset URLs, falling back to the existing local resume/profile files when no replacement has been published.

### Database setup for media

If you already ran the earlier Studio migration, run `supabase/resume_media_migration.sql` in Supabase SQL Editor. This updates the existing `portfolio-media` bucket to accept PDF files and refreshes its storage policies. You do not need to recreate your Supabase project or delete existing files.

For a fresh setup, `supabase/portfolio_studio_migration.sql` also includes the PDF MIME type.

**Publishing workflow:** Admin → Portfolio Studio → Media → Replace Resume PDF / Replace Profile Picture → wait for upload confirmation → Save draft → Publish. Do not delete an older file from the media library if a published page is still using its URL.
