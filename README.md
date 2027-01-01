# GraphQL Users Demo

A very small React + Node app that shows how GraphQL API calls work. There is no database: the data lives in memory. The **Reset data** button, or restarting the server, brings the sample users back.

The page shows every call it makes (query, variables and response), and ends with copy-paste steps for adding GraphQL to your own app.

**Live demo:** https://graphql-users-demo.vercel.app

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
| `server/yoga.js` | Serving GraphQL on a single `/graphql` URL |
| `server/depth-limit.js` | Rejecting queries that are nested too deeply |
| `server/index.js` | The Node server for your machine |
| `api/graphql.js` | The same API as a Vercel function |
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

## Deploying to Vercel

`vercel.json` builds the React app and sends `/graphql` to `api/graphql.js`. No settings or environment variables are needed.

## Public demo limits

Everyone shares the same in-memory data, so visitors see each other's changes. On Vercel the data can also reset between requests. Queries are limited to 5 levels of nesting, but there is no login or rate limit. Add those before reusing this server for anything real.
