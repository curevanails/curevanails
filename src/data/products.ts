/**
 * Product facts for the homepage. Empty until the owner confirms the brands
 * stocked and what each manufacturer states (brief Q6, BLK-06). An empty list
 * renders nothing: the "what we use" chips and the per-layer "free from"
 * chips on /home appear only when these hold entries.
 */

/** Ingredients or materials the studio has confirmed it uses. Q6. */
export const WHAT_WE_USE: readonly string[] = [];

/**
 * Per-layer "free from" statements, keyed by the layer number on /home
 * ("01" base coat … "06" cuticle oil). Each must match the manufacturer's own
 * statement for a product actually stocked. Q6.
 */
export const FREE_FROM: Readonly<Record<string, readonly string[]>> = {};
