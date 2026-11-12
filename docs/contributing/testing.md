---
kind: '👋 Contributing'
title: 'Testing'
---

# How to test your components?

Browser behavior tests run in real Chromium with `Vitest Browser Mode`, including pure utilities, components, controllers, directives, and integration tests.
Run them with `pnpm run test:browser`.

Accessibility and visual tests still use `Web Test Runner` (WTR).
`pnpm run test` runs the accessibility tests generated from `src/components/**/*.stories.js` and the ANSI palette contrast checks in `test/ansi/ansi-palettes.test.js`.
Visual tests use their separate commands below.

Some tests cannot run in a browser because they cover our build tooling (Custom Elements Manifest support, custom ESLint rules).
They live in the `test-node` folder and run in Node.js with `Vitest`.
Run them with `pnpm run test:node`, or `pnpm run test:node:watch` to rerun them when files change.
The default `vitest.config.js` config restricts test discovery to `test-node/**/*.test.js`. Browser tests use a separate config, so `test:node` does not load browser infrastructure or run browser tests.
Import `describe`, `it`, and `expect` from `vitest` in these tests.
ESLint rule tests also connect `RuleTester.describe`, `RuleTester.it`, and `RuleTester.itOnly` to Vitest.

`pnpm run test:browser`, `pnpm run test`, and `pnpm run test:node` run in CI on every Pull Request. CI rejects focused (`.only`) browser tests in both Vitest and WTR.

## Vitest browser behavior tests

`vitest.browser.config.js` discovers:

* `test/**/*.test.js`
* `src/components/**/*.test.js`
* `src/directives/**/*.test.js`

The ANSI palette accessibility suite is explicitly excluded. Discovery patterns and exclusions live in `vitest/browser-test-files.js`; WTR derives its exclusions from the same definitions so behavior tests run in exactly one runner.
The former HTML-backed DOM and smart-manager suites now create their page fixtures explicitly in `test/dom/dom.test.js` and `test/smart/smart-manager.test.js`.
The provider is `@vitest/browser-playwright`, pinned to the installed Vitest version (`5.1.0`), with direct devDependency `playwright` (`1.64.0`). A compatible Playwright Chromium installation must be available; no DOM emulator is used.
The browser context uses `Europe/Paris`, English (`en-GB`), English translations, and `src/styles/default-theme.css`.
Clipboard permissions enable the component's native paste regression test.

```bash
# Install the compatible browser once (CI also installs its system dependencies)
pnpm exec playwright install chromium

# Run all behavior tests once, headlessly
pnpm run test:browser

# Run a file individually
pnpm run test:browser test/date/date-range-utils.test.js
pnpm run test:browser src/components/cc-input-date/cc-input-date.test.js

# Rerun on changes (optionally append a test file path)
pnpm run test:browser:watch

# Headed Chromium, watch mode, one file at a time
pnpm run test:browser:debug src/components/cc-input-date/cc-input-date.test.js

# Focus a scenario, including generated caret cases
pnpm run test:browser:debug src/components/cc-input-date/cc-input-date.test.js -t 'cursor position is 19'
```

In debug mode, open Chromium DevTools in the test browser to inspect the rendered fixture or set breakpoints. Watch mode accepts Vitest's interactive file/name filters.
No separate `@vitest/ui` package is required by these commands.

Import test functions and assertions explicitly from `vitest`, and browser locators and interactions from `vitest/browser`.
The Lit fixture helper (`vitest/lit-fixture.js`) renders into the real document, awaits `updateComplete` (or a browser frame for plain elements), and unmounts/removes all fixture containers after each test.
It also provides `defineCE()` for test-only custom elements and `nextFrame()` for real browser layout and event timing. It intentionally does not reimplement all Open WC helpers.
Use browser locators and native pointer/keyboard actions for user interaction; use direct element access for component APIs, properties, and caret assertions.
Click visible labels rather than visually hidden radio inputs. Tests intentionally clicking a disabled control may skip Playwright's enabled check with `force: true`, but must retain the browser's native disabled behavior.
Await the relevant Lit update, observable state, or browser frames. Do not replace every wait with the outer element's `updateComplete`: native wrappers have no Lit update promise, and virtualization needs real layout and animation frames.
Date tests that control the clock mock only `Date` with Vitest and restore real timers after each test. Use `vi.fn()` for mocks, `mockClear()` to clear call history without dropping implementations, and `vi.spyOn()` for pass-through spies; add a no-op implementation explicitly when the original method must not run. Restore method spies after each test.
Compatible built-in Chai assertion spelling is retained in migrated tests; use native Vitest matchers for new assertions. Do not import Open WC, Hanbi, or WTR interaction commands into behavior tests.
WTR accessibility and visual helpers remain in place for their existing consumers.

### NixOS / sandbox test runner

When the local `playwright-docker/` setup is present, run all suites through the host-side Docker broker rather than directly on NixOS:

```bash
pw-test -- pnpm run test:browser
pw-test -- pnpm run test:browser src/components/cc-picker/cc-picker.test.js
pw-test -- pnpm run test:node
```

For headed debugging, use the headed command above in a compatible interactive host session. The headless Docker setup does not expose a browser desktop.

## How to manage visual tests

Most component story files are tested automatically to check for visual changes through Web Test Runner.

These visual tests are managed directly within the story files themselves through configuration options.

There are no visual test files on disk: they are generated on the fly from every `*.stories.js` file by the `web-test-runner/visual-tests/story-file-to-visual-tests-file-plugin.js` plugin.
They rely on a dedicated Web Test Runner config (`web-test-runner.visual-tests.config.js`) which uses `Playwright` instead of the default Chrome launcher and which splits the story files into a few `stories-group-<number>` groups so that they can be run in parallel.
The corresponding commands are `pnpm run test:visual` (compare `actual` screenshots with the `expectation` ones) and `pnpm run test:visual:update-expectation` (capture the `expectation` screenshots).

The tests are run in CI when you add the `run-visual-tests` label to a PR.
In such cases:
1. The CI checks out the base commit of your PR to create or update the `expectation` screenshots. These screenshots are the reference that will be used to determine if something has changed.
    - Note that the `expectation` is lazily updated: `expectation` screenshots are only updated if you push to the PR and the base commit has changed.
2. The CI checks out the latest commit of your PR to compare the `expectation` to the `actual` screenshots. If a change has been detected, it saves the `actual` screenshot as well as a `diff` screenshot.
3. If there are changes, the CI produces a JSON and an HTML report. The link to the HTML report is provided through an automatic comment in the PR. This comment is also automatically updated with the list of impacted components everytime something is pushed to the PR.

**Note:**
These tests need to be run on a stable environment so they are designed to be run in CI and not locally. They are also run only "on demand" and are not part of the release process.

Refer to the [Contributing - Writing Stories](👋-contributing-writing-stories--docs) docs to learn how to disable visual tests.

## How to manage accessibility tests

Most component story files are tested automatically to check for accessibility issues through Web Test Runner.
You only need to create test files if you want to test aspects of a component other than its stories.

These accessibility tests are managed directly within the story files themselves through configuration options.

There are no accessibility test files on disk: they are generated on the fly from every `*.stories.js` file by the `web-test-runner/story-file-to-a11y-tests-file-plugin.js` plugin.
This is why they are part of the default `pnpm run test` command and why their group is named after the story file (see below).

Refer to the [Contributing - Writing Stories](👋-contributing-writing-stories--docs) docs to learn how to disable a11y tests or rules.

## How to run tests on a single test file?

You may find that testing everything is too slow and too verbose for your taste, and you may want to focus on a single test file.

For behavior tests, use the Vitest commands above. For WTR accessibility suites, you have two solutions:

* use the `pnpm run test path/to/your/test-file` with the `--watch` option if you want it to run everytime you update the file or its dependencies.
* use the `pnpm run test:watch` command and press `F` to enter the `focus` mode. The test runner lists files by number and asks for the number of the file you want to focus on.

## How to run tests on a specific groups?

We have configured several test groups to help organize and run specific sets of tests:

* `unit` - Runs the remaining WTR tests under `test/` (currently the ANSI palette contrast checks).
* Individual component groups - Each `*.stories.js` file from `src/components` has an accessibility group named `a11y:${componentName}`.

Behavior tests do not use WTR groups: pass a file or directory filter to `pnpm run test:browser`.

To run tests for a specific group, use:

```bash
pnpm run test:group <group-name>
```

For example:
* Run palette contrast checks: `pnpm run test:group unit`
* Run a component's behavior tests: `pnpm run test:browser src/components/cc-picker/cc-picker.test.js`
* Run tests for a specific component story: `pnpm run test:group a11y:cc-input-date`

You can use the same logic with the `pnpm run test:watch:group` command for development.

## How to debug with Web Test Runner?

Remember that Web Test Runner runs your tests in one or several real browsers.

If you want to see the browser while it runs your tests to do some debugging:

1. use the `watch` option,
2. press `D`.

The test runner lists files by number and asks for the number of the file you want to run the test on in debug mode.

## Resources

* [Web Test Runner Documentation - Modern Web](https://modern-web.dev/docs/test-runner/overview/),
* [Testing Packages & helpers - Open WC](https://open-wc.org/docs/testing/testing-package/).
