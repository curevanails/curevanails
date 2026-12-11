/**
 * The eight questions a sceptic asks (docs/product/01-po-brief.md, M9).
 *
 * `a` is null until the owner has confirmed an answer; `approved` is the
 * owner's sign-off. Only entries with `approved && a` are rendered or put in
 * FAQPage data (see components/vh/Faq.astro). A question with no confirmed
 * answer is held here and shows nowhere.
 */
export interface FaqEntry {
	id: string;
	q: string;
	/** Null until confirmed. */
	a: string | null;
	approved: boolean;
}

export const FAQ: FaqEntry[] = [
	{
		id: "gel",
		q: "Is gel available?",
		a: "Yes. Gel is available at no extra charge.",
		approved: true,
	},
	{ id: "colour-wear", q: "How long does color last without soaking?", a: null, approved: false }, // Q: owner to confirm
	{ id: "waterless", q: "What does “waterless” change for hygiene?", a: null, approved: false },
	{ id: "products", q: "What is and isn’t used here?", a: null, approved: false }, // BLK-06 (named brands)
	{ id: "pregnancy", q: "Can I come while pregnant or nursing?", a: null, approved: false }, // BLK-07, no medical claim
	{ id: "children", q: "Can I bring a baby or a child?", a: null, approved: false },
	{ id: "access", q: "Where do I park, and is the reclined chair accessible?", a: null, approved: false }, // BLK-04
	{
		id: "booking-opens",
		q: "When and how does booking open?",
		a: "Booking opens to the waitlist first, and we email you the date.",
		approved: true,
	},
];

/** The entries a guest may see. */
export function approvedFaq(): (FaqEntry & { a: string })[] {
	return FAQ.filter((f): f is FaqEntry & { a: string } => f.approved && !!f.a);
}
