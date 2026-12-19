/**
 * WordPress dependencies
 */
import { dispatch, select } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { store as preferencesStore } from '@wordpress/preferences';

/**
 * Internal dependencies
 */
import type { PostSectionProps } from './types';

/**
 * Opens the panels of sections with `open` the first time a user sees them.
 *
 * Core stores the open panels as a user preference (core/openPanels), where a closed panel is just absent. To keep the
 * user's own choice after the first time, the sections already opened are recorded in a preference of our own.
 * Panels the user has turned off are left alone, so they open the first time they are shown.
 *
 * @param pluginName The plugin name, the first part of each panel name.
 * @param sections   The post panel sections, keyed by section key.
 */
export function openSections(pluginName: string, sections: Record<string, PostSectionProps>): void {
	const opened: string[] = select(preferencesStore).get('peroks-meta-fields-columns', 'openedSections') ?? [];
	const { isEditorPanelEnabled, isEditorPanelOpened } = select(editorStore);
	const { toggleEditorPanelOpened } = dispatch(editorStore);
	const handled: string[] = [];

	for (const [sectionKey, sectionArgs] of Object.entries(sections)) {
		const panelName = `${pluginName}/${sectionKey}`;

		if (sectionArgs.open && !opened.includes(sectionKey) && isEditorPanelEnabled(panelName)) {
			if (!isEditorPanelOpened(panelName)) {
				toggleEditorPanelOpened(panelName);
			}
			handled.push(sectionKey);
		}
	}

	if (handled.length) {
		dispatch(preferencesStore).set('peroks-meta-fields-columns', 'openedSections', [...opened, ...handled]);
	}
}
