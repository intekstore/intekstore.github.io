<p align="center"><img src="assets/poster.png" alt="intekstore"></p>

# intekstore

Android apps, grouped by what they help you do. **[Visit the store](https://intekstore.github.io/)**

| | App | Category |
|---|---|---|
| <img src="https://intekstore.github.io/authenticator/assets/icon-512.png" width="40" alt=""> | [Authenticator](https://intekstore.github.io/authenticator/) | Security |
| <img src="https://intekstore.github.io/notes/images/icon.png" width="40" alt=""> | [Notes](https://intekstore.github.io/notes/) | Productivity |
| <img src="https://intekstore.github.io/inventory/docs/images/icon.png" width="40" alt=""> | [Stock Manager](https://intekstore.github.io/inventory/) | Business |

The website lists new apps automatically. This table is updated by hand.

## How it works

- `assets/site.js` and `assets/site.css` give every app site the same design.
- Each app repository holds its own `app.json`.
- Downloads and version notes come from GitHub Releases. Only the latest version can be downloaded from the site.

## Add a new app

1. Copy `index.html`, `privacy.html`, `terms.html` and `app.json` from an app repository.
2. Change `data-repo` and the title in the HTML files, then edit `app.json`: name, category, tagline, icon, features, screenshots and privacy.
3. Turn on GitHub Pages.
4. Publish a release with the APK attached.

Categories: Security, Productivity, Business, Tools, Games, Themes, Other. Feature icons are [Font Awesome](https://fontawesome.com/search?o=r&m=free&s=solid) names.

## Support

[inteksoft@proton.me](mailto:inteksoft@proton.me)
