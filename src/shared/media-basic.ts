/**
 * Normalized media, framework-agnostic: the classic admin media and focal point controls and the editor's media field
 * all describe a media the same way. Modeled on the BasicMedia of the T2 media suite.
 *
 * WordPress describes a media in two shapes with different property names, the REST API record (`source_url`,
 * `media_type`, `mime_type`, `alt_text`) and the media library JSON (`url`, `type`, `mime`, `alt`), and sometimes
 * the type is just `file`. getBasicMedia() turns either into one object.
 */

/**
 * Internal dependencies
 */
import MIME_TYPES from './mime-types.json';

/** A media in either WordPress shape. */
export type WordPressMedia = {
	id?: number;

	// The media library JSON.
	url?: string;
	mime?: string;
	type?: string;
	alt?: string;
	sizes?: Record<string, WordPressMedia>;

	// The REST API record.
	source_url?: string;
	mime_type?: string;
	media_type?: string;
	alt_text?: string;
	media_details?: { sizes?: Record<string, WordPressMedia> };
};

/** The normalized media. The properties always exist, but they can all be undefined. */
export type BasicMedia = {
	id: number | undefined;
	url: string | undefined;
	/** The media type: image, video, application... */
	type: string | undefined;
	/** The MIME type: image/jpeg, video/mp4... */
	mime: string | undefined;
	alt: string | undefined;
};

/**
 * Gets the MIME type from the file extension of a URL, or undefined if it is missing or unknown.
 */
export function getMimeType(url: string | undefined): string | undefined {
	// A URL typed by an author can be invalid.
	if (url && URL.canParse(url, window.location.href)) {
		const { pathname } = new URL(url, window.location.href);
		const extension = pathname.split('.').pop()?.toLowerCase() ?? '';

		if (Object.prototype.hasOwnProperty.call(MIME_TYPES, extension)) {
			return MIME_TYPES[extension as keyof typeof MIME_TYPES];
		}
	}
}

/**
 * Gets the media type from a MIME type, i.e. `image` from `image/jpeg`.
 */
export function getMediaType(mime: string | undefined): string | undefined {
	return mime?.split('/')[0];
}

/**
 * Converts a WordPress media object into a normalized object with just basic properties.
 *
 * A missing MIME type is taken from the URL's file extension, and a missing or `file` media type from the MIME type.
 */
export function getBasicMedia(media: WordPressMedia = {}): BasicMedia {
	const url = media.source_url ?? media.url;
	const mime = media.mime_type ?? media.mime ?? getMimeType(url);
	let type = media.media_type ?? media.type;

	if (!type || type === 'file') {
		type = getMediaType(mime);
	}

	return { id: media.id, url, type, mime, alt: media.alt_text ?? media.alt };
}

/**
 * Converts a WordPress media object into a normalized object with the URL of one of its sizes, i.e. `medium`.
 *
 * Falls back to the full size when the media has no such size. A document such as a PDF has no sizes of an image,
 * but its full size is the preview image WordPress generated, if any.
 */
export function pickMediaSize(media: WordPressMedia, size: string | undefined): BasicMedia {
	const basic = getBasicMedia(media);
	const sizes = media.media_details?.sizes ?? media.sizes;
	const rendition = (size ? sizes?.[size] : undefined) ?? sizes?.full;

	if (rendition) {
		const { mime, type, url } = getBasicMedia(rendition);
		Object.assign(basic, { mime, type, url });
	}

	return basic;
}

/**
 * Gets the file name from the path of a URL, decoded, or '' if it isn't a URL.
 */
export function getFileName(url: string): string {
	if (!URL.canParse(url, window.location.href)) {
		return '';
	}

	const { pathname } = new URL(url, window.location.href);
	const name = pathname.slice(pathname.lastIndexOf('/') + 1);

	try {
		return decodeURIComponent(name);
	} catch {
		// A URL typed by an author can have a malformed escape.
		return name;
	}
}

/**
 * Checks if a media is accepted by the allowed types of a field, i.e. `image` and `video/mp4`: a media type accepts all its
 * subtypes, and a MIME type only itself.
 *
 * The MIME type of an external URL is only known from its file extension, so an unknown one is accepted.
 */
export function isAcceptedType(media: Pick<BasicMedia, 'mime' | 'type'>, allowedTypes: string[]): boolean {
	return (
		!media.mime ||
		!allowedTypes.length ||
		allowedTypes.some((allowed) => allowed === media.mime || allowed === media.type)
	);
}
