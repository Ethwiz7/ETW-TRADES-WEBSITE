# Firebase rules

Security rules for the `etw-trades` Firebase project. They decide who can read and write content. The site's config values in `.env` are public and don't control access.

- `firestore.rules`: anyone can read published content. Only a signed-in admin can change it. Visitors can create a newsletter sign-up or a mentorship application, but can't read them back.
- `storage.rules`: PDFs in the free library (`edu-library/`) can be downloaded by anyone and uploaded only by a signed-in admin, up to 30 MB.
- `cors.json`: lets the admin upload PDFs from the site's domains.

Images (covers, thumbnails, logos, promotion cards) are uploaded to Cloudinary with the unsigned preset in `.env`, not to Firebase Storage.

## Admin accounts

Anyone with an account under Firebase Console → Authentication → Users can sign in at `/admin`. Add or remove admins there. The site has no sign-up page.

## Deploying the rules

```bash
npm install -g firebase-tools
firebase login
cd firebase
firebase use etw-trades
firebase deploy --only firestore:rules,storage
gsutil cors set cors.json gs://etw-trades.firebasestorage.app
```

A deploy replaces the live rules with these files. If you've edited rules in the Firebase console, copy those changes in here first.
