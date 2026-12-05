/**
 * Gets a short random suffix for generated element IDs, i.e. `a3f9c2`.
 *
 * IDs derived from a field's control ID alone could match another field's control ID, i.e. a field
 * keyed `office_address_suggestions`. A random suffix makes that practically impossible, and needs
 * no state shared between scripts. It is generated once per widget, so it stays stable while the
 * widget lives. `crypto.getRandomValues()` also works on pages without a secure context.
 *
 * @return Six random hexadecimal characters.
 */
export function randomSuffix(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(3));
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
