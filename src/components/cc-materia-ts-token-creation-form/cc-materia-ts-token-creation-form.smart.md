---
kind: '🛠 Addon/<cc-materia-ts-token-creation-form>'
title: '💡 Smart'
---

# 💡 Smart `<cc-materia-ts-token-creation-form>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-materia-ts-token-creation-form--default-story"><code>&lt;cc-materia-ts-token-creation-form&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-materia-ts-token-creation-form</code>
  <tr><td><strong>Requires auth</strong> <td>Yes
</table>

The component creates an additional token for a Materia TS add-on, then shows it once so users can copy it.

## ⚙️ Params

| Name | Type | Details | Default |
| --- | --- | --- | --- |
| `apiConfig` | `ApiConfig` | API host and OAuth credentials | |
| `ownerId` | `string` | ID of the user or organisation that owns the add-on | |
| `addonId` | `string` | ID of the add-on, prefixed with `addon_` or `ts_` | |

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `POST` | `/tenants/{ownerId}/materiats/{addonId}/tokens` | N/A |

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
  <cc-materia-ts-token-creation-form token-list-href="/tokens"></cc-materia-ts-token-creation-form>
</cc-smart-container>
```
