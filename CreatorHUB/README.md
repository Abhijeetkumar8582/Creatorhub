## CreatorHUB API

Secure Express + MongoDB API for a content creator portal with JWT auth and Google/Facebook/Firebase SSO.

### Quick start

1. Copy `.env.example` to `.env` and fill values
2. Install deps: `npm install`
3. Run dev: `npm run dev`

### Endpoints

- POST `/api/v1/auth/register` { name, email, phone, password, plan? }
- POST `/api/v1/auth/login` { email, password }
- GET  `/api/v1/auth/me` (JWT)
- POST `/api/v1/auth/logout` (JWT)
- POST `/api/v1/auth/stats/:field/increment` (JWT) where field is one of `totalActions|igTotal|musicDownloadedCount|bbLinkGeneratedCount|photoEditsCount`
- OAuth: `/api/v1/auth/google`, `/api/v1/auth/facebook`
- Firebase: POST `/api/v1/auth/firebase` { idToken }
- GET  `/api/v1/users/me` (JWT)
- PUT  `/api/v1/users/plan` (JWT)

### Notes

- Cookies set as httpOnly. Use Authorization: Bearer <token> for APIs as alternative.
- Plans stored inline on user record. Adjust schema as needed.

### Creator tools & redirector

- POST `/api/v1/tools/bblink/generate` (JWT) { youtubeUrl }
  - Response: `{ bblink: "{BASE_URL}/r?url=<encoded_youtube_link>" }`
- POST `/api/v1/tools/music/download` (JWT) { trackId }
- POST `/api/v1/tools/photo/edit` (JWT) { editType }
- POST `/api/v1/tools/ig/increment` (JWT)
- GET `/r?url=<youtube_link>` → Validates host is YouTube, then redirects to the YouTube URL

### Environment (.env)

Add these for Firebase Admin:
```
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
BASE_URL=http://localhost:4000
```

