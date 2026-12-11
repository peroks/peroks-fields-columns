/**
 * WordPress dependencies
 */
import { Button, Spinner } from '@wordpress/components';
import { useCallback, useEffect, useMemo, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type {
	Definition,
	Filter,
	FormData,
	ListScreenProps,
	ObjectType,
	RegisteredKey,
	Route,
	Sort,
	SortBy,
	SortHeaderProps,
} from './types';
import { errorMessage, runAbility } from './ability';
import { RouteLink } from './route-link';
import { useFormData } from './use-form-data';

/** The labels of the object types, used in the filter links, the Add new menu and the Meta column. */
function objectLabels(): Record<ObjectType, string> {
	return {
		post: __('Post meta', 'peroks-fields-columns'),
		term: __('Term meta', 'peroks-fields-columns'),
		user: __('User meta', 'peroks-fields-columns'),
	};
}

/** Describes where a definition applies: the object type, and the post types or taxonomies, or all of them. */
function scopeText(definition: Definition, formData: FormData | null): [string, string] {
	const objectLabel = objectLabels()[definition.object];

	if ('user' === definition.object) {
		return [objectLabel, ''];
	}

	const choices = 'post' === definition.object ? formData?.post_types : formData?.taxonomies;
	const names = definition.subtypes.map(
		(subtype) => choices?.find((choice) => choice.value === subtype)?.label ?? subtype
	);

	if (names.length) {
		return [objectLabel, names.join(', ')];
	}

	const all =
		'post' === definition.object
			? __('All post types', 'peroks-fields-columns')
			: __('All taxonomies', 'peroks-fields-columns');

	return [objectLabel, all];
}

/** The column options of a definition as words, i.e. `sortable` and `searchable`. */
function columnFlags(item: Definition): string[] {
	const flags: string[] = [];

	if (item.column?.sortable) {
		flags.push(__('sortable', 'peroks-fields-columns'));
	}

	if (item.column?.searchable) {
		flags.push(__('searchable', 'peroks-fields-columns'));
	}

	if (item.column?.hidden) {
		flags.push(__('hidden', 'peroks-fields-columns'));
	}
	return flags;
}

/** A column header that sorts the table, marked up like core's sortable headers. */
function SortHeader(props: SortHeaderProps) {
	const { id, label, sort, onSort, primary } = props;
	const isSorted = sort.by === id;
	const ariaSort = { asc: 'ascending', desc: 'descending' } as const;
	let className = 'manage-column sortable';

	className += isSorted ? ` sorted ${sort.dir}` : ' asc';

	if (primary) {
		className += ' column-primary';
	}

	return (
		<th scope="col" className={className} aria-sort={isSorted ? ariaSort[sort.dir] : undefined}>
			{/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
			<a
				href="#"
				onClick={(event) => {
					event.preventDefault();
					onSort(id);
				}}
			>
				<span>{label}</span>
				<span className="sorting-indicators">
					<span className="sorting-indicator asc" aria-hidden="true" />
					<span className="sorting-indicator desc" aria-hidden="true" />
				</span>
			</a>
		</th>
	);
}

/** The table of defined fields and columns, with search, a filter by object type, row actions and bulk delete. */
export function ListScreen(props: ListScreenProps) {
	const { navigate, notify } = props;
	const { data: formData } = useFormData();
	const [items, setItems] = useState<Definition[] | null>(null);
	const [registered, setRegistered] = useState<RegisteredKey[]>([]);
	const [error, setError] = useState('');
	const [filter, setFilter] = useState<Filter>('all');
	const [search, setSearch] = useState('');
	const [sort, setSort] = useState<Sort>({ by: 'label', dir: 'asc' });
	const [selected, setSelected] = useState<string[]>([]);
	const [bulkAction, setBulkAction] = useState('');
	const [source, setSource] = useState('');
	const [busy, setBusy] = useState(false);
	const [expanded, setExpanded] = useState<string[]>([]);

	const load = () =>
		runAbility<{ items: Definition[] }>('list-definitions')
			.then((result) => setItems(result.items))
			.catch((e: unknown) => setError(errorMessage(e)));

	useEffect(() => {
		load();
		runAbility<{ items: RegisteredKey[] }>('list-registered')
			.then((result) => setRegistered(result.items))
			.catch((e: unknown) => setError(errorMessage(e)));
	}, []);

	const labels = objectLabels();

	// The label of a definition, or else the label of the registered meta key it adds a field or column to.
	const labelOf = useCallback(
		(item: Definition) =>
			item.label ||
			registered.find((candidate) => candidate.object === item.object && candidate.key === item.key)?.label ||
			item.key,
		[registered]
	);
	const fieldLabel = (item: Definition) =>
		item.field
			? (formData?.field_types.find((type) => type.name === item.field?.type)?.label ?? item.field.type)
			: '';

	const counts = useMemo(() => {
		const result = { all: items?.length ?? 0, post: 0, term: 0, user: 0 };
		items?.forEach((item) => result[item.object]++);
		return result;
	}, [items]);

	// The registered meta keys that no definition uses yet.
	const candidates = useMemo(
		() =>
			registered.filter(
				(candidate) => !items?.some((item) => item.object === candidate.object && item.key === candidate.key)
			),
		[registered, items]
	);

	const visible = useMemo(() => {
		const term = search.trim().toLowerCase();
		const values: Record<SortBy, (item: Definition) => string> = {
			label: labelOf,
			key: (item) => item.key,
			meta: (item) => scopeText(item, formData).join(' '),
			field: (item) =>
				item.field
					? (formData?.field_types.find((type) => type.name === item.field?.type)?.label ?? item.field.type)
					: '',
			column: (item) => (item.column ? '1' : '0'),
		};

		return (items ?? [])
			.filter((item) => {
				const text = [values.label(item), item.key, values.field(item)].join(' ').toLowerCase();
				return ('all' === filter || item.object === filter) && (!term || text.includes(term));
			})
			.sort((a, b) => values[sort.by](a).localeCompare(values[sort.by](b)) * ('asc' === sort.dir ? 1 : -1));
	}, [items, labelOf, filter, search, sort, formData]);

	// Only the rows that are shown are acted on: a selection made before the filter or search changed may hold hidden rows.
	const selectedVisible = selected.filter((id) => visible.some((item) => item.id === id));
	const allSelected = visible.length > 0 && selectedVisible.length === visible.length;

	const toggleAll = () => setSelected(allSelected ? [] : visible.map((item) => item.id));
	const toggleOne = (id: string) =>
		setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
	const toggleRow = (id: string) =>
		setExpanded((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
	const sortBy = (by: SortBy) =>
		setSort((current) => ({ by, dir: current.by === by && 'asc' === current.dir ? 'desc' : 'asc' }));

	// Adds a definition for the chosen registered meta key, or for a new meta key.
	const add = () => {
		const [object, ...rest] = source.split('|');
		const key = rest.join('|');

		if (key) {
			navigate({ view: 'new', id: '', object: object as ObjectType, key });
		} else {
			navigate({ view: 'new', id: '' });
		}
	};

	const remove = async (ids: string[]) => {
		const message =
			1 === ids.length
				? __('Delete this definition? Meta values that are already stored are kept.', 'peroks-fields-columns')
				: sprintf(
						/* translators: %d: the number of definitions. */
						__(
							'Delete %d definitions? Meta values that are already stored are kept.',
							'peroks-fields-columns'
						),
						ids.length
					);

		// A destructive action deserves the native, blocking confirmation.
		// eslint-disable-next-line no-alert
		if (!window.confirm(message)) {
			return;
		}

		setBusy(true);

		try {
			for (const id of ids) {
				await runAbility('delete-definition', { id });
			}
			setSelected([]);
			setBulkAction('');
			notify('success', __('Deleted.', 'peroks-fields-columns'));
			await load();
		} catch (e) {
			notify('error', errorMessage(e));
		} finally {
			setBusy(false);
		}
	};

	const duplicate = async (item: Definition) => {
		setBusy(true);

		try {
			const { id: _id, ...rest } = item;
			const copy = await runAbility<Definition>('create-definition', {
				...rest,
				key: `${item.key}_copy`,
				label: sprintf(
					/* translators: %s: the label of the definition that is copied. */
					__('%s (copy)', 'peroks-fields-columns'),
					item.label
				),
			});

			navigate({ view: 'edit', id: copy.id });
		} catch (e) {
			notify('error', errorMessage(e));
		} finally {
			setBusy(false);
		}
	};

	const filters: Filter[] = ['all', 'post', 'term', 'user'];

	/** The bulk actions, shown above and below the table when it has rows, like core's list tables. */
	const bulkActions = (position: 'top' | 'bottom') =>
		visible.length > 0 && (
			<div className="alignleft actions bulkactions">
				<label className="screen-reader-text" htmlFor={`peroks-fields-columns-bulk-${position}`}>
					{__('Bulk actions', 'peroks-fields-columns')}
				</label>
				<select
					id={`peroks-fields-columns-bulk-${position}`}
					value={bulkAction}
					onChange={(event) => setBulkAction(event.target.value)}
				>
					<option value="">{__('Bulk actions', 'peroks-fields-columns')}</option>
					<option value="delete">{__('Delete', 'peroks-fields-columns')}</option>
				</select>{' '}
				<button
					type="button"
					className="button action"
					disabled={busy || !selectedVisible.length || 'delete' !== bulkAction}
					onClick={() => remove(selectedVisible)}
				>
					{__('Apply', 'peroks-fields-columns')}
				</button>
			</div>
		);

	return (
		<>
			<div className="peroks-fields-columns-actions">
				<Button variant="primary" onClick={add}>
					{__('Add new', 'peroks-fields-columns')}
				</Button>
				<select
					aria-label={__('Meta key for the new definition', 'peroks-fields-columns')}
					value={source}
					onChange={(event) => setSource(event.target.value)}
				>
					<option value="">{__('Create new meta key', 'peroks-fields-columns')}</option>
					{(Object.keys(labels) as ObjectType[]).map((object) => {
						const group = candidates.filter((candidate) => candidate.object === object);

						return (
							group.length > 0 && (
								<optgroup key={object} label={labels[object]}>
									{group.map((candidate) => (
										<option key={candidate.key} value={`${object}|${candidate.key}`}>
											{candidate.key} ({candidate.type})
											{candidate.has_field
												? ` – ${__('field in code', 'peroks-fields-columns')}`
												: ''}
										</option>
									))}
								</optgroup>
							)
						);
					})}
				</select>
			</div>

			{error && <p className="peroks-fields-columns-error">{error}</p>}
			{!items && !error && <Spinner />}

			{items && (
				<>
					<ul className="subsubsub">
						{filters.map((value) => (
							<li key={value}>
								<Button
									variant="link"
									onClick={() => setFilter(value)}
									aria-current={filter === value ? 'page' : undefined}
								>
									{'all' === value ? __('All', 'peroks-fields-columns') : labels[value]}
									<span className="count">({counts[value]})</span>
								</Button>
							</li>
						))}
					</ul>

					<div className="tablenav top">
						{bulkActions('top')}
						<div className="alignright">
							<label className="screen-reader-text" htmlFor="peroks-fields-columns-search">
								{__('Search fields and columns', 'peroks-fields-columns')}
							</label>
							<input
								type="search"
								id="peroks-fields-columns-search"
								placeholder={__('Search', 'peroks-fields-columns')}
								value={search}
								onChange={(event) => setSearch(event.target.value)}
							/>
						</div>
					</div>

					<table className="wp-list-table widefat fixed striped table-view-list">
						<thead>
							<tr>
								<td className="manage-column column-cb check-column">
									<input
										type="checkbox"
										checked={allSelected}
										onChange={toggleAll}
										aria-label={__('Select all', 'peroks-fields-columns')}
									/>
								</td>
								<SortHeader
									id="label"
									label={__('Label', 'peroks-fields-columns')}
									sort={sort}
									onSort={sortBy}
									primary
								/>
								<SortHeader
									id="key"
									label={__('Key', 'peroks-fields-columns')}
									sort={sort}
									onSort={sortBy}
								/>
								<SortHeader
									id="meta"
									label={__('Meta', 'peroks-fields-columns')}
									sort={sort}
									onSort={sortBy}
								/>
								<SortHeader
									id="field"
									label={__('Field', 'peroks-fields-columns')}
									sort={sort}
									onSort={sortBy}
								/>
								<SortHeader
									id="column"
									label={__('Column', 'peroks-fields-columns')}
									sort={sort}
									onSort={sortBy}
								/>
							</tr>
						</thead>
						<tbody>
							{!visible.length && (
								<tr className="no-items">
									<td className="colspanchange" colSpan={6}>
										{items.length
											? __('No definitions match.', 'peroks-fields-columns')
											: __(
													'No fields or columns yet. Use Add new to define the first one.',
													'peroks-fields-columns'
												)}
									</td>
								</tr>
							)}
							{visible.map((item) => {
								const editRoute: Route = { view: 'edit', id: item.id };
								const [objectName, subtypeNames] = scopeText(item, formData);
								const flags = columnFlags(item);

								return (
									<tr
										key={item.id}
										className={expanded.includes(item.id) ? 'is-expanded' : undefined}
									>
										<th scope="row" className="check-column">
											<input
												type="checkbox"
												checked={selected.includes(item.id)}
												onChange={() => toggleOne(item.id)}
												aria-label={sprintf(
													/* translators: %s: the label of a definition. */
													__('Select %s', 'peroks-fields-columns'),
													labelOf(item)
												)}
											/>
										</th>
										<td className="column-primary">
											<strong>
												<RouteLink route={editRoute} navigate={navigate} className="row-title">
													{labelOf(item)}
												</RouteLink>
											</strong>
											<div className="row-actions visible">
												<RouteLink route={editRoute} navigate={navigate}>
													{__('Edit', 'peroks-fields-columns')}
												</RouteLink>
												{item.meta && (
													<>
														{' | '}
														<Button
															variant="link"
															disabled={busy}
															onClick={() => duplicate(item)}
														>
															{__('Duplicate', 'peroks-fields-columns')}
														</Button>
													</>
												)}
												{' | '}
												<Button
													variant="link"
													isDestructive
													disabled={busy}
													onClick={() => remove([item.id])}
												>
													{__('Delete', 'peroks-fields-columns')}
												</Button>
											</div>
											{/* On narrow screens core shows only this cell. Its script only binds to tables that exist when the page loads. */}
											<button
												type="button"
												className="toggle-row"
												onClick={() => toggleRow(item.id)}
											>
												<span className="screen-reader-text">
													{__('Show more details', 'peroks-fields-columns')}
												</span>
											</button>
										</td>
										<td data-colname={__('Key', 'peroks-fields-columns')}>
											<code>{item.key}</code>
										</td>
										<td data-colname={__('Meta', 'peroks-fields-columns')}>
											{objectName}
											<br />
											<span className="peroks-fields-columns-muted">{subtypeNames}</span>
										</td>
										<td data-colname={__('Field', 'peroks-fields-columns')}>
											{fieldLabel(item) || '—'}
										</td>
										<td data-colname={__('Column', 'peroks-fields-columns')}>
											{item.column ? __('Yes', 'peroks-fields-columns') : '—'}
											{flags.length > 0 && (
												<span className="peroks-fields-columns-muted">
													{' '}
													({flags.join(', ')})
												</span>
											)}
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
					<div className="tablenav bottom">
						{bulkActions('bottom')}
						<div className="tablenav-pages one-page">
							<span className="displaying-num">
								{sprintf(
									/* translators: %s: the number of definitions. */
									_n('%s item', '%s items', visible.length, 'peroks-fields-columns'),
									String(visible.length)
								)}
							</span>
						</div>
					</div>
				</>
			)}
		</>
	);
}
