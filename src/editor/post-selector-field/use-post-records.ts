/**
 * WordPress dependencies
 */
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';

/**
 * Internal dependencies
 */
import type { PostRecord } from './types';
import type { PostQuery } from './query';

const MAX_PAGES = 5; // 5 × 100 = up to 500 posts
const PER_PAGE = 100;

export function usePostRecords(postType: string, { status, exclude, orderby, order }: PostQuery) {
	return useSelect(
		(select) => {
			const { getEntityRecords, getEntityRecordsTotalPages } = select(coreStore);

			const baseQuery = {
				per_page: PER_PAGE,
				orderby,
				order,
				status,
				...(exclude && { exclude }),
				context: 'view' as const,
				_fields: ['id', 'title', 'parent'],
			};

			const firstPageQuery = { ...baseQuery, page: 1 };
			const firstPage = getEntityRecords<PostRecord>('postType', postType, firstPageQuery);

			if (!firstPage) {
				return { records: null, isResolving: true };
			}

			const totalPages = getEntityRecordsTotalPages('postType', postType, firstPageQuery) ?? 1;
			const pagesToFetch = Math.min(totalPages, MAX_PAGES);

			// The store's own array, so the result is stable between calls.
			if (pagesToFetch === 1) {
				return { records: firstPage, isResolving: false };
			}

			let allRecords: PostRecord[] = [...firstPage];
			let loading = false;

			for (let page = 2; page <= pagesToFetch; page++) {
				const pageRecords = getEntityRecords<PostRecord>('postType', postType, { ...baseQuery, page });
				if (!pageRecords) {
					loading = true;
				} else {
					allRecords = [...allRecords, ...pageRecords];
				}
			}

			return { records: allRecords, isResolving: loading };
		},
		[postType, status, exclude, orderby, order]
	);
}
