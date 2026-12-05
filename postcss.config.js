/**
 * External dependencies
 */
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const postcssImport = require('postcss-import');
const postcssNesting = require('postcss-nesting');

module.exports = (ctx) => {
	const config = {
		plugins: [
			// Order matters: postcss-import has to run first.
			postcssImport,
			postcssNesting,
			autoprefixer,
		],
	};

	if (ctx.env === 'production') {
		config.plugins.push(cssnano());
	}

	return config;
};
