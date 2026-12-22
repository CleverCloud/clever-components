---
kind: '🛠 Addon/<cc-keycloak-dashboard>'
title: '💡 Smart'
---
# 💡 Smart `<cc-keycloak-dashboard>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-keycloak-dashboard--default-story"><code>&lt;cc-keycloak-dashboard&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-keycloak-dashboard</code>
  <tr><td><strong>Requires auth</strong> <td>Yes
</table>

This smart component handles the whole dashboard.
You don't need the smart components of `<cc-addon-header>`, `<cc-addon-info>`, `<cc-addon-credentials>` and `<cc-addon-admin>`.

## 👋️ Events fired

| Name                        | Payload                          | Details                                                                                               |
|-----------------------------|----------------------------------|-------------------------------------------------------------------------------------------------------|
| `cc-addon-was-deleted`      | `{ id: string, name: string }`   | Fired when the add-on has been deleted successfully.<br/>Should be used to redirect to another page   |
| `cc-addon-name-was-changed` | `{ id: string, name: string }`   | Fired when the add-on name has been updated successfully                                              |
| `cc-addon-tags-was-changed` | `{ id: string, tags: string[] }` | Fired when the add-on tags have been updated successfully                                             |

## ⚙️ Params

| Name                       | Type          | Details                                                                                    | Default  |
|----------------------------|---------------|--------------------------------------------------------------------------------------------|----------|
| `apiConfig`                | `ApiConfig`   | Object with API configuration (target host, tokens...)                                     |          |
| `ownerId`                  | `string`      | UUID prefixed with `user_` or `orga_`                                                      |          |
| `addonId`                  | `string`      | ID of the add-on                                                                           |          |
| `addonDashboardUrlPattern` | `string`      | Pattern for the add-on dashboard URL (`:id` is replaced by the add-on ID)                  |          |
| `appOverviewUrlPattern`    | `string`      | Pattern for the application overview URL (`:id` is replaced by the application ID)         |          |
| `logsUrlPattern`           | `string`      | Pattern for the logs URL (`:id` is replaced by the application ID)                         |          |
| `grafanaLink`              | `GrafanaLink` | Grafana configuration object (may be disabled in some environments)                        | Optional |
| `productStatus`            | `string`      | Maturity status of the product                                                             | Optional |

```ts
interface ApiConfig {
  API_HOST: string;
  API_OAUTH_TOKEN: string;
  API_OAUTH_TOKEN_SECRET: string;
  OAUTH_CONSUMER_KEY: string;
  OAUTH_CONSUMER_SECRET: string;
}

interface GrafanaLink {
  // Base used to build the URL leading to Grafana services, usually the Grafana host name
  base: string;
  // Console route leading to the Grafana org page where users may enable / disable Grafana
  console: string;
}
```

## 🌐 API endpoints

| Method   | URL                                                                  | Cache?  |
|----------|----------------------------------------------------------------------|---------|
| `GET`    | `/v2/organisations/${ownerId}/addons/${addonId}`                     | Default |
| `GET`    | `/v2/organisations/${ownerId}/addons/${addonId}/tags`                | Default |
| `GET`    | `/v4/products/zones/${zoneName}`                                     | Default |
| `GET`    | `/v4/addon-providers/addon-keycloak/addons/${realId}`                | Default |
| `GET`    | `/v4/addon-providers/addon-keycloak/addons/${realId}/version/check`  | Default |
| `GET`    | `/v4/saas/grafana/${ownerId}`                                        | Default |
| `POST`   | `/v4/addon-providers/addon-keycloak/addons/${realId}/reboot`         | N/A     |
| `POST`   | `/v4/addon-providers/addon-keycloak/addons/${realId}/rebuild`        | N/A     |
| `POST`   | `/v4/addon-providers/addon-keycloak/addons/${realId}/version/update` | N/A     |
| `POST`   | `/v4/addon-providers/addon-keycloak/addons/${realId}/networkgroup`   | N/A     |
| `DELETE` | `/v4/addon-providers/addon-keycloak/addons/${realId}/networkgroup`   | N/A     |
| `PUT`    | `/v2/organisations/${ownerId}/addons/${addonId}`                     | N/A     |
| `PUT`    | `/v2/organisations/${ownerId}/addons/${addonId}/tags`                | N/A     |
| `DELETE` | `/v2/organisations/${ownerId}/addons/${addonId}`                     | N/A     |

## ⬇️️ Examples

```html
<cc-smart-container context='{
    "apiConfig": {
      "API_HOST": "",
      "API_OAUTH_TOKEN": "",
      "API_OAUTH_TOKEN_SECRET": "",
      "OAUTH_CONSUMER_KEY": "",
      "OAUTH_CONSUMER_SECRET": ""
    },
    "ownerId": "",
    "addonId": "",
    "addonDashboardUrlPattern": "/organisations/orga_XXX/addons/:id",
    "appOverviewUrlPattern": "/organisations/orga_XXX/applications/:id",
    "logsUrlPattern": "/organisations/orga_XXX/applications/:id/logs",
    "grafanaLink": {
      "base": "https://grafana.example.com",
      "console": "https://console.example.com/grafana"
    },
    "productStatus": ""
}'>
  <cc-keycloak-dashboard></cc-keycloak-dashboard>
</cc-smart-container>
```
