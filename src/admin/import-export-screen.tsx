/**
 * WordPress dependencies
 */
import { Button } from '@wordpress/components';
import { useCallback, useEffect, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { ExportDocument, ImportExportScreenProps, ImportResult, Notice } from './types';
import { errorMessage, runAbility } from './ability';
import { Row, Section } from './form';

/** Export all definitions as JSON to copy or download, and import them from pasted JSON or a file. */
export function ImportExportScreen(props: ImportExportScreenProps) {
	const { notify } = props;
	const [exported, setExported] = useState<ExportDocument | null>(null);
	const [pasted, setPasted] = useState('');
	const [busy, setBusy] = useState(false);

	const load = useCallback(
		() =>
			runAbility<ExportDocument>('export-definitions')
				.then(setExported)
				.catch((e: unknown) => notify('error', errorMessage(e))),
		[notify]
	);

	useEffect(() => {
		load();
	}, [load]);

	const text = exported?.definitions.length ? JSON.stringify(exported, null, 2) : '';

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(text);
			notify('success', __('Copied to the clipboard.', 'peroks-meta-fields-columns'));
		} catch {
			notify('error', __('Could not copy. Select the text and copy it yourself.', 'peroks-meta-fields-columns'));
		}
	};

	const download = () => {
		const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
		const link = document.createElement('a');

		link.href = url;
		link.download = `peroks-meta-fields-columns-${new Date().toISOString().slice(0, 10)}.json`;
		link.click();
		URL.revokeObjectURL(url);
	};

	const importText = async (json: string) => {
		setBusy(true);

		try {
			const data: Record<string, unknown> = JSON.parse(json);
			const result = await runAbility<ImportResult>('import-definitions', { ...data });
			const imported = sprintf(
				/* translators: %d: the number of imported definitions. */
				_n('%d definition imported.', '%d definitions imported.', result.created, 'peroks-meta-fields-columns'),
				result.created
			);
			const skipped = result.skipped.map((item) =>
				sprintf(
					/* translators: 1: a meta key, 2: why it was skipped. */
					__('Skipped "%1$s": %2$s', 'peroks-meta-fields-columns'),
					item.key,
					item.message.split('\n').join(' ')
				)
			);

			let status: Notice['status'] = 'success';

			if (result.skipped.length) {
				status = result.created ? 'warning' : 'error';
			}

			notify(status, [imported, ...skipped].join('\n'));
			setPasted('');
			load();
		} catch (e) {
			const message =
				e instanceof SyntaxError ? __('Not valid JSON.', 'peroks-meta-fields-columns') : errorMessage(e);
			notify('error', message);
		} finally {
			setBusy(false);
		}
	};

	const importFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];

		// Clearing the input lets the same file be chosen again.
		event.target.value = '';

		if (file) {
			await importText(await file.text());
		}
	};

	return (
		<>
			<Section title={__('Export', 'peroks-meta-fields-columns')}>
				<Row
					label={__('Definitions', 'peroks-meta-fields-columns')}
					htmlFor="peroks-meta-fields-columns-export"
				>
					<textarea
						id="peroks-meta-fields-columns-export"
						className="large-text code"
						rows={10}
						readOnly
						value={text}
						onFocus={(event) => event.target.select()}
					/>
					<p>
						<Button variant="secondary" disabled={!text} onClick={copy}>
							{__('Copy', 'peroks-meta-fields-columns')}
						</Button>{' '}
						<Button variant="secondary" disabled={!text} onClick={download}>
							{__('Download as a file', 'peroks-meta-fields-columns')}
						</Button>
					</p>
					<p className="description">
						{exported && !text
							? __('There are no definitions to export.', 'peroks-meta-fields-columns')
							: __('All fields and columns defined here, as JSON.', 'peroks-meta-fields-columns')}
					</p>
				</Row>
			</Section>

			<Section title={__('Import', 'peroks-meta-fields-columns')}>
				<Row label={__('Paste', 'peroks-meta-fields-columns')} htmlFor="peroks-meta-fields-columns-import-text">
					<textarea
						id="peroks-meta-fields-columns-import-text"
						className="large-text code"
						rows={10}
						value={pasted}
						onChange={(event) => setPasted(event.target.value)}
					/>
					<p>
						<Button
							variant="secondary"
							isBusy={busy}
							disabled={busy || !pasted.trim()}
							onClick={() => importText(pasted)}
						>
							{__('Import', 'peroks-meta-fields-columns')}
						</Button>
					</p>
					<p className="description">
						{__(
							'Adds the definitions of an export. Those with problems, such as a meta key that is already defined, are skipped and listed.',
							'peroks-meta-fields-columns'
						)}
					</p>
				</Row>
				<Row label={__('File', 'peroks-meta-fields-columns')} htmlFor="peroks-meta-fields-columns-import">
					<input
						id="peroks-meta-fields-columns-import"
						type="file"
						accept=".json,application/json"
						disabled={busy}
						onChange={importFile}
					/>
				</Row>
			</Section>
		</>
	);
}
