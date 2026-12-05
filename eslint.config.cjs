module.exports = [
	...require('@wordpress/scripts/config/eslint.config.cjs'),
	{
		ignores: ['**/.turbo/**', '**/build/**', '**/dist/**', '**/languages/**', '**/node_modules/**', '**/vendor/**'],
	},
	{
		languageOptions: {
			globals: { wp: 'off' },
		},
		rules: {
			'@wordpress/dependency-group': 'error',
			'@wordpress/i18n-text-domain': ['error', { allowedTextDomain: ['peroks-fields-columns'] }],
			'@wordpress/no-unsafe-wp-apis': 'off',
			'jsdoc/check-param-names': 'off',
			'jsdoc/require-param': 'off',
		},
	},
];
