<?php
/**
 * What the site offers a definition: the registered meta keys, the post types, the taxonomies and the field types.
 *
 * @package peroks-fields-columns
 */

declare( strict_types = 1 );
namespace Peroks\Fields_Columns;

defined( 'ABSPATH' ) || exit;

/**
 * What the site offers a definition: the registered meta keys, the post types, the taxonomies and the field types.
 *
 * The admin screen needs it to build the form, and the `Validator` to check a definition against the site.
 */
class Catalog {
	use Singleton;

	/**
	 * Gets the meta keys registered by code.
	 *
	 * @param array $input The input: an optional `object` (all object types by default) and an optional list of
	 *                     `subtypes` (all post types or taxonomies by default).
	 *
	 * @return array The `items` list of registered meta keys.
	 */
	public function get_registered( array $input ): array {
		$object_types = array_filter( [ strval( $input['object'] ?? '' ) ] ) ?: Definitions::OBJECTS;
		$subtypes     = array_map( 'strval', (array) ( $input['subtypes'] ?? [] ) );
		$items        = [];

		foreach ( $object_types as $object_type ) {
			foreach ( array_merge( [ '' ], $subtypes ?: $this->get_subtypes( $object_type ) ) as $subtype ) {
				foreach ( get_registered_meta_keys( $object_type, $subtype ) as $key => $args ) {
					$key = (string) $key;

					if ( Registry::instance()->is_own( $object_type, $subtype, $key ) ) {
						continue;
					}

					$id             = "{$object_type}|{$key}";
					$items[ $id ] ??= [
						'object'       => $object_type,
						'key'          => $key,
						'type'         => strval( $args['type'] ?? 'string' ),
						'label'        => $this->get_registered_text( $object_type, $key, 'label', $args ),
						'description'  => $this->get_registered_text( $object_type, $key, 'description', $args ),
						'show_in_rest' => ! empty( $args['show_in_rest'] ),
						'has_field'    => ! empty( $args['field']['type'] ),
						'subtypes'     => [],
					];

					$items[ $id ]['subtypes'][] = $subtype;
				}
			}
		}

		ksort( $items );
		return [ 'items' => array_values( $items ) ];
	}

	/**
	 * Gets the label or description a registration has itself, not the one filled in from a definition.
	 *
	 * @param string $object_type The object type.
	 * @param string $key         The meta key.
	 * @param string $text        Which text: `label` or `description`.
	 * @param array  $args        The registered meta args.
	 *
	 * @return string The text, empty if the registration has none.
	 */
	protected function get_registered_text( string $object_type, string $key, string $text, array $args ): string {
		$is_own_text = is_string( $args[ $text ] ?? null ) && ! Registry::instance()->is_filled( $object_type, $key, $text );
		return $is_own_text ? $args[ $text ] : '';
	}

	/**
	 * Gets the data the form needs: the field types, the post types and the taxonomies.
	 *
	 * @return array The form data.
	 */
	public function get_form_data(): array {
		$field_types = [];

		foreach ( Field_Types::get_all() as $name => $field_type ) {
			$field_types[] = [
				'name'       => $name,
				'label'      => $field_type['label'],
				'types'      => $field_type['types'],
				'objects'    => $field_type['objects'] ?? Definitions::OBJECTS,
				'options'    => ! empty( $field_type['options'] ),
				'attributes' => (object) ( $field_type['attributes'] ?? [] ),
			];
		}

		// Post types and taxonomies that core uses internally (patterns, navigation menus, media) or that have no
		// block editor are known by name, but not offered for fields.
		$to_choices = function ( array $objects, callable $is_internal ): array {
			$choices = [];

			foreach ( $objects as $name => $item ) {
				$choices[] = [
					'value'    => (string) $name,
					'label'    => $item->labels->name,
					'internal' => $is_internal( $item ),
				];
			}
			return $choices;
		};

		$post_type_is_internal = function ( $type ): bool {
			$has_editor = $type->show_in_rest && post_type_supports( $type->name, 'editor' );
			$is_hidden  = $type->_builtin && ! $type->public;

			return ! $has_editor || $is_hidden;
		};
		$taxonomy_is_internal  = fn( $taxonomy ): bool => $taxonomy->_builtin && ! $taxonomy->public;

		return [
			'field_types' => $field_types,
			'post_types'  => $to_choices( get_post_types( [ 'show_ui' => true ], 'objects' ), $post_type_is_internal ),
			'taxonomies'  => $to_choices( get_taxonomies( [ 'show_ui' => true ], 'objects' ), $taxonomy_is_internal ),
		];
	}

	/**
	 * Gets all post types or taxonomies, which are the subtypes of post and term meta.
	 *
	 * @param string $object_type The object type.
	 *
	 * @return string[] The subtypes.
	 */
	public function get_subtypes( string $object_type ): array {
		return match ( $object_type ) {
			'post'  => array_keys( get_post_types() ),
			'term'  => array_keys( get_taxonomies() ),
			default => [],
		};
	}
}
