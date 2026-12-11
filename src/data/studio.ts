/**
 * Studio facts, in one place. Pure data + helpers: importing this file has no
 * side effects except `ENABLED`, whose getters read Worker vars lazily.
 *
 * Rule: a `null` value renders nothing, never placeholder text. Each null
 * names the brief question (docs/product/01-po-brief.md, Q1-Q14) that fills it.
 */


export interface StudioHours {
	/** Schema.org day names, Monday first. */
	days: readonly string[];
	opens: string;
	closes: string;
}

export const STUDIO = {
	name: "Cure Và",
	/** Legal business name. Q14. */
	legalName: null as string | null,
	phone: { e164: "+18014253581", display: "+1 801 425 3581" },
	email: {
		/** Public guest address. Q3. */
		hello: null as string | null,
		/** Public hiring address. Q3. */
		careers: null as string | null,
	},
	address: {
		venue: "Legacy Village",
		/** Street address. Q4. */
		street: null as string | null,
		/** Suite. Q4. */
		suite: null as string | null,
		/** Postal code. Q4. */
		postalCode: null as string | null,
		locality: "Salt Lake City",
		neighbourhood: "Sugar House",
		region: "UT",
		country: "US",
	},
	/** Coordinates of the studio. Q4 (comes with the street address). */
	geo: null as { latitude: number; longitude: number } | null,
	/** Link to the studio on a map. Q4 / Q10. */
	mapsUrl: null as string | null,
	/** Parking note for guests. Q4. */
	parking: null as string | null,
	/** The entrance guests use. Q4. */
	entrance: null as string | null,
	hours: {
		days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
		opens: "09:00",
		closes: "19:00",
	} as StudioHours,
	/** Social profile URLs. Q9. */
	socials: {
		instagram: "https://www.instagram.com/cureva.utah.nails" as string | null,
		tiktok: null as string | null,
		facebook: null as string | null,
	},
	/** Google Business Profile URL. Q10. */
	gbpUrl: null as string | null,
	/** Mailing address for email footers. Q14. */
	postalAddressForEmail: null as string | null,
} as const;

/** Address lines for display, skipping every unknown part. */
export function studioAddressLines(): string[] {
	const a = STUDIO.address;
	const lines: string[] = [a.venue];
	const street = [a.street, a.suite].filter(Boolean).join(", ");
	if (street) lines.push(street);
	const place = [a.neighbourhood ? `${a.neighbourhood}, ${a.region}` : a.region];
	lines.push([place[0], a.postalCode].filter(Boolean).join(" "));
	return lines.filter(Boolean);
}

/** The studio's Instagram profile and its handle ("@name"), or null while unset. */
export function studioInstagram(): { url: string; handle: string } | null {
	const url = STUDIO.socials.instagram;
	if (!url) return null;
	const name = url.replace(/[?#].*$/, "").split("/").filter(Boolean).pop();
	return name ? { url, handle: `@${name}` } : null;
}

/** Confirmed social/GBP URLs for schema.org `sameAs`. Empty until Q9/Q10. */
export function studioSameAs(): string[] {
	const s = STUDIO.socials;
	return [s.instagram, s.tiktok, s.facebook, STUDIO.gbpUrl].filter(
		(u): u is string => typeof u === "string" && u.length > 0,
	);
}

/** A public address, or null while unconfirmed (Q3). Show nothing for null. */
export function studioEmail(kind: "hello" | "careers"): string | null {
	return STUDIO.email[kind];
}

/**
 * Offer claims that are NOT yet confirmed by the client. Each flag exists so
 * the matching copy can be switched off with one edit.
 */
export const CLAIMS = {
	// Defaults true: owner kept current copy pending client review (see docs/content-review.md). Set false to hide.
	/** "Hosts" appears among the roles being hired. Q11. */
	hostsRole: true,
	/** The anonymous "twelve years" quote on /recruit. Q11. */
	anonQuote: true,
	/** "...when interview scheduling begins this fall". Q11. */
	interviewSeason: true,
	/** "Special gifts, offers, and little surprises". Q1. */
	giftsAndSurprises: true,
};

// Feature switches (ENABLED) live in ./flags.ts: they read Worker vars via
// `cloudflare:workers`, which would stop this file being importable from Node (e2e).
