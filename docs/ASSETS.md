# Asset provenance

All app assets are bundled. The app sends no profile information to any image provider. Download URLs below identify public source content; no cookies or authenticated browser sessions were used.

| Asset | Source / notes |
| --- | --- |
| `salad.jpg` | [Meta course API Greek salad](https://github.com/Meta-Mobile-Developer-PC/Working-With-Data-API/blob/main/images/greekSalad.jpg), blob `b20193a2fbb65e58786c7f2d93f04a70f6198ac9` |
| `bruschetta.jpg` | [Meta course API bruschetta](https://github.com/Meta-Mobile-Developer-PC/Working-With-Data-API/blob/main/images/bruschetta.jpg), blob `d80549aa492fa531ef19e1c37959dd0f72cd0f6f` |
| `pasta.jpg` | [Meta course API pasta](https://github.com/Meta-Mobile-Developer-PC/Working-With-Data-API/blob/main/images/pasta.jpg), blob `8196bc3a0ad11fe2346f0af80702e26ca4b9ac81` |
| `fish.jpg` | Representative cooked-fish photograph: [Unsplash source](https://images.unsplash.com/photo-1467003909585-2f8a72700288), resized/cropped locally |
| `lemon.jpg` | Representative cake photograph: [Unsplash source](https://images.unsplash.com/photo-1519869325930-281384150729), resized/cropped locally; illustrates the dessert category, not an exact photographed recipe |
| `lemonade.jpg` | Original vector lemonade illustration rendered locally by `scripts/build-assets.cjs` |
| `logo.svg`, `logo.png`, `icon.png` | Original educational lemon/wordmark recreation, rendered locally; not an official supplied brand master |
| Wireframe SVG/JPG | Original grayscale design authored in Figma and exported from the same board; SVG keeps editable text |
| Screenshots | Captured from this app by Playwright with fictional `example.com` profile data |

The course upstream fish and lemon dessert files were inspected and found to contain entirely black pixels; they are not included. Downloads were decoded as images and optimized to a maximum 640-pixel square, with metadata stripped by the image pipeline. Earlier unused sample downloads are excluded from the deliverable.

Course images are used as educational sample assets from Meta's course repository. That repository does not establish a blanket commercial image license here. Copyright remains with the relevant image owners; the MIT source-code license does not relicense photographs or branding. Review source rights or replace these images before commercial redistribution. Unsplash photographs remain subject to the [Unsplash license](https://unsplash.com/license); the original photographer identity was not independently verified.

Karla and Markazi Text are bundled by the official Expo Google Fonts packages. Their SIL Open Font License texts are in each installed package's `LICENSE_FONT`; copies are included under `docs/licenses`. Feather icons are distributed through Expo Vector Icons and retain their upstream license. Package license texts remain in the installed dependencies.

No generative-image service or paid Figma AI generation was used. The Figma board consists of editable text, frames and component instances, not raster screenshots.
