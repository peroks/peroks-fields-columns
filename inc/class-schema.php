<?php
/**
 * The REST schemas of field values.
 *
 * @package peroks-meta-fields-columns
 */

declare( strict_types = 1 );
namespace Peroks\Meta_Fields_Columns;

defined( 'ABSPATH' ) || exit;

/**
 * The REST schemas of field values: what a field stores, per meta or setting type and field type.
 */
class Schema {
	/**
	 * Gets the value schema of a date or datetime control: a date-time string, stored as Y-m-d\TH:i:s.
	 *
	 * @param array $args The meta or settings args.
	 *
	 * @return array The schema, empty for any other type than string.
	 */
	protected static function for_datetime( array $args ): array {
		return match ( $args['type'] ?? 'string' ) {
			'string' => [ 'format' => 'date-time' ],
			default  => [],
		};
	}

	/**
	 * Gets the value schema of a time control: a time string, stored as H:i like the time input.
	 *
	 * Core has no time format, so a pattern checks it.
	 *
	 * @param array $args The meta or settings args.
	 *
	 * @return array The schema, empty for any other type than string.
	 */
	protected static function for_time( array $args ): array {
		return match ( $args['type'] ?? 'string' ) {
			'string' => [ 'pattern' => '^\d{2}:\d{2}$' ],
			default  => [],
		};
	}

	/**
	 * Gets the value schema of a multibox control: an array of option keys.
	 *
	 * @param array $args The meta or settings args.
	 *
	 * @return array The schema, empty for any other type than array.
	 */
	protected static function for_multibox( array $args ): array {
		if ( 'array' === ( $args['type'] ?? 'string' ) ) {
			$keys  = array_column( Utils::get_field_options( $args ), 'value' );
			$items = [ 'type' => 'string' ];

			if ( $keys ) {
				$items['enum'] = array_map( 'strval', $keys );
			}
			return [ 'items' => $items ];
		}
		return [];
	}

	/**
	 * Gets the value schema of a radio or dropdown control: one of the option keys, in the registered type.
	 *
	 * @param array $args The meta or settings args.
	 *
	 * @return array The schema, empty when the options don't resolve.
	 */
	protected static function for_options( array $args ): array {
		$type = $args['type'] ?? 'string';
		$keys = array_column( Utils::get_field_options( $args ), 'value' );

		if ( $keys ) {
			$enum = array_map( function ( int|string $key ) use ( $type ): mixed {
				return rest_sanitize_value_from_schema( $key, [ 'type' => $type ] );
			}, $keys );

			return [ 'enum' => $enum ];
		}
		return [];
	}

	/**
	 * Gets the value schema of a list control: an array of strings, one per line.
	 *
	 * @param array $args The meta or settings args.
	 *
	 * @return array The schema, empty for any other type than array.
	 */
	protected static function for_list( array $args ): array {
		return match ( $args['type'] ?? 'string' ) {
			'array' => [ 'items' => [ 'type' => 'string' ] ],
			default => [],
		};
	}

	/**
	 * Gets the value schema of a focal point control: an object with x and y, or an [ x, y ] array.
	 *
	 * The properties are in that order, so an "x,y" string converts to the object.
	 *
	 * @param array $args The meta or settings args.
	 *
	 * @return array The schema, empty for a string or any other type.
	 */
	protected static function for_focalpoint( array $args ): array {
		return match ( $args['type'] ?? 'string' ) {
			'object' => [
				'properties' => [
					'x' => [ 'type' => 'number' ],
					'y' => [ 'type' => 'number' ],
				],
			],
			'array'  => [ 'items' => [ 'type' => 'number' ] ],
			default  => [],
		};
	}

	/**
	 * Gets the REST schema of a field value from the meta or setting args.
	 *
	 * The registered show_in_rest schema, merged like REST does, so it wins, type included. Otherwise the schema from
	 * the field type's get_schema callback, with the options of a radio, dropdown or multibox as an enum, where the
	 * registered type always wins. Objects don't accept other properties, like in REST.
	 *
	 * @param array $args The meta or setting args.
	 *
	 * @return array The REST schema, just the type when there's neither.
	 */
	public static function for_field( array $args ): array {
		$type       = $args['type'] ?? 'string';
		$registered = $args['show_in_rest']['schema'] ?? null;
		$field_type = Utils::get_field_type( $args );
		$controls   = Render::get_field_controls();
		$callback   = $controls[ $field_type ]['get_schema'] ?? null;

		if ( is_array( $registered ) ) {
			$schema = array_merge( [ 'type' => $type ], $registered );
		} else {
			// The built-in callbacks are protected, callable from this class.
			$schema = is_callable( $callback ) ? call_user_func( $callback, $args ) : [];
			$schema = array_merge( $schema, [ 'type' => $type ] );
		}

		return rest_default_additional_properties_to_false( $schema );
	}

	/**
	 * Gets the REST schema of a field value from the meta or setting type and the field type.
	 *
	 * Pass the options of a radio, dropdown or multibox to include them as an enum.
	 *
	 * @param string       $type The meta or setting type, i.e. 'string' or 'array'.
	 * @param string       $field_type The field type, i.e. 'list'.
	 * @param array|string $options The options of a radio, dropdown or multibox, like the field's options.
	 *
	 * @return array The REST schema, just the type when the field type has no schema callback.
	 */
	public static function for_type( string $type, string $field_type, array|string $options = [] ): array {
		return static::for_field( [
			'type'  => $type,
			'field' => [
				'type'    => $field_type,
				'options' => $options,
			],
		] );
	}

	/**
	 * Adds to a value schema, and its items and properties, whether it accepts an empty string.
	 *
	 * The editor turns an empty value the schema doesn't accept into null, like Convert::to_schema(). Core decides,
	 * so the editor doesn't have to copy core's rules (enum, pattern, format, minLength).
	 *
	 * @param array $schema The REST schema of the value.
	 *
	 * @return array The schema with acceptsEmpty, for the editor only.
	 */
	public static function for_editor( array $schema ): array {
		$schema['acceptsEmpty'] = true === rest_validate_value_from_schema( '', $schema );

		if ( is_array( $schema['items'] ?? null ) ) {
			$schema['items'] = static::for_editor( $schema['items'] );
		}

		if ( is_array( $schema['properties'] ?? null ) ) {
			$schema['properties'] = array_map( [ static::class, 'for_editor' ], $schema['properties'] );
		}
		return $schema;
	}
}
