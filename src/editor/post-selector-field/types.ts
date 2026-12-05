/**
 * Minimal post record shape returned by the REST API for any post type.
 * Uses only the fields requested via `_fields` to avoid unsafe casts.
 */
export type PostRecord = {
	id: number;
	title: { rendered: string };
	parent?: number;
};

export type TreeItem = {
	id: string;
	name: string;
	children?: TreeItem[];
};

/** The attributes of the post selector. They aren't props of its control, so they are left out of them. */
export type PostSelectorAttributes = {
	post_type?: string;
	show_option_none?: string;
	depth?: number;
	child_of?: number;
	post_status?: string;
	exclude?: string | number[];
	sort_column?: string;
	sort_order?: string;
};
