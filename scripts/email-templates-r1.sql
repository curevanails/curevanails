-- Cure Và R1: email templates.
--
-- RUN ONCE BY THE OWNER, against the remote database, after the R1 release:
--   wrangler d1 execute curevanails --remote --file scripts/email-templates-r1.sql
-- (try it with --local first). Safe to run twice: every statement is guarded.
-- Nothing in the application deletes templates; this script is the only place
-- the two retired templates are removed.
--
-- 1. Replace tpl-welcome and tpl-recruit-ack with the current-brand bodies, but
--    only while the stored HTML still holds the old seed (it mentions
--    September 2026 or uses the old blue #f0fbff). An operator-edited template
--    is left alone. The subject changes only if it is still the old subject.
-- 2. Delete tpl-opening and tpl-discount (they promised priority booking and an
--    early-bird code, neither confirmed), but only if the template is unedited
--    (updated_at = created_at) and no scheduled or sending campaign uses it.
--    Old log rows keep their template_id text; nothing else references a template.

UPDATE email_templates
   SET html = '<style>
@media only screen and (max-width:620px){.w-full{width:100%!important;max-width:100%!important}.px{padding-left:22px!important;padding-right:22px!important}}
@media (prefers-color-scheme:dark){.body-bg{background:#0B1410!important}.card-bg{background:#111E17!important}.t-primary{color:#EFF3EA!important}.t-muted{color:#9FB3A5!important}.rule{border-color:#2F3833!important}.accent{color:#92C0A5!important}}
</style>
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">You''re on the Cure Và list. We open on 15 March 2027.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="body-bg" style="background:#E3DACA">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" class="w-full" style="width:560px;max-width:560px">
<tr><td class="px" style="padding:0 0 18px"><span class="t-primary" style="font-family:Georgia,''Times New Roman'',serif;font-size:22px;line-height:1;letter-spacing:-.01em;color:#2D2D2D">Cure Và</span></td></tr>
<tr><td class="card-bg px" style="background:#F1ECE2;padding:36px 34px 30px">
<p class="accent" style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#555E4B">Waitlist confirmed</p>
<h1 class="t-primary" style="margin:0 0 18px;font-family:Georgia,''Times New Roman'',serif;font-size:28px;line-height:1.2;font-weight:400;letter-spacing:-.01em;color:#2D2D2D">{{#if first_name}}You''re on the list, {{first_name}}.{{else}}You''re on the list.{{/if}}</h1>
<p class="t-muted" style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#58564F">Cure Và is a beauty lounge in Sugar House, Salt Lake City. We offer four services, from $55: Signature Manicure, Zero-Gravity Pedicure, Lash Lift &amp; Tint and Signature Facial.</p>
<p class="t-muted" style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#58564F">We open on 15 March 2027 at Legacy Village, Sugar House.</p>
{{#if offer_line}}<p class="t-muted" style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#58564F">{{offer_line}}</p>{{/if}}
<p class="t-muted" style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#58564F">We''ll write when booking opens to the waitlist, before it opens to everyone. Nothing to do until then.</p>
{{#if ref_url}}<p class="t-muted" style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#58564F">Know someone who would like Cure Và? Share your link: <a class="accent" href="{{ref_url}}" style="color:#555E4B;text-decoration:underline">{{ref_url}}</a></p>{{/if}}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="rule" style="border-top:1px solid #CFC4B1;padding-top:18px">
<p class="t-muted" style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#58564F">See you soon,</p>
<p class="t-primary" style="margin:0;font-family:Georgia,''Times New Roman'',serif;font-size:18px;line-height:1.6;color:#2D2D2D">The Cure Và team</p>
</td></tr></table>
</td></tr>
<tr><td class="px" style="padding:20px 34px 0">
<p class="t-muted" style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#58564F">You''re receiving this because you joined the Cure Và waitlist. <a class="accent" href="{{unsubscribe_url}}" style="color:#555E4B;text-decoration:underline">Unsubscribe</a>.{{#if postal_address}}<br />{{postal_address}}{{/if}}</p>
</td></tr>
</table>
</td></tr>
</table>',
       variables = '["first_name","unsubscribe_url","ref_url","offer_line","postal_address"]',
       updated_at = CAST(strftime('%s','now') AS INTEGER) * 1000,
       subject = CASE WHEN subject = 'You''re on the CureVà list ✨' THEN 'You''re on the Cure Và list' ELSE subject END
 WHERE id = 'tpl-welcome'
   AND (html LIKE '%September 2026%' OR html LIKE '%#f0fbff%');

UPDATE email_templates
   SET html = '<style>
@media only screen and (max-width:620px){.w-full{width:100%!important;max-width:100%!important}.px{padding-left:22px!important;padding-right:22px!important}}
@media (prefers-color-scheme:dark){.body-bg{background:#0B1410!important}.card-bg{background:#111E17!important}.t-primary{color:#EFF3EA!important}.t-muted{color:#9FB3A5!important}.rule{border-color:#2F3833!important}.accent{color:#92C0A5!important}}
</style>
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">We''ve received your application to join the Cure Và team.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="body-bg" style="background:#E3DACA">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" class="w-full" style="width:560px;max-width:560px">
<tr><td class="px" style="padding:0 0 18px"><span class="t-primary" style="font-family:Georgia,''Times New Roman'',serif;font-size:22px;line-height:1;letter-spacing:-.01em;color:#2D2D2D">Cure Và</span></td></tr>
<tr><td class="card-bg px" style="background:#F1ECE2;padding:36px 34px 30px">
<p class="accent" style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#555E4B">Cure Và · Careers</p>
<h1 class="t-primary" style="margin:0 0 18px;font-family:Georgia,''Times New Roman'',serif;font-size:28px;line-height:1.2;font-weight:400;letter-spacing:-.01em;color:#2D2D2D">Thank you, {{first_name}}.</h1>
<p class="t-muted" style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#58564F">We''ve received your application{{#if positions}} for <strong>{{positions}}</strong>{{/if}}.</p>
<p class="t-muted" style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#58564F">We read every application. We''ll reply as soon as interviews are scheduled.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="rule" style="border-top:1px solid #CFC4B1;padding-top:18px">
<p class="t-muted" style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#58564F">Warmly,</p>
<p class="t-primary" style="margin:0;font-family:Georgia,''Times New Roman'',serif;font-size:18px;line-height:1.6;color:#2D2D2D">The Cure Và team</p>
</td></tr></table>
</td></tr>
<tr><td class="px" style="padding:20px 34px 0">
<p class="t-muted" style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#58564F">This confirms we received your application. Please don''t reply to this message.</p>
</td></tr>
</table>
</td></tr>
</table>',
       variables = '["candidate_name","first_name","positions"]',
       updated_at = CAST(strftime('%s','now') AS INTEGER) * 1000,
       subject = CASE WHEN subject = 'We''ve received your application — CureVà' THEN 'We''ve received your application — Cure Và' ELSE subject END
 WHERE id = 'tpl-recruit-ack'
   AND (html LIKE '%September 2026%' OR html LIKE '%#f0fbff%');

DELETE FROM email_templates
 WHERE id IN ('tpl-opening', 'tpl-discount')
   AND updated_at = created_at
   AND NOT EXISTS (
     SELECT 1 FROM email_campaigns c
      WHERE c.template_id = email_templates.id
        AND c.status IN ('scheduled', 'sending')
   );
