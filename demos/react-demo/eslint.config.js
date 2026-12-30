const brightlayerConfig = require('@brightlayer-ui/eslint-config/tsx');
const globals = require('globals');

module.exports = [
    ...brightlayerConfig,
    {
        languageOptions: {
            globals: globals.browser,
            parserOptions: {
                project: './tsconfig.json',
                tsconfigRootDir: __dirname,
            },
        },
        rules: {
            '@typescript-eslint/naming-convention': [
                'error',
                {
                    selector: 'import',
                    format: ['camelCase', 'PascalCase'],
                },
            ],
        },
    },
];