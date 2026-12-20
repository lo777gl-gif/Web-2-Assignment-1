# Assignment 1 - Songs API (pure Node.js)

- **Full name:** Nuraly Auyelkhan
- **Group:** SE-2534
- **Variant:** 7 - Songs, `/api/songs`

## Install and run

```bash
npm install     
npm start       # node src/server.js
npm run dev     # node --watch src/server.js
```

The server listens on `process.env.PORT` or on port 3000.

## Endpoints

| Method | Path | Description | curl example |
|--------|------|-------------|--------------|
| GET | `/` | API info | `curl http://localhost:3000/` |
| GET | `/api/songs` | List songs, optional `?artist=` filter | `curl "http://localhost:3000/api/songs?artist=queen"` |
| GET | `/api/songs/:id` | Get one song | `curl http://localhost:3000/api/songs/<id>` |
| POST | `/api/songs` | Create a song | `curl -X POST http://localhost:3000/api/songs -H "Content-Type: application/json" -d '{"title":"Test","artist":"Me"}'` |
| PUT | `/api/songs/:id` | Replace a song | `curl -X PUT http://localhost:3000/api/songs/<id> -H "Content-Type: application/json" -d '{"title":"New","artist":"Me"}'` |
| PATCH | `/api/songs/:id` | Update given fields | `curl -X PATCH http://localhost:3000/api/songs/<id> -H "Content-Type: application/json" -d '{"durationSec":200}'` |
| DELETE | `/api/songs/:id` | Delete a song | `curl -X DELETE http://localhost:3000/api/songs/<id>` |

Song fields: `title` (required), `artist` (required), `genre`, `durationSec` (integer > 0).
