/** Shared sanitiser + reader for marketing attribution (UTM, ref, referrer). */

/** Trim, cap at 80 characters, keep only [A-Za-z0-9._-]. */
export function cleanAttr(value: unknown): string {
	if (typeof value !== "string") return "";
	return value
		.trim()
		.slice(0, 80)
		.replace(/[^A-Za-z0-9._-]/g, "");
}

export interface Attribution {
	utm_source: string | null;
	utm_medium: string | null;
	utm_campaign: string | null;
	utm_content: string | null;
	ref: string | null;
	landing_path: string | null;
	referrer_host: string | null;
}

/** Anything with `get(name)` — URLSearchParams, FormData, Map. */
export interface AttrSource {
	get(name: string): unknown;
}

export interface AttributionInput {
	/** Query/form/JSON values for utm_*, ref, landing_path. */
	params?: AttrSource | Record<string, unknown> | null;
	/** The Referer header (or any URL). */
	referrer?: string | null;
	/** Our own origin/host, so self-referrals are dropped. */
	ownHost?: string | null;
}

function pick(src: AttributionInput["params"], name: string): unknown {
	if (!src) return undefined;
	if (typeof (src as AttrSource).get === "function") return (src as AttrSource).get(name);
	return (src as Record<string, unknown>)[name];
}

function orNull(v: unknown): string | null {
	const c = cleanAttr(v);
	return c === "" ? null : c;
}

/** Host of a URL, lowercased, or null if unparsable. */
export function hostOf(url: string | null | undefined): string | null {
	if (!url) return null;
	try {
		const raw = /^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `https://${url}`;
		return new URL(raw).hostname.toLowerCase() || null;
	} catch {
		return null;
	}
}

/**
 * Read attribution from a source. `landing_path` is a path only (no query),
 * capped at 80 characters. `referrer_host` is host only, never our own.
 */
export function readAttribution(source: AttributionInput): Attribution {
	const p = source.params;
	const rawPath = pick(p, "landing_path");
	let landing: string | null = null;
	if (typeof rawPath === "string") {
		const path = rawPath.split(/[?#]/)[0].trim().slice(0, 80);
		landing = /^\/[A-Za-z0-9/._~%-]*$/.test(path) ? path : null;
	}
	const host = hostOf(source.referrer);
	const own = source.ownHost ? hostOf(source.ownHost) ?? source.ownHost.toLowerCase() : null;
	const bare = (h: string) => h.replace(/^www\./, "");
	const isOwn = (h: string) => !!own && bare(h) === bare(own);
	// A fetch() from our own page carries our page as Referer, so the form also
	// sends the landing page's referrer host as a field; use it when the header
	// gives nothing external. Host characters only, never our own host.
	const field = cleanAttr(pick(p, "referrer_host")).toLowerCase();
	const fieldHost = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(field) ? field : null;
	const external = host && !isOwn(host) ? host : fieldHost && !isOwn(fieldHost) ? fieldHost : null;
	return {
		utm_source: orNull(pick(p, "utm_source")),
		utm_medium: orNull(pick(p, "utm_medium")),
		utm_campaign: orNull(pick(p, "utm_campaign")),
		utm_content: orNull(pick(p, "utm_content")),
		ref: orNull(pick(p, "ref")),
		landing_path: landing,
		referrer_host: external ? external.slice(0, 80) : null,
	};
}
