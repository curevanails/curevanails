/**
 * Feature switches for R1 (docs/product/03-po-review.md, B01), read from Worker
 * vars on each access, never at import. Kept apart from studio.ts so the facts
 * stay importable from Node.
 */
import { env } from "cloudflare:workers";

function workerVar(name: string): string | undefined {
	try {
		return (env as unknown as Record<string, string | undefined>)[name];
	} catch {
		return undefined;
	}
}

/**
 * Feature switches, read from Worker vars on each access (never at import).
 * Default-on features turn off only when the var is exactly "false".
 */
export const ENABLED = {
	/** Var FEATURE_REFERRAL ("false" turns it off). Default true. */
	get referral(): boolean {
		return workerVar("FEATURE_REFERRAL") !== "false";
	},
	/** Var FEATURE_PROFILE_STEP ("false" turns it off). Default true. */
	get profileStep(): boolean {
		return workerVar("FEATURE_PROFILE_STEP") !== "false";
	},
	/** Var HOME_MODE ("home" turns it on). Default false. Q5. */
	get homeAsRoot(): boolean {
		return workerVar("HOME_MODE") === "home";
	},
	/** Var FEATURE_JOURNAL ("false" turns it off). Default true. */
	get journal(): boolean {
		return workerVar("FEATURE_JOURNAL") !== "false";
	},
};
