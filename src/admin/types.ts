/**
 * External dependencies
 */
import type { ReactNode } from 'react';

/**
 * Internal dependencies
 */
import type { Draft } from './draft';

export type ObjectType = 'post' | 'term' | 'user';
export type MetaType = 'string' | 'integer' | 'number' | 'boolean' | 'array';
export type AttributeValue = string | number | boolean;
export type AttributeType = 'string' | 'number' | 'boolean';

export type Option = { value: string; label: string };

export type FieldDefinition = {
	type: string;
	priority: number;
	attributes: Record<string, AttributeValue>;
	options: Option[];
};

/** The field of a registration: a field of a definition with the label of its type. */
export type RegisteredField = FieldDefinition & { label: string };

export type ColumnDefinition = {
	name: string;
	position: string | number | null;
	hidden: boolean;
	sortable: boolean;
	searchable: boolean;
};

export type Definition = {
	id: string;
	plugin_version?: string;
	object: ObjectType;
	subtypes: string[];
	key: string;
	label: string;
	description: string;
	meta: { type: MetaType; default: string | number | boolean | null; show_in_rest: boolean } | null;
	field: FieldDefinition | null;
	column: ColumnDefinition | null;
};

export type DefinitionInput = Omit<Definition, 'id'> & { id?: string };

export type FieldType = {
	name: string;
	label: string;
	types: MetaType[];
	objects: ObjectType[];
	options: boolean;
	attributes: Record<string, AttributeType>;
};

export type Choice = { value: string; label: string; internal: boolean };

export type Settings = {
	uninstall: boolean;
};

export type FormData = {
	field_types: FieldType[];
	post_types: Choice[];
	taxonomies: Choice[];
};

export type ExportDocument = {
	format: string;
	format_version: number;
	plugin_version: string;
	definitions: Record<string, unknown>[];
};

export type ImportResult = {
	created: number;
	skipped: { object: string; key: string; message: string }[];
};

export type RegisteredKey = {
	object: ObjectType;
	key: string;
	type: string;
	label: string;
	description: string;
	show_in_rest: boolean;
	field: RegisteredField | null;
	column: ColumnDefinition | null;
	subtypes: string[];
};

/** A row of the list: a definition, or a meta key that code registers with a field or a column. */
export type ListRow = {
	id: string;
	object: ObjectType;
	key: string;
	label: string;
	subtypes: string[];
	/** The label of the field type, empty for no field. */
	field: string;
	fieldInCode: boolean;
	column: ColumnDefinition | null;
	columnInCode: boolean;
	definition?: Definition;
};

export type View = 'list' | 'new' | 'edit' | 'import-export' | 'settings';
export type Route = { view: View; id: string; object?: ObjectType; key?: string };

export type Notice = { status: 'success' | 'error' | 'warning'; message: string };

export type AbilityName =
	| 'list-definitions'
	| 'get-definition'
	| 'create-definition'
	| 'update-definition'
	| 'delete-definition'
	| 'list-registered'
	| 'get-form-data'
	| 'export-definitions'
	| 'import-definitions'
	| 'get-settings'
	| 'update-settings';

// What the components take.
export type Filter = 'all' | ObjectType;
export type SortBy = 'label' | 'key' | 'meta' | 'field' | 'column';
export type Sort = { by: SortBy; dir: 'asc' | 'desc' };

export type SectionProps = {
	title: string;
	disabled?: boolean;
	children: ReactNode;
};

export type RowProps = {
	label: string;
	htmlFor?: string;
	required?: boolean;
	children: ReactNode;
};

export type CheckProps = {
	id: string;
	checked: boolean;
	disabled?: boolean;
	onChange: (checked: boolean) => void;
	children: ReactNode;
};

export type NoticesProps = {
	notices: Notice[];
	onRemove: (index: number) => void;
};

export type SettingsScreenProps = {
	notify: (status: 'success' | 'error', message: string) => void;
};

export type TabsProps = {
	route: Route;
	navigate: (route: Route) => void;
};

export type ImportExportScreenProps = {
	notify: (status: Notice['status'], message: string) => void;
};

export type EditScreenProps = {
	route: Route;
	navigate: (route: Route, notice?: Notice) => void;
	notify: (status: 'success' | 'error', message: string) => void;
};

export type RouteLinkProps = {
	route: Route;
	navigate: (route: Route) => void;
	className?: string;
	current?: boolean;
	children: ReactNode;
};

export type ListScreenProps = {
	navigate: (route: Route, notice?: Notice) => void;
	notify: (status: 'success' | 'error', message: string) => void;
};

export type SortHeaderProps = {
	id: SortBy;
	label: string;
	sort: Sort;
	onSort: (by: SortBy) => void;
	primary?: boolean;
};

export type SectionUpdate = (patch: Partial<Draft>) => void;

export type MetaSectionProps = {
	draft: Draft;
	update: SectionUpdate;
	formData: FormData;
	registered: RegisteredKey[] | null;
	registration?: RegisteredKey;
	isView: boolean;
};

export type FieldSectionProps = {
	draft: Draft;
	update: SectionUpdate;
	formData: FormData;
	fieldTypes: FieldType[];
	isRestOff: boolean;
	codeField: RegisteredField | null;
};

export type ColumnSectionProps = {
	draft: Draft;
	update: SectionUpdate;
	isInCode: boolean;
};
