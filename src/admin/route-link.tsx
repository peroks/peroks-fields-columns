/**
 * Internal dependencies
 */
import type { RouteLinkProps } from './types';
import { routeUrl } from './router';

/** A real link that moves to another view without reloading on a plain click. */
export function RouteLink(props: RouteLinkProps) {
	const { route, navigate, className, current, children } = props;

	const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
		const isPlain = 0 === event.button && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

		if (isPlain) {
			event.preventDefault();
			navigate(route);
		}
	};

	return (
		<a href={routeUrl(route)} className={className} aria-current={current ? 'page' : undefined} onClick={onClick}>
			{children}
		</a>
	);
}
