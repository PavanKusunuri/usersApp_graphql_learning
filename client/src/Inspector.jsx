function describe(query) {
  const [, type = 'query', name = 'anonymous'] = query.match(/^\s*(query|mutation)\s+(\w+)/) ?? [];
  return { type, name };
}

export default function Inspector({ calls, activeId, onSelect }) {
  const call = calls.find((c) => c.id === activeId) ?? calls[0];

  return (
    <aside aria-label="Behind the scenes">
      <h2>Behind the scenes</h2>
      {!call ? (
        <p>No calls yet.</p>
      ) : (
        <>
          <ol className="calls">
            {calls.map((c) => {
              const { type, name } = describe(c.query);
              return (
                <li key={c.id}>
                  <button aria-pressed={c.id === call.id} onClick={() => onSelect(c.id)}>
                    <span className={`tag ${type}`}>{type}</span>
                    {name}
                    {c.response.errors && <span className="tag failed">error</span>}
                  </button>
                </li>
              );
            })}
          </ol>

          <p className="meta">
            POST /graphql · {call.ms} ms · {new Blob([JSON.stringify(call.response)]).size} bytes back
          </p>

          <h3>Query sent</h3>
          <pre data-testid="query">{call.query}</pre>
          <h3>Variables sent</h3>
          <pre data-testid="variables">{JSON.stringify(call.variables, null, 2)}</pre>
          <h3>Response received</h3>
          <pre data-testid="response">{JSON.stringify(call.response, null, 2)}</pre>
        </>
      )}
    </aside>
  );
}
