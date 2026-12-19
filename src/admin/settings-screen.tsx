/**
 * WordPress dependencies
 */
import { Button, Spinner } from '@wordpress/components';
import { useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { Settings, SettingsScreenProps } from './types';
import { errorMessage, runAbility } from './ability';
import { Check, Row, Section } from './form';

/** The general settings. */
export function SettingsScreen(props: SettingsScreenProps) {
	const { notify } = props;
	const [settings, setSettings] = useState<Settings | null>(null);
	const [error, setError] = useState('');
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		runAbility<Settings>('get-settings')
			.then(setSettings)
			.catch((e: unknown) => setError(errorMessage(e)));
	}, []);

	if (error) {
		return <p className="peroks-meta-fields-columns-error">{error}</p>;
	}

	if (!settings) {
		return <Spinner />;
	}

	const save = async (event: React.FormEvent) => {
		event.preventDefault();
		setSaving(true);

		try {
			setSettings(await runAbility<Settings>('update-settings', settings));
			notify('success', __('Settings saved.', 'peroks-meta-fields-columns'));
		} catch (e) {
			notify('error', errorMessage(e));
		} finally {
			setSaving(false);
		}
	};

	return (
		<form onSubmit={save}>
			<Section title={__('Uninstall', 'peroks-meta-fields-columns')}>
				<Row label={__('Delete data', 'peroks-meta-fields-columns')}>
					<Check
						id="peroks-meta-fields-columns-uninstall"
						checked={settings.uninstall}
						onChange={(checked) => setSettings({ ...settings, uninstall: checked })}
					>
						{__(
							'Delete the definitions and settings when the plugin is deleted',
							'peroks-meta-fields-columns'
						)}
					</Check>
					<p className="description">
						{__('Meta values that are already stored are kept.', 'peroks-meta-fields-columns')}
					</p>
				</Row>
			</Section>

			<p className="submit">
				<Button type="submit" variant="primary" isBusy={saving} disabled={saving}>
					{__('Save settings', 'peroks-meta-fields-columns')}
				</Button>
			</p>
		</form>
	);
}
