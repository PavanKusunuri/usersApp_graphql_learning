import { useState } from 'react';
// "?raw" imports a file as text, so this page shows the code that is really running.
import dataSource from '../../server/data.js?raw';
import schemaSource from '../../server/schema.js?raw';
import clientSource from './graphql.js?raw';

const SERVER_SOURCE = `import { createServer } from 'node:http';
import { createYoga } from 'graphql-yoga';
import { schema } from './schema.js';

createServer(createYoga({ schema })).listen(4000);
// API and playground: http://localhost:4000/graphql
`;

const COMPONENT_SOURCE = `import { useEffect, useState } from 'react';
import { graphqlRequest } from './graphql.js';

export default function UserList() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    graphqlRequest('query { users { id firstName } }')
      .then((data) => setUsers(data.users))
      .catch(console.error);
  }, []);

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.firstName}</li>
      ))}
    </ul>
  );
}
`;

function Code({ file, source }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(source);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <details>
      <summary>{file}</summary>
      <button className="copy" onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre>{source}</pre>
    </details>
  );
}

export default function CodeGuide() {
  return (
    <section id="integrate" className="guide">
      <h2>Add GraphQL to your app</h2>
      <ol>
        <li>
          <h3>Install the server packages</h3>
          <p>
            Needs Node 22.15 or newer. Add <code>"type": "module"</code> to your{' '}
            <code>package.json</code>.
          </p>
          <pre>npm install graphql graphql-yoga</pre>
        </li>
        <li>
          <h3>Describe your data and write resolvers</h3>
          <p>The schema says what can be asked. Resolvers say where the answers come from.</p>
          <Code file="data.js" source={dataSource} />
          <Code file="schema.js" source={schemaSource} />
        </li>
        <li>
          <h3>Start the server</h3>
          <Code file="server.js" source={SERVER_SOURCE} />
          <pre>node server.js</pre>
        </li>
        <li>
          <h3>Call it from React</h3>
          <p>
            A plain <code>fetch</code> is enough. If your React app runs on another port, set{' '}
            <code>GRAPHQL_URL</code> to <code>http://localhost:4000/graphql</code>. Libraries such as
            Apollo Client or urql add caching once your app grows.
          </p>
          <Code file="graphql.js" source={clientSource} />
          <Code file="UserList.jsx" source={COMPONENT_SOURCE} />
        </li>
      </ol>
    </section>
  );
}
