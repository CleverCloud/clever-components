---
kind: '🛠 Addon/<cc-otoroshi-dashboard>'
title: '💡 Smart'
---
# 💡 Smart `<cc-otoroshi-dashboard>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-otoroshi-dashboard--default-story"><code>&lt;cc-otoroshi-dashboard&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-otoroshi-dashboard</code>
  <tr><td><strong>Requires auth</strong> <td>Yes
</table>

This smart component handles the header, information, credentials, and administration blocks. Place add-on notices in the `notices` slot.

## 👋️ Events fired

| Name | Payload | Details |
| --- | --- | --- |
| `cc-addon-was-deleted` | `{ id: string, name: string }` | The add-on was deleted. Use this event to redirect to another page. |
| `cc-addon-name-was-changed` | `{ id: string, name: string }` | The add-on name changed. |
| `cc-addon-tags-was-changed` | `{ id: string, tags: string[] }` | The add-on tags changed. |

## ⚙️ Params

| Name | Type | Details | Default |
| --- | --- | --- | --- |
| `apiConfig` | `ApiConfig` | API host and credentials. | |
| `ownerId` | `string` | Owner ID prefixed with `user_` or `orga_`. | |
| `addonId` | `string` | Add-on ID. | |
| `addonDashboardUrlPattern` | `string` | Add-on dashboard URL pattern. `:id` is replaced by the add-on ID. | |
| `appOverviewUrlPattern` | `string` | Application overview URL pattern. `:id` is replaced by the application ID. | |
| `logsUrlPattern` | `string` | Logs URL pattern. `:id` is replaced by the application ID. | |
| `scalabilityUrlPattern` | `string` | Scalability URL pattern. `:id` is replaced by the application ID. | |
| `grafanaLink` | `{ base: string, console: string }` | Grafana host and fallback Console URL. | Optional |
| `productStatus` | `string` | Product maturity badge. | Optional |

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}` | Default |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | Default |
| `GET` | `/v4/products/zones/${zoneName}` | Default |
| `GET` | `/v4/addon-providers/addon-otoroshi/addons/${realId}` | Default |
| `GET` | `/v4/addon-providers/addon-otoroshi/addons/${realId}/version/check` | Default |
| `GET` | `/v4/saas/grafana/${ownerId}` | Default |
| `POST` | `/v4/addon-providers/addon-otoroshi/addons/${realId}/reboot` | N/A |
| `POST` | `/v4/addon-providers/addon-otoroshi/addons/${realId}/rebuild` | N/A |
| `POST` | `/v4/addon-providers/addon-otoroshi/addons/${realId}/version/update` | N/A |
| `POST` | `/v4/addon-providers/addon-otoroshi/addons/${realId}/networkgroup` | N/A |
| `DELETE` | `/v4/addon-providers/addon-otoroshi/addons/${realId}/networkgroup` | N/A |
| `PUT` | `/v2/organisations/${ownerId}/addons/${addonId}` | N/A |
| `PUT` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | N/A |
| `DELETE` | `/v2/organisations/${ownerId}/addons/${addonId}` | N/A |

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
    "ownerId": "orga_XXX",
    "addonId": "addon_XXX",
    "addonDashboardUrlPattern": "/organisations/orga_XXX/addons/:id",
    "appOverviewUrlPattern": "/organisations/orga_XXX/applications/:id",
    "logsUrlPattern": "/organisations/orga_XXX/applications/:id/logs",
    "scalabilityUrlPattern": "/organisations/orga_XXX/applications/:id/settings"
}'>
  <cc-otoroshi-dashboard></cc-otoroshi-dashboard>
</cc-smart-container>
```
