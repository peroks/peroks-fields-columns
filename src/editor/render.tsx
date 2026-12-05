/**
 * WordPress dependencies
 */
import { useDispatch, useSelect } from '@wordpress/data';
import { PluginDocumentSettingPanel, store as editorStore } from '@wordpress/editor';
import { useLayoutEffect } from '@wordpress/element';
import { sprintf } from '@wordpress/i18n';
import { usePluginContext } from '@wordpress/plugins';

/**
 * Internal dependencies
 */
import type { MetaArgs, MetaValueType } from './types';
import { Convert } from './convert';
import { openSections } from './open-sections';
import { RenderFields } from './render-fields';

export default function Render() {
	const sections = window.peroksFieldsColumnsPostSections || {};
	const { name: pluginName } = usePluginContext();

	// Open the sections with `open` the first time. Plugins render after core's initializeEditor() has set its
	// preference defaults: toggling a panel before that would store it as the only open panel and close "Summary".
	// A layout effect, so a panel that opens is never painted closed first.
	useLayoutEffect(() => {
		if (pluginName) {
			openSections(pluginName, sections);
		}
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	// Get post meta from the editor store.
	const postMeta = useSelect((select) => {
		const { getEditedPostAttribute } = select(editorStore);
		const meta = getEditedPostAttribute('meta') || {};
		return meta as Record<string, MetaValueType>;
	}, []);

	// All fields by meta key, a bound field can be in another section.
	const fields: Record<string, MetaArgs> = Object.assign(
		{},
		...Object.values(sections).map((section) => section.fields)
	);

	// Update post meta in the editor store, converted to each field's schema like the classic saves.
	const { editPost } = useDispatch(editorStore);
	const setPostMeta = (meta: Record<string, MetaValueType>) => {
		const converted = Object.entries(meta).map(([key, value]) => {
			const args = fields[key];
			return [key, args?.schema ? Convert.toSchema(value, args.schema, args.field.separator) : value];
		});
		return editPost({ meta: { ...postMeta, ...Object.fromEntries(converted) } });
	};

	return Object.entries(sections).map(([sectionKey, sectionArgs]) => (
		<PluginDocumentSettingPanel
			key={sectionKey}
			name={sectionKey}
			className={sprintf('peroks-fields-columns-section %s', Convert.toKebab(sectionKey))}
			title={sectionArgs.label}
		>
			{sectionArgs.description && (
				// The description is sanitized in PHP (Utils::kses_description()), like on the classic screens.
				<p
					className="peroks-fields-columns-section__description"
					dangerouslySetInnerHTML={{ __html: sectionArgs.description }}
				/>
			)}
			<RenderFields fields={sectionArgs.fields} postMeta={postMeta} setPostMeta={setPostMeta} />
		</PluginDocumentSettingPanel>
	));
}
