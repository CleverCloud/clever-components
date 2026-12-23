---
kind: '🛠 Addon/<cc-materia-ts-token-list>'
title: '💡 Smart'
---

# 💡 Smart `<cc-materia-ts-token-list>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-materia-ts-token-list--default-story"><code>&lt;cc-materia-ts-token-list&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-materia-ts-token-list</code>
  <tr><td><strong>Requires auth</strong> <td>Yes
</table>

The component shows the read / write token pair Clever Cloud manages for a Materia TS add-on, and lets users change how long before they expire these tokens are renewed.

## ⚙️ Params

| Name | Type | Details | Default |
| --- | --- | --- | --- |
| `apiConfig` | `ApiConfig` | API host and OAuth credentials | |
| `ownerId` | `string` | ID of the user or organisation that owns the add-on | |
| `addonId` | `string` | ID of the add-on, prefixed with `addon_` or `ts_` | |

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `GET` | `/tenants/{ownerId}/materiats/{addonId}` | Default |
| `GET` | `/tenants/{ownerId}/materiats/{addonId}/tokens` | Default |
| `GET` | `/materiats/quotas` | Default |
| `PATCH` | `/tenants/{ownerId}/materiats/{addonId}` | N/A |

## ⬇️️ Examples

```html
<cc-smart-container context='{
  "apiConfig": {
    "API_HOST": "https://api.clever-cloud.com",
    "API_OAUTH_TOKEN": "",
    "API_OAUTH_TOKEN_SECRET": "",
    "OAUTH_CONSUMER_KEY": "",
    "OAUTH_CONSUMER_SECRET": ""
  },
  "ownerId": "orga_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX",
  "addonId": "addon_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
}'>
  <cc-materia-ts-token-list></cc-materia-ts-token-list>
</cc-smart-container>
```
