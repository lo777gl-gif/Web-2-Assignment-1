const { randomUUID } = require('node:crypto');
const { readAll, writeAll } = require('./storage');
const { validateSong } = require('./validate');
const { HttpError, sendJson, parseBody } = require('./utils');

const STUDENT = { fullName: 'Nuraly Auyelkhan', group: 'SE-2534' };
const VARIANT = 7;

const ENDPOINTS = [
  'GET /',
  'GET /api/songs',
  'GET /api/songs/:id',
  'POST /api/songs',
  'PUT /api/songs/:id',
  'PATCH /api/songs/:id',
  'DELETE /api/songs/:id',
];

async function findSong(songs, id) {
  const index = songs.findIndex((song) => song.id === id);
  if (index === -1) {
    throw new HttpError(404, 'Song not found');
  }
  return index;
}

async function parseAndValidate(req, options) {
  const body = await parseBody(req);
  const { errors, data } = validateSong(body, options);
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', { details: errors });
  }
  return data;
}

function info(req, res) {
  sendJson(res, 200, {
    fullName: STUDENT.fullName,
    group: STUDENT.group,
    variant: VARIANT,
    resource: 'songs',
    endpoints: ENDPOINTS,
  });
}

async function list(req, res, { query }) {
  let songs = await readAll();
  const artist = query.get('artist');
  if (artist !== null) {
    songs = songs.filter((song) => song.artist.toLowerCase() === artist.toLowerCase());
  }
  sendJson(res, 200, { count: songs.length, data: songs });
}

async function getOne(req, res, { params }) {
  const songs = await readAll();
  const index = await findSong(songs, params.id);
  sendJson(res, 200, { data: songs[index] });
}

async function create(req, res) {
  const data = await parseAndValidate(req);
  const now = new Date().toISOString();
  const song = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };

  const songs = await readAll();
  songs.push(song);
  await writeAll(songs);

  sendJson(res, 201, { data: song }, { Location: `/api/songs/${song.id}` });
}

async function replace(req, res, { params }) {
  const songs = await readAll();
  const index = await findSong(songs, params.id);
  const data = await parseAndValidate(req);

  const old = songs[index];
  songs[index] = { id: old.id, ...data, createdAt: old.createdAt, updatedAt: new Date().toISOString() };
  await writeAll(songs);

  sendJson(res, 200, { data: songs[index] });
}

async function update(req, res, { params }) {
  const songs = await readAll();
  const index = await findSong(songs, params.id);
  const data = await parseAndValidate(req, { partial: true });

  songs[index] = { ...songs[index], ...data, updatedAt: new Date().toISOString() };
  await writeAll(songs);

  sendJson(res, 200, { data: songs[index] });
}

async function remove(req, res, { params }) {
  const songs = await readAll();
  const index = await findSong(songs, params.id);
  songs.splice(index, 1);
  await writeAll(songs);

  res.writeHead(204);
  res.end();
}

module.exports = { info, list, getOne, create, replace, update, remove };
