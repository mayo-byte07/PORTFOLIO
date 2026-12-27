# Piyush Singh — Portfolio

Personal portfolio website for Piyush Singh. It presents profile highlights, experience, statistics, education, selected projects, and writing.

## Run locally

This is a static HTML, CSS, and JavaScript site with no build or dependency installation required. Serve the project root with a local static web server and open `index.html`.

## Project structure

- `index.html` — homepage and site entry point
- `pages/` — blog, article, series, privacy, and credits pages
- `styles/` — shared site styles and page-specific CSS
- `scripts/` — browser interactions and the ConnLink article renderer
- `content/` — editable Markdown article sources
- `assets/images/` — profile, project, education, flag, and logo images
- `documents/` — résumé PDF
- `LICENSE` and `vercel.json` — licensing and deployment configuration

Page links use paths relative to their folders. The homepage links into `pages/`; pages link to sibling pages and use `../` for shared styles, scripts, assets, and documents.

To rebuild an article body from its Markdown source, run this from the project root:

```sh
node scripts/build-article.cjs aashray.md aashray.html
node scripts/build-article.cjs building-connlink.md connlink.html
```

## Images and other assets

Images in `assets/images/` include personal and school marks as well as logos supplied for the portfolio. Third-party marks remain the property of their respective owners. Their presence here does not imply endorsement.

## License

The original portfolio source and content are All Rights Reserved. See [LICENSE](LICENSE) for permissions and restrictions. Third-party assets may have separate rights and terms.
