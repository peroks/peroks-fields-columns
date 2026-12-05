/**
 * External dependencies
 */
import { clsx } from 'clsx';

/**
 * WordPress dependencies
 */
import type { Element } from '@wordpress/element';
import { BaseControl, Button, useBaseControlProps } from '@wordpress/components';
import { MediaReplaceFlow } from '@wordpress/block-editor';
import { useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { Icon, page } from '@wordpress/icons';
import { store as noticesStore } from '@wordpress/notices';

/**
 * Internal dependencies
 */
import type { FieldProps, MetaValueType } from '../types';
import { CENTER } from '../../shared/focalpoint-value';
import { getBasicMedia, isAcceptedType } from '../../shared/media-basic';
import { Convert } from '../convert';
import { getAttachmentId, useMedia } from './use-media';

/**
 * An image or video picker for the post panel.
 *
 * The value is a media library attachment ID, or, if allowed, an external URL.
 * The preview is hidden when a bound focal point field displays the media, so
 * the media is never displayed twice.
 */
export default function Field(props: FieldProps): Element {
	const { baseProps, metaArgs, metaKey, postMeta, setPostMeta } = props;
	const focal = metaArgs.field.bindings?.focalpoint;
	const acceptAttribute = metaArgs.field.attributes?.accept;
	const accept = typeof acceptAttribute === 'string' ? acceptAttribute : 'image/*,video/*';
	const allowUrl = metaArgs.type === 'string';
	const hidePreview = Boolean(focal);
	const stored = Convert.toString(postMeta[metaKey]);

	// An integer meta key uses 0 for no media.
	const value = stored === '0' ? '' : stored;

	const onChange = (next: string): void => {
		const meta: Record<string, MetaValueType> = {
			[metaKey]: metaArgs.type === 'integer' ? Number(next) || 0 : next,
		};

		// A focal point only makes sense for the media it was set for.
		// Setting both in one call keeps it a single undo step.
		if (focal && next !== value) {
			meta[focal.key] = Convert.toFocalpoint(CENTER, focal.type);
		}
		setPostMeta(meta);
	};

	const { controlProps, baseControlProps } = useBaseControlProps(baseProps);

	// The label can't point to a single control, since the field has several buttons.
	// A <label> would replace the accessible name of the one it points to.
	const { label, className, ...groupProps } = baseControlProps;

	const media = useMedia(value);
	const { createErrorNotice } = useDispatch(noticesStore);

	// The accepted MIME types, i.e. `image/*,video/mp4`, as the media types the media library
	// understands, i.e. `image` and `video/mp4`.
	const allowedTypes = accept
		.split(',')
		.map((type) => type.trim())
		.map((type) => (type.endsWith('/*') ? type.slice(0, -2) : type))
		.filter(Boolean);

	// Only the media type of an external URL can be checked, and only from its file extension,
	// so a URL without a known extension is accepted.
	const selectUrl = (input: string): void => {
		const url = input.trim();

		if (!isAcceptedType(getBasicMedia({ url }), allowedTypes)) {
			createErrorNotice(__('The URL is not an accepted media type.', 'peroks-fields-columns'), {
				type: 'snackbar',
			});
			return;
		}
		onChange(url);
	};

	let selectLabel: string = __('Select media', 'peroks-fields-columns');
	if (allowedTypes.length === 1 && allowedTypes[0] === 'image') {
		selectLabel = __('Select image', 'peroks-fields-columns');
	}
	if (allowedTypes.length === 1 && allowedTypes[0] === 'video') {
		selectLabel = __('Select video', 'peroks-fields-columns');
	}

	let preview: Element | null = null;
	if (media && !hidePreview) {
		if (media.type === 'video') {
			preview = (
				<video
					className="peroks-fields-columns-media-field__preview"
					src={media.url}
					preload="metadata"
					muted
				/>
			);
		} else if (media.type && media.type !== 'image') {
			// Anything but an image or a video, i.e. a PDF without a preview image.
			preview = <Icon icon={page} size={48} />;
		} else {
			preview = <img className="peroks-fields-columns-media-field__preview" src={media.url} alt="" />;
		}
	}

	return (
		<BaseControl
			{...groupProps}
			className={clsx('peroks-fields-columns-media-field', className)}
			__nextHasNoMarginBottom
		>
			{label && <BaseControl.VisualLabel>{label}</BaseControl.VisualLabel>}
			<div
				role="group"
				aria-label={typeof label === 'string' ? label : undefined}
				aria-describedby={controlProps['aria-describedby']}
			>
				{preview && <div className="peroks-fields-columns-media-field__media">{preview}</div>}
				{media?.name && (
					<p className="peroks-fields-columns-media-field__filename" title={media.name}>
						{media.name}
					</p>
				)}
				<div className="peroks-fields-columns-media-field__picker">
					<MediaReplaceFlow
						mediaURL={media?.url}
						mediaId={getAttachmentId(value)}
						allowedTypes={allowedTypes}
						accept={accept}
						name={value ? __('Replace', 'peroks-fields-columns') : selectLabel}
						popoverProps={{ placement: 'bottom-start' }}
						onSelect={(selected) => onChange(String(selected.id))}
						onSelectURL={allowUrl ? selectUrl : undefined}
						renderToggle={(toggleProps) => (
							<Button {...toggleProps} variant="secondary" __next40pxDefaultSize />
						)}
					/>
					{value && (
						<Button variant="secondary" onClick={() => onChange('')} isDestructive __next40pxDefaultSize>
							{__('Remove', 'peroks-fields-columns')}
						</Button>
					)}
				</div>
			</div>
		</BaseControl>
	);
}
