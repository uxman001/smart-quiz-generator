export const TOPICS = [
  'JavaScript & Web',
  'Python & Algorithms',
  'Databases & SQL',
  'System Design',
  'AI & Machine Learning',
  'Cybersecurity & Networking'
];

export const DIFFICULTIES = ['easy', 'medium', 'hard'];

export const BUILTIN_QUESTIONS = [
  // ==================== 1. JavaScript & Web (12) ====================
  {
    id: 'js-01',
    topic: 'JavaScript & Web',
    difficulty: 'easy',
    question: 'Which array method returns a new array containing only elements that pass a provided test function?',
    options: ['Array.prototype.map()', 'Array.prototype.filter()', 'Array.prototype.reduce()', 'Array.prototype.forEach()'],
    correctIndex: 1,
    explanation: 'filter() creates a shallow copy of the portion of an array that passes the predicate callback. map() transforms every element, reduce() accumulates into a single value, and forEach() returns undefined.',
    tags: ['arrays', 'functional-js']
  },
  {
    id: 'js-02',
    topic: 'JavaScript & Web',
    difficulty: 'easy',
    question: 'What is the difference between `===` and `==` in JavaScript?',
    options: [
      '`===` performs type coercion before comparing; `==` does not',
      '`===` compares both value and type without coercion; `==` allows type coercion',
      '`===` can only compare numbers and strings',
      'There is no difference for primitive values'
    ],
    correctIndex: 1,
    explanation: 'Strict equality (`===`) checks both type and value and returns false if types differ (e.g., `5 === "5"` is false). Loose equality (`==`) converts operands to a common type before comparing (`5 == "5"` is true).',
    tags: ['operators', 'types']
  },
  {
    id: 'js-03',
    topic: 'JavaScript & Web',
    difficulty: 'easy',
    question: 'Which HTTP status code indicates that a new resource was successfully created on the server?',
    options: ['200 OK', '201 Created', '204 No Content', '302 Found'],
    correctIndex: 1,
    explanation: '201 Created confirms that the request succeeded and led to the creation of one or more new resources. 200 is general success, 204 returns no body, and 302 is a temporary redirect.',
    tags: ['http', 'rest']
  },
  {
    id: 'js-04',
    topic: 'JavaScript & Web',
    difficulty: 'easy',
    question: 'Which keyword declares a block-scoped variable whose binding cannot be reassigned?',
    options: ['var', 'let', 'const', 'static'],
    correctIndex: 2,
    explanation: '`const` declares a block-scoped binding that cannot be reassigned after initialization (though properties of a const object can still be mutated). `var` is function-scoped and `let` allows reassignment.',
    tags: ['variables', 'es6']
  },
  {
    id: 'js-05',
    topic: 'JavaScript & Web',
    difficulty: 'medium',
    question: 'In the JavaScript event loop, which queue executes immediately after the current call stack clears and before the next macrotask (like `setTimeout`)?',
    options: ['Callback Queue', 'Microtask Queue', 'Animation Frame Queue', 'Render Pipeline Queue'],
    correctIndex: 1,
    explanation: 'Promise `.then()` callbacks and `queueMicrotask()` go into the Microtask Queue, which is drained completely after the call stack empties and before the event loop picks up the next macrotask such as `setTimeout`.',
    tags: ['event-loop', 'async']
  },
  {
    id: 'js-06',
    topic: 'JavaScript & Web',
    difficulty: 'medium',
    question: 'What is a closure in JavaScript?',
    options: [
      'A function that terminates execution immediately on error',
      'A function bundled together with references to its surrounding lexical environment',
      'A syntax for sealing an object so properties cannot be added',
      'A method that runs automatically when a module is unloaded'
    ],
    correctIndex: 1,
    explanation: 'A closure gives an inner function continued access to variables from its outer (enclosing) lexical scope even after the outer function has returned.',
    tags: ['closures', 'scope']
  },
  {
    id: 'js-07',
    topic: 'JavaScript & Web',
    difficulty: 'medium',
    question: 'How does `Promise.allSettled(promises)` behave compared to `Promise.all(promises)`?',
    options: [
      'It rejects immediately when any promise rejects',
      'It waits for all promises to complete and returns each outcome (`fulfilled` or `rejected`)',
      'It resolves with the first promise that settles',
      'It retries rejected promises automatically'
    ],
    correctIndex: 1,
    explanation: '`Promise.allSettled()` never short-circuits on rejection; it waits for every input promise to settle and resolves to an array of `{ status, value | reason }` objects. `Promise.all()` rejects on the first failure.',
    tags: ['promises', 'async']
  },
  {
    id: 'js-08',
    topic: 'JavaScript & Web',
    difficulty: 'medium',
    question: 'What is the primary purpose of Event Delegation in the DOM?',
    options: [
      'Preventing all default browser behaviors on a page',
      'Attaching a single listener on a parent element to handle events bubbling up from multiple child elements',
      'Running DOM mutations inside a Web Worker',
      'Replacing CSS hover states with JavaScript listeners'
    ],
    correctIndex: 1,
    explanation: 'Event delegation leverages event bubbling so one event listener on an ancestor can inspect `event.target` and handle events for many (including dynamically added) child elements, reducing memory overhead.',
    tags: ['dom', 'events']
  },
  {
    id: 'js-09',
    topic: 'JavaScript & Web',
    difficulty: 'hard',
    question: 'Which HTTP response header instructs browsers whether cross-origin requests are permitted to include credentials like cookies?',
    options: [
      'Access-Control-Allow-Origin: *',
      'Access-Control-Allow-Credentials: true',
      'Content-Security-Policy: same-origin',
      'Cross-Origin-Embedder-Policy: require-corp'
    ],
    correctIndex: 1,
    explanation: 'When `credentials: "include"` is used, the server must respond with `Access-Control-Allow-Credentials: true` AND an explicit origin in `Access-Control-Allow-Origin` (wildcard `*` is forbidden with credentials).',
    tags: ['cors', 'security', 'http']
  },
  {
    id: 'js-10',
    topic: 'JavaScript & Web',
    difficulty: 'hard',
    question: 'Why does `WeakMap` only accept objects (or non-registered symbols) as keys and omit `.size` or iteration methods?',
    options: [
      'To make hashing faster by ignoring primitive types',
      'Because keys are held weakly, allowing garbage collection of unreferenced keys without observable non-determinism',
      'Because WeakMap stores values on the server rather than in memory',
      'To enforce immutability of all stored entries'
    ],
    correctIndex: 1,
    explanation: 'If `WeakMap` allowed iteration or `.size`, its output would depend on unpredictable garbage-collection timing. Weak references prevent memory leaks when associating metadata with DOM nodes or objects.',
    tags: ['memory', 'collections']
  },
  {
    id: 'js-11',
    topic: 'JavaScript & Web',
    difficulty: 'hard',
    question: 'In browser rendering, why is animating `transform` and `opacity` generally much faster than animating `top` or `width`?',
    options: [
      '`transform` and `opacity` bypass JavaScript execution altogether',
      '`transform` and `opacity` can be handled on the compositor thread without triggering Layout or Paint',
      '`top` and `width` cannot be interpolated by CSS transitions',
      'The browser caches `transform` values in localStorage'
    ],
    correctIndex: 1,
    explanation: 'Changing geometric properties like `width` or `top` forces Layout (reflow) and Paint on the CPU, whereas `transform` and `opacity` typically promote a layer and run directly on the GPU compositor.',
    tags: ['performance', 'rendering']
  },
  {
    id: 'js-12',
    topic: 'JavaScript & Web',
    difficulty: 'hard',
    question: 'What happens when you call `Object.freeze(obj)` on a nested JavaScript object?',
    options: [
      'All nested objects at every depth become immutable',
      'Only the top-level own properties are made non-writable and non-configurable; nested objects remain mutable',
      'The object is converted into a primitive string',
      'Attempting to read a property throws a TypeError'
    ],
    correctIndex: 1,
    explanation: '`Object.freeze()` performs a shallow freeze. Top-level properties cannot be added, removed, or reassigned, but objects referenced by those properties can still be mutated unless recursively frozen.',
    tags: ['immutability', 'objects']
  },

  // ==================== 2. Python & Algorithms (12) ====================
  {
    id: 'py-01',
    topic: 'Python & Algorithms',
    difficulty: 'easy',
    question: 'What is the average-case time complexity of looking up a key in a Python `dict`?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 0,
    explanation: 'Python dictionaries are implemented as hash tables, giving O(1) average-case time complexity for lookups, insertions, and deletions (and O(n) in pathological hash-collision cases).',
    tags: ['complexity', 'hash-tables']
  },
  {
    id: 'py-02',
    topic: 'Python & Algorithms',
    difficulty: 'easy',
    question: 'Which Python data type is ordered (since 3.7+), immutable, and allows duplicate elements?',
    options: ['list', 'set', 'tuple', 'dict'],
    correctIndex: 2,
    explanation: 'A `tuple` is an ordered, immutable sequence that permits duplicate elements. `list` is mutable, `set` is unordered and disallows duplicates, and `dict` stores key-value pairs with unique keys.',
    tags: ['data-structures', 'python-basics']
  },
  {
    id: 'py-03',
    topic: 'Python & Algorithms',
    difficulty: 'easy',
    question: 'Which traversal of a Binary Search Tree (BST) yields node values in non-decreasing sorted order?',
    options: ['Pre-order traversal', 'In-order traversal', 'Post-order traversal', 'Breadth-first traversal'],
    correctIndex: 1,
    explanation: 'In-order traversal visits Left subtree -> Current node -> Right subtree. Because BSTs store smaller keys left and larger keys right, in-order visits keys in sorted order.',
    tags: ['trees', 'traversal']
  },
  {
    id: 'py-04',
    topic: 'Python & Algorithms',
    difficulty: 'easy',
    question: 'What does `with open("data.txt") as f:` guarantee in Python?',
    options: [
      'The file is automatically parsed as JSON',
      'The file handle is automatically closed when exiting the block, even if an exception occurs',
      'The file is locked across all computers on the network',
      'The file contents are loaded lazily line by line in reverse order'
    ],
    correctIndex: 1,
    explanation: 'The `with` statement uses a context manager (`__enter__` / `__exit__`), ensuring deterministic cleanup and closing of the file descriptor even if an error is raised inside the block.',
    tags: ['context-managers', 'io']
  },
  {
    id: 'py-05',
    topic: 'Python & Algorithms',
    difficulty: 'medium',
    question: 'Why is `def append_item(item, bucket=[]):` considered an anti-pattern in Python?',
    options: [
      'Python lists cannot be passed as function arguments',
      'Default mutable arguments are evaluated once at function definition time and shared across calls',
      'Empty lists evaluate to True in boolean contexts',
      'It causes a SyntaxError in Python 3'
    ],
    correctIndex: 1,
    explanation: 'Default parameter values are bound once when `def` executes, not per call. Mutating `bucket` persists changes into future calls; the standard fix is `bucket=None` and `if bucket is None: bucket = []`.',
    tags: ['gotchas', 'functions']
  },
  {
    id: 'py-06',
    topic: 'Python & Algorithms',
    difficulty: 'medium',
    question: 'Which algorithm finds shortest paths from a single source in a weighted graph that may have negative edge weights (with no negative cycles)?',
    options: ['Dijkstra’s algorithm', 'Bellman-Ford algorithm', 'Breadth-First Search', 'Kruskal’s algorithm'],
    correctIndex: 1,
    explanation: 'Bellman-Ford relaxes all edges V-1 times, handling negative edge weights and detecting negative cycles. Dijkstra assumes non-negative weights, BFS assumes unweighted graphs, and Kruskal finds an MST.',
    tags: ['graphs', 'shortest-path']
  },
  {
    id: 'py-07',
    topic: 'Python & Algorithms',
    difficulty: 'medium',
    question: 'What is the key advantage of a Python generator expression `(x * x for x in range(10**7))` over a list comprehension `[x * x for x in range(10**7)]`?',
    options: [
      'Generators automatically parallelize across CPU cores',
      'Generators yield items lazily one at a time, using O(1) memory instead of materializing all elements',
      'Generators can be indexed randomly in O(1) time',
      'Generators sort items automatically'
    ],
    correctIndex: 1,
    explanation: 'A generator computes each element on demand via `next()` and discards prior state, avoiding allocating a 10-million-element list in memory.',
    tags: ['generators', 'memory']
  },
  {
    id: 'py-08',
    topic: 'Python & Algorithms',
    difficulty: 'medium',
    question: 'What is the worst-case time complexity of Merge Sort on an array of `n` elements?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
    correctIndex: 1,
    explanation: 'Merge Sort consistently splits the array in half (log n levels) and merges in O(n) per level, guaranteeing O(n log n) even in the worst case—unlike Quicksort, whose worst case is O(n²).',
    tags: ['sorting', 'complexity']
  },
  {
    id: 'py-09',
    topic: 'Python & Algorithms',
    difficulty: 'hard',
    question: 'What does Python’s Global Interpreter Lock (GIL) primarily restrict in standard CPython?',
    options: [
      'Running multiple OS processes simultaneously',
      'Executing Python bytecode across multiple threads simultaneously within a single process',
      'Performing asynchronous I/O with `asyncio`',
      'Calling C extensions like NumPy'
    ],
    correctIndex: 1,
    explanation: 'In CPython, the GIL ensures only one thread executes Python bytecode at a time per process. `multiprocessing` bypasses it with separate processes, and I/O or C extensions (like NumPy) often release the GIL.',
    tags: ['concurrency', 'cpython']
  },
  {
    id: 'py-10',
    topic: 'Python & Algorithms',
    difficulty: 'hard',
    question: 'Which technique allows solving the 0/1 Knapsack problem in pseudo-polynomial time O(n · W) instead of exponential O(2ⁿ)?',
    options: ['Greedy selection by value-to-weight ratio', 'Dynamic programming over item index and remaining capacity', 'Binary search on weights', 'Topological sort'],
    correctIndex: 1,
    explanation: '0/1 Knapsack has optimal substructure and overlapping subproblems. Tabulating `dp[i][w]` avoids recomputing identical `(index, capacity)` states. Greedy by ratio only works for Fractional Knapsack.',
    tags: ['dynamic-programming', 'algorithms']
  },
  {
    id: 'py-11',
    topic: 'Python & Algorithms',
    difficulty: 'hard',
    question: 'In Python, what is the purpose of `__slots__` on a class?',
    options: [
      'To enforce strict static type checking at compile time',
      'To replace the per-instance `__dict__` with fixed attribute storage, reducing memory overhead',
      'To make all class methods asynchronous',
      'To prevent subclasses from inheriting methods'
    ],
    correctIndex: 1,
    explanation: 'Defining `__slots__` tells Python not to allocate a dynamic `__dict__` for each instance, significantly lowering memory usage when creating millions of small objects.',
    tags: ['python-internals', 'memory']
  },
  {
    id: 'py-12',
    topic: 'Python & Algorithms',
    difficulty: 'hard',
    question: 'What is the amortized time complexity of `Find` and `Union` in a Disjoint Set Union (Union-Find) structure with both path compression and union by rank?',
    options: ['O(1) strict worst-case', 'O(α(n)) — inverse Ackermann function', 'O(log n)', 'O(√n)'],
    correctIndex: 1,
    explanation: 'Combining path compression and union by rank yields O(α(n)) amortized time per operation, where α(n) grows so slowly it is ≤ 4 for any practical input size.',
    tags: ['union-find', 'complexity']
  },

  // ==================== 3. Databases & SQL (12) ====================
  {
    id: 'db-01',
    topic: 'Databases & SQL',
    difficulty: 'easy',
    question: 'Which SQL clause filters groups *after* aggregation (`GROUP BY`), rather than individual rows before grouping?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctIndex: 1,
    explanation: '`WHERE` filters rows before grouping and cannot reference aggregate functions like `COUNT(*)`. `HAVING` filters the grouped results after aggregation.',
    tags: ['sql', 'aggregation']
  },
  {
    id: 'db-02',
    topic: 'Databases & SQL',
    difficulty: 'easy',
    question: 'What does a `LEFT JOIN` between table A and table B return?',
    options: [
      'Only rows that have matching keys in both A and B',
      'All rows from A, plus matching rows from B (with NULLs where B has no match)',
      'All rows from B, plus matching rows from A',
      'The Cartesian product of A and B'
    ],
    correctIndex: 1,
    explanation: 'A `LEFT OUTER JOIN` preserves every row from the left table (A) and fills columns from B with `NULL` when no join condition matches.',
    tags: ['sql', 'joins']
  },
  {
    id: 'db-03',
    topic: 'Databases & SQL',
    difficulty: 'easy',
    question: 'In ACID transactions, what does the "A" (Atomicity) guarantee?',
    options: [
      'Data is replicated automatically across data centers',
      'All operations in a transaction succeed together or roll back completely as a single unit',
      'Concurrent transactions never wait on locks',
      'Queries always execute in alphabetical order'
    ],
    correctIndex: 1,
    explanation: 'Atomicity means a transaction is "all or nothing": if any statement fails or the system crashes mid-transaction, partial changes are rolled back.',
    tags: ['acid', 'transactions']
  },
  {
    id: 'db-04',
    topic: 'Databases & SQL',
    difficulty: 'easy',
    question: 'What is the primary trade-off of adding many indexes to a heavily write-intensive database table?',
    options: [
      'SELECT queries become slower',
      'INSERT, UPDATE, and DELETE operations become slower and storage usage increases',
      'Foreign key constraints stop working',
      'Primary keys become nullable'
    ],
    correctIndex: 1,
    explanation: 'Indexes speed up read lookups, but every write (`INSERT`/`UPDATE`/`DELETE`) must also update each relevant index structure and consume additional disk/RAM.',
    tags: ['indexing', 'performance']
  },
  {
    id: 'db-05',
    topic: 'Databases & SQL',
    difficulty: 'medium',
    question: 'Given a composite B-Tree index on `(last_name, first_name)`, which query can efficiently use the index for a lookup?',
    options: [
      'WHERE first_name = "Alice"',
      'WHERE last_name = "Smith"',
      'WHERE UPPER(first_name) = "ALICE"',
      'WHERE first_name LIKE "%lice"'
    ],
    correctIndex: 1,
    explanation: 'B-Tree composite indexes follow the leftmost-prefix rule: queries filtering on `last_name` (or `last_name` AND `first_name`) can use the index efficiently, while filtering only on the trailing column `first_name` generally cannot.',
    tags: ['b-tree', 'indexing']
  },
  {
    id: 'db-06',
    topic: 'Databases & SQL',
    difficulty: 'medium',
    question: 'What is the "N+1 query problem" in ORM-backed applications?',
    options: [
      'Running a migration script twice on production',
      'Executing 1 query to fetch N parent records, followed by N separate queries to fetch related child records',
      'Using an auto-increment ID that starts at 0 instead of 1',
      'Storing more than N+1 columns in a single table'
    ],
    correctIndex: 1,
    explanation: 'N+1 queries happen when lazy loading triggers one extra query per parent row inside a loop. Eager loading (`JOIN` or `WHERE id IN (...)` batching) reduces N+1 queries to 1 or 2.',
    tags: ['orm', 'query-optimization']
  },
  {
    id: 'db-07',
    topic: 'Databases & SQL',
    difficulty: 'medium',
    question: 'What is the main difference between `RANK()` and `DENSE_RANK()` in SQL window functions?',
    options: [
      '`RANK()` sorts descending while `DENSE_RANK()` sorts ascending',
      'After a tie, `RANK()` leaves gaps in the numbering sequence whereas `DENSE_RANK()` does not',
      '`DENSE_RANK()` ignores `PARTITION BY` clauses',
      'They behave identically on all datasets'
    ],
    correctIndex: 1,
    explanation: 'If two rows tie for 1st place, `RANK()` assigns `1, 1, 3` (skipping 2), whereas `DENSE_RANK()` assigns `1, 1, 2` with no gaps.',
    tags: ['window-functions', 'sql']
  },
  {
    id: 'db-08',
    topic: 'Databases & SQL',
    difficulty: 'medium',
    question: 'Which normalization form specifically removes transitive dependencies of non-key attributes on the primary key?',
    options: ['First Normal Form (1NF)', 'Second Normal Form (2NF)', 'Third Normal Form (3NF)', 'Unnormalized Form (0NF)'],
    correctIndex: 2,
    explanation: '3NF requires a table to be in 2NF and have no transitive dependencies (every non-key attribute must depend directly on the key, "the key, the whole key, and nothing but the key").',
    tags: ['normalization', 'schema-design']
  },
  {
    id: 'db-09',
    topic: 'Databases & SQL',
    difficulty: 'hard',
    question: 'How does MVCC (Multi-Version Concurrency Control) in PostgreSQL allow readers and writers to operate without blocking each other?',
    options: [
      'It queues all read queries until night-time batch windows',
      'It retains multiple tuple versions with transaction visibility metadata so readers see a consistent snapshot',
      'It disables durability for read-only transactions',
      'It forces every query to use table-level exclusive locks'
    ],
    correctIndex: 1,
    explanation: 'Under MVCC, updates create new row versions tagged with transaction IDs (`xmin`/`xmax`). Readers see snapshots consistent with their transaction start without acquiring read locks that block writers.',
    tags: ['mvcc', 'concurrency']
  },
  {
    id: 'db-10',
    topic: 'Databases & SQL',
    difficulty: 'hard',
    question: 'Why do LSM-Tree storage engines (like RocksDB/Cassandra) excel at high write throughput compared to traditional B-Trees?',
    options: [
      'They store all data purely in CPU registers',
      'They buffer writes in memory (MemTable) and flush sequentially as immutable SSTables instead of random in-place disk writes',
      'They skip writing to a write-ahead log (WAL)',
      'They never require background compaction'
    ],
    correctIndex: 1,
    explanation: 'LSM-Trees turn random mutations into fast in-memory appends (MemTable + sequential WAL) and sequential SSTable flushes, trading slightly higher read amplification and compaction work for high write speed.',
    tags: ['storage-engines', 'lsm-tree']
  },
  {
    id: 'db-11',
    topic: 'Databases & SQL',
    difficulty: 'hard',
    question: 'Which isolation anomaly can still occur under `REPEATABLE READ` in standard SQL (unless prevented by snapshot/serializable extensions), involving new rows matching a `WHERE` range?',
    options: ['Dirty Read', 'Non-Repeatable Read', 'Phantom Read', 'Lost Update on primary key'],
    correctIndex: 2,
    explanation: 'A Phantom Read occurs when a transaction re-executes a range query and sees new rows inserted and committed by another transaction. Only `SERIALIZABLE` strictly prevents all three anomalies under the SQL standard.',
    tags: ['isolation-levels', 'transactions']
  },
  {
    id: 'db-12',
    topic: 'Databases & SQL',
    difficulty: 'hard',
    question: 'In distributed databases, what is the risk of using auto-incrementing integer IDs vs. UUIDv7/Snowflake IDs across sharded nodes?',
    options: [
      'Integers cannot be indexed by B-Trees',
      'Centralized auto-increment creates a single coordination bottleneck or key collisions across independent shards',
      'UUIDv7 is always shorter than a 32-bit integer',
      'Auto-increment IDs cannot be used in foreign keys'
    ],
    correctIndex: 1,
    explanation: 'Multi-shard or multi-region writers cannot easily share a single sequence without coordination overhead. Time-ordered distributed IDs like Snowflake or UUIDv7 remain globally unique while preserving B-Tree locality.',
    tags: ['sharding', 'distributed-db']
  },

  // ==================== 4. System Design (12) ====================
  {
    id: 'sys-01',
    topic: 'System Design',
    difficulty: 'easy',
    question: 'What is the primary role of a Content Delivery Network (CDN)?',
    options: [
      'Replacing the primary relational database for ACID transactions',
      'Caching and serving static or edge content from servers geographically closer to end users',
      'Compiling backend source code in the browser',
      'Encrypting internal database backups'
    ],
    correctIndex: 1,
    explanation: 'A CDN places edge Points of Presence (PoPs) near users worldwide, slashing network latency and offloading bandwidth/compute from origin servers.',
    tags: ['cdn', 'caching']
  },
  {
    id: 'sys-02',
    topic: 'System Design',
    difficulty: 'easy',
    question: 'What distinguishes Horizontal Scaling from Vertical Scaling?',
    options: [
      'Horizontal scaling upgrades CPU/RAM on one machine; vertical scaling adds more machines',
      'Horizontal scaling adds more machines/nodes; vertical scaling upgrades hardware on an existing machine',
      'Horizontal scaling only applies to databases',
      'Vertical scaling requires no downtime on any OS'
    ],
    correctIndex: 1,
    explanation: 'Horizontal scaling ("scaling out") distributes load across multiple instances behind a load balancer, whereas vertical scaling ("scaling up") adds resources to a single node until hardware limits are hit.',
    tags: ['scalability', 'architecture']
  },
  {
    id: 'sys-03',
    topic: 'System Design',
    difficulty: 'easy',
    question: 'Why do distributed architectures introduce a Message Queue (e.g., Kafka, RabbitMQ) between services?',
    options: [
      'To force synchronous blocking calls between every microservice',
      'To decouple producers from consumers, buffer traffic spikes, and enable asynchronous processing',
      'To eliminate the need for network protocols',
      'To replace HTTPS with plain HTTP'
    ],
    correctIndex: 1,
    explanation: 'Message queues absorb bursty workloads (load leveling), isolate failures so slow consumers do not crash producers, and allow asynchronous background processing.',
    tags: ['messaging', 'async-architecture']
  },
  {
    id: 'sys-04',
    topic: 'System Design',
    difficulty: 'easy',
    question: 'In the Cache-Aside (Lazy Loading) pattern, what happens on a cache miss?',
    options: [
      'The application immediately returns an HTTP 404 error',
      'The application reads the data from the database, stores it in the cache, and returns it to the caller',
      'The database pushes every table into the cache on startup',
      'The load balancer retries the request on another region'
    ],
    correctIndex: 1,
    explanation: 'In Cache-Aside, the app checks the cache first; on a miss, it queries the source database, populates the cache (typically with a TTL), and returns the result.',
    tags: ['caching', 'patterns']
  },
  {
    id: 'sys-05',
    topic: 'System Design',
    difficulty: 'medium',
    question: 'According to the CAP Theorem, when a network partition (P) occurs in a distributed data store, what trade-off must the system choose between?',
    options: [
      'Throughput and Latency',
      'Consistency (C) and Availability (A)',
      'Security and Durability',
      'Sharding and Replication'
    ],
    correctIndex: 1,
    explanation: 'Because network partitions are unavoidable in distributed systems, a partitioned store must either reject/delay requests to preserve linearizable Consistency (CP) or serve potentially stale responses to remain Available (AP).',
    tags: ['cap-theorem', 'distributed-systems']
  },
  {
    id: 'sys-06',
    topic: 'System Design',
    difficulty: 'medium',
    question: 'Why is Consistent Hashing preferred over `hash(key) % N` when partitioning a distributed cache cluster?',
    options: [
      'It removes the need for a hash function',
      'Adding or removing a node only remaps ~1/N of keys instead of nearly all keys',
      'It guarantees zero network latency',
      'It compresses cached values automatically'
    ],
    correctIndex: 1,
    explanation: 'Simple modulo hashing remaps almost every key when `N` changes, triggering massive cache misses. Consistent hashing places nodes and keys on a hash ring so node changes affect only adjacent segments.',
    tags: ['consistent-hashing', 'partitioning']
  },
  {
    id: 'sys-07',
    topic: 'System Design',
    difficulty: 'medium',
    question: 'Which rate-limiting algorithm allows short bursts up to capacity while maintaining a steady long-term average refill rate?',
    options: ['Fixed Window Counter', 'Token Bucket', 'Round Robin', 'Bloom Filter'],
    correctIndex: 1,
    explanation: 'Token Bucket refills tokens at a constant rate up to a max bucket size; requests consume tokens, permitting controlled bursts when tokens have accumulated while capping sustained rate.',
    tags: ['rate-limiting', 'api-gateway']
  },
  {
    id: 'sys-08',
    topic: 'System Design',
    difficulty: 'medium',
    question: 'What problem does the Circuit Breaker pattern solve in microservices?',
    options: [
      'Encrypting JWT tokens inside API gateways',
      'Preventing cascading failures and thread exhaustion by failing fast when a downstream dependency is unhealthy',
      'Automatically provisioning new Kubernetes clusters',
      'Converting REST endpoints to GraphQL'
    ],
    correctIndex: 1,
    explanation: 'When error rates or timeouts cross a threshold, a circuit breaker trips to the Open state and returns fast fallbacks instead of piling up waiting threads against a failing downstream service.',
    tags: ['resilience', 'microservices']
  },
  {
    id: 'sys-09',
    topic: 'System Design',
    difficulty: 'hard',
    question: 'What is a "Cache Stampede" (Thundering Herd) and what is an effective mitigation?',
    options: [
      'A cache running out of disk space; fixed by disabling TTLs',
      'Many concurrent requests missing on an expired hot key simultaneously and hammering the DB; mitigated via request coalescing (singleflight) or probabilistic early expiration',
      'Two servers writing different keys at the same time; fixed by Round-Robin DNS',
      'A browser caching CSS indefinitely; fixed by cookies'
    ],
    correctIndex: 1,
    explanation: 'When a popular key expires, thousands of simultaneous requests can hit the origin DB at once. Request coalescing (locking/singleflight) ensures only one worker recomputes the value while others wait for its result.',
    tags: ['caching', 'high-concurrency']
  },
  {
    id: 'sys-10',
    topic: 'System Design',
    difficulty: 'hard',
    question: 'In distributed event-driven systems, why is the Transactional Outbox pattern used?',
    options: [
      'To send HTML emails faster from a web server',
      'To atomically persist database state changes and outgoing domain events in one local DB transaction, avoiding dual-write inconsistencies',
      'To bypass the need for consumer idempotency',
      'To eliminate message brokers altogether'
    ],
    correctIndex: 1,
    explanation: 'Writing to a DB and publishing to Kafka separately can leave one succeeding while the other fails (dual-write problem). Writing the event to an `outbox` table in the same DB transaction lets a relay publish it reliably.',
    tags: ['event-driven', 'consistency']
  },
  {
    id: 'sys-11',
    topic: 'System Design',
    difficulty: 'hard',
    question: 'How does Raft consensus ensure at most one leader is elected per term?',
    options: [
      'The node with the lowest IP address always becomes leader',
      'A candidate must win votes from a strict majority (quorum) of nodes, and each node grants at most one vote per term',
      'Clients vote on which server should lead',
      'Every node acts as leader simultaneously for different keys'
    ],
    correctIndex: 1,
    explanation: 'Because any two majorities of N nodes share at least one overlapping node, and each node votes at most once per term, two distinct candidates cannot both obtain a majority in the same term.',
    tags: ['consensus', 'raft']
  },
  {
    id: 'sys-12',
    topic: 'System Design',
    difficulty: 'hard',
    question: 'What is "Write Amplification" and how does it affect SSDs and databases?',
    options: [
      'Increasing font size in system logs',
      'The ratio of bytes physically written to storage compared to logical bytes written by the application, causing extra I/O and SSD wear',
      'Broadcasting every SQL SELECT to all read replicas',
      'Duplicating HTTP headers in a reverse proxy'
    ],
    correctIndex: 1,
    explanation: 'Operations like WAL logging, B-Tree page splits, LSM compaction, and SSD garbage collection cause more physical bytes to be written than requested, impacting IOPS and SSD endurance.',
    tags: ['storage', 'performance']
  },

  // ==================== 5. AI & Machine Learning (12) ====================
  {
    id: 'ai-01',
    topic: 'AI & Machine Learning',
    difficulty: 'easy',
    question: 'What is "overfitting" in supervised machine learning?',
    options: [
      'A model that is too simple to capture patterns in the training data',
      'A model that memorizes noise and specifics of the training set, performing well on training data but poorly on unseen data',
      'Training a model on too many GPUs',
      'Using a dataset with only numerical features'
    ],
    correctIndex: 1,
    explanation: 'Overfitting occurs when a model has excessive capacity or trains too long without regularization, fitting random training noise rather than generalizable underlying relationships.',
    tags: ['generalization', 'ml-basics']
  },
  {
    id: 'ai-02',
    topic: 'AI & Machine Learning',
    difficulty: 'easy',
    question: 'Why must datasets be split into Training, Validation, and Test sets?',
    options: [
      'To double the size of the dataset',
      'To fit parameters (train), tune hyperparameters/select models (validation), and obtain an unbiased final evaluation (test)',
      'Because neural networks can only load 33% of a file at once',
      'To convert regression tasks into classification tasks'
    ],
    correctIndex: 1,
    explanation: 'Keeping a held-out test set untouched until final evaluation prevents information leakage from hyperparameter tuning on the validation split from inflating reported performance.',
    tags: ['evaluation', 'ml-workflow']
  },
  {
    id: 'ai-03',
    topic: 'AI & Machine Learning',
    difficulty: 'easy',
    question: 'For a binary classifier predicting a rare disease (1% prevalence), why is raw Accuracy misleading?',
    options: [
      'Accuracy cannot be computed for binary classification',
      'A trivial model that always predicts "healthy" achieves 99% accuracy while missing 100% of sick patients',
      'Accuracy always equals 0.5 on imbalanced data',
      'Accuracy requires continuous target variables'
    ],
    correctIndex: 1,
    explanation: 'On highly imbalanced classes, metrics like Precision, Recall, F1-score, or PR-AUC reveal how well the model detects the minority positive class.',
    tags: ['metrics', 'classification']
  },
  {
    id: 'ai-04',
    topic: 'AI & Machine Learning',
    difficulty: 'easy',
    question: 'What is the main role of an activation function (such as ReLU) in a neural network?',
    options: [
      'To shuffle rows of the training CSV',
      'To introduce non-linearity so stacked layers can learn complex, non-linear mappings',
      'To compress weights into PNG images',
      'To replace backpropagation'
    ],
    correctIndex: 1,
    explanation: 'Without non-linear activation functions, any composition of linear layers collapses mathematically into a single linear transformation, unable to represent non-linear decision boundaries.',
    tags: ['neural-networks', 'deep-learning']
  },
  {
    id: 'ai-05',
    topic: 'AI & Machine Learning',
    difficulty: 'medium',
    question: 'How does Retrieval-Augmented Generation (RAG) reduce hallucinations in Large Language Models?',
    options: [
      'By retraining the entire LLM from scratch before every prompt',
      'By retrieving relevant external documents at query time and grounding the LLM prompt in that retrieved context',
      'By setting temperature to 2.0',
      'By removing the attention mechanism'
    ],
    correctIndex: 1,
    explanation: 'RAG fetches up-to-date, domain-specific passages (often via vector/hybrid search) and supplies them as context so the model answers from verifiable evidence rather than stale parametric memory alone.',
    tags: ['llm', 'rag']
  },
  {
    id: 'ai-06',
    topic: 'AI & Machine Learning',
    difficulty: 'medium',
    question: 'What is the core difference between L1 (Lasso) and L2 (Ridge) regularization?',
    options: [
      'L1 adds squared weight penalties; L2 adds absolute weight penalties',
      'L1 penalizes absolute weight magnitudes and promotes sparsity (exact zeros); L2 penalizes squared magnitudes and shrinks weights smoothly',
      'L2 can only be used on decision trees',
      'L1 increases model variance while L2 increases training error to 100%'
    ],
    correctIndex: 1,
    explanation: 'The diamond-shaped L1 constraint tends to push irrelevant feature weights to exact 0 (performing feature selection), whereas L2 shrinks correlated weights proportionally without zeroing them.',
    tags: ['regularization', 'optimization']
  },
  {
    id: 'ai-07',
    topic: 'AI & Machine Learning',
    difficulty: 'medium',
    question: 'In Transformer architectures, what does Self-Attention compute?',
    options: [
      'A fixed sliding-window average over 3 adjacent tokens only',
      'Weighted relationships between every token and all other tokens in the sequence using Query, Key, and Value projections',
      'Only the frequency count of each word in the corpus',
      'A linear regression over pixel intensities'
    ],
    correctIndex: 1,
    explanation: 'Self-Attention scores similarity between Queries and Keys (`softmax(QKᵀ / √d_k) V`), allowing each token representation to dynamically aggregate context from any position in the sequence.',
    tags: ['transformers', 'attention']
  },
  {
    id: 'ai-08',
    topic: 'AI & Machine Learning',
    difficulty: 'medium',
    question: 'What happens as you lower the `temperature` parameter (e.g., from 1.0 toward 0.1) during LLM token sampling?',
    options: [
      'The output becomes more random and creative',
      'The probability distribution sharpens, making high-probability tokens more likely and outputs more deterministic',
      'The context window length doubles',
      'The model ignores the system prompt'
    ],
    correctIndex: 1,
    explanation: 'Dividing logits by a small temperature amplifies differences between top logits before softmax, concentrating probability mass on the most likely tokens.',
    tags: ['llm', 'sampling']
  },
  {
    id: 'ai-09',
    topic: 'AI & Machine Learning',
    difficulty: 'hard',
    question: 'Why does standard Scaled Dot-Product Attention divide `QKᵀ` by `√d_k` before applying softmax?',
    options: [
      'To convert floating-point numbers into integers',
      'To prevent large dot-product magnitudes in high dimensions from pushing softmax into regions with vanishingly small gradients',
      'To ensure attention weights sum to 0 instead of 1',
      'To halve the memory footprint of the KV cache'
    ],
    correctIndex: 1,
    explanation: 'When key dimension `d_k` is large, the variance of `Q·K` grows proportionally to `d_k`. Scaling by `1/√d_k` keeps variance near 1 so softmax does not saturate.',
    tags: ['transformers', 'math']
  },
  {
    id: 'ai-10',
    topic: 'AI & Machine Learning',
    difficulty: 'hard',
    question: 'How does LoRA (Low-Rank Adaptation) fine-tune large models so efficiently?',
    options: [
      'It deletes 90% of transformer layers permanently',
      'It freezes pretrained weights and injects small trainable low-rank matrices `A` and `B` (`ΔW = BA`) alongside target layers',
      'It trains only the tokenizer vocabulary',
      'It converts all weights to 1-bit booleans before gradient descent'
    ],
    correctIndex: 1,
    explanation: 'LoRA exploits the low intrinsic rank of weight updates during adaptation: freezing base weights and training `B` (`d×r`) and `A` (`r×k`) with `r << min(d,k)` slashes optimizer memory and trainable parameters.',
    tags: ['fine-tuning', 'lora']
  },
  {
    id: 'ai-11',
    topic: 'AI & Machine Learning',
    difficulty: 'hard',
    question: 'In a Transformer decoder during autoregressive generation, what is the purpose of the KV Cache?',
    options: [
      'Storing user passwords between API calls',
      'Caching previously computed Key and Value tensors for past tokens so each new generated token avoids recomputing them',
      'Compressing training datasets on disk',
      'Replacing positional encodings'
    ],
    correctIndex: 1,
    explanation: 'Because causal attention masks future tokens, Keys and Values for earlier tokens remain unchanged as new tokens are generated. Caching them reduces per-step decoding work from O(n²) to O(n).',
    tags: ['inference', 'kv-cache']
  },
  {
    id: 'ai-12',
    topic: 'AI & Machine Learning',
    difficulty: 'hard',
    question: 'What is "Data Leakage" in machine learning pipelines, and which example causes it?',
    options: [
      'Compressing CSV files with gzip before training',
      'Fitting a StandardScaler on the entire dataset (train + test) before splitting, leaking test distribution statistics into training',
      'Using cross-validation strictly inside the training fold',
      'Dropping rows with missing labels from all splits'
    ],
    correctIndex: 1,
    explanation: 'Data leakage occurs when information from outside the training set influences preprocessing or feature engineering. Scalers, imputers, and feature selectors must be fit only on training folds.',
    tags: ['ml-engineering', 'data-leakage']
  },

  // ==================== 6. Cybersecurity & Networking (12) ====================
  {
    id: 'sec-01',
    topic: 'Cybersecurity & Networking',
    difficulty: 'easy',
    question: 'What does HTTPS provide over plain HTTP?',
    options: [
      'Faster DNS resolution without IP addresses',
      'Encryption, data integrity, and server authentication via TLS',
      'Automatic SQL injection immunity',
      'Compression of PNG images into WebP'
    ],
    correctIndex: 1,
    explanation: 'HTTPS runs HTTP over TLS, protecting traffic confidentiality (encryption), integrity (tamper detection), and authenticity (via X.509 certificates).',
    tags: ['tls', 'networking']
  },
  {
    id: 'sec-02',
    topic: 'Cybersecurity & Networking',
    difficulty: 'easy',
    question: 'What is the most effective primary defense against SQL Injection?',
    options: [
      'Hiding database table names in HTML comments',
      'Using parameterized queries (prepared statements)',
      'Base64-encoding user input before concatenating into SQL strings',
      'Disabling HTTPS on internal APIs'
    ],
    correctIndex: 1,
    explanation: 'Parameterized queries strictly separate SQL code structure from user-supplied data values, preventing input from ever being parsed as executable SQL syntax.',
    tags: ['sql-injection', 'owasp']
  },
  {
    id: 'sec-03',
    topic: 'Cybersecurity & Networking',
    difficulty: 'easy',
    question: 'Which TCP handshake sequence establishes a reliable connection?',
    options: ['PING -> PONG -> ACK', 'SYN -> SYN-ACK -> ACK', 'GET -> POST -> OK', 'HELLO -> KEY -> FIN'],
    correctIndex: 1,
    explanation: 'TCP uses a three-way handshake: client sends SYN, server replies SYN-ACK, and client confirms with ACK to synchronize sequence numbers.',
    tags: ['tcp', 'networking']
  },
  {
    id: 'sec-04',
    topic: 'Cybersecurity & Networking',
    difficulty: 'easy',
    question: 'Why should passwords be hashed with a slow, salted algorithm (like Argon2id or bcrypt) rather than plain SHA-256?',
    options: [
      'SHA-256 is reversible and lets admins decrypt passwords',
      'Fast hashes like SHA-256 can be brute-forced at billions of guesses/sec on GPUs, and unsalted hashes are vulnerable to rainbow tables',
      'Argon2id produces shorter 4-character strings',
      'Salts prevent users from picking weak passwords'
    ],
    correctIndex: 1,
    explanation: 'Password-hashing functions like Argon2id are intentionally memory-hard and slow, while unique per-user salts defeat precomputed rainbow tables and identical-hash detection.',
    tags: ['authentication', 'cryptography']
  },
  {
    id: 'sec-05',
    topic: 'Cybersecurity & Networking',
    difficulty: 'medium',
    question: 'How does storing a session token in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie defend against common web attacks?',
    options: [
      'It prevents the browser from ever sending the cookie to the origin server',
      '`HttpOnly` blocks JS (`document.cookie`) access (mitigating XSS token theft), `Secure` requires HTTPS, and `SameSite` mitigates CSRF',
      'It encrypts the entire HTML DOM automatically',
      'It grants admin privileges to all logged-in users'
    ],
    correctIndex: 1,
    explanation: '`HttpOnly` stops XSS scripts from reading the cookie value, `Secure` prevents cleartext transmission over HTTP, and `SameSite` restricts cross-site request cookie attachment against CSRF.',
    tags: ['xss', 'csrf', 'cookies']
  },
  {
    id: 'sec-06',
    topic: 'Cybersecurity & Networking',
    difficulty: 'medium',
    question: 'What is the key difference between Symmetric Encryption (e.g., AES) and Asymmetric Encryption (e.g., RSA/ECC)?',
    options: [
      'Symmetric uses one shared secret key for encrypt/decrypt; asymmetric uses a public/private key pair',
      'Asymmetric is always faster for bulk gigabyte file transfers',
      'Symmetric cannot be used over the internet',
      'Asymmetric does not rely on mathematical keys'
    ],
    correctIndex: 0,
    explanation: 'In practice, protocols like TLS use asymmetric crypto for authentication and key exchange, then switch to fast symmetric AEAD ciphers (like AES-GCM or ChaCha20-Poly1305) for bulk data.',
    tags: ['cryptography', 'tls']
  },
  {
    id: 'sec-07',
    topic: 'Cybersecurity & Networking',
    difficulty: 'medium',
    question: 'What does a DNS `A` record map compared to a `CNAME` record?',
    options: [
      '`A` maps a domain name to an IPv4 address; `CNAME` aliases one domain name to another canonical domain name',
      '`A` maps mail servers; `CNAME` maps IPv6 addresses',
      '`CNAME` maps an IP address to a MAC address',
      'They are identical except `CNAME` is encrypted'
    ],
    correctIndex: 0,
    explanation: '`A` records point directly to IPv4 addresses (`AAAA` for IPv6), whereas `CNAME` records point a subdomain to another hostname (and cannot coexist with other records at the zone apex).',
    tags: ['dns', 'networking']
  },
  {
    id: 'sec-08',
    topic: 'Cybersecurity & Networking',
    difficulty: 'medium',
    question: 'What is the "Principle of Least Privilege"?',
    options: [
      'Giving every developer root SSH access in case of emergencies',
      'Granting users, services, and processes only the minimum permissions strictly required to perform their intended task',
      'Rotating passwords only once every five years',
      'Running all containers as UID 0'
    ],
    correctIndex: 1,
    explanation: 'Limiting permissions minimizes the blast radius if an account, API key, or service container is compromised.',
    tags: ['access-control', 'security-principles']
  },
  {
    id: 'sec-09',
    topic: 'Cybersecurity & Networking',
    difficulty: 'hard',
    question: 'In Server-Side Request Forgery (SSRF), why is merely checking that a user-supplied URL starts with `https://` insufficient?',
    options: [
      'HTTPS requests cannot reach internal networks',
      'Attackers can point external domains via DNS (or DNS rebinding / redirects / alternative IP encodings) to internal metadata IPs like `169.254.169.254`',
      'SSRF only affects UDP traffic',
      'Browsers block `https://` in `<form>` tags'
    ],
    correctIndex: 1,
    explanation: 'An attacker-controlled domain can resolve to `127.0.0.1` or cloud metadata endpoints, or redirect after validation. Mitigation requires resolving IPs, blocking private/link-local ranges at the socket layer, and disabling unsafe redirects.',
    tags: ['ssrf', 'owasp']
  },
  {
    id: 'sec-10',
    topic: 'Cybersecurity & Networking',
    difficulty: 'hard',
    question: 'Why must a JWT verification library enforce an explicit expected algorithm instead of trusting the token’s `alg` header blindly?',
    options: [
      'Because JWT headers are encrypted by default',
      'To prevent `alg: "none"` bypasses or key-confusion attacks where an attacker signs an HMAC token using a public RSA key',
      'Because HS256 tokens expire after 1 second',
      'To allow unsigned tokens in production'
    ],
    correctIndex: 1,
    explanation: 'Classic JWT vulnerabilities let attackers set `alg: "none"` or trick a server configured with an RSA public key into verifying an `HS256` signature using that public key as the HMAC secret.',
    tags: ['jwt', 'authentication']
  },
  {
    id: 'sec-11',
    topic: 'Cybersecurity & Networking',
    difficulty: 'hard',
    question: 'What security property does Perfect Forward Secrecy (PFS) provide in TLS 1.3 (via ephemeral Diffie-Hellman)?',
    options: [
      'It guarantees private keys never expire',
      'Compromise of the server’s long-term private key does not allow decrypting previously recorded TLS sessions',
      'It hides the destination IP address from routers',
      'It removes the need for Certificate Authorities'
    ],
    correctIndex: 1,
    explanation: 'With ephemeral key exchange (ECDHE), each session derives a fresh temporary session key not stored on disk, so past captured ciphertext stays unreadable even if the server’s long-term signing key leaks later.',
    tags: ['tls', 'cryptography']
  },
  {
    id: 'sec-12',
    topic: 'Cybersecurity & Networking',
    difficulty: 'hard',
    question: 'Why does constant-time comparison (`crypto.timingSafeEqual`) matter when verifying HMAC signatures or API tokens?',
    options: [
      'It makes comparisons run 100x faster',
      'Standard string equality exits on the first mismatched byte, leaking prefix correctness through measurable response-time side channels',
      'It converts UTF-8 strings to ASCII automatically',
      'It prevents replay attacks without timestamps'
    ],
    correctIndex: 1,
    explanation: 'Timing side-channel attacks measure tiny latency differences when `===` short-circuits early, allowing an attacker to deduce valid MAC bytes one position at a time.',
    tags: ['side-channel', 'cryptography']
  }
];
