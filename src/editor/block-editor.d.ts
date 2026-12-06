/**
 * Types for what the plugin uses of `@wordpress/block-editor`, which ships none.
 */

declare module '@wordpress/block-editor' {
	import type { ComponentType, KeyboardEventHandler, ReactElement, ReactNode } from 'react';

	export type MediaReplaceFlowProps = {
		/** The URL of the current media. */
		mediaURL?: string;

		/** The attachment ID of the current media. */
		mediaId?: number;

		/** An array of media types allowed to replace the current media, i.e. `image`, `video`. */
		allowedTypes?: string[];

		/** Comma-delimited list of MIME types accepted for upload, i.e `image/jpeg, video/mp4`. */
		accept?: string;

		/** The toggle button text, "Replace" by default. */
		name?: ReactNode;

		/** Callback used when a media library attachment is selected or uploaded. */
		onSelect: (media: { id: number; url: string }) => void;

		/** Callback used when a URL is entered. Displays a URL input in the dropdown. */
		onSelectURL?: (url: string) => void;

		/** Popover properties, i.e. the placement. */
		popoverProps?: { placement?: string };

		/** Custom rendering of the toggle button. */
		renderToggle?: (props: {
			'aria-expanded': boolean;
			'aria-haspopup': 'true';
			onClick: () => void;
			onKeyDown: KeyboardEventHandler;
			children: ReactNode;
		}) => ReactElement;
	};

	export const MediaReplaceFlow: ComponentType<MediaReplaceFlowProps>;

	/** Gets block editor settings by path, i.e. `color.palette.theme`. */
	export function useSettings(...paths: string[]): unknown[];
}
