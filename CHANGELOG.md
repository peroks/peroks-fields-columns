# Changelog

## 2.0.0

- Initial public release, numbered 2.0.0 because it follows a private 1.x plugin.
- Fields from registered post, term and user meta and settings, in the block editor and classic admin.
- Columns in the post, term and user list tables.
- Helper for simple setting pages.
- Settings > Peroks Meta Fields and Columns: add a field and/or column to a meta key that is already registered by code,
  or define a new meta key, for post, term and user meta, with a table of the definitions (search, filter, duplicate,
  delete and bulk delete) that also lists the meta code registers with a field or a column, and a form to add or edit
  one. Needs WordPress 6.9.
- Abilities for every operation, which the screen runs through and AI tools can use through the MCP Adapter.
- Each stored definition holds the version of the plugin that saved it (`plugin_version`). A definition from an older
  version is upgraded when it is read, and an export of an older format version is imported. An export of a newer one is
  refused.
- A meta key that WordPress uses for user capabilities, a key over 255 characters, an integer option that is not a whole
  number and a repeated option value are refused.
- Tabs: Fields and columns, Import / export and Settings.
- Import / export: all definitions as JSON to copy or download, with the plugin version, and back from pasted JSON or a
  file. A definition with problems is skipped and listed.
- Settings: whether the definitions and settings are deleted when the plugin is deleted.
- The field of post meta that is not in the REST API is off and cannot be turned on, as the block editor cannot show it.
