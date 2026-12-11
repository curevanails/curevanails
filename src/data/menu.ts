/**
 * The studio's menu and membership, as the client delivered them.
 *
 * SOURCE: "_CURE Va- MENU AND MEMBERSHIP (1).pdf" in the project's shared
 * folder (curevanails-space/). Every name, duration, price and benefit
 * below is copied from that document; nothing here is invented. When the
 * client revises the menu, revise this file, and the homepage follows.
 *
 * Read by src/pages/preview-index.astro. Booking does not exist yet
 * (PRODUCT.md), so nothing that reads this may offer to book.
 */

export interface Service {
	name: string;
	time: string;
	price: number;
	/** The PDF's "Includes" column, shortened to one line for the list. */
	includes: string;
	/** A photograph of the service, from public/img. */
	image: { src: string; width: number; height: number };
}

export const SERVICES: Service[] = [
	{
		name: "Signature Manicure",
		time: "45 min",
		price: 55,
		includes:
			"Precision nail shaping, detailed cuticle care, a smoothing sugar scrub, hot towel therapy, and a deeply hydrating hand oil and lotion flow. Gel or non-toxic traditional polish at no extra charge.",
		image: { src: "/img/d-nails-d.webp", width: 1200, height: 1797 },
	},
	{
		name: "Zero-Gravity Pedicure",
		time: "60 min",
		price: 85,
		includes:
			"Fully tailored and waterless, reclined in a zero-gravity suite. Choose your focus: targeted foot zone reflexology, or intensive heel restoration.",
		image: { src: "/img/d-pedi.webp", width: 1300, height: 867 },
	},
	{
		name: "Lash Lift & Tint",
		time: "45–60 min",
		price: 85,
		includes: "A lash lift, lash tint and nourishing lash treatment for a natural, low-maintenance enhancement.",
		image: { src: "/img/d-lash.webp", width: 1200, height: 1600 },
	},
	{
		name: "Signature Facial",
		time: "60 min",
		price: 85,
		includes:
			"A restorative treatment: deep cleanse, tailored exfoliation, hydration, a treatment mask and barrier-support skincare. Choose your focus: dry scalp calming touch, or a neck and ear perimeter sweep.",
		image: { src: "/img/d-facial.webp", width: 1300, height: 1949 },
	},
];

export interface Session {
	name: string;
	pair: string;
	time: string;
	price: number;
}

/** "The Duets (Pick Two) (Saved $15)" */
export const DUETS: Session[] = [
	{ name: "The Glow & Recline", pair: "Signature Facial + Zero-Gravity Pedicure", time: "90 min", price: 155 },
	{ name: "The Polished Radiance", pair: "Signature Manicure + Signature Facial", time: "60–75 min", price: 125 },
	{ name: "The Lash & Recline", pair: "Zero-Gravity Pedicure + Lash Lift & Tint", time: "90 min", price: 155 },
	{ name: "The Pure Lift", pair: "Signature Facial + Lash Lift & Tint", time: "120 min", price: 155 },
];
export const DUET_SAVING = 15;

/** "The Trios (Pick three) (Saved $35)" */
export const TRIOS: Session[] = [
	{
		name: "The Head-to-Toe",
		pair: "Signature Facial + Lash Lift & Tint + Zero-Gravity Pedicure",
		time: "90–120 min",
		price: 220,
	},
	{
		name: "The Complete Renewal",
		pair: "Signature Manicure + Facial + Lash Lift & Tint",
		time: "90–120 min",
		price: 190,
	},
];
export const TRIO_SAVING = 35;

/** "Service enhancements", $10 each. */
export const ENHANCEMENTS = ["LED Light Therapy", "Collagen Treatment", "Heated Eye Treatment"];
export const ENHANCEMENT_PRICE = 10;

export interface Tier {
	name: string;
	/** Monthly fee, banked dollar for dollar as service credit. */
	price: number;
	addons: string;
	retail: string;
	box: string;
}

export const TIERS: Tier[] = [
	{
		name: "Essential",
		price: 55,
		addons: "1 free add-on at every visit",
		retail: "10% off all retail products",
		box: "A mini box of travel-size products every 3 months",
	},
	{
		name: "Wellness",
		price: 85,
		addons: "2 free add-ons at every visit",
		retail: "20% off all retail products",
		box: "A signature box of full-size products every 3 months",
	},
	{
		name: "Restore",
		price: 155,
		addons: "3 free add-ons at every visit",
		retail: "25% off all retail products",
		box: "A VIP box of premium product lines every 3 months",
	},
];

/** The PDF's "How It Works", in its order. */
export const HOW_IT_WORKS = [
	{ title: "Pay monthly", say: "Your fee is banked into your profile as dollar-for-dollar service credit." },
	{ title: "Spend it on anything", say: "Spend it on any service. If one costs more than your balance, pay the difference." },
	{ title: "Pick your free upgrades", say: "Heated eye masks, collagen wraps or LED therapy, during your appointment." },
	{ title: "Collect your gift", say: "Pick up your curated product box in the studio every quarter." },
];
