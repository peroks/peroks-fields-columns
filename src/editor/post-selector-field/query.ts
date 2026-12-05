/**
 * Internal dependencies
 */
import { Convert } from '../convert';
import type { PostSelectorAttributes } from './types';

/** The REST orderby of each column of get_pages(), which is what wp_dropdown_pages() sorts by in the classic admin. */
const ORDERBY: Record<string, string> = {
	post_title: 'title',
	post_date: 'date',
	post_modified: 'modified',
	post_name: 'slug',
	post_author: 'author',
	post_parent: 'parent',
	ID: 'id',
	menu_order: 'menu_order',
};

/** The parts of the REST query of the posts to select from that the field's args decide. */
export type PostQuery = {
	/** A comma-separated list of post statuses. */
	status: string;
	/** A comma-separated list of post IDs, empty for none. */
	exclude: string;
	orderby: string;
	order: 'asc' | 'desc';
};

/**
 * Gets the REST query from the attributes of the field, the ones the post selector shares with wp_dropdown_pages() in the
 * classic admin: `post_status`, `exclude`, `sort_column` and `sort_order`.
 *
 * REST sorts by one column, so a list of columns uses the first, and a column it doesn't know sorts by title, like
 * `menu_order` for a post type without page attributes.
 *
 * @param attributes   The `attributes` of the field.
 * @param hasMenuOrder Whether the post type supports page attributes, and so sorting by menu order.
 */
export function getPostQuery(attributes: PostSelectorAttributes, hasMenuOrder: boolean): PostQuery {
	const [column = ''] = Convert.toString(attributes.sort_column).split(',');
	const orderby = ORDERBY[column.trim()] ?? 'title';

	return {
		status: Convert.toArray(attributes.post_status ?? 'publish').join(','),
		exclude: Convert.toArray(attributes.exclude).join(','),
		orderby: orderby === 'menu_order' && !hasMenuOrder ? 'title' : orderby,
		order: Convert.toString(attributes.sort_order).toLowerCase() === 'desc' ? 'desc' : 'asc',
	};
}
