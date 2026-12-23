---
kind: '🏡 Getting Started'
title: 'Smart components'
---
# What is a smart component?

Smart components are Web Components that wrap UI components to create a clear separation between API and UI logic.

While UI components focus solely on rendering and user interactions, smart components handle all the complexity of data fetching, state management, and API interactions automatically.

This architecture ensures a clean separation of concerns where smart components manage the data layer while UI components remain focused on presentation.

Smart components automatically:
- Fetch initial data when mounted,
- Handle loading and error states,
- Update the UI when data changes,
- Make API calls in response to user actions,
- Emit events for important state changes,
- Fire events that a [`cc-toaster` component](🛠-toast-cc-toaster--default-story) can react to by showing notifications about API call results.

# How to use a smart component

When using a smart component, make sure to import the smart component file (e.g- `cc-example.smart.js`) rather than the UI component file (e.g- `cc-example.js`).
This ensures you get the complete component with data fetching capabilities.

To use a smart component:

1. Wrap it in a `<cc-smart-container>` element
2. Provide the required configuration via the `context` attribute
3. The component will automatically handle data fetching and updates

`cc-smart-container` elements can be nested, in which case they will inherit the context from their parent container.
Also note that a single container may wrap multiple UI components, you don't have to add a dedicated container for each UI component.
As long as you import all the required smart components and provide all the necessary parameters in the context, everything works seamlessly.

Here's a basic example with a single component:

```html
<cc-smart-container context='{
  "apiConfig": {
    "API_HOST": "https://api.example.com",
    "API_OAUTH_TOKEN": "token",
    "API_OAUTH_TOKEN_SECRET": "secret",
    "OAUTH_CONSUMER_KEY": "key",
    "OAUTH_CONSUMER_SECRET": "secret"
  },
  "ownerId": "orga_123"
}'>
  <cc-email-list></cc-email-list>
</cc-smart-container>
```

Here's an example showing both basic usage and nested containers with context inheritance:

```html
<!-- Parent container with API config -->
<cc-smart-container context='{
  "apiConfig": {
    "API_HOST": "https://api.example.com",
    "API_OAUTH_TOKEN": "token",
    "API_OAUTH_TOKEN_SECRET": "secret",
    "OAUTH_CONSUMER_KEY": "key",
    "OAUTH_CONSUMER_SECRET": "secret"
  }
}'>
  <!-- This component uses the parent apiConfig -->
  <cc-email-list></cc-email-list>

  <!-- Nested container inherits apiConfig and adds more context -->
  <cc-smart-container context='{
    "ownerId": "orga_123",
    "appId": "app_456"
  }'>
    <!-- These components use both the inherited apiConfig and the local context -->
    <cc-domain-management></cc-domain-management>
    <cc-tcp-redirection-form></cc-tcp-redirection-form>
  </cc-smart-container>

</cc-smart-container>
```

Each smart component has its own documentation page that specifies:

- Required configuration parameters,
- API endpoints it interacts with,
- Events it emits,
- Usage examples.

You can find these details in the component's Smart documentation page, denoted by the "💡 Smart" suffix in Storybook.
For instance, check the [`cc-addon-linked-apps` smart doc page](🛠-addon-cc-addon-linked-apps-💡-smart--docs).

Most smart components require authentication via an `apiConfig` object containing API credentials.
Some of them may require additional parameters like `ownerId` or `appId` depending on their functionality.

## Migrating from `cc-addon-info`

**Breaking change:** We removed `<cc-addon-info>`, its `AddonInfoState` type and its smart modules. Remove their imports before upgrading, even if you only render the component behind a feature flag.

- If you already use an add-on dashboard with its smart component, you have nothing to change.
- **Breaking change:** If you set `infoState` yourself on `<cc-keycloak-dashboard>`, `<cc-matomo-dashboard>`, `<cc-metabase-dashboard>` or `<cc-otoroshi-dashboard>`, rename the `stateType` property of `infoState.version` to `type`. Its values (`up-to-date`, `update-available`, `requesting-update`) do not change. Import the `AddonVersionState` type from `cc-addon-version` instead of `cc-addon-info`.
- For a full overview, use the product's dashboard, such as `<cc-postgresql-dashboard>`, and follow its Smart documentation for the required context.
- For a standalone information block, render your own data in `<cc-info-list>` and `<cc-info-row>`. Use `<cc-product-feature-list>` for labeled values and `<cc-addon-version>` for version updates. The `cc-addon-version-change` event still carries the selected version string.
- For Kubernetes, replace the `cc-addon-header.smart-kubernetes.js` and `cc-addon-info.smart-kubernetes.js` imports with `@clevercloud/components/dist/cc-kubernetes-dashboard.smart.js`. Use `<cc-kubernetes-dashboard>` in place of the separate header, information block and deletion controls. Keep the same smart context. Listen for `cc-kubernetes-cluster-was-deleted` to refresh the cluster list and navigate away.
