# Phase 2.6 — editorial data boundary

Eight existing datasets are exposed through typed static adapters. Six unprotected consumers use the boundary; protected components retain direct imports. Existing build-time validation remains authoritative. Type assertions describe validated JSON; they are not runtime checks. No dependency, content, route, styling or baseline changes. Dedicated strict compiler checking is now a CI gate using pinned TypeScript 5.9.3 via npm exec, without modifying application dependencies. Negative compile-time tests cover invalid positions, scores, categories, mutation and nullable kickoff. JSON assertions still rely on the existing runtime validator.

Tuple adapters validate score and coordinate pairs at runtime and preserve values and ordering. Fixture and honour records are shallow copied only to attach validated score tuples. No unchecked tuple casts.

Node 22.16 CI explicitly enables native TypeScript stripping for the existing unit test command. All test files and assertions remain enabled; the independent strict compiler gate remains mandatory.
