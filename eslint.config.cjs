module.exports = [
	...require('@wordpress/scripts/config/eslint.config.cjs'),
	{
		ignores: ['**/dist/**', '**/languages/**'],
	},
	{
		languageOptions: {
			globals: { wp: 'off' },
		},
		rules: {
			'@wordpress/dependency-group': 'error',
			'@wordpress/i18n-text-domain': ['error', { allowedTextDomain: ['peroks-meta-fields-columns'] }],
			'@wordpress/no-unsafe-wp-apis': 'off',
			'jsdoc/check-param-names': 'off',
			'jsdoc/require-param': 'off',
		},
	},
];
