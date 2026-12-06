=== Fields and Columns ===
Contributors: peroks
Tags: custom fields, post meta, admin columns, settings, block editor
Requires at least: 6.6
Tested up to: 7.1
Requires PHP: 8.2
Stable tag: 2.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Generates admin fields and table columns from registered post meta, term meta, user meta and settings.

== Description ==

This plugin generates admin page **fields** and admin table **columns** from registered **post meta**, **term meta**, **user meta** and **settings** in WordPress. All you need to do is add a `field` or `column` property when **registering** meta or settings with the native WordPress functions.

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
2. Add a `field` or `column` property to your meta or setting registrations.

== Frequently Asked Questions ==

= Do I need to write code? =

Yes. Fields and columns come from registrations in your theme or plugin. There is no field builder in the admin.

= Why is my post meta field missing in the block editor? =

The meta key must be registered with `show_in_rest`, and you must be allowed to edit it.

= Does the plugin sanitize values or check permissions? =

A post, term or user meta field is only shown to a user who may edit it, but the rules are yours: register a `sanitize_callback` for every meta key and setting, and an `auth_callback` to restrict who can edit a meta key. A setting page can be saved by users with its `capability`, `manage_options` by default. The plugin adds no sanitizing of its own.

== Screenshots ==

1. Post fields in the block editor: text, media with a focal point, checkboxes and a color palette.
2. A settings page in the classic admin: text, email, password, color, date, time, radio, number and toggle fields.
3. A category edit screen in the classic admin: rich text, media with a focal point, a color palette and checkboxes.
4. Sortable columns in the post list table.

== Changelog ==

= 2.0.0 =
* Initial release as a public plugin.
