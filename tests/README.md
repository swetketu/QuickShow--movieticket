# Website Tests

These tests use Node's built-in test runner, so no extra testing packages are required.

## What They Cover

- `live-api.test.mjs`
  - checks the backend health endpoint
  - verifies `/api/show/all` returns the expected JSON shape
  - verifies `/api/show/now-playing` returns live movie data
  - verifies `/api/show/:movieId` when at least one saved show exists

- `frontend-build.test.mjs`
  - verifies the Vite client builds successfully

## Before Running

1. Start the backend server on `http://localhost:3000`
2. Make sure the backend `.env` values are present
3. Optionally add at least one show from `/admin/add-shows` if you want the movie-details test to run instead of skip

## Run

```powershell
npm run test:website
```

## Optional Custom Backend URL

```powershell
$env:TEST_BASE_URL="http://localhost:3000"
npm run test:website
```
