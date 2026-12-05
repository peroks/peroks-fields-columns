module.exports = {
	extends: ['@wordpress/stylelint-config'],
	rules: {
		'at-rule-empty-line-before': null,
		'at-rule-no-unknown': null,
		'comment-empty-line-before': null,
		'font-weight-notation': null,
		'length-zero-no-unit': null,
		'property-no-unknown': [true, { ignoreProperties: ['interpolate-size'] }],
		'rule-empty-line-before': null,
		'selector-class-pattern': null,
		'value-keyword-case': null,
	},
};
