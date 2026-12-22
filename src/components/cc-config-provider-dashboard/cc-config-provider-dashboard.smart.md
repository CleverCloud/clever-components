---
kind: '🛠 Addon/<cc-config-provider-dashboard>'
title: '💡 Smart'
---
# 💡 Smart `<cc-config-provider-dashboard>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-config-provider-dashboard--default-story"><code>&lt;cc-config-provider-dashboard&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-config-provider-dashboard</code>
  <tr><td><strong>Requires auth</strong> <td>Yes
</table>

This smart component handles the header, environment variables form, and administration blocks. Place add-on notices in the `notices` slot.

The component exposes a read-only `hasUnsavedModifications` property. Use it to warn users before they leave the page with unsaved variables.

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

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}` | Default |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | Default |
| `GET` | `/v4/products/zones/${zoneName}` | Default |
| `GET` | `/v4/addon-providers/config-provider/addons/${realAddonId}/env` | Default |
| `PUT` | `/v2/organisations/${ownerId}/addons/${addonId}` | N/A |
| `PUT` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | N/A |
| `PUT` | `/v4/addon-providers/config-provider/addons/${realAddonId}/env` | N/A |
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
    "addonId": "addon_XXX"
}'>
  <cc-config-provider-dashboard></cc-config-provider-dashboard>
</cc-smart-container>
```
