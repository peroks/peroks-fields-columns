/**
 * WordPress dependencies
 */
import { useEffect, useState } from '@wordpress/element';

/**
 * Internal dependencies
 */
import type { FormData } from './types';
import { errorMessage, runAbility } from './ability';

// The form data (field types, post types, taxonomies) doesn't change while the page is open, so it is loaded once.
let request: Promise<FormData> | null = null;

/** The data the definition form needs, with the error if loading it failed. */
export function useFormData(): { data: FormData | null; error: string } {
	const [data, setData] = useState<FormData | null>(null);
	const [error, setError] = useState('');

	useEffect(() => {
		request ??= runAbility<FormData>('get-form-data');

		request.then(setData).catch((e: unknown) => {
			request = null;
			setError(errorMessage(e));
		});
	}, []);

	return { data, error };
}
