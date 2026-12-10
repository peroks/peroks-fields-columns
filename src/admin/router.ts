/**
 * WordPress dependencies
 */
import { useCallback, useEffect, useState } from '@wordpress/element';

/**
 * Internal dependencies
 */
import type { ObjectType, Route, View } from './types';

const PAGE = 'peroks-fields-columns';
const VIEWS: string[] = ['new', 'edit', 'import-export', 'settings'];

/** Reads the route from the URL: `?view=new`, `?view=edit&definition=<id>`, `?view=import-export` or `?view=settings`, the list otherwise. */
export function parseRoute(): Route {
	const params = new URLSearchParams(window.location.search);
	const view = params.get('view');

	const object = params.get('object');

	return {
		view: view && VIEWS.includes(view) ? (view as View) : 'list',
		id: params.get('definition') ?? '',
		object: 'post' === object || 'term' === object || 'user' === object ? (object as ObjectType) : undefined,
		key: params.get('key') ?? '',
	};
}

/** Builds the admin URL of a route. */
export function routeUrl(route: Route): string {
	const params = new URLSearchParams({ page: PAGE });

	if ('list' !== route.view) {
		params.set('view', route.view);
	}

	if (route.id) {
		params.set('definition', route.id);
	}

	if (route.object && route.key) {
		params.set('object', route.object);
		params.set('key', route.key);
	}

	return `${window.location.pathname}?${params.toString()}`;
}

/** The current route, and a function that moves to another one without reloading, so Back and reload keep working. */
export function useRoute(): [Route, (route: Route) => void] {
	const [route, setRoute] = useState<Route>(parseRoute);

	useEffect(() => {
		const onPopState = () => setRoute(parseRoute());

		window.addEventListener('popstate', onPopState);
		return () => window.removeEventListener('popstate', onPopState);
	}, []);

	const navigate = useCallback((next: Route) => {
		window.history.pushState(null, '', routeUrl(next));
		setRoute(next);
		window.scrollTo(0, 0);
	}, []);

	return [route, navigate];
}
