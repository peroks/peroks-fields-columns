/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { ColumnSectionProps } from './types';
import { Check, Row, Section } from './form';

/** The column of a definition: its name, position and options. */
export function ColumnSection(props: ColumnSectionProps) {
	const { draft, update } = props;

	return (
		<Section title={__('Column settings', 'peroks-fields-columns')}>
			<Row label={__('Show column', 'peroks-fields-columns')}>
				<Check
					id="pfca-has-column"
					checked={draft.hasColumn}
					onChange={(checked) => update({ hasColumn: checked })}
				>
					{__('Show a column in the list table', 'peroks-fields-columns')}
				</Check>
			</Row>

			{draft.hasColumn && (
				<>
					<Row label={__('Column name', 'peroks-fields-columns')} htmlFor="pfca-column-name">
						<input
							id="pfca-column-name"
							type="text"
							className="regular-text"
							placeholder={draft.label}
							value={draft.columnName}
							onChange={(event) => update({ columnName: event.target.value })}
						/>
					</Row>
					<Row label={__('Position', 'peroks-fields-columns')} htmlFor="pfca-column-position">
						<input
							id="pfca-column-position"
							type="text"
							className="regular-text"
							value={draft.columnPosition}
							onChange={(event) => update({ columnPosition: event.target.value })}
						/>
						<p className="description">
							{__(
								'A number, "before date" or "after title". Empty puts it in the middle.',
								'peroks-fields-columns'
							)}
						</p>
					</Row>
					<Row label={__('Options', 'peroks-fields-columns')}>
						<fieldset>
							<legend className="screen-reader-text">
								{__('Column options', 'peroks-fields-columns')}
							</legend>
							<Check
								id="pfca-sortable"
								checked={draft.sortable}
								onChange={(checked) => update({ sortable: checked })}
							>
								{__('Sortable', 'peroks-fields-columns')}
							</Check>
							<Check
								id="pfca-searchable"
								checked={draft.searchable}
								onChange={(checked) => update({ searchable: checked })}
							>
								{__('Searchable', 'peroks-fields-columns')}
							</Check>
							<Check
								id="pfca-hidden"
								checked={draft.hidden}
								onChange={(checked) => update({ hidden: checked })}
							>
								{__('Hidden by default', 'peroks-fields-columns')}
							</Check>
						</fieldset>
					</Row>
				</>
			)}
		</Section>
	);
}
