<?php
/**
 * The abilities the admin screen runs through.
 *
 * @package peroks-fields-columns
 */

declare( strict_types = 1 );
namespace Peroks\Fields_Columns;

defined( 'ABSPATH' ) || exit;

/**
 * The abilities the admin screen runs through.
 *
 * Each ability only maps its input to a method of the Definitions class. The admin screen runs them through core's
 * REST controller (`/wp-abilities/v1/abilities/peroks-fields-columns/<name>/run`). Needs WordPress 6.9.
 */
class Abilities {
	use Singleton;

	/**
	 * The ability category.
	 *
	 * @var string The category slug.
	 */
	const CATEGORY = 'peroks-fields-columns';

	/**
	 * Constructor.
	 */
	protected function __construct() {
		// An ability needs a registered category.
		add_action( 'wp_abilities_api_categories_init', [ $this, 'register_category' ] );

		// Registers the abilities.
		add_action( 'wp_abilities_api_init', [ $this, 'register_abilities' ] );
	}

	/**
	 * Registers the ability category.
	 *
	 * This is a public hook callback.
	 */
	public function register_category(): void {
		wp_register_ability_category( static::CATEGORY, [
			'label'       => __( 'Fields and Columns', 'peroks-fields-columns' ),
			'description' => __( 'Define the fields and columns of meta keys.', 'peroks-fields-columns' ),
		] );
	}

	/**
	 * Registers the abilities.
	 *
	 * This is a public hook callback.
	 */
	public function register_abilities(): void {
		$definitions = Definitions::instance();
		$catalog     = Catalog::instance();
		$settings    = Settings::instance();
		$read        = [
			'readonly'   => true,
			'idempotent' => true,
		];

		$abilities = [
			'list-definitions'   => [
				'label'         => __( 'List definitions', 'peroks-fields-columns' ),
				'description'   => __( 'Lists the defined fields and columns in table order.', 'peroks-fields-columns' ),
				'output_schema' => Schemas::get_list_output(),
				'annotations'   => $read,
				'execute'       => fn() => $definitions->get_items(),
			],
			'get-definition'     => [
				'label'         => __( 'Get a definition', 'peroks-fields-columns' ),
				'description'   => __( 'Gets one defined field or column by its ID.', 'peroks-fields-columns' ),
				'input_schema'  => Schemas::get_id_input(),
				'output_schema' => Schemas::get_definition(),
				'annotations'   => $read,
				'execute'       => fn( $input ) => $definitions->get_item( (array) $input ),
			],
			'create-definition'  => [
				'label'         => __( 'Create a definition', 'peroks-fields-columns' ),
				'description'   => __( 'Adds a field and/or a column to a registered meta key, or defines a new meta key.', 'peroks-fields-columns' ),
				'input_schema'  => Schemas::get_definition_input(),
				'output_schema' => Schemas::get_definition(),
				'execute'       => fn( $input ) => $definitions->create_item( (array) $input ),
			],
			'update-definition'  => [
				'label'         => __( 'Update a definition', 'peroks-fields-columns' ),
				'description'   => __( 'Changes a defined field or column.', 'peroks-fields-columns' ),
				'input_schema'  => Schemas::get_definition(),
				'output_schema' => Schemas::get_definition(),
				'annotations'   => [ 'idempotent' => true ],
				'execute'       => fn( $input ) => $definitions->update_item( (array) $input ),
			],
			'delete-definition'  => [
				'label'         => __( 'Delete a definition', 'peroks-fields-columns' ),
				'description'   => __( 'Deletes a defined field or column. Stored meta values are kept.', 'peroks-fields-columns' ),
				'input_schema'  => Schemas::get_id_input(),
				'output_schema' => Schemas::get_id_input(),
				'annotations'   => [
					'destructive' => true,
					'idempotent'  => true,
				],
				'execute'       => fn( $input ) => $definitions->delete_item( (array) $input ),
			],
			'list-registered'    => [
				'label'         => __( 'List registered meta keys', 'peroks-fields-columns' ),
				'description'   => __( 'Lists the meta keys registered by code, for one object type or for all.', 'peroks-fields-columns' ),
				'input_schema'  => Schemas::get_registered_input(),
				'output_schema' => Schemas::get_registered_output(),
				'annotations'   => $read,
				'execute'       => fn( $input ) => $catalog->get_registered( (array) $input ),
			],
			'get-form-data'      => [
				'label'         => __( 'Get the form data', 'peroks-fields-columns' ),
				'description'   => __( 'Gets the field types, post types and taxonomies the definition form needs.', 'peroks-fields-columns' ),
				'output_schema' => Schemas::get_form_data_output(),
				'annotations'   => $read,
				'execute'       => fn() => $catalog->get_form_data(),
			],
			'export-definitions' => [
				'label'         => __( 'Export the definitions', 'peroks-fields-columns' ),
				'description'   => __( 'Gets all defined fields and columns as an export that can be imported on another site.', 'peroks-fields-columns' ),
				'output_schema' => Schemas::get_export(),
				'annotations'   => $read,
				'execute'       => fn() => $definitions->export_items(),
			],
			'import-definitions' => [
				'label'         => __( 'Import definitions', 'peroks-fields-columns' ),
				'description'   => __( 'Adds the definitions of an export. Definitions with problems are skipped and reported.', 'peroks-fields-columns' ),
				'input_schema'  => Schemas::get_export( true ),
				'output_schema' => Schemas::get_import_output(),
				'execute'       => fn( $input ) => $definitions->import_items( (array) $input ),
			],
			'get-settings'       => [
				'label'         => __( 'Get the settings', 'peroks-fields-columns' ),
				'description'   => __( 'Gets the general settings.', 'peroks-fields-columns' ),
				'output_schema' => Schemas::get_settings(),
				'annotations'   => $read,
				'execute'       => fn() => $settings->get(),
			],
			'update-settings'    => [
				'label'         => __( 'Update the settings', 'peroks-fields-columns' ),
				'description'   => __( 'Changes the general settings. A setting that is left out keeps its value.', 'peroks-fields-columns' ),
				'input_schema'  => Schemas::get_settings(),
				'output_schema' => Schemas::get_settings(),
				'annotations'   => [ 'idempotent' => true ],
				'execute'       => fn( $input ) => $settings->update( (array) $input ),
			],
		];

		foreach ( $abilities as $name => $ability ) {
			$args = [
				'label'               => $ability['label'],
				'description'         => $ability['description'],
				'category'            => static::CATEGORY,
				'output_schema'       => $ability['output_schema'],
				'execute_callback'    => $ability['execute'],
				'permission_callback' => [ $definitions, 'can_manage' ],
				'meta'                => [
					'annotations'  => $ability['annotations'] ?? [],
					'show_in_rest' => true,
				],
			];

			if ( isset( $ability['input_schema'] ) ) {
				$args['input_schema'] = $ability['input_schema'];
			}

			wp_register_ability( static::CATEGORY . '/' . $name, $args );
		}
	}
}
