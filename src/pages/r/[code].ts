import type { APIRoute } from "astro";

export const prerender = false;

/** Referral codes are 8 characters from an alphabet without look-alikes. */
const CODE_RE = /^[23456789A-HJKMNP-Z]{8}$/i;

/** /r/<code> -> /?ref=<CODE> (the root keeps the query on its way to /coming-soon). */
export const GET: APIRoute = async ({ params }) => {
	const code = (params.code ?? "").toUpperCase();
	const to = CODE_RE.test(code) ? `/?ref=${code}` : "/";
	return new Response(null, {
		status: 302,
		headers: { location: to, "x-robots-tag": "noindex", "cache-control": "private, no-store" },
	});
};
