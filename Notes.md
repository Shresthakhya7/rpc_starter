# Implementation Notes

## 1. Completed and Skipped

**Completed:**

- Updated the owner editor to save content in `wedding_sites.content` instead of the old `user_designs` table.
- Updated the design store to use `siteId` when saving changes.
- Updated image and gallery operations to load and save data through `wedding_sites`.
- Updated onboarding to save the initial design fields using `draft.site_id`.
- Kept image storage paths based on the site slug.

**Skipped / Not Tested:**

- Browser testing was not completed because an owner session was not available.

**Verification:**

The following commands completed successfully:

- pnpm lint
- pnpm typecheck
- pnpm test
- pnpm build

## 2. Browser Testing

If an owner session were available, I would:

- Update a design field and refresh the page to check if the change is saved.
- Upload or update an image and check if it remains after refreshing.
- Add or update a gallery image and make sure existing images are not lost.
- Open the guest `/w` page and check if the saved content and gallery images appear correctly.

## 3. Possible Risk

One possible issue is using an incorrect or missing `siteId` when saving changes. The correct site must be loaded before making updates.

Also, `gallery_images` contains multiple galleries, so updating one gallery should not affect or remove images from the others.