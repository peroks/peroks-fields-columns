<?php
/**
 * The sanitize and auth callbacks of meta defined in the admin.
 *
 * @package peroks-meta-fields-columns
 */

declare( strict_types = 1 );
namespace Peroks\Meta_Fields_Columns;

defined( 'ABSPATH' ) || exit;

/**
 * The sanitize and auth callbacks of meta defined in the admin.
 *
 * A definition only holds data. The callbacks are picked here, never supplied by the definition.
 */
class Sanitizers {

	/**
	 * Gets the sanitize callback for a field type and a meta type.
	 *
	 * The callbacks follow the recommendations of Peroks Meta Fields and Columns, see "Recommended meta/setting args" in its README.
	 * Every callback takes the value as its only argument that matters, since core passes three more. Methods of Fields
	 * and Columns are called in a closure, so that those arguments never reach one that gets another parameter later.
	 *
	 * @param string|null $field_type The field type, null for a column without a field.
	 * @param string      $type       The registered meta type.
	 *
	 * @return callable The sanitize callback.
	 */
	public static function get_sanitize_callback( string|null $field_type, string $type ): callable {
		return match ( $field_type ) {
			'textarea'                      => 'sanitize_textarea_field',
			'email'                         => 'sanitize_email',
			'url'                           => fn( $value ) => esc_url_raw( $value ),
			'color'                         => fn( $value ) => Convert::to_color( $value ),
			'color-palette',
			'gradient-palette'              => fn( $value ) => sanitize_html_class( $value ),
			'multibox'                      => fn( $value ) => Convert::to_array( $value ),
			'list'                          => fn( $value ) => Convert::to_list( $value, "\n" ),
			'richtext'                      => 'wp_kses_post',
			'media'                         => 'string' === $type ? fn( $value ) => Convert::to_media( $value ) : 'absint',
			'post-selector', 'post-picker'  => 'absint',
			default                         => static::get_type_callback( $type ),
		};
	}

	/**
	 * Gets the sanitize callback for a meta type.
	 *
	 * @param string $type The registered meta type.
	 *
	 * @return callable The sanitize callback.
	 */
	protected static function get_type_callback( string $type ): callable {
		return match ( $type ) {
			'integer', 'number' => fn( $value ) => Convert::to_type( $value, $type ),
			'boolean'           => 'rest_sanitize_boolean',
			'array'             => fn( $value ) => Convert::to_array( $value ),
			default             => 'sanitize_text_field',
		};
	}

	/**
	 * Gets the auth callback for an object type: the user must be allowed to edit the object.
	 *
	 * @param string $object_type The object type: post, term or user.
	 *
	 * @return callable The auth callback.
	 */
	public static function get_auth_callback( string $object_type ): callable {
		$capability = "edit_{$object_type}";

		return fn( bool $allowed, string $meta_key, int $object_id ): bool => $allowed && current_user_can( $capability, $object_id );
	}
}
