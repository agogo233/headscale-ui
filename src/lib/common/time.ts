// Shared date/time helpers. The v1 API serialises timestamps as RFC 3339
// strings and zero-stamps unset ones to year 0001, so every consumer needs the
// same zero-value handling.
import { translate } from '$lib/i18n';

// isZeroDate reports whether a parsed date is the backend's zero stamp
// (0001-01-01), which means "unset".
export function isZeroDate(date: Date): boolean {
	return date.getFullYear() <= 1;
}

// formatDateTime renders a timestamp in the browser locale. Empty strings and
// zero stamps fall back to neverLabel (e.g. "Never" for expiry, "Never used"
// for lastSeen).
export function formatDateTime(value: string | Date, neverLabel: string): string {
	if (!value) {
		return neverLabel;
	}

	const parsed = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(parsed.getTime()) || isZeroDate(parsed)) {
		return neverLabel;
	}

	return parsed.toLocaleString();
}

// timeSince renders the elapsed time since date as "n unit(s) ago". A
// zero-stamped date falls back to "never seen" instead of a huge number.
export function timeSince(date: Date): string {
	if (isZeroDate(date)) {
		return translate('common.neverSeen');
	}

	let timeDifference = Math.round((Date.now() - date.getTime()) / 1000);
	let timeUnit: string;

	if (timeDifference < 60) {
		timeUnit = translate('common.seconds');
	} else if (timeDifference < 3600) {
		timeDifference = Math.floor(timeDifference / 60);
		timeUnit = timeDifference === 1 ? translate('common.minute') : translate('common.minutes');
	} else if (timeDifference < 86400) {
		timeDifference = Math.floor(timeDifference / 3600);
		timeUnit = timeDifference === 1 ? translate('common.hour') : translate('common.hours');
	} else {
		timeDifference = Math.floor(timeDifference / 86400);
		timeUnit = timeDifference === 1 ? translate('common.day') : translate('common.days');
	}

	return translate('devices.lastSeenAgo', { n: timeDifference, unit: timeUnit });
}

// toLocalInputValue formats a date for <input type="datetime-local">, whose
// value is a local wall-clock string, not UTC.
export function toLocalInputValue(date: Date): string {
	return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
