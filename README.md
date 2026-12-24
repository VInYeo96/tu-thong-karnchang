# Tu Thong Karnchang Co., Ltd.

Open [index.html](index.html) directly in Google Chrome. Choose EN or ไทย in the header. To open the Thai version directly, append `?lang=th` to the URL.

Search the equipment catalogue and add tools to a retail or wholesale quote list.

## Demo scope

This is an offline sample for review. The company contact details and overall price range of ฿500–฿100,000 come from the brief. Branding, AI-generated imagery, product names, options, descriptions and individual prices are examples for approval.

Choose products and quantities, then open the quote list and select retail or wholesale. The estimated total uses sample retail prices. Downloading the enquiry creates a local UTF-8 text file. It sends nothing. Reloading clears the enquiry. Phone and email links open external apps on compatible devices.

## Editing and delivery

- [index.html](index.html) contains the homepage, English and Thai headings, contact links and footer.
- [assets/catalog.js](assets/catalog.js) contains the product catalogue and company data used in the dialogs. Edit the contact details in both this file and the homepage. Keep the object valid JSON after the assignment.
- [assets/brand.css](assets/brand.css) controls the storefront design. [assets/shop.css](assets/shop.css) and [assets/shop.js](assets/shop.js) provide the catalogue, dialogs and responsive layouts.
- The cover and numbered product photographs are WebP files under [assets](assets/). Product IDs correspond to photo filenames. Locally hosted fonts were obtained via Fontsource and are distributed with their licenses under [assets/fonts](assets/fonts/).
- Run `python3 build.py` for a standalone HTML in the dist directory. The optional first argument sets a different output path. The builder uses only the Python standard library.

For static hosting, publish the homepage and its assets directory together. All paths are relative. No build command, server-side runtime, analytics, customer database or payment integration is needed for the demo. Confirm the registered business information, translations, brand artwork, inventory, pricing and order workflow before a public launch.

## GitHub Pages

[English](https://tuthong.shop/) · [ไทย](https://tuthong.shop/?lang=th)

The [Pages workflow](.github/workflows/pages.yml) checks both languages on pushes to main and publishes only index.html and assets. The custom domain is configured in the repository’s Pages settings. The offline exporter runs separately.
