# GraphQL Users Demo

A very small React + Node app that shows how GraphQL API calls work. There is no database: the data lives in memory and resets when the server restarts.

The page shows every call it makes (query, variables and response), and ends with copy-paste steps for adding GraphQL to your own app.

## Run it

Needs Node 22.15 or newer.

```bash
npm install
npm run dev
```

- App: http://localhost:5173
- GraphiQL playground: http://localhost:4000/graphql (loads its editor from unpkg.com, so it needs internet access)

To run it the way you would on a server (one process on port 4000, or `$PORT`):

```bash
npm run build
npm start
```

## Where to look

| File | What it teaches |
| --- | --- |
| `server/schema.js` | Types, queries, mutations and resolvers |
| `server/data.js` | The in-memory data |
| `server/index.js` | Serving GraphQL on a single `/graphql` URL |
| `client/src/graphql.js` | Calling GraphQL with plain `fetch` |
| `client/src/queries.js` | Every query and mutation the app sends |
| `client/src/App.jsx` | Using the results in React |

## A GraphQL call is just a POST

```bash
curl http://localhost:4000/graphql \
  -H 'Content-Type: application/json' \
  -d '{"query":"query GetUser($id: ID!) { user(id: $id) { firstName company { name } } }","variables":{"id":"23"}}'
```

```json
{ "data": { "user": { "firstName": "Pavan", "company": { "name": "Apple" } } } }
```

## Before you put it on a public URL

Everyone shares the same in-memory data, so visitors see each other's changes. There is no login, rate limit or query depth limit. Add those before reusing this server for anything real.
