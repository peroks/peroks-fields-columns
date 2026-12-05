/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { TextControl } from '@wordpress/components';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import { Convert } from '../convert';

/**
 * A time-of-day picker backed by a native `<input type="time">`.
 *
 * Renders inside the standard WP admin control shell (label, help text,
 * focus ring) so it looks identical to other post-meta controls.
 *
 * Value format: "HH:mm" (24-hour, no seconds) — the same representation
 * used by `TimePicker.TimeInput`'s `{ hours, minutes }` object when
 * serialised, so migrating to that component in the future requires only a
 * trivial conversion in this file.
 */
export default function Field(props: FieldProps): Element {
	const { baseProps, metaKey, postMeta, setPostMeta } = props;

	return (
		<TextControl
			{...baseProps}
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			// `type="time"` turns the native input into a time-picker widget
			// that the browser styles to match the OS theme. The value it
			// produces/accepts is always "HH:mm" — no date component.
			type="time"
			value={Convert.toString(Convert.toTime(postMeta[metaKey]))}
			onChange={(value) => setPostMeta({ [metaKey]: value })}
		/>
	);
}
