---
kind: '🛠 Addon/<cc-cellar-dashboard>'
title: '💡 Smart'
---
# 💡 Smart `<cc-cellar-dashboard>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-cellar-dashboard--default-story"><code>&lt;cc-cellar-dashboard&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-cellar-dashboard</code>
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
| `explorerUrlPattern` | `string` | Cellar explorer URL containing `:id`. The link is hidden when it is missing. | Optional |

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}` | Default |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | Default |
| `GET` | `/v4/products/zones/${zoneName}` | Default |
| `GET` | `/v4/cellar/organisations/${ownerId}/cellar/${realId}` | Default |
| `GET` | `/v4/cellar/organisations/${ownerId}/cellar/${realId}/credentials` | Default |
| `GET` | `/v4/cellar/organisations/${ownerId}/cellar/${realId}/credentials/presigned-url` | Default |
| `POST` | `/v4/cellar/organisations/${ownerId}/cellar/${realId}/credentials/renew` | N/A |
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
    "explorerUrlPattern": "/organisations/orga_XXX/addons/:id/cellar-explorer"
}'>
  <cc-cellar-dashboard></cc-cellar-dashboard>
</cc-smart-container>
```
