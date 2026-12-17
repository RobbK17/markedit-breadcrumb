# markedit-breadcrumb

A heading path across the top of [MarkEdit](https://github.com/MarkEdit-app/MarkEdit). It shows where the caret is in the document, such as `Notes / Draft / Open questions`, and updates as you move. Click a segment to jump to that heading.

The strip hides when the caret is above the first heading. **Extensions → Heading Breadcrumb** hides it. In the extension list, place it after the column ruler so the path sits underneath the ruler.

## Install

In MarkEdit, open **Extensions → Actions → Install from URL…** and paste:

```
https://github.com/RobbK17/markedit-breadcrumb/releases/download/v0.1.0/markedit-breadcrumb.js
```

Restart MarkEdit when it asks. To install by hand, save that file as:

```
~/Library/Containers/app.cyan.markedit/Data/Documents/scripts/markedit-breadcrumb.js
```

## Build

```bash
npm install
npm test
npm run build
```

The build copies `dist/markedit-breadcrumb.js` to:

```
~/Library/Containers/app.cyan.markedit/Data/Documents/scripts/
```

Quit MarkEdit and open it again. `npm run build:check` builds without copying.
