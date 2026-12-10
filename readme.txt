=== Fields and Columns ===
Contributors: peroks
Tags: custom fields, post meta, term meta, user meta, admin columns
Requires at least: 6.9
Tested up to: 7.2
Requires PHP: 8.2
Stable tag: 2.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Adds fields and table columns to post, term and user meta from the WordPress admin, without code, or from code.

== Description ==

This plugin adds **fields** and table **columns** to **post meta**, **term meta** and **user meta** without writing any code. Go to **Settings > Fields and Columns** and use **Add new**. A definition either

* **uses a meta key that is already registered** by core, a plugin or your theme: the field and/or column is added, and the registration keeps its own type, sanitizing and permissions, or
* **defines a new meta key**: the label, value type and default value are set here, and the plugin registers the key with a sanitize callback and a permission check that match the field type.

Fields and columns apply to the post types or taxonomies you choose, or to all of them. You can move the definitions to another site with the import and export tab.

= For developers =

The plugin also generates admin page **fields** and admin table **columns** from registered **post meta**, **term meta**, **user meta** and **settings** in WordPress. All you need to do is add a `field` or `column` property when **registering** meta or settings with the native WordPress functions.

`
register_post_meta( 'post', 'my_subtitle', [
    'type'              => 'string',
    'label'             => 'Subtitle',
    'sanitize_callback' => 'sanitize_text_field',
    'auth_callback'     => fn( bool $allowed, string $key, int $id ): bool => $allowed && current_user_can( 'edit_post', $id ),
    'show_in_rest'      => true,
    'single'            => true,
    'field'             => [ 'type' => 'text' ],
    'column'            => [],
] );
`

= Where fields and columns appear =

* Post meta: a panel in the block editor, and columns in the post list.
* Term and user meta: the term and profile screens, and their list tables.
* Settings: setting pages, with a helper to create them.

= Field types =

Text, telephone, email, URL, password, number, color, color palette, gradient palette, date, date and time, time, checkbox, toggle, multibox, radio buttons, dropdown, post selector, post picker, textarea, list, media and focal point. Rich text fields are available on term, user and setting screens.

You can add your own field types, and change the built-in ones, with PHP and JavaScript filters.

= Source code =

The uncompressed JavaScript, TypeScript and CSS, the build tools and the full documentation are at [github.com/peroks/peroks-fields-columns](https://github.com/peroks/peroks-fields-columns). Build with `npm ci && npm run build`.

== Installation ==

1. Install and activate the plugin from the Plugins screen.
2. Go to Settings > Fields and Columns and add a field or a column, or add a `field` or `column` property to your meta or setting registrations in code.

== Frequently Asked Questions ==

= Do I need to write code? =

No. Add fields and columns to post, term and user meta on the Settings > Fields and Columns screen. Setting pages and setting fields are made in code, and so are fields and columns that you want to register together with your own meta.

= What happens when I delete a definition? =

The field and the column are removed. Meta values that are already stored are kept.

= Can I move the definitions to another site? =

Yes. Copy the JSON of the definitions or download it as a file on the Import / export tab, and paste it or choose the file on the other site. A definition with problems, such as a meta key that is already defined, is skipped and listed.

= Who can manage the definitions? =

Users with the `manage_options` capability. The `peroks_fields_columns/capability` filter changes it.

= Can I start a new meta key with an underscore? =

No. WordPress treats such keys as protected and hides them.

= Why is my post meta field missing in the block editor? =

The meta key must be registered with `show_in_rest`, and you must be allowed to edit it. For a meta key you define on the admin screen, use the Show in the REST API checkbox. It is on by default for post meta and off for term and user meta.

= Does the plugin sanitize values or check permissions? =

A post, term or user meta field is only shown to a user who may edit it. For a meta key you define on the admin screen the plugin registers a sanitize callback and a permission check that match the field type. For meta and settings you register in code the rules are yours: register a `sanitize_callback` for every meta key and setting, and an `auth_callback` to restrict who can edit a meta key. A setting page can be saved by users with its `capability`, `manage_options` by default.

== Screenshots ==

1. Post fields in the block editor: text, media with a focal point, checkboxes and a color palette.
2. A settings page in the classic admin: text, email, password, color, date, time, radio, number and toggle fields.
3. A category edit screen in the classic admin: rich text, media with a focal point, a color palette and checkboxes.
4. Sortable columns in the post list table.

== Changelog ==

= 2.0.0 =
* Initial release as a public plugin.
* Settings > Fields and Columns: add fields and columns to post, term and user meta without code, with import and export of the definitions.
