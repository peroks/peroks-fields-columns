module.exports = {
	...require('@wordpress/prettier-config'),
	overrides: [
		{
			files: '*.css',
			options: {
				singleQuote: false,
			},
		},
		{
			files: '*.html',
			options: {
				printWidth: 256,
			},
		},
		{
			files: '*.md',
			options: {
				proseWrap: 'always',
				tabWidth: 4,
				useTabs: false,
			},
		},
	],
	printWidth: 120,
};
