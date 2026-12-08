# Fields and Columns

WordPress plugin generating admin fields and list table columns from a `field` or `column` key on registered meta and
settings. Namespace `Peroks\Fields_Columns`, text domain `peroks-fields-columns`, prefix `peroks_fields_columns`. PHP
8.2+, WordPress 6.6+. See README.md for the public API and the architecture.

- Service classes use the `Singleton` trait, are listed in `Plugin::autoload()` and started in `Plugin::run()` (both in
  `class-plugin.php`; the plugin file only loads and starts it).
- `inc/class-render.php` holds the classic field controls, `inc/class-post-fields.php` the block editor field types.
- `build/` is generated, never edit it.
- Check with `npm run lint`, `npm run build` and `composer lint`.
- Translations are made on translate.wordpress.org: the repo has only the `.pot` (`composer i18n:pot`), no `.po`, `.mo`
  or `.json`, and no `Domain Path` header.
- Demo fields: symlink `dev/demo-fields.php` into the site's `mu-plugins` folder.
- Releases: keep the version equal in the plugin header and `readme.txt` (`Stable tag`); push a tag.
