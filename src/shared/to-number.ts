/**
 * Converts a numeric string to a number like PHP's is_numeric(), or NaN: unlike Number() it rejects hex, binary and
 * octal ("0x1A") and digit separators, and an empty string.
 */
export function toNumber(text: string): number {
	const number = Number(text);
	return number === parseFloat(text) ? number : NaN;
}
