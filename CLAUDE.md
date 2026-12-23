# Working on this repo

- Fetch `main` before starting. Changes are also made outside of Claude.
- `firebase/firestore.rules` and `firebase/storage.rules` are the master copies for the `etw-trades` Firebase
  project. Any change to who can read or write data goes into them in the same pull request as the code.
- Merging a change to `firestore.rules` to `main` publishes it (`.github/workflows/firebase-rules.yml`). Check that the run passed.
- Change rules only when the owner asks. Keep the final block-everything rule, and admin-only access to
  subscribers and mentorship applications.
- This repository is public: never commit keys, passwords, subscriber lists or live rules that differ from these.
- Merge only when the owner says so.
