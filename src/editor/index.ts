/**
 * WordPress dependencies
 */
import { registerPlugin } from '@wordpress/plugins';

/**
 * Internal dependencies
 */
import render from './render';
import './index.css';

/**
 * Register the post panel plugin.
 *
 * Each field type is a script of its own (`{type}-field/`), enqueued only on
 * screens with a field of that type (see Post_Fields::enqueue_field()).
 */
registerPlugin('peroks-meta-fields-columns-editor', { render });
