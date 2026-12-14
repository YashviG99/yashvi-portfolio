# Portfolio Studio update notes

## Added in this source update
- Added SEO & settings editor (title, description, keywords, social image and favicon URL).
- Added custom sections editor and public rendering.
- Added education, certifications and achievements public sections.
- Added media library with Supabase Storage upload/list/copy/delete.
- Added more theme controls for colour, typography, sizing, spacing, radius and shadows.
- Added autosave debounce, unsaved-change warning, undo/redo (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl/Cmd+Y).
- Added drag-to-reorder for repeatable editor items and sections list.
- Added actual portfolio iframe preview with draft-content postMessage, device-width presets.
- Added analytics date filters, daily page-view bars, device/referrer summaries and CSV export.
- Added public-site SEO metadata application and more public content bindings.
- Added privacy guard so the admin's draft preview iframe is not counted as a public visitor.

## Verification
- JSX syntax transpilation check passed for `src/App.jsx` and `src/pages/ContentManager.jsx`.
- Full Vite production build was not verified because `npm install` timed out and offline dependency cache was incomplete in the build environment. Run `npm install` and `npm run build` locally before relying on the update.

## Remaining engineering work (not falsely marked complete)
- Direct click-on-element editing overlays on the preview canvas.
- Freeform visual layout editor (move/resize arbitrary elements, columns and blocks).
- Dedicated project detail routes/pages and richer project gallery lightbox.
- Country/browser analytics; the current privacy-conscious event table intentionally does not collect IP or browser fingerprint data.
- End-to-end browser tests across real phones/tablets and assistive technologies.

## Theme presets update
- Added selectable portfolio design presets in Admin → Content Manager → Design & themes.
- Presets: Current (default), Sawad-inspired, Tajmirul-inspired, and Aanand-inspired.
- Theme selection is stored in the existing `portfolio_content` draft/published JSON, so it uses the current Supabase CMS workflow and does not require a database migration.
- Theme 5 is intentionally reserved until the site reference is selected.
- Theme presets retain the existing portfolio content and existing dark/light mode control.
