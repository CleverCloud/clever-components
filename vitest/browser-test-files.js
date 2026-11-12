// Shared discovery keeps migrated browser behavior tests out of WTR while
// accessibility stories and palette contrast checks continue to use WTR.
export const browserTestPatterns = ['test/**/*.test.js', 'src/components/**/*.test.js', 'src/directives/**/*.test.js'];

export const browserTestExcludes = ['test/ansi/ansi-palettes.test.js'];
