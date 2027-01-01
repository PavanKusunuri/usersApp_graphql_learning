import { useEffect, useRef, useState } from 'react';
import CodeGuide from './CodeGuide.jsx';
import Inspector from './Inspector.jsx';
import { graphqlRequest } from './graphql.js';
import {
  ADD_USER,
  BROKEN_QUERY,
  DELETE_USER,
  GET_COMPANIES,
  GET_USER,
  RESET_DATA,
  UPDATE_USER,
  getUsersQuery,
} from './queries.js';

const FIELD_LABELS = {
  firstName: 'firstName',
  age: 'age',
  companyName: 'company.name',
  companyDescription: 'company.description',
};

export default function App() {
  const [fields, setFields] = useState({
    firstName: true,
    age: true,
    companyName: true,
    companyDescription: false,
  });
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [calls, setCalls] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const callCount = useRef(0);
  const listRequest = useRef(0);
  const started = useRef(false);

  // graphqlRequest() does the real work. This wrapper only records each call
  // so the "Behind the scenes" panel can show it.
  async function run(query, variables = {}, { show = true } = {}) {
    const start = performance.now();
    let response;
    try {
      const data = await graphqlRequest(query, variables);
      response = { data };
      return data;
    } catch (err) {
      response = { errors: err.errors ?? [{ message: err.message }] };
      throw err;
    } finally {
      callCount.current += 1;
      const call = {
        id: callCount.current,
        query,
        variables,
        response,
        ms: Math.round(performance.now() - start),
      };
      setCalls((previous) => [call, ...previous].slice(0, 8));
      if (show) setActiveId(call.id);
    }
  }

  // Runs an action and shows any GraphQL error on the page.
  async function attempt(action) {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadUsers(wanted = fields, options) {
    const requestNumber = ++listRequest.current;
    const data = await run(getUsersQuery(wanted), {}, options);
    // Ignore an old answer that arrives after a newer one.
    if (requestNumber === listRequest.current) setUsers(data.users);
  }

  async function loadUser(id, options) {
    const data = await run(GET_USER, { id }, options);
    setSelected(data.user);
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    attempt(async () => {
      const data = await run(GET_COMPANIES);
      setCompanies(data.companies);
      await loadUsers();
    });
  }, []);

  function toggleField(key) {
    const next = { ...fields, [key]: !fields[key] };
    setFields(next);
    attempt(() => loadUsers(next));
  }

  // After a mutation, fetch again so the screen matches the server.
  // { show: false } keeps the mutation selected in the panel.
  async function refresh(selectedId) {
    await loadUsers(fields, { show: false });
    if (selectedId) await loadUser(selectedId, { show: false });
  }

  function addUser(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { firstName, age, companyId } = Object.fromEntries(new FormData(form));
    attempt(async () => {
      await run(ADD_USER, { firstName, age: Number(age), companyId });
      form.reset();
      await refresh(selected?.id);
    });
  }

  function updateUser(event) {
    event.preventDefault();
    const { firstName, age } = Object.fromEntries(new FormData(event.currentTarget));
    attempt(async () => {
      await run(UPDATE_USER, { id: selected.id, firstName, age: Number(age) });
      await refresh(selected.id);
    });
  }

  function deleteUser(id) {
    attempt(async () => {
      await run(DELETE_USER, { id });
      if (selected?.id === id) setSelected(null);
      await refresh(selected?.id === id ? null : selected?.id);
    });
  }

  function resetData() {
    attempt(async () => {
      await run(RESET_DATA);
      setSelected(null);
      await refresh();
    });
  }

  const columns = Object.keys(FIELD_LABELS).filter((key) => fields[key]);
  const cell = (user, key) => {
    if (key === 'companyName') return user.company?.name;
    if (key === 'companyDescription') return user.company?.description;
    return user[key];
  };

  return (
    <div className="page">
      <header>
        <h1>GraphQL Users Demo</h1>
        <p>
          A small React + Node app. Click around and watch every GraphQL call it makes, then copy
          the code into your own project. The demo data is kept in memory and shared by all
          visitors, so it can change or reset at any time.
        </p>
        <nav>
          <a href="#integrate">Add GraphQL to your app</a>
          <a href="/graphql" target="_blank" rel="noreferrer">
            Open the GraphiQL playground ↗
          </a>
        </nav>
      </header>

      <ul className="concepts">
        <li>
          <strong>One URL</strong>
          Every call is a POST to <code>/graphql</code>.
        </li>
        <li>
          <strong>Ask for what you need</strong>
          The response has the same shape as your query.
        </li>
        <li>
          <strong>Query and Mutation</strong>
          Queries read data. Mutations change it.
        </li>
      </ul>

      <main>
        <div className="app">
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <section>
            <h2>
              Users <span className="tag query">query</span>
            </h2>
            <fieldset>
              <legend>Fields to ask for (try unticking some)</legend>
              {Object.entries(FIELD_LABELS).map(([key, label]) => (
                <label key={key}>
                  <input type="checkbox" checked={fields[key]} onChange={() => toggleField(key)} />
                  {label}
                </label>
              ))}
            </fieldset>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>id</th>
                    {columns.map((key) => (
                      <th key={key}>{FIELD_LABELS[key]}</th>
                    ))}
                    <th aria-label="actions" />
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      {columns.map((key) => (
                        <td key={key}>{cell(user, key)}</td>
                      ))}
                      <td className="actions">
                        <button onClick={() => attempt(() => loadUser(user.id))}>View</button>
                        <button onClick={() => deleteUser(user.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="reset">
              <button onClick={resetData}>Reset data</button>
              <span className="meta">Brings back the three sample users.</span>
            </p>
          </section>

          {selected && (
            <section>
              <h2>
                {selected.firstName} <span className="tag query">query with variables</span>
              </h2>
              <p>
                Works at <strong>{selected.company.name}</strong> ({selected.company.description}).
                Team: {selected.company.users.map((u) => u.firstName).join(', ')}.
              </p>
              {/* The key resets the inputs when another user is picked. */}
              <form key={selected.id} onSubmit={updateUser}>
                <input name="firstName" aria-label="First name" defaultValue={selected.firstName} required maxLength={30} />
                <input name="age" aria-label="Age" type="number" defaultValue={selected.age} required min={0} max={120} />
                <button>Save (mutation)</button>
              </form>
            </section>
          )}

          <section>
            <h2>
              Add a user <span className="tag mutation">mutation</span>
            </h2>
            <form onSubmit={addUser}>
              <input name="firstName" aria-label="First name" placeholder="First name" required maxLength={30} />
              <input name="age" aria-label="Age" type="number" placeholder="Age" required min={0} max={120} />
              <select name="companyId" aria-label="Company" required>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
              <button>Add user</button>
            </form>
          </section>

          <section>
            <h2>What does an error look like?</h2>
            <p>Ask for a field that is not in the schema and see what the server sends back.</p>
            <button onClick={() => attempt(() => run(BROKEN_QUERY))}>Send a broken query</button>
          </section>
        </div>

        <Inspector calls={calls} activeId={activeId} onSelect={setActiveId} />
      </main>

      <CodeGuide />
    </div>
  );
}
