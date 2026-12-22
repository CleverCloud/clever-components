---
kind: '🛠 Addon/<cc-elasticsearch-dashboard>'
title: '💡 Smart'
---
# 💡 Smart `<cc-elasticsearch-dashboard>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-elasticsearch-dashboard--default-story"><code>&lt;cc-elasticsearch-dashboard&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-elasticsearch-dashboard</code>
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
| `appOverviewUrlPattern` | `string` | Application overview URL pattern. `:id` is replaced by the application ID. | |
| `logsUrlPattern` | `string` | Logs URL pattern. `:id` is replaced by the add-on ID. | |
| `grafanaLink` | `{ base: string, console: string }` | Grafana host and fallback Console URL. | Optional |
| `productStatus` | `string` | Product maturity badge. | Optional |

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}` | Default |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | Default |
| `GET` | `/v4/products/zones/${zoneName}` | Default |
| `GET` | `/v2/providers/es-addon/${addonId}` | Default |
| `GET` | `/v4/saas/grafana/${ownerId}` | Default |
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
    "appOverviewUrlPattern": "/organisations/orga_XXX/applications/:id",
    "logsUrlPattern": "/organisations/orga_XXX/addons/elasticsearch/:id/logs"
}'>
  <cc-elasticsearch-dashboard></cc-elasticsearch-dashboard>
</cc-smart-container>
```
