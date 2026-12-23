# Firebase rules

Security rules for the `etw-trades` Firebase project. They decide who can read and write content. The site's config values in `.env` are public and don't control access.

- `firestore.rules`: anyone can read published content. Only a signed-in admin can change it. Visitors can create a newsletter sign-up or a mentorship application, but can't read them back.
- `storage.rules`: PDFs in the free library (`edu-library/`) can be downloaded by anyone and uploaded only by a signed-in admin, up to 30 MB.
- `cors.json`: lets the admin upload PDFs from the site's domains.

Images (covers, thumbnails, logos, promotion cards) are uploaded to Cloudinary with the unsigned preset in `.env`, not to Firebase Storage.

## Admin accounts

Anyone with an account under Firebase Console → Authentication → Users can sign in at `/admin`. Add or remove admins there. The site has no sign-up page.

## Publishing the rules

The files here are the master copies. When a change to `firestore.rules` reaches `main`, the **Firebase rules** job (Actions tab) publishes it, using the same `FIREBASE_SERVICE_ACCOUNT` secret as the market news. Nothing has to be pasted in the Firebase console.

- It publishes only when the live rules are a version from this repository. If someone edited them in the console, the run fails and nothing changes: copy that edit in here first.
- It refuses a file without the final block-everything rule, or one that lets anyone change data. If Firebase rejects a file, the old rules stay live.
- To compare at any time, open Actions › Firebase rules › Run workflow. Ticking "Publish" there replaces whatever is live.
- `storage.rules` is not published: Cloud Storage needs a paid Firebase plan and this project is on the free one. If that changes, publish it in the console or add it to the job.
- To undo a change, revert it in GitHub; the earlier rules are published again.

`cors.json` is set separately: `gsutil cors set cors.json gs://etw-trades.firebasestorage.app`
