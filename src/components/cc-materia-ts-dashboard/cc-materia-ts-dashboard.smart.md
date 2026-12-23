---
kind: '🛠 Addon/<cc-materia-ts-dashboard>'
title: '💡 Smart'
---
# 💡 Smart `<cc-materia-ts-dashboard>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-materia-ts-dashboard--default-story"><code>&lt;cc-materia-ts-dashboard&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-materia-ts-dashboard</code>
  <tr><td><strong>Requires auth</strong> <td>Yes
</table>

This smart component handles the header, information, endpoints and administration blocks, and updates the quotas. Place add-on notices in the `notices` slot.

If the usage cannot be loaded, the quotas are displayed without it. If the quota bounds cannot be loaded, the quotas cannot be configured.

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
| `grafanaLink` | `{ base: string, console: string }` | Grafana host and fallback Console URL. | Optional |
| `productStatus` | `string` | Product maturity badge. | Optional |

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}` | Default |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | Default |
| `GET` | `/v4/products/zones/${zoneName}` | Default |
| `GET` | `/v4/saas/grafana/${ownerId}` | Default |
| `GET` | `/tenants/${ownerId}/materiats/${realId}` | Default |
| `GET` | `/tenants/${ownerId}/materiats/${realId}/usage` | Default |
| `GET` | `/materiats/quotas` | Default |
| `PATCH` | `/tenants/${ownerId}/materiats/${realId}` | N/A |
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
    "grafanaLink": {
      "base": "https://grafana.example.com",
      "console": "https://console.example.com/grafana"
    },
    "productStatus": "Beta"
}'>
  <cc-materia-ts-dashboard></cc-materia-ts-dashboard>
</cc-smart-container>
```
