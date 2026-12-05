/**
 * WordPress dependencies
 */
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';

/**
 * Internal dependencies
 */
import type { BasicMedia, WordPressMedia } from '../../shared/media-basic';
import { getBasicMedia, getFileName, pickMediaSize } from '../../shared/media-basic';

/** A normalized media with the name of its file. */
export type Media = BasicMedia & { name: string };

/**
 * Gets the attachment ID from a stored media value, or 0 if the value is empty or an external URL.
 */
export function getAttachmentId(value: string): number {
	return /^\d+$/.test(value) ? Number(value) : 0;
}

/**
 * Resolves a stored media value to something displayable.
 *
 * The value is a media library attachment ID (digits) or an external URL. An
 * attachment is fetched through core-data, so there is no media until it has
 * been resolved, and its large size is preferred over the (possibly huge) original.
 * An external URL is used as is, with a type guessed from its file extension.
 *
 * @param value The stored attachment ID or external URL, or '' if empty.
 */
export function useMedia(value: string): Media | undefined {
	const attachmentId = getAttachmentId(value);

	const attachment = useSelect(
		(select) => {
			if (attachmentId) {
				const { getEntityRecord } = select(coreStore);
				return getEntityRecord('postType', 'attachment', attachmentId) as WordPressMedia | undefined;
			}
		},
		[attachmentId]
	);

	if (attachmentId) {
		return attachment
			? { ...pickMediaSize(attachment, 'large'), name: getFileName(attachment.source_url ?? '') }
			: undefined;
	}
	if (value) {
		return { ...getBasicMedia({ url: value }), name: getFileName(value) };
	}
}
