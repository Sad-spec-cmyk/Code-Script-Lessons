// Editorial corrections to English teaching prose. Keys resolve to the exact Ukrainian source.
import {lessonNotes} from './lesson-notes.mjs';
import {extraLessonNotes} from './lesson-notes-extra.mjs';

const corrections = {
  'accessible-forms': {
    goal: 'Build a form that works with a keyboard and a screen reader, and lets the user correct errors returned by the server.',
    steps: {
      0: 'Start with the contract: email and consent have name attributes, so they are included in the submitted data. The id links a field to its label but does not replace name. Clicking the Email label should focus the field.',
      1: 'required and type="email" reject an empty value and some format errors before submission. This helps the user, but the server repeats validation and checks rules the browser cannot know, such as whether the address is already registered.',
      2: 'After the server rejects a submission, preserve the entered address, add a visible error message with a stable id, and include that id in aria-describedby. Set aria-invalid="true" only on the invalid field. Clear the obsolete state and message once the error is resolved.'
    },
    checks: {
      0: 'Empty address → submission is blocked and focus moves to the invalid field.',
      1: 'Valid address without consent → submission is blocked by the required checkbox; Space toggles its checked state.'
    },
    question: 'Why can the server reject an address that passes browser validation?',
    answer: 'The browser checks local constraints, while the server checks current data and application rules. A client can also submit a request without browser validation. The server response determines whether the submission succeeded.',
    tradeoff: 'Native constraints provide useful behavior without JavaScript. Custom messages can explain errors more precisely, but you must maintain focus behavior, accessibility, and state cleanup yourself.',
    challenge: 'Add an error summary with links to the affected fields, and check where focus moves after an unsuccessful submission.'
  },
  'image-delivery': {
    goal: 'Explain how the browser selects an image file and measure image loading instead of merely adding loading="lazy".',
    steps: {
      0: 'First measure the image slot width defined by the CSS layout. sizes describes that slot. A value of 960px is accurate only if the layout actually constrains the image to that width; sizes itself does not change the layout.',
      1: 'In srcset, the number before w must match the actual image width in pixels. The browser considers the layout slot, device pixel ratio, and loading conditions. width and height establish the aspect ratio before the file arrives.',
      2: 'Open the Network panel, disable the cache, and reload at each viewport size. Record currentSrc, transferred bytes, and layout shifts. Reserve fetchpriority="high" for the likely main image and loading="lazy" for gallery images below the initial viewport.'
    },
    checks: {
      0: '390px viewport, DPR 1 → inspect the actual slot width and a suitably sized candidate; incorrect sizes should not force an unnecessary 1440px image.',
      1: '960px slot, DPR 2 → the browser may choose the largest available candidate; a single exact choice is not guaranteed under all loading conditions.'
    },
    answer: 'The browser may reuse a larger cached file. A reproducible comparison requires a fresh page load, a fixed DPR, and a record of currentSrc, rather than visual inspection alone.',
    tradeoff: 'More candidates can reduce unnecessary bytes on a particular device, but increase the number of files and build complexity. Choose candidates using actual layout slots and measurements.',
    challenge: 'Add picture with different cropping for narrow screens, and explain the difference between resolution switching and art direction.'
  },
  'container-layout': {
    steps: {
      0: 'Place two identical cards in differently sized wrappers on the same page. The base display: grid layout, without a column template, uses one column; this fallback must remain fully readable.',
      1: 'Set container-type: inline-size on .card-host. The query reads that container’s width and styles its descendant .product-card. The component cannot query its own size through this rule.',
      2: 'At 32rem, the card switches to two columns. min-width: 0 lets its children shrink, while max-width: 100% constrains the image. Test long URLs separately: text may also need overflow-wrap.'
    },
    checks: {1: '40rem container in the same viewport → two columns, while the narrow copy still has one.', 2: 'Disable @container → the content and reading order remain correct; only the enhanced layout disappears.'},
    question: 'Why does a media query not solve this problem for both cards?',
    answer: 'A media query sees the same viewport for both components. A container query responds to the space available in each wrapper, so the two cards can use different layouts at the same time.',
    tradeoff: 'Container queries suit reusable components. The overall page layout and navigation breakpoints are often simpler to keep viewport-dependent.',
    challenge: 'Place the card inside nested containers and name the intended container so the query explicitly targets the correct wrapper.'
  },
  'cascade-contract': {
    goal: 'Predict which declaration wins the cascade and theme a component without escalating selector specificity.',
    steps: {
      0: 'Declare the base, components, theme layer order before defining rules. For normal declarations, a later layer takes precedence before specificity is compared. The loading order of individual files is no longer an implicit override contract.',
      1: 'The base layer defines a variable, the component uses it, and the theme overrides it on the button. :where() contributes zero specificity, so the base spacing is easy to override without a complex selector.',
      2: 'Add a temporary unlayered rule and find the winning declaration in the Computed panel. Normal unlayered author declarations outrank normal layered declarations. Repeat with !important: layer precedence is reversed for important declarations.'
    },
    checks: {
      0: 'Change only --action-bg in theme → the button background changes without editing the component.',
      1: 'Make the selector in components more specific → the normal declaration in theme still wins.',
      2: 'Add an unlayered background: red rule → it overrides the normal layered rules; explain the result using the cascade.'
    },
    question: 'Is the last CSS declaration guaranteed to win?',
    tradeoff: 'Layers make component overrides predictable when the team follows the same layer order. Migrating old CSS requires care: existing unlayered rules can override the new layered system.'
  },
  'partial-results': {
    steps: {
      0: 'Define the contract before choosing a Promise combinator: each input function must have exactly one result at the same position. An empty value such as null is still a success if the operation fulfills its Promise.',
      1: 'Promise.resolve().then(job) invokes job inside a Promise chain. A synchronous throw therefore becomes a rejected Promise and is handled like a failure after await. Calling job() directly inside map could abort construction of the entire array.',
      2: 'allSettled waits for every outcome while preserving input order. The final map converts status/value/reason into the ok/value/error contract. Stringifying an error is sufficient for this demonstration, but an application often needs to preserve an error code and cause separately.'
    },
    checks: {2: 'Empty array → []; a synchronously throwing job → a failure record, not rejection of the entire collectResults call.'},
    answer: 'No. This example starts every job. Waiting for all outcomes and limiting active operations are separate concerns. A large queue requires a bounded worker pool or another concurrency limit.',
    tradeoff: 'Partial success suits independent widgets or checks. If a result is useful only when every operation succeeds, Promise.all may express the contract more clearly; it also does not automatically cancel operations that have already started.',
    challenge: 'Allow at most three active jobs and use a counter to verify that the limit holds even when jobs fail.'
  },
  'latest-request': {
    steps: {
      0: 'Each call increments generation and captures its own current value. This identifies which request may update the view. Aborting the previous AbortController reduces wasted work, but correctness does not depend on cancellation alone.',
      1: 'Check response.ok before reading JSON: fetch does not reject its Promise merely because the response has HTTP status 500. Check the generation again after response.json(); reading the body is asynchronous, and a newer request may have started while it was pending.',
      2: 'Apply the same generation check on both the success path and in catch. A stale error must not overwrite a newer success. Callbacks should only update state and should not throw; otherwise, handle callback failures separately from transport failures.'
    },
    checks: {1: 'A has received its headers but json() is still pending; complete B, then A’s json() → A does not update the view.', 2: 'Stale request A returns HTTP 500 → onError is not called; latest request B returns HTTP 500 → onError is called once.'},
    tradeoff: 'Latest-only behavior suits search and previews. For payments or document saves, discarding an old response does not undo the server action; these operations need their own consistency rules and idempotency strategy.',
    challenge: 'Add dispose for component teardown and test that no callback runs after disposal.'
  },
  'streaming-records': {
    goal: 'Process a large stream of JSON lines without loading the entire input, and report errors with precise locations.',
    steps: {
      0: 'The function receives an iterator of lines, so it neither owns nor closes the file. The caller opens the file with a with statement and consumes the generator inside that block. enumerate starts at 1 so diagnostics match the editor’s line numbers.',
      1: 'Skip blank lines before calling json.loads. JSON may contain an array, a number, or null, so first verify that the decoded value is a dict. Then require an actual nonnegative int; bool is deliberately rejected.',
      2: 'yield produces one value and suspends the function. Errors occur when the generator is advanced, not when it is created. raise ... from error preserves the original cause alongside the line-number context.'
    },
    checks: {
      0: 'Lines containing {"amount": 3}, a blank line, and {"amount": 7} → [3, 7] when consumed.',
      1: 'A line containing {"amount": true} → ValueError with its line number, not an accepted amount of 1.',
      2: 'Malformed JSON on the second line → the error identifies line 2; the first result may already have been yielded.'
    },
    answer: 'No. Earlier values may already have been used when a later error occurs. For all-or-nothing processing, the consumer must buffer validated results or apply them within a transaction.',
    tradeoff: 'Streaming bounds memory to the data currently being processed, but one extremely long line can still be large. Enforce a separate maximum record length at the input-reading boundary.'
  },
  'bounded-futures': {
    goal: 'Bound both the number of worker threads and the number of submitted, unfinished jobs.',
    steps: {
      0: 'source is a lazy iterator. The inner loop consumes only as many items as limit permits. pending contains Future objects already submitted to the pool; do not build a list of futures for the entire input in advance.',
      2: 'Refill the queue after processing completed jobs. finally cancels jobs that are still cancellable. Exiting the pool’s context waits for running functions, so network operations inside fn need their own timeouts. Explicitly close the generator when stopping consumption early.'
    },
    checks: {1: 'A worker raises ValueError → future.result() propagates the error to the consumer instead of leaving it unobserved in the Future.'},
    answer: 'Four threads limit execution, but unbounded calls to submit can create a queue and Future objects for the entire input. Here, limit bounds both running and queued jobs.',
    tradeoff: 'Results are yielded as they become available, rather than in input order. Preserving input order requires indexes and buffering. For compute-intensive work, the choice of threads, processes, and interpreters depends on the runtime and measurements.',
    challenge: 'Attach an identifier to each result and test early generator closure deterministically with threading.Event instead of arbitrary sleeps.'
  },
  'linq-materialization': {
    goal: 'Distinguish a query definition from a stored result and choose when the source is read.',
    steps: {0: 'Where defines a deferred query; its predicate has not yet been applied to the collection. query stores the recipe for selecting even numbers, not a finished array.', 1: 'ToList enumerates query at this point and stores 2 and 4. numbers.Add(6) then changes the source, while snapshot remains a separate list.'},
    checks: {0: 'Before Add(6): snapshot contains 2,4.', 2: 'Empty source → both results are empty; enumerating query again invokes its predicate again.'}
  },
  'parallel-cancellation': {
    goal: 'Bound concurrent HTTP operations and propagate cancellation through every layer.',
    steps: {
      0: 'The caller supplies a reusable HttpClient. The function does not create a new client for every URL. MaxDegreeOfParallelism limits the number of simultaneously active iterations.',
      1: 'The loop passes ct to each iteration. Pass that token to GetAsync so requests observe loop cancellation. Without it, a request may continue after the consumer no longer needs the result.',
      2: 'ResponseHeadersRead completes the wait once response headers arrive; this example checks the status without downloading the whole body. using disposes the response even if an error occurs. The caller must await the returned Task to observe completion, failure, or cancellation.'
    },
    checks: {1: 'HTTP 500 response → the returned Task faults.', 2: 'Cancellation while awaiting a response → the handler observes a cancelled token; any response objects already received are disposed.'},
    answer: 'No. It changes when GetAsync completes. Reading the body afterwards requires its own operations that pass cancellation tokens and enforce size limits.',
    challenge: 'Return an outcome for each URL, distinguishing expected HTTP failures from cancellation of the entire operation.'
  },
  'ownership-raii': {
    steps: {0: 'ifstream owns the open file until it leaves scope. Check for an opening failure immediately, before constructing the result.', 2: 'The vector accumulates only validated values. If parsing or allocation throws, local objects are destroyed automatically. After the loop, bad() distinguishes an I/O failure from ordinary end-of-file.'},
    checks: {0: 'File containing 10 -3 0 → a vector with three integers in that order.'},
    answer: 'The local ifstream destructor runs during stack unwinding. Binding the resource lifetime to an object ensures cleanup on both the normal and exception paths.',
    tradeoff: 'Returning a vector gives a simple all-data-or-error contract, but memory usage grows with the file. A streaming callback can reduce memory usage while changing the guarantees around partially processed data.'
  },
  'strong-exception-guarantee': {
    steps: {0: 'Copying target into next is the first potentially throwing operation. If allocation fails, target is still unchanged. The temporary next has its own lifetime.', 1: 'insert modifies only next. Even if batch aliases target, the source remains unchanged until commit. This makes self-append well-defined for this implementation.'},
    checks: {1: 'Pass target itself as batch → [1,2,1,2]; an empty batch leaves the values unchanged.'},
    question: 'Why does inserting directly into target require a separate analysis of exception guarantees?',
    answer: 'It combines preparation with mutation of visible state. The guarantees depend on the operation, element type, and allocator; using a temporary makes the commit boundary explicit.',
    tradeoff: 'The strong exception guarantee costs extra memory and a copy of the entire target. For large data sets, another structure or a change log may be preferable, but its recovery guarantees need a separate justification.',
    challenge: 'Test with a controllable allocator that fails on a chosen allocation; do not simulate failure by exhausting the computer’s memory.'
  },
  'stream-lifetime': {
    goal: 'Process a file through a Stream while keeping resource ownership, parsing failures, and arithmetic overflow explicit.',
    steps: {1: 'trim and filter define the policy for blank lines. parseLong rejects text that is not a valid long. Do not silently replace invalid lines with zero: that changes the result without reporting the problem.', 2: 'Math.addExact detects overflow during addition. The stream closes after either NumberFormatException or ArithmeticException. Errors from lazy file reading may also arise during pipeline execution.'},
    checks: {0: 'Lines containing 10, a blank line, and -3 → sum 7.', 1: 'A line containing hello → NumberFormatException, not a partial sum.'},
    tradeoff: 'A stream expresses successive transformations clearly, but diagnostics still require attention. An explicit loop with a counter can be simpler when the error must identify a line number.'
  },
  'bounded-executor': {
    goal: 'Define system capacity and test overload behavior reproducibly.',
    steps: {
      0: 'Two worker threads execute the first jobs. Subsequent jobs enter an ArrayBlockingQueue with four slots. The maximum pool size is also two, so creating more threads cannot mask queue saturation.',
      1: 'Hold the first jobs on a CountDownLatch to test the bound. Fill the queue while those jobs remain blocked. The next submit must synchronously throw RejectedExecutionException because the executor uses AbortPolicy.',
      2: 'Keep the Future objects for accepted jobs and call get to observe failures. Release the latch in finally, call shutdown, and await termination. If interrupted, restore the thread’s interrupt status.'
    },
    checks: {0: 'Two running jobs and four waiting in the queue → a seventh submission is rejected.', 1: 'After releasing the latch → accepted Future objects complete and the executor terminates.'},
    answer: 'Thread scheduling and machine load vary. A latch prevents workers from freeing capacity until a controlled point, making saturation reproducible.',
    tradeoff: 'Rejecting a job, blocking its producer, and running it in the submitting thread are different overload policies. Choose according to acceptable latency and load, and make rejections observable.',
    challenge: 'Add a rejection counter and explain why unlimited immediate retries of submit would amplify overload.'
  },
  'fallible-iteration': {
    steps: {0: 'split produces tokens, including an empty token after a trailing comma. trim removes surrounding whitespace without changing the characters inside the number.', 2: 'collect builds a Result<Vec<u16>, ParseIntError>. The first Err stops successful collection; the caller receives either the complete vector or an error. The requested result type determines this behavior.'},
    answer: 'It discards errors and retains successful values. That would hide invalid input in strict configuration parsing; it can be appropriate for intentionally best-effort analytics.',
    tradeoff: 'Stopping at the first error is simple and avoids applying a partial configuration. A configuration editor may benefit from collecting every error with its token index, but that requires a different result contract.'
  },
  'bounded-channel': {
    goal: 'Apply backpressure between producer and consumer, and shut down both sides of the channel correctly.',
    steps: {
      0: 'sync_channel(2) buffers at most two messages. Once it is full, the next send blocks. This is backpressure: the producer cannot get arbitrarily far ahead of the consumer.',
      1: 'Move the only sender into the producer thread. It is dropped when that thread exits, allowing rx.iter to terminate after draining buffered messages. Keeping another sender alive in the main thread would prevent termination.',
      2: 'Consume the channel before calling join. Waiting for the producer before draining the channel can deadlock on a full buffer. A send error after the receiver is dropped tells the producer to stop.'
    },
    checks: {1: 'Hold the consumer at a test barrier → after two slots fill, the next send cannot complete until a message is received.', 2: 'Drop the receiver early → send returns an error, the producer exits, and join completes.'},
    tradeoff: 'Blocking channels work well with threads. Blocking an executor thread may be inappropriate in asynchronous code; use a channel designed for that runtime instead.',
    challenge: 'Intentionally keep an extra sender alive, diagnose the hang, and fix ownership instead of hiding the problem with a timeout.'
  },
  'error-contracts': {
    goal: 'Add operation context to an error while preserving a cause that callers can inspect programmatically.',
    steps: {2: 'The caller uses errors.Is(err, fs.ErrNotExist) to recognize a missing file and errors.As to inspect a structured error. Message text is for diagnostics, not for deciding control flow.'},
    checks: {2: 'A different read failure → a non-nil error with context; it must not become a successful empty result.'},
    answer: 'Wording can vary with context, operating system, and library. errors.Is checks the error’s identity through the wrapping chain, so added diagnostic text does not break the check.',
    tradeoff: 'A wrapped error becomes part of the API: callers may depend on its type or identity. At an external boundary, a domain-specific error may be preferable to exposing storage implementation details.',
    challenge: 'Add a test where an error passes through two %w wrappers and is still recognized by errors.Is.'
  },
  'http-budgets': {
    goal: 'Bound HTTP read time and memory without accepting a truncated response as complete data.',
    steps: {0: 'A child context inherits parent cancellation and adds a two-second timeout. defer cancel releases timer resources. The caller supplies a reusable http.Client, allowing tests to inject a controlled transport.', 1: 'After Do returns a response, ensure response.Body is closed on every path. Check the status: HTTP 500 can arrive without a transport error from Do.', 2: 'LimitReader permits reading at most limit+1 bytes. More than limit means the body is oversized. Reading only limit bytes would make an exact-size response indistinguishable from a silently truncated one.'},
    checks: {2: 'Cancel the parent context → the request terminates; any response body received is closed even when its HTTP status is unsuccessful.'},
    tradeoff: 'The example reads a small body completely into memory. Large files need streaming transfer with a size limit and an explicit policy for partially written output.',
    challenge: 'Inject a transport whose response body counts Close calls, and verify exactly one closure on both successful and unsuccessful HTTP statuses.'
  },
  'lazy-enumeration': {
    steps: {0: 'lazy defers processing until the result is consumed. map(&:strip) normalizes each line, and reject(&:empty?) removes blank values.', 2: 'force evaluates the pipeline and returns an array. It must run inside File.open while the file remains open. After the third match, no further lines are needed.'},
    checks: {0: 'Blank line, A, B, C, D → result A,B,C; the source is not advanced to D.'},
    tradeoff: 'A lazy pipeline saves work when consumption can stop early. An infinite source with too few matches may never finish, so it needs a separate time or input-consumption bound.'
  },
  'mutex-invariants': {
    goal: 'Protect a shared-state invariant and prevent callers from mutating the internal container directly.',
    steps: {1: 'Use the same Mutex for increment and snapshot. synchronize releases the lock when its block exits, including when an exception is raised. Keep network requests and callbacks outside this critical section.', 2: 'snapshot returns a shallow copy made with dup. For integer values, assigning to a key in that copy cannot change the internal hash. Nested mutable values would need a stronger isolation strategy.'},
    checks: {0: '10 threads each call increment 1000 times → after all joins, the count is 10000.', 1: 'Change :event in a returned snapshot → a later snapshot still reports the unchanged internal count.', 2: 'Take snapshots while workers run → every access to the shared hash follows the Mutex contract.'},
    answer: 'No. The contract must hold independently of a particular Ruby implementation or scheduler. A sequence of related operations needs an explicit synchronization boundary.',
    tradeoff: 'One Mutex is simple, but creates a shared point of contention. Independent counters can increase throughput while making a consistent snapshot harder to obtain.',
    challenge: 'Add reset and define its synchronization contract with concurrent increment and snapshot calls.'
  },
  'decoding-contracts': {
    goal: 'Distinguish structurally valid JSON from a value that satisfies domain rules.',
    steps: {1: 'Normalize name after JSONDecoder has decoded the object. A structurally valid string containing only whitespace is still not a valid name, so guard enforces a separate domain rule.', 2: 'Return a new User containing the normalized name. The caller handles thrown errors with do/catch; using try! on external input would turn an ordinary validation failure into a crash.'},
    checks: {2: 'Whitespace-only name → UserError.emptyName; malformed JSON also produces a handled error rather than a crash when the caller uses catch.'},
    question: 'Why should fields not all be made optional merely to make decoding succeed?',
    tradeoff: 'The decoded DTO and domain model can share a type in a small example. Separating them in a larger system helps prevent callers from bypassing validation through direct construction.',
    challenge: 'Introduce a separate domain type with a controlled initializer so callers cannot construct an empty name by bypassing decodeUser.'
  },
  'actor-invariants': {
    goal: 'Preserve the stock invariant under concurrent calls and understand the limits of actor isolation.',
    steps: {
      0: 'stock belongs to the actor and cannot be mutated directly from outside it. Calls to reserve run on the actor’s isolated executor.',
      1: 'The stock > 0 check and decrement occur in one synchronous segment with no await. Another call cannot interleave between these two operations.',
      2: 'TaskGroup starts ten reservation requests against one Inventory. Their order does not matter: with initial stock 1, exactly one request must succeed. Introducing await inside the method would require rechecking assumptions about the state after suspension.'
    },
    checks: {1: 'Call reserve again after a successful reservation → false; stock never becomes negative.', 2: 'In a deliberately incorrect test version, insert a controllable suspension between the check and update → show how the assumption about stock can become stale across await.'},
    question: 'Does an actor make an entire async method an indivisible transaction?',
    answer: 'No. While a method is suspended at await, the actor may handle other work. After resuming, recheck assumptions or arrange to record the reservation before suspension.',
    tradeoff: 'An actor serializes access to its own state but does not make an external payment or database operation atomic with that state. Such operations need a reservation, compensation, or transaction protocol.',
    challenge: 'Give reservations identifiers and add confirmation and cancellation, ensuring that repeated cancellation cannot restore the same stock twice.'
  },
  'typed-json': {
    steps: {
      0: 'Object? explicitly represents untrusted input. The first guard rejects null, lists, and primitive values before the code reads object fields.',
      1: 'id and name initially come from external data. The is int and is String checks make subsequent use safe; a cast using as alone would defer a type mismatch to runtime.',
      2: 'trim normalizes the string, while isEmpty enforces the domain rule. Only then does the factory return a User. For large identifiers used in browser code, define a separate permitted numeric range.'
    },
    tradeoff: 'Manual validation is clear for a small model. Code generation reduces repetition when there are many fields, but does not replace domain rules or tests with invalid input.',
    challenge: 'Distinguish structural errors from invalid field values and report the field path so the interface can show a precise cause.'
  },
  'stale-futures': {
    goal: 'Protect component state from stale Future results and callbacks after disposal.',
    steps: {0: 'Each run captures a ticket for a new generation. A completed operation may call its callback only if that ticket is still current.', 2: 'dispose marks the instance as unavailable and increments the generation. Operations already in progress may continue, but their callbacks are ignored. A plain Future does not itself provide a way to cancel the underlying work.'},
    checks: {0: 'Use two Completer instances; complete the second before the first → only the second result reaches onValue.', 1: 'Call dispose after run, then complete the Future → neither callback runs.', 2: 'A stale Future fails → its error is not sent to onError; calling run after disposal does not invoke operation.'},
    answer: 'No. It only removes the operation’s permission to update state. Actual cancellation requires support from the transport API and explicit ownership of its resource.',
    tradeoff: 'This pattern suits search and previews. When every result must be retained, use a queue or collect all outcomes instead of applying latest-only behavior.'
  },
  'array-abi': {
    steps: {
      0: 'The example uses the System V AMD64 ABI: RDI holds the address, RSI the element count, and RAX the return value. This differs from the Windows x64 ABI. Assemble as NASM elf64 and call it from C in the matching Linux environment.',
      1: 'xor eax,eax zeroes all of RAX. The test instruction checks the length before the first read, so an empty array requires no memory access.',
      2: 'Each iteration adds one 64-bit element, advances the address by 8 bytes, and decrements the count. The caller must provide a valid buffer of the stated length. Addition wraps modulo 2^64; overflow is not reported.'
    },
    challenge: 'Write a C wrapper declaring uint64_t sum_u64(const uint64_t*, size_t) and check boundary cases with assert.'
  },
  'partial-write': {
    goal: 'Handle partial writes without losing bytes, and distinguish retryable interruption from a terminal error.',
    steps: {
      0: 'This is a raw Linux x86-64 syscall that returns a negative error code in RAX, not the libc wrapper that sets errno. The write syscall number is 1, and its arguments are already in RDI, RSI, and RDX.',
      1: 'A positive return value is the number of bytes actually written. Advance RSI and decrease RDX by exactly that amount. Preserve the original length in R8 to return it after complete success.',
      2: 'Retry the remaining bytes after EINTR. Return other negative errors to the caller. Treat a zero result with bytes still remaining as a failure to avoid an infinite loop. syscall clobbers RCX and R11, so they cannot hold persistent loop state.'
    },
    checks: {1: 'The model returns -EINTR and then 5 → retry the same remaining range and return 5.'},
    answer: 'No. Some bytes may have been written before a later error. This interface reports the error code but neither rolls back the write nor separately reports partial progress.',
    tradeoff: 'The example assumes a blocking file descriptor. Nonblocking I/O requires waiting for readiness instead of retrying continuously; writes to a closed pipe also require an explicit SIGPIPE policy.',
    challenge: 'Change the result contract to report both the number of bytes written and the failure cause. Test it using a model that produces partial writes.'
  },
  'strict-integer': {
    goal: 'Produce an int only after validating the complete string, numeric range, and conversion result.',
    steps: {0: 'Check the pointers before using them. Clear errno before strtol so any resulting ERANGE belongs to this conversion.', 1: 'end == text means no number was consumed. *end != 0 means characters remain after the number. Check the long range through errno and the int range through INT_MIN and INT_MAX separately.'},
    checks: {1: '"", "12x", or an excessively large number → failure; out remains unchanged.', 2: '" 42" → success under strtol rules; "42 " → failure because trailing characters remain.'},
    answer: 'Its interface does not provide the same explicit way to distinguish a valid zero from malformed or out-of-range input. A useful validation contract needs those additional signals.',
    tradeoff: 'Returning 0 or 1 is simple but does not identify why parsing failed. A user interface can benefit from an error enum for empty input, trailing characters, and out-of-range values.'
  },
  'safe-resize': {
    steps: {1: 'Store realloc’s result in the temporary pointer next. On failure, the old allocation remains valid; assigning directly to *owner would lose its only owning pointer.', 2: 'On success, update the owner and stop using old borrowed pointers. The explicit count=0 path calls free and sets NULL, avoiding reliance on zero-size realloc behavior. Newly added elements are not initialized.'},
    checks: {0: 'Start with *owner == NULL and count=4 → allocate a buffer; initialized elements survive a later successful expansion.', 2: 'Inject allocation failure → the function returns 0 and preserves the old pointer and data; an excessive count is rejected before realloc is called.'},
    tradeoff: 'The example tracks only the address, not the logical length. A real container must update its pointer and metadata consistently, and only after allocation succeeds.',
    challenge: 'Put pointer, length, and capacity in a structure and verify that all three remain unchanged after a failed expansion.'
  },
  'window-totals': {
    steps: {
      0: 'Inspect the three rows produced by the payments CTE. Two payments for account 7 have the same timestamp. SUM with GROUP BY would combine them into an aggregate; a window function instead attaches a result to each input row.',
      1: 'PARTITION BY account_id starts an independent total for each account. ORDER BY paid_at, id inside OVER defines accumulation order. Here, id breaks timestamp ties; the ordering keys must also uniquely order rows in a real table.',
      2: 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW includes all preceding rows and the current row. The final ORDER BY controls presentation, not the window calculation. These are separate contracts, so the query keeps both.'
    },
    checks: {2: 'Add a later payment of -4 for account 7 → its running total is 26; account 8 still has 5.'},
    question: 'What changes if the window uses only ORDER BY paid_at and the default frame?',
    answer: 'Rows with the same timestamp are peers in that ordering. The default frame with ORDER BY includes the peer group, so both payments can show 30 immediately. An explicit ROWS frame and a unique ordering key provide row-by-row accumulation.',
    tradeoff: 'The query does not define policies for NULL amounts, time zones, or cancelled payments. Define those before using it in a report. On large tables, inspect the execution plan and sorting with EXPLAIN; a window function does not make the work free.',
    challenge: 'Compare row-by-row and daily totals for the same payments, and explain which question each calculation answers.'
  },
  'concurrent-stock': {
    goal: 'Reserve the last item only once and distinguish insufficient stock from a technical transaction failure.',
    steps: {
      0: 'Create the table once in a test database and verify stock=1. Open two independent sessions. In session A, execute BEGIN ISOLATION LEVEL READ COMMITTED and the UPDATE, but delay COMMIT: A sees its change, and the row is locked against concurrent updates.',
      1: 'Run the same UPDATE in session B. It waits for A to finish. If A commits before B’s lock_timeout expires, PostgreSQL rechecks stock > 0 against the updated row and B returns zero rows. The condition and decrement are in one statement, with no separate, potentially stale SELECT between them.',
      2: 'Repeat with ROLLBACK in A: after the lock is released, B can reserve the item. Separately hold A open for more than two seconds: B receives a timeout error and must ROLLBACK. This is a transaction failure, not an out-of-stock response.'
    },
    checks: {0: 'A commits stock=0 before B times out → A returns one row, B returns zero rows, and final stock=0.', 1: 'A rolls back before B times out → B returns one row and leaves stock=0 after COMMIT.', 2: 'A holds the lock for more than 2s → B receives a lock-wait timeout; after ROLLBACK, the connection can be used again.'},
    question: 'Is it safe to retry unconditionally if the response to COMMIT is lost?',
    answer: 'No. The server may have committed the reservation before the connection was lost. Repeating the request could deduct another item. Safe retries require a stable operation identifier and an explicit idempotency mechanism.',
    tradeoff: 'Zero returned rows here can mean either a missing item or insufficient stock. Distinguishing those cases requires a separate response contract. CHECK protects the table invariant, but does not solve duplicate requests or payment reconciliation.',
    challenge: 'Draw two-session timelines for commit, rollback, and timeout. Define bounded retries only for explicitly identified technical failures.'
  },
  'schema-contract': {
    goal: 'Express an expected order structure as a testable schema and identify exactly what it does and does not validate.',
    steps: {
      0: 'Choose a validator supporting draft 2020-12 and supply the schema and data separately. Syntactically valid JSON can be a number or an array, so the root type: object constraint is essential.',
      1: 'properties constrains known fields, while required separately demands their presence. items must be a nonempty array. Each array element has its own type, required, and additionalProperties constraints; root-level rules do not automatically apply to nested objects.',
      2: 'quantity must be an integer value of at least one. JSON Schema also treats 1.0 as an integer, but rejects the string "1". minLength: 1 rejects empty id and sku values without trimming them, so whitespace-only strings still pass this schema.'
    },
    checks: {2: 'Add debug at the root or price to an item → validation fails because additionalProperties: false is declared at the relevant object level.'},
    answer: 'No. The schema checks structure and declared local constraints. The application must check SKU existence, current prices, access rights, and sufficient stock against current data.',
    tradeoff: 'Rejecting unknown fields catches typos, but a newly added producer field may then break an older consumer. Define an extension policy that agrees with the versioning contract.',
    challenge: 'Reject whitespace-only sku values and add separate invalid fixtures. Change one condition per fixture so the reason for rejection is clear.'
  },
  'contract-evolution': {
    goal: 'Design an event that retains its meaning across language runtimes and consumer versions.',
    steps: {
      0: 'Define the envelope first: schemaVersion identifies the message structure, eventType describes its meaning, and eventId identifies the event. The string "9007199254740993" preserves every digit in JavaScript and Python; that integer cannot be represented exactly as a JavaScript number.',
      1: 'payload separates event-specific data from the envelope. With amountMinor=1250 and currency=USD, the contract must explicitly mean USD 12.50. Do not assume every currency uses two decimal places. Define the allowed amount range and whether negative values are valid for this event type.',
      2: 'Inspect schemaVersion before interpreting payload. Route an unknown version to a defined rejection path or a dedicated handler. Adding an optional field is compatible only when the older consumer permits it to be ignored; additionalProperties: false can make that same change incompatible.'
    },
    checks: {0: 'Parse, serialize, and parse the event in JavaScript and Python → eventId remains a string containing the same digits.', 1: 'Add an optional field at an allowed envelope level → the old consumer follows its documented unknown-field policy.', 2: 'schemaVersion=99 or an out-of-range amountMinor → controlled rejection rather than guessing the new structure.'},
    question: 'Is changing eventId from a number to a string a backward-compatible fix?',
    answer: 'Not for a consumer expecting a number. The displayed digits may look identical, but the field’s type contract changed. Use a new version or a documented migration with a compatibility period.',
    tradeoff: 'Versioning does not replace delivery, replay, or idempotency rules. Object key order should not change message meaning, and plain JSON.stringify is not a universal canonical representation for digital signatures.'
  },
  'exhaustive-unions': {
    steps: {
      0: 'The three State variants have a literal kind discriminant. success requires value, failure requires error, and loading does not pretend either is available. One object type with many optional fields would permit invalid combinations.',
      1: 'switch narrows the type using kind. Inside the success branch, state.value is available; before narrowing, it is not. Run tsc with strict: true and noEmit to check types instead of relying only on executing the resulting JavaScript.',
      2: 'After every variant is handled, state has type never in the default branch. Add {kind:"empty"} to the union: assertNever(state) now causes a compiler error. Handle case "empty" to restore a successful check; do not suppress the signal with as never.'
    },
    checks: {1: 'A success object without value, or reading state.error before narrowing → a type-checking error.', 2: 'Add the empty variant without a matching case → an error at assertNever; adding the case makes type checking pass.'},
    question: 'Why does assertNever throw if a never value is supposedly unreachable?',
    answer: 'Types are erased in JavaScript, and unchecked external input or any can violate the assumption. Throwing does not replace validation, but prevents the function from silently returning undefined in that case.',
    tradeoff: 'A discriminated union models a finite set of internal states well. It does not prove that incoming JSON has that shape; validate data separately at the external boundary.',
    challenge: 'Add a refreshing state that retains the previous value, then update every handler without making all fields optional.'
  },
  'runtime-domain-boundary': {
    steps: {
      1: 'cents checks typeof number, Number.isSafeInteger, and non-negativity. This rejects strings, fractions, NaN, Infinity, and values outside the safe integer range. NaN is not valid JSON syntax, so test that case by calling cents directly.',
      2: 'Apply the Cents brand only after validation. At runtime the value remains an ordinary number; no symbol property is attached to it. The brand helps typed functions avoid accepting an arbitrary number by mistake.'
    },
    checks: {0: '{"amount":0} and {"amount":1250} → success; missing amount, null, [], or the string "1250" → failure.', 2: 'With tsc --strict, a function taking Cents rejects an ordinary number but accepts a value returned by cents after validation.'},
    question: 'Does the brand automatically make arithmetic on amounts safe?',
    answer: 'No. Even adding two valid amounts can exceed the safe range. Validate arithmetic results again or provide domain operations that enforce bounds.',
    tradeoff: 'The brand cannot protect against any, unsafe type assertions, or untyped JavaScript. Cents also carries no currency: multi-currency code needs a contract that prevents accidentally adding USD and EUR.',
    challenge: 'Write addCents that revalidates the sum and test overflow. Separately define a lossless representation for transferring amounts between services.'
  },
  'prepared-queries': {
    steps: {
      0: 'Configure PDO::ERRMODE_EXCEPTION and a test users table. The first guard accepts only int or string, preventing implicit conversion of true, floats, or arrays into identifiers. FILTER_VALIDATE_INT with min_range=1 returns a validated integer or false.',
      1: 'Test validation failure with === false. Keep the SQL structure constant and bind :id as a value using PDO::PARAM_INT. A value parameter cannot substitute a table name, column name, or sort direction.',
      2: 'execute runs the query and fetch(PDO::FETCH_ASSOC) returns a row array or false. Convert only a missing row into null. Connection and SQL errors in exception mode must reach the caller instead of appearing to mean that the user does not exist.'
    },
    checks: {0: 'Existing id 1 or string "1" → the matching row array; a positive id that does not exist → null.', 2: 'A missing test table or a PDO failure → an exception, not null or an empty successful result.'},
    question: 'Does using a prepared query authorize access to any user’s record?',
    answer: 'No. It separates data from SQL syntax. Record-level authorization is a separate application rule that must be checked before execution or enforced in the query conditions.',
    tradeoff: 'FILTER_VALIDATE_INT has its own accepted text format and PHP int range. If an API requires canonical decimal identifiers without whitespace or a leading plus, enforce that separately. Do not cast large string identifiers to int without a range check.'
  },
  'transaction-boundary': {
    steps: {
      0: 'Use a transactional SQL engine, PDO in exception mode, and an inventory table with a unique id and integer stock. Reject quantity < 1 and an already active transaction before beginTransaction: this function must not accidentally commit another owner’s work.',
      1: 'One UPDATE checks stock >= :minimum and decrements stock atomically. Distinct parameter names :qty and :minimum work with native prepared statements that do not permit repeating a named parameter. rowCount must equal one; zero means no reservation was made.',
      2: 'Commit on success; roll back and return false for insufficient stock. catch attempts to roll back any active transaction. If rollback also fails, the new exception reports that failure while getPrevious() retains the original cause. SQL rollback cannot undo an HTTP request or an email.'
    },
    checks: {1: 'stock=1, quantity=2 → false and unchanged stock=1; an injected SQL error → an exception and rollback.'},
    question: 'Does an exception from commit prove that the changes were not saved?',
    answer: 'No. After a lost connection, the client may not know whether the commit succeeded. Automatically repeating the reservation without an operation identifier can deduct stock twice.',
    tradeoff: 'The bool result does not distinguish a missing id from insufficient stock. After rollback fails, do not assume the connection is usable. Define retry policies for deadlocks or serialization failures and a separate connection-recovery policy.',
    challenge: 'Add a two-session test for the last unit and a rollback-failure test that verifies preservation of the original error cause.'
  },
  'pipeline-functions': {
    steps: {0: 'ValueFromPipeline accepts path strings from the pipeline. process runs once per input value; moving the work outside it would change behavior for multiple files.', 1: 'Get-Item -LiteralPath treats square brackets literally, not as wildcard syntax. -ErrorAction Stop makes retrieval errors terminating, so callers can catch them. PSIsContainer rejects a directory because directory metadata does not satisfy the file-size contract.', 2: '[pscustomobject] creates an object with Name and Bytes properties. Keep Bytes numeric and do not call Format-Table inside the function. Let callers use Where-Object, Sort-Object, Export-Csv, or format at the final display boundary.'},
    checks: {2: 'A missing path or a directory → a terminating error; successful objects can be passed to ConvertTo-Csv without parsing a displayed table.'},
    question: 'Does an error on the second file revoke the object already emitted for the first?',
    answer: 'No. The pipeline emits results incrementally. For all-or-nothing processing of a set, the caller must first collect and validate the complete result before applying changes.',
    tradeoff: 'The current contract accepts path strings and stops on an error. Accepting FileInfo objects or continuing with explicit failure records can be useful, but those extensions need documented contracts.'
  },
  'shouldprocess-contract': {
    goal: 'Provide an accurate rename preview and perform the mutation only when ShouldProcess returns approval.',
    steps: {0: 'Work with a test file in a dedicated temporary directory. SupportsShouldProcess adds -WhatIf and -Confirm, but does not itself prevent file mutations. Get-Item only reads state and identifies the exact target.', 1: 'Before mutation, check the object type and whether the destination name already exists. NewName is a name in the same directory; LiteralPath keeps square brackets from being interpreted as wildcard syntax. Validation failures still remain errors in WhatIf mode.', 2: 'Put Rename-Item inside if ($PSCmdlet.ShouldProcess(...)). With -WhatIf, the block is skipped and PowerShell displays the proposed action. -ErrorAction Stop ensures a failed rename cannot be reported as a successful operation.'},
    checks: {1: 'Run normally on the test file → the original name is gone, and the .bak file contains the same bytes.'},
    question: 'Why does WhatIf not guarantee that a later real run will have the same outcome?',
    tradeoff: 'ShouldProcess controls approval for an individual mutation; it does not provide a transaction across a batch of files. Bulk operations need explicit partial-success, retry, and result-logging policies.',
    challenge: 'Accept pipeline input and verify that each mutation has its own ShouldProcess check, while -WhatIf leaves every file unchanged.'
  },
};

const sourceNotes = {...lessonNotes, ...extraLessonNotes};
export const englishTeachingOverrides = {};
for (const [id, fields] of Object.entries(corrections)) {
  if (!sourceNotes[id]) throw new Error(`Unknown English editorial lesson: ${id}`);
  for (const [field, replacement] of Object.entries(fields)) {
    const source = sourceNotes[id][field];
    if (typeof replacement === 'string') {
      if (typeof source !== 'string') throw new Error(`Invalid English editorial field: ${id}/${field}`);
      englishTeachingOverrides[source] = replacement;
    } else {
      for (const [index, text] of Object.entries(replacement)) {
        if (!Array.isArray(source) || typeof source[index] !== 'string') throw new Error(`Invalid English editorial item: ${id}/${field}/${index}`);
        englishTeachingOverrides[source[index]] = text;
      }
    }
  }
}
