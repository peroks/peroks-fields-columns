<?php
/**
 * The JSON schemas of the abilities.
 *
 * @package peroks-fields-columns
 */

declare( strict_types = 1 );
namespace Peroks\Fields_Columns;

defined( 'ABSPATH' ) || exit;

/**
 * The JSON schemas of the abilities.
 */
class Schemas {

	/**
	 * Gets the schema of a definition, as the abilities take it in, without the ID.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_definition_input(): array {
		$scalar = [ 'string', 'number', 'boolean' ];

		return [
			'type'       => 'object',
			'required'   => [ 'object', 'key' ],
			'properties' => [
				'plugin_version' => [
					'type'        => 'string',
					'description' => __( 'The plugin version that saved the definition. The plugin sets it, whatever the input says.', 'peroks-fields-columns' ),
				],
				'object'         => [
					'type' => 'string',
					'enum' => Definitions::OBJECTS,
				],
				'subtypes'       => [
					'type'  => 'array',
					'items' => [ 'type' => 'string' ],
				],
				'key'            => [ 'type' => 'string' ],
				'label'          => [ 'type' => 'string' ],
				'description'    => [ 'type' => 'string' ],
				'meta'           => [
					'type'       => [ 'object', 'null' ],
					'properties' => [
						'type'         => [
							'type' => 'string',
							'enum' => Definitions::META_TYPES,
						],
						'default'      => [ 'type' => [ 'string', 'number', 'boolean', 'null' ] ],
						'show_in_rest' => [
							'type'        => 'boolean',
							'description' => __( 'Whether the value is available in the REST API. Post meta has it by default, term and user meta does not.', 'peroks-fields-columns' ),
						],
					],
				],
				'field'          => [
					'type'       => [ 'object', 'null' ],
					'properties' => [
						'type'       => [
							'type' => 'string',
							'enum' => array_keys( Field_Types::get_all() ),
						],
						'priority'   => [ 'type' => 'integer' ],
						'attributes' => [
							'type'                 => 'object',
							'additionalProperties' => [ 'type' => $scalar ],
						],
						'options'    => [
							'type'  => 'array',
							'items' => [
								'type'       => 'object',
								'properties' => [
									'value' => [ 'type' => 'string' ],
									'label' => [ 'type' => 'string' ],
								],
							],
						],
					],
				],
				'column'         => [
					'type'       => [ 'object', 'null' ],
					'properties' => [
						'name'       => [ 'type' => 'string' ],
						'position'   => [ 'type' => [ 'string', 'integer', 'null' ] ],
						'hidden'     => [ 'type' => 'boolean' ],
						'sortable'   => [ 'type' => 'boolean' ],
						'searchable' => [ 'type' => 'boolean' ],
					],
				],
			],
		];
	}

	/**
	 * Gets the schema of a stored definition.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_definition(): array {
		$schema = static::get_definition_input();

		$schema['properties'] = [ 'id' => [ 'type' => 'string' ] ] + $schema['properties'];
		$schema['required']   = [ 'id', 'object', 'key' ];

		return $schema;
	}

	/**
	 * Gets the schema of an ID.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_id_input(): array {
		return [
			'type'       => 'object',
			'required'   => [ 'id' ],
			'properties' => [ 'id' => [ 'type' => 'string' ] ],
		];
	}

	/**
	 * Gets the schema of a list of definitions.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_list_output(): array {
		return [
			'type'       => 'object',
			'properties' => [
				'items' => [
					'type'  => 'array',
					'items' => static::get_definition(),
				],
			],
		];
	}

	/**
	 * Gets the schema of the input for the list of registered meta keys.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_registered_input(): array {
		return [
			'type'       => 'object',
			'default'    => [],
			'properties' => [
				'object'   => [
					'type' => 'string',
					'enum' => Definitions::OBJECTS,
				],
				'subtypes' => [
					'type'  => 'array',
					'items' => [ 'type' => 'string' ],
				],
			],
		];
	}

	/**
	 * Gets the schema of the list of registered meta keys.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_registered_output(): array {
		return [
			'type'       => 'object',
			'properties' => [
				'items' => [
					'type'  => 'array',
					'items' => [
						'type'       => 'object',
						'properties' => [
							'object'       => [ 'type' => 'string' ],
							'key'          => [ 'type' => 'string' ],
							'type'         => [ 'type' => 'string' ],
							'label'        => [ 'type' => 'string' ],
							'description'  => [ 'type' => 'string' ],
							'show_in_rest' => [ 'type' => 'boolean' ],
							'has_field'    => [ 'type' => 'boolean' ],
							'subtypes'     => [
								'type'  => 'array',
								'items' => [ 'type' => 'string' ],
							],
						],
					],
				],
			],
		];
	}

	/**
	 * Gets the schema of the data the form needs: the field types, the post types and the taxonomies.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_form_data_output(): array {
		$choices = [
			'type'  => 'array',
			'items' => [
				'type'       => 'object',
				'properties' => [
					'value'    => [ 'type' => 'string' ],
					'label'    => [ 'type' => 'string' ],
					'internal' => [ 'type' => 'boolean' ],
				],
			],
		];

		return [
			'type'       => 'object',
			'properties' => [
				'field_types' => [
					'type'  => 'array',
					'items' => [
						'type'       => 'object',
						'properties' => [
							'name'       => [ 'type' => 'string' ],
							'label'      => [ 'type' => 'string' ],
							'types'      => [
								'type'  => 'array',
								'items' => [ 'type' => 'string' ],
							],
							'objects'    => [
								'type'  => 'array',
								'items' => [ 'type' => 'string' ],
							],
							'options'    => [ 'type' => 'boolean' ],
							'attributes' => [
								'type'                 => 'object',
								'additionalProperties' => [ 'type' => 'string' ],
							],
						],
					],
				],
				'post_types'  => $choices,
				'taxonomies'  => $choices,
			],
		];
	}

	/**
	 * Gets the schema of the settings.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_settings(): array {
		return [
			'type'       => 'object',
			'properties' => [
				'uninstall' => [
					'type'        => 'boolean',
					'description' => __( 'Whether the definitions and settings are deleted when the plugin is deleted.', 'peroks-fields-columns' ),
				],
			],
		];
	}

	/**
	 * Gets the schema of an export of the definitions. The input of an import has the same shape.
	 *
	 * An imported definition is validated one by one when it is created, so that one with problems is skipped
	 * instead of refusing the whole import. A file that is no export is refused by the import itself.
	 *
	 * @param bool $is_import Whether the schema is for the input of an import.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_export( bool $is_import = false ): array {
		return [
			'type'       => 'object',
			'properties' => [
				'format'         => [ 'type' => 'string' ],
				'format_version' => [ 'type' => 'integer' ],
				'plugin_version' => [
					'type'        => 'string',
					'description' => __( 'The version of the plugin that made the export. It is only information.', 'peroks-fields-columns' ),
				],
				'definitions'    => [
					'type'  => 'array',
					'items' => $is_import ? [ 'type' => 'object' ] : static::get_definition_input(),
				],
			],
		];
	}

	/**
	 * Gets the schema of the result of an import.
	 *
	 * @return array The JSON schema.
	 */
	public static function get_import_output(): array {
		return [
			'type'       => 'object',
			'properties' => [
				'created' => [ 'type' => 'integer' ],
				'skipped' => [
					'type'  => 'array',
					'items' => [
						'type'       => 'object',
						'properties' => [
							'object'  => [ 'type' => 'string' ],
							'key'     => [ 'type' => 'string' ],
							'message' => [ 'type' => 'string' ],
						],
					],
				],
			],
		];
	}
}
