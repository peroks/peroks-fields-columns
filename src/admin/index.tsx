/**
 * WordPress dependencies
 */
import { createRoot } from '@wordpress/element';

/**
 * Internal dependencies
 */
import './style.css';
import { App } from './app';

const element = document.getElementById('peroks-meta-fields-columns-admin');

if (element) {
	createRoot(element).render(<App />);
}
