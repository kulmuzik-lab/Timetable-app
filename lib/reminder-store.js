const fs = require('fs');
const { get, put } = require('@vercel/blob');

const STATE_FILE = process.env.REMINDER_STATE_FILE || '/tmp/timetable-reminder-state.json';
const BLOB_PATH = 'timetable-reminder-state.json';

function blobEnabled() {
  return Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
}

async function streamToString(stream) {
  if (!stream) return '';
  if (typeof stream.text === 'function') return stream.text();
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}

async function readState() {
  if (blobEnabled()) {
    try {
      const result = await get(BLOB_PATH, { access: 'private', useCache: false });
      if (!result || result.statusCode === 404 || !result.stream) return { clients: {} };
      const text = await streamToString(result.stream);
      return text ? JSON.parse(text) : { clients: {} };
    } catch (error) {
      if (error && (error.name === 'BlobNotFoundError' || error.status === 404)) return { clients: {} };
      throw error;
    }
  }

  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch (error) {
    return { clients: {} };
  }
}

async function writeState(state) {
  const body = JSON.stringify(state);
  if (blobEnabled()) {
    await put(BLOB_PATH, body, {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 0
    });
    return;
  }
  fs.writeFileSync(STATE_FILE, body);
}

module.exports = { readState, writeState };
