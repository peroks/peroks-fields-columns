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
	const { draft, update, isInCode } = props;

	return (
		<Section title={__('Column settings', 'peroks-fields-columns')} disabled={isInCode}>
			<Row label={__('Show column', 'peroks-fields-columns')}>
				<Check
					id="peroks-fields-columns-has-column"
					checked={draft.hasColumn}
					onChange={(checked) => update({ hasColumn: checked })}
				>
					{__('Show a column in the list table', 'peroks-fields-columns')}
				</Check>
				{isInCode && <p className="description">{__('Defined in code.', 'peroks-fields-columns')}</p>}
			</Row>

			{draft.hasColumn && (
				<>
					<Row label={__('Column name', 'peroks-fields-columns')} htmlFor="peroks-fields-columns-column-name">
						<input
							id="peroks-fields-columns-column-name"
							type="text"
							className="regular-text"
							placeholder={draft.label}
							value={draft.columnName}
							onChange={(event) => update({ columnName: event.target.value })}
						/>
					</Row>
					<Row
						label={__('Position', 'peroks-fields-columns')}
						htmlFor="peroks-fields-columns-column-position"
					>
						<input
							id="peroks-fields-columns-column-position"
							type="text"
							className="regular-text"
							value={draft.columnPosition}
							onChange={(event) => update({ columnPosition: event.target.value })}
						/>
						<p className="description">
							{__(
								'A number, "before date" or "after title". Empty puts it at the end.',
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
								id="peroks-fields-columns-sortable"
								checked={draft.sortable}
								onChange={(checked) => update({ sortable: checked })}
							>
								{__('Sortable', 'peroks-fields-columns')}
							</Check>
							<Check
								id="peroks-fields-columns-searchable"
								checked={draft.searchable}
								onChange={(checked) => update({ searchable: checked })}
							>
								{__('Searchable', 'peroks-fields-columns')}
							</Check>
							<Check
								id="peroks-fields-columns-hidden"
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
