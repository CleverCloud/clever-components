---
kind: '🛠 Addon/<cc-communications-dashboard>'
title: '💡 Smart'
---
# 💡 Smart `<cc-communications-dashboard>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-communications-dashboard--default-story"><code>&lt;cc-communications-dashboard&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-communications-dashboard</code>
  <tr><td><strong>Requires auth</strong> <td>Yes
</table>

This smart component handles the header, information, credentials, channels, and administration blocks. Place add-on notices in the `notices` slot.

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
| `productStatus` | `string` | Product maturity badge. | Optional |

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}` | Default |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | Default |
| `GET` | `/v4/products/zones/${zoneName}` | Default |
| `GET` | `/tenants/${ownerId}/communications/${realId}` | Default |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}/env` | Default |
| `PUT` | `/v2/organisations/${ownerId}/addons/${addonId}` | N/A |
| `PUT` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | N/A |
| `DELETE` | `/v2/organisations/${ownerId}/addons/${addonId}` | N/A |

## ⚠️ Warnings!

* The `/tenants/${ownerId}/communications/${realId}` route has no command in `@clevercloud/client` yet: the smart component uses a minimal local one (`cc-communications-dashboard.commands.js`).
* The token is not part of the communication response. It is read from the `COMMUNICATION_TOKEN` environment variable of the add-on, only when the response says a token was issued (`tokenIssued`). When there is no token, the row is omitted.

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
  <cc-communications-dashboard></cc-communications-dashboard>
</cc-smart-container>
```
