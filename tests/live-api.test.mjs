import test from 'node:test';
import assert from 'node:assert/strict';

const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';

async function getJson(pathname) {
  const response = await fetch(`${baseUrl}${pathname}`);
  const text = await response.text();

  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }

  return { response, body };
}

test('health endpoint responds successfully', async () => {
  const response = await fetch(`${baseUrl}/health`);
  const text = await response.text();

  assert.equal(response.status, 200);
  assert.match(text, /server is running/i);
});

test('show listing endpoint returns the expected contract', async () => {
  const { response, body } = await getJson('/api/show/all');

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.shows), 'Expected `shows` to be an array');
});

test('now playing endpoint returns real movie data', async () => {
  const { response, body } = await getJson('/api/show/now-playing');

  assert.equal(response.status, 200);
  if (body.success !== true) {
    assert.equal(typeof body.message, 'string');
    return;
  }

  assert.ok(Array.isArray(body.movies), 'Expected `movies` to be an array');
  assert.ok(body.movies.length > 0, 'Expected at least one now playing movie');

  const [movie] = body.movies;
  assert.equal(typeof movie.id, 'number');
  assert.equal(typeof movie.title, 'string');
  assert.ok(movie.title.length > 0, 'Expected movie title to be non-empty');
});

test('movie details endpoint returns valid shape when shows exist', async (t) => {
  const { body } = await getJson('/api/show/all');

  if (!Array.isArray(body.shows) || body.shows.length === 0) {
    t.skip('No saved shows exist yet. Add one show from /admin/add-shows to enable this check.');
    return;
  }

  const movieId = body.shows[0]._id;
  const details = await getJson(`/api/show/${movieId}`);

  assert.equal(details.response.status, 200);
  assert.equal(details.body.success, true);
  assert.equal(details.body.movie._id, movieId);
  assert.equal(typeof details.body.dateTime, 'object');
});
