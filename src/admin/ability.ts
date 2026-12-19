/**
 * WordPress dependencies
 */
import apiFetch from '@wordpress/api-fetch';
import { __ } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';

/**
 * Internal dependencies
 */
import type { AbilityName } from './types';

// The HTTP method core's REST controller expects for the annotations of each ability.
const METHODS: Record<AbilityName, 'GET' | 'POST' | 'DELETE'> = {
	'list-definitions': 'GET',
	'get-definition': 'GET',
	'create-definition': 'POST',
	'update-definition': 'POST',
	'delete-definition': 'DELETE',
	'list-registered': 'GET',
	'get-form-data': 'GET',
	'export-definitions': 'GET',
	'import-definitions': 'POST',
	'get-settings': 'GET',
	'update-settings': 'POST',
};

/**
 * Runs one of the plugin's abilities through core's REST controller: GET and DELETE send the input as a query
 * parameter, POST sends it in the body.
 *
 * @param name  The ability name, without the plugin prefix.
 * @param input The ability input.
 */
export function runAbility<T>(name: AbilityName, input?: Record<string, unknown>): Promise<T> {
	const path = `/wp-abilities/v1/abilities/peroks-meta-fields-columns/${name}/run`;
	const method = METHODS[name];

	if ('POST' === method) {
		return apiFetch<T>({ path, method, data: { input } });
	}

	return apiFetch<T>({ path: input ? addQueryArgs(path, { input }) : path, method });
}

/** The message of whatever `apiFetch` rejected with, which is a plain object rather than an Error. */
export function errorMessage(e: unknown): string {
	return e && typeof e === 'object' && 'message' in e && typeof e.message === 'string'
		? e.message
		: __('Unknown error', 'peroks-meta-fields-columns');
}
