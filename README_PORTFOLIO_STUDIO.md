# Yashvi Portfolio Studio — consolidated source update

This update keeps the existing React + Vite + Supabase application and adds:

- Form-based editing for Hero, About, Contact and Footer.
- Form-based list management (add, delete, reorder) for Skills, Projects, Experience, Education, Certifications and Sections. Array values such as technologies are entered as comma-separated text, not JSON.
- Optional project URLs for GitHub, live demo, documentation and video, plus an image URL. Empty links are not rendered on the public project card.
- Theme controls for dark/light mode, background/surface/accent/text colours, font family, base size, content width and section spacing.
- Responsive admin navigation and form layout for smaller screens.
- A sample draft preview with desktop/tablet/mobile frame sizes.
- Privacy-conscious page-view, project-click, resume-download and contact-click event logging.
- SQL migration for version history, publishing archive, analytics and a public media bucket with admin upload policies.

## Setup (deployment intentionally excluded)

1. Back up your current project folder.
2. Extract this ZIP and open the project folder in VS Code.
3. Copy your existing `.env.local` into this folder root. Do not commit or share it.
4. In Supabase SQL Editor, run `supabase/portfolio_studio_migration.sql`.
5. Run `npm install`, then `npm run dev`.
6. Open `/admin/content` and sign in with your existing admin account.

## Important implementation boundaries

This is a substantial CMS update, not a full Wix/Framer clone. The preview is a sample preview, not an interactive pixel-perfect iframe of the entire live site. Drag-and-drop canvas editing, direct click-to-edit on the rendered page, a full asset browser/upload UI, automatic cloud autosave, undo/redo, and detailed country/referrer analytics charts are not implemented in this update. The SQL creates a secured media bucket, but the current editor accepts image/video URLs rather than uploading files through a media-library interface. Analytics are approximate first-party browser measurements; they do not identify real people, and ad blockers/privacy settings can prevent event capture.

Existing public site sections that were hardcoded before this update may still need additional data-binding work to consume every field edited in the CMS. Always test a draft and the published website before replacing your backup.

## Portfolio design presets
Open **Admin → Content Manager → Design & themes** to choose a design preset. The current design remains the default. Additional presets are inspired by the visual direction of Sawad, Tajmirul, and Aanand Madhav; they are original CSS implementations and do not reuse those sites' source code or assets. Theme 5 is reserved for a reference to be chosen later. Select a preset, use the existing Save Draft / Publish controls, and the published selection is stored with the portfolio content in Supabase.
