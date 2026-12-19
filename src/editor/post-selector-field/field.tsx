/**
 * WordPress dependencies
 */
import { store as coreStore } from '@wordpress/core-data';
import { TreeSelect } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { FieldProps } from '../types';
import type { PostRecord, PostSelectorAttributes, TreeItem } from './types';
import { getPostQuery } from './query';
import { usePostRecords } from './use-post-records';

function buildTree(posts: PostRecord[], parentId = 0, currentDepth = 0, maxDepth = 0): TreeItem[] {
	if (maxDepth > 0 && currentDepth >= maxDepth) {
		return [];
	}
	return posts
		.filter((post) => (post.parent ?? 0) === parentId)
		.map((post) => ({
			id: String(post.id),
			name: post.title.rendered,
			children: buildTree(posts, post.id as number, currentDepth + 1, maxDepth),
		}));
}

export default function Field(props: FieldProps) {
	const { baseProps, metaKey, postMeta, setPostMeta } = props;
	const {
		post_type: postTypeProp,
		show_option_none: noOptionLabel,
		depth = 0,
		child_of: childOf = 0,
		post_status: postStatus,
		exclude,
		sort_column: sortColumn,
		sort_order: sortOrder,
		...controlProps
	} = baseProps as typeof baseProps & PostSelectorAttributes;
	const selected = Number(postMeta[metaKey] ?? 0);

	const { currentPostType, hasMenuOrder } = useSelect(
		(select) => {
			const { getCurrentPostType } = select(editorStore);
			const { getPostType } = select(coreStore);
			const type = getCurrentPostType();
			const typeData = getPostType(postTypeProp ?? type ?? 'page');

			return {
				currentPostType: type as string | undefined,
				hasMenuOrder: Boolean(typeData?.supports?.['page-attributes']),
			};
		},
		[postTypeProp]
	);

	const postType = postTypeProp ?? currentPostType ?? 'page';

	const { records, isResolving } = usePostRecords(
		postType,
		getPostQuery({ post_status: postStatus, exclude, sort_column: sortColumn, sort_order: sortOrder }, hasMenuOrder)
	);

	const tree = records ? buildTree(records, childOf, 0, depth) : [];

	return (
		<TreeSelect
			{...controlProps}
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			noOptionLabel={noOptionLabel ?? __('— Select —', 'peroks-meta-fields-columns')}
			selectedId={selected > 0 ? String(selected) : ''}
			tree={tree}
			onChange={(value) => setPostMeta({ [metaKey]: Number(value) })}
			disabled={isResolving}
		/>
	);
}
