import test from 'node:test';
import assert from 'node:assert/strict';
import { extractVideoId } from '../src/youtube.js';

test('extracts video id from watch URL', () => {
  assert.equal(extractVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
});

test('extracts video id from short URL', () => {
  assert.equal(extractVideoId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
});

test('returns null for invalid URL', () => {
  assert.equal(extractVideoId('https://example.com/video'), null);
});
