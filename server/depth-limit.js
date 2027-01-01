import { GraphQLError, Kind } from 'graphql';

// Users and companies point at each other, so without a limit anyone could send
// users { company { users { company { users { ... } } } } }
// and make the server do a huge amount of work.
export function depthLimit(maxDepth) {
  return (context) => {
    const fragmentDepths = new Map();

    function depthOf(selectionSet) {
      let deepest = 0;
      for (const node of selectionSet?.selections ?? []) {
        let depth = 0;
        if (node.kind === Kind.FIELD) {
          // Skip __schema and friends: GraphiQL needs them to load the docs.
          if (!node.name.value.startsWith('__')) depth = 1 + depthOf(node.selectionSet);
        } else if (node.kind === Kind.INLINE_FRAGMENT) {
          depth = depthOf(node.selectionSet);
        } else {
          depth = fragmentDepth(node.name.value);
        }
        deepest = Math.max(deepest, depth);
      }
      return deepest;
    }

    // Each fragment is measured once, which also stops fragments that loop.
    function fragmentDepth(name) {
      if (!fragmentDepths.has(name)) {
        fragmentDepths.set(name, 0);
        fragmentDepths.set(name, depthOf(context.getFragment(name)?.selectionSet));
      }
      return fragmentDepths.get(name);
    }

    return {
      OperationDefinition(node) {
        if (depthOf(node.selectionSet) > maxDepth) {
          context.reportError(
            new GraphQLError(`Query is nested too deeply. The limit is ${maxDepth} levels.`, {
              nodes: node,
            }),
          );
        }
      },
    };
  };
}
