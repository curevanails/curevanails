/**
 * The waitlist offer. Pure data; importing has no side effects.
 * A `null` value renders nothing. Each null names the brief question
 * (docs/product/01-po-brief.md) that fills it.
 */

export const OFFER = {
	/** One sentence promising what joining gets. Q1. */
	waitlistPromise: null as string | null,
	// Defaults true: owner kept current copy pending client review (see docs/content-review.md). Set false to hide.
	/** The "first 100 subscribers will receive" list. Null hides it. Q1. */
	benefits: [
		"Priority booking before appointments open to the public",
		"Founding Member benefits",
		"Preferred pricing on memberships and services",
		"Access to our pre-opening booking event",
	] as string[] | null,
	finePrint: "No spam. Opening news only, and one-click unsubscribe from any email.",
	/** How many founding places exist. Q1. */
	foundingCap: null as number | null,
	/** What both people get when a member brings a friend. Q2. */
	referralReward: null as string | null,
	/** ISO date (YYYY-MM-DD) booking opens to founders. Q15. */
	bookingOpensDate: null as string | null,
};
