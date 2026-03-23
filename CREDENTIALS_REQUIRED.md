# CREDENTIALS REQUIRED

This project requires two sets of credentials. Add these to your `.env` file in the project root.

---

## 1. Appwrite

Go to: **https://cloud.appwrite.io** → Your Project → Settings

```env
VITE_APPWRITE_ENDPOINT=https://<REGION>.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=<your-project-id>
VITE_APPWRITE_PROJECT_NAME=<your-project-name>

# The Storage bucket used for 3D models, images, and videos
VITE_APPWRITE_BUCKET_ID=<your-bucket-id>
```

### Creating the bucket
1. In Appwrite Console → Storage → Create Bucket
2. Give it a name (e.g. `artifacts`)
3. Note the Bucket ID and paste it as `VITE_APPWRITE_BUCKET_ID`
4. In Permissions: add `Any` for `read` so generated media URLs work publicly (or restrict to authenticated users)

---

## 2. Firebase

Go to: **https://console.firebase.google.com** → Your Project → Project Settings → General → Your apps → Web app → SDK snippet

```env
VITE_FIREBASE_API_KEY=<your-api-key>
VITE_FIREBASE_AUTH_DOMAIN=<your-project-id>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<your-project-id>
VITE_FIREBASE_STORAGE_BUCKET=<your-project-id>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=<your-sender-id>
VITE_FIREBASE_APP_ID=<your-app-id>
```

### Firestore setup
1. Firebase Console → Firestore Database → Create database
2. Start in **test mode** (for development) then apply security rules before production
3. The collection `artifacts` will be created automatically on first upload

### Recommended Firestore Security Rules (production)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{docId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```
> **Note:** This app uses Appwrite for user authentication, not Firebase Auth. If you apply the above rules, you'll need to also add Firebase Auth or change to `allow read, write: if true;` for development.

---

## Complete `.env` example

```env
# Appwrite
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=abc123
VITE_APPWRITE_PROJECT_NAME=hl-dashboard
VITE_APPWRITE_BUCKET_ID=xyz789

# Firebase
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=my-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=my-project
VITE_FIREBASE_STORAGE_BUCKET=my-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```
