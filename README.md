# [Pre-Existing Condition](https://afeld.me/pre-existing-condition/)

Random code used in/around the production.

## Chart

A D3 chart of health insurance coverage in NYC, written in TypeScript and built with [Vite](https://vite.dev/).

1. Install dependencies.

   ```sh
   npm install
   ```

1. Start the development server.

   ```sh
   npm run dev
   ```

To type-check and build into `dist/`, run `npm run build`, then `npm run preview` to serve the result.

## Analysis

Create a `.env` file with an [X bearer token](https://docs.x.com/make-your-first-request).

## Exporting media

Note to self: To export media from Apple Photos (rehearsal videos, etc.), run the following [in the OSX built-in Terminal.](https://github.com/RhetTbull/osxphotos/issues/1539#issuecomment-4526370233). Uses [osxphoto](https://github.com/RhetTbull/osxphotos).

```sh
uvx --from git+https://github.com/RhetTbull/osxphotos osxphotos export \
   --album "Pre-Existing Condition" \
   --download-missing --skip-live --skip-original-if-edited --skip-raw \
   --edited-suffix "" \
   --filename "{created.date}_{original_name}" \
   --verbose --update --only-new \
   '/Users/afeld/Library/CloudStorage/GoogleDrive-aidan.feldman@gmail.com/My Drive/work/Aidan dance/Pre-Existing Condition/Pre-Existing Condition shared/rehearsals'
```
