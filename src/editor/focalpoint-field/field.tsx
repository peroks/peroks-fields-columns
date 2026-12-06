/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { BaseControl, FocalPointPicker, useBaseControlProps } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { FocalPoint } from '../../shared/focalpoint-value';
import type { FieldProps } from '../types';
import { CENTER, parseFocalpoint } from '../../shared/focalpoint-value';
import { Convert } from '../convert';
import { useMedia } from '../media-field/use-media';

/**
 * A focal point picker for the media of a bound media field, or, without a
 * binding, for the post featured image.
 *
 * A bound focal point is only displayed when its media field has media. Like in the classic admin, only an image or a
 * video has a focal point, also a media of unknown type, and any other media, i.e. a PDF, gets a hint.
 */
export default function Field(props: FieldProps): Element | null {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;
	const binding = metaArgs.field.bindings?.media;
	const stored = binding ? Convert.toString(postMeta[binding.key]) : undefined;

	// An integer meta key uses 0 for no media.
	const boundMedia = stored === '0' ? '' : stored;
	const value = postMeta[metaKey];
	const onChange = (point: FocalPoint) => setPostMeta({ [metaKey]: Convert.toFocalpoint(point, metaArgs.type) });

	const { controlProps, baseControlProps } = useBaseControlProps(baseProps);

	// The label can't point to a single control, since the picker has several inputs.
	// A <label> would point to an element that doesn't exist, so use a labelled group.
	const { label, ...groupProps } = baseControlProps;

	const featuredId = useSelect((select) => {
		return select(editorStore).getEditedPostAttribute('featured_media') as number | undefined;
	}, []);

	const featured = featuredId ? String(featuredId) : '';
	const media = useMedia(boundMedia ?? featured);

	if (boundMedia !== undefined && !media) {
		return null;
	}

	const isPickable = !media?.type || ['image', 'video'].includes(media.type);
	const url = isPickable ? media?.url : undefined;
	const hint = binding
		? __('Select media to set a focal point.', 'peroks-fields-columns')
		: __('Select a featured image to set a focal point.', 'peroks-fields-columns');

	return (
		<BaseControl {...groupProps} __nextHasNoMarginBottom>
			{label && <BaseControl.VisualLabel>{label}</BaseControl.VisualLabel>}
			<div
				role="group"
				aria-label={typeof label === 'string' ? label : undefined}
				aria-describedby={controlProps['aria-describedby']}
			>
				{url ? (
					<FocalPointPicker
						url={url}
						value={parseFocalpoint(value) ?? CENTER}
						onChange={onChange}
						__nextHasNoMarginBottom
					/>
				) : (
					<p className="peroks-fields-columns-focalpoint-field__notice">{hint}</p>
				)}
			</div>
		</BaseControl>
	);
}
