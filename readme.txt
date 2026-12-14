=== Fields and Columns ===
Contributors: peroks
Tags: custom fields, post meta, term meta, user meta, admin columns
Requires at least: 6.9
Tested up to: 7.2
Requires PHP: 8.2
Stable tag: 2.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Manage and display post, term and user meta as admin fields or table columns.

== Description ==

Go to **Settings > Fields and Columns** and use **Add new** to add a field, a column or both to post, term or user meta, with no coding. The table also lists meta that a theme or plugin registers with a field or a column, with a lock on what the code defines. A definition either

* **uses a meta key that is already registered**: the field and/or column is added, and the registration keeps its own type, sanitizing, permissions, field and column, or
* **defines a new meta key**: the label, value type and default value are set here, and the plugin registers the key with a sanitize callback and a permission check that match the field type.

Fields and columns apply to the post types or taxonomies you choose, or to all of them. You can move the definitions to another site with the import and export tab.

= Why Fields and Columns =

WordPress lets core, themes and plugins register post, term and user meta, but gives that meta no editing screen and no list table column. This plugin adds them, on top of WordPress's own meta registration:

* **It works with the meta you already have.** Choose a meta key that core, your theme or a plugin registers and add a field and/or a column to it. The registration keeps its own type, sanitizing, permissions, field and column.
* **It can also define new meta for you.** Set the key, label, value type and default value on the admin screen, and the plugin registers the key with a sanitize callback and a permission check that match the field type.
* **Your data stays in standard WordPress meta.** The plugin has no storage format of its own, so deactivating it leaves every value in place.
* **It can be automated.** Everything the admin screen does is also available as WordPress Abilities, with the same permission check.
* **It stays out of your public site.** It adds no scripts, styles or extra database queries there.

= Where fields and columns appear =

* Post meta: a panel in the block editor, and columns in the post list.
* Term meta: the term screens, and columns in the term list tables.
* User meta: the profile screens, and columns in the user list table.

= Field types =

Text, telephone, email, URL, password, number, color, color palette, gradient palette, date, date and time, time, checkbox, toggle, multibox, radio buttons, dropdown, post selector, post picker, textarea, list, media and focal point. Rich text fields are available on term, user and setting screens.

= For developers =

With code, all you need to do is add a `field` or `column` property when **registering** post, term or user meta or settings with the native WordPress functions.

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

You can add your own field types, and change the built-in ones, with PHP and JavaScript filters.

= Source code =

The uncompressed JavaScript, TypeScript and CSS, the build tools and the full documentation are at [github.com/peroks/peroks-fields-columns](https://github.com/peroks/peroks-fields-columns). Build with `npm ci && npm run build`.

== Installation ==

1. Install and activate the plugin from the Plugins screen.
2. Go to Settings > Fields and Columns and add a field or a column, or add a `field` or `column` property to your meta or setting registrations in code.

== Frequently Asked Questions ==

= Do I need to write code or install another plugin? =

No. It works as soon as it is activated: add fields and columns to post, term and user meta on the Settings > Fields and Columns screen. Setting pages and setting fields are made in code, and so are fields and columns that you want to register together with your own meta.

= What happens when I deactivate or delete the plugin? =

Meta values are standard WordPress meta and always stay. When you deactivate the plugin, the fields and columns disappear and your definitions are kept, so they are back when you activate it again. When you delete the plugin, the definitions and settings are deleted only if **Delete data** is ticked on the Settings tab.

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

1. Settings > Fields and Columns: the fields and columns defined for post, term and user meta.
2. Adding a definition for a new meta key: the key, the field type and the column in the list table.
3. Post fields in the block editor: text, media with a focal point, checkboxes and a color palette.
4. A settings page in the classic admin: text, email, password, color, date, time, radio, number and toggle fields.
5. A category edit screen in the classic admin: rich text, media with a focal point, a color palette and checkboxes.
6. Sortable columns in the post list table.

== Changelog ==

= 2.0.0 =
* Initial public release, numbered 2.0.0 because it follows a private 1.x plugin.
* Settings > Fields and Columns: add fields and columns to post, term and user meta without code, with import and export of the definitions.
