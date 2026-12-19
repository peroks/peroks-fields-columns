/**
 * WordPress dependencies
 */
import { useSettings } from '@wordpress/block-editor';
import { _x } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { FieldProps } from './types';

/** A color preset of the theme, i.e. `{ name: 'Base', slug: 'base', color: '#f9f9f9' }`. */
export type ColorPreset = { name: string; slug: string; color: string };

/** A gradient preset of the theme. */
export type GradientPreset = { name: string; slug: string; gradient: string };

/** The presets of one origin, i.e. the theme. */
type Origin<Preset> = { name: string; presets: Preset[] };

/** Where the presets of a kind are found in the settings. */
const KINDS = {
	color: { path: 'color.palette', flag: 'color.defaultPalette' },
	gradient: { path: 'color.gradients', flag: 'color.defaultGradients' },
} as const;

/** The value of a preset, which is what the pickers work with. */
function getValue(preset: ColorPreset | GradientPreset): string {
	return 'color' in preset ? preset.color : preset.gradient;
}

/**
 * Gets the color or gradient presets by origin: the theme's, WordPress's own if the theme keeps them, and the ones added
 * in Global Styles. It is the rule of core's own pickers.
 *
 * @param kind The kind of preset.
 *
 * @return The origins with presets.
 */
function useOrigins<Preset>(kind: keyof typeof KINDS): Origin<Preset>[] {
	const { path, flag } = KINDS[kind];
	const [theme = [], defaults = [], custom = [], showDefaults] = useSettings(
		`${path}.theme`,
		`${path}.default`,
		`${path}.custom`,
		flag
	) as [Preset[] | undefined, Preset[] | undefined, Preset[] | undefined, boolean | undefined];

	const origins = [
		{
			name: _x('Theme', 'Indicates this palette comes from the theme.', 'peroks-meta-fields-columns'),
			presets: theme,
		},
		{
			name: _x('Default', 'Indicates this palette comes from WordPress.', 'peroks-meta-fields-columns'),
			presets: showDefaults ? defaults : [],
		},
		{
			name: _x('Custom', 'Indicates this palette is created by the user.', 'peroks-meta-fields-columns'),
			presets: custom,
		},
	];

	return origins.filter((origin) => origin.presets.length > 0);
}

/**
 * Gets what the color or gradient picker of a field needs.
 *
 * The picker works with values, the field stores the slug of the preset, like a block does.
 *
 * @param props The field props.
 * @param kind  The kind of preset.
 *
 * @return The presets by origin, or a flat list of them when there is no origin to name (a single origin, or the
 *         field's options), the stored slug as a value, and the change handler.
 */
export function usePresets<Preset extends ColorPreset | GradientPreset>(props: FieldProps, kind: keyof typeof KINDS) {
	const { metaArgs, metaKey, postMeta, setPostMeta } = props;
	const origins = useOrigins<Preset>(kind);
	const presets = origins.flatMap((origin) => origin.presets);

	// The options are a filter of the presets by slug: only these, in this order. Like a single origin, they are shown
	// without the name of an origin, which would only repeat the label of the field.
	const slugs = (metaArgs.field.options ?? []).map((option) => option.value);
	let flat = origins.length === 1 ? origins[0].presets : null;

	if (slugs.length) {
		flat = slugs.flatMap((slug) => presets.find((preset) => preset.slug === slug) ?? []);
	}

	const stored = presets.find((preset) => preset.slug === postMeta[metaKey]);

	return {
		origins,
		flat,
		value: stored && getValue(stored),
		onChange: (value?: string) => {
			setPostMeta({ [metaKey]: presets.find((preset) => getValue(preset) === value)?.slug ?? '' });
		},
	};
}
