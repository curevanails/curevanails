-- ═══════════════════════════════════════════════════════════════════════
-- Cure Và · CMS cleanup — retire the EmDash blog-template leftovers
-- ───────────────────────────────────────────────────────────────────────
-- Found by the 2026-11-16 Journal audit: the D1 database still carries the
-- blog starter's identity and furniture, which the site renders.
--   · site title "My Blog" (in <title>, og:site_name, the wordmark label)
--     and tagline "Thoughts on building for the web" (the footer)
--   · the footer "About" widget: "A blog about software, design, and…"
--   · stock categories Development / Design / Notes and tags Web
--     Development / Opinion / Tools / Creativity, all with zero posts
--   · a menu item "About" → /pages/about, a page that does not exist
--   · the post sidebar's duplicate Search widget and an empty Archives
--
-- Every statement matches the template's own values, not row ids, so it
-- is safe to run more than once and on any copy of the database (local,
-- preview, production). Terms are only deleted while no post uses them.
-- seed/seed.json was changed to match, so a fresh database starts clean.
--
-- Run it:
--   npx wrangler d1 execute curevanails --local  --file scripts/cms-cleanup.sql
--   npx wrangler d1 execute curevanails --remote --file scripts/cms-cleanup.sql
-- ═══════════════════════════════════════════════════════════════════════

UPDATE options SET value = '"Cure Và"'
 WHERE name = 'site:title' AND value = '"My Blog"';

UPDATE options SET value = '"Waterless nail and skin care, rooted in natural care and zero-gravity comfort."'
 WHERE name = 'site:tagline' AND value = '"Thoughts on building for the web"';

UPDATE _emdash_widgets
   SET content = '[{"_type":"block","style":"normal","children":[{"_type":"span","text":"Notes from the studio — the craft, the room, and the people in it.","_key":"k1"}],"_key":"k0"}]'
 WHERE type = 'content' AND content LIKE '%A blog about software%';

DELETE FROM taxonomies
 WHERE ((name = 'category' AND slug IN ('development', 'design', 'notes'))
     OR (name = 'tag' AND slug IN ('webdev', 'opinion', 'tools', 'creativity')))
   AND id NOT IN (SELECT taxonomy_id FROM content_taxonomies);

DELETE FROM _emdash_menu_items WHERE label = 'About' AND custom_url = '/pages/about';
UPDATE _emdash_menu_items SET label = 'Journal' WHERE label = 'Posts' AND custom_url = '/posts';

DELETE FROM _emdash_widgets
 WHERE component_id IN ('core:search', 'core:archives')
   AND area_id IN (SELECT id FROM _emdash_widget_areas WHERE name = 'sidebar');
