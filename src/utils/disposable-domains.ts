/** Throwaway-inbox providers we refuse on the waitlist. Pure data. */
const DISPOSABLE = new Set([
	"mailinator.com", "guerrillamail.com", "guerrillamail.net", "guerrillamail.org",
	"guerrillamailblock.com", "sharklasers.com", "grr.la", "10minutemail.com",
	"10minutemail.net", "tempmail.com", "temp-mail.org", "temp-mail.io",
	"tempmailo.com", "tempail.com", "throwawaymail.com", "trashmail.com",
	"trashmail.net", "trashmail.de", "yopmail.com", "yopmail.net", "yopmail.fr",
	"getnada.com", "nada.email", "dispostable.com", "maildrop.cc", "mailnesia.com",
	"mailcatch.com", "mintemail.com", "mytemp.email", "fakeinbox.com",
	"fakemail.net", "emailondeck.com", "spamgourmet.com", "spambox.us",
	"mohmal.com", "moakt.com", "burnermail.io", "discard.email", "discardmail.com",
	"harakirimail.com", "inboxkitten.com", "jetable.org", "mailforspam.com",
	"mailtemp.net", "mvrht.net", "owlymail.com", "tmail.ws", "tmpmail.org",
	"tmpmail.net", "wegwerfmail.de", "33mail.com", "anonbox.net", "dropmail.me",
	"emailfake.com", "tempinbox.com", "temporary-mail.net",
]);

/** True when the address's domain (or a parent domain) is a known disposable provider. */
export function isDisposableEmail(email: string): boolean {
	const at = email.lastIndexOf("@");
	if (at < 0) return false;
	const parts = email.slice(at + 1).trim().toLowerCase().split(".");
	for (let i = 0; i < parts.length - 1; i++) {
		if (DISPOSABLE.has(parts.slice(i).join("."))) return true;
	}
	return false;
}
