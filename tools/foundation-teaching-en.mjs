// Editorial English corrections for the first lessons; the translation cache stays untouched.
import {foundationNotes} from './foundations.mjs';

const corrections = {
  swift: {
    goal: 'Parse a number from text without crashing, and distinguish conversion failure from a value that violates a rule.',
    steps: {
      0: 'Save the code as lesson.swift and run swift lesson.swift in a terminal. func declares a function. Its text parameter has type String, while the Int? return type means either an integer or nil.',
      1: 'Int(text) attempts conversion: "3" produces a number, while "hello" produces nil. guard let binds a successful result to quantity and returns nil on failure. The _ argument label allows the call positiveQuantity("3") without a label.',
      2: 'The second guard checks quantity > 0. Zero is a valid integer but not a positive quantity. The for loop checks three strings in order, and if let exposes a number only when the function returns one.'
    },
    checks: {0: 'Run the supplied example → Quantity: 3, followed by Invalid quantity twice, each on a separate line.', 1: 'Add "-2" to the array → Invalid quantity, even though conversion to Int succeeds.'},
    answer: 'The ! operator force-unwraps an optional. If conversion returned nil, the program crashes. Optional binding handles both outcomes explicitly and lets the caller display a useful message.',
    tradeoff: 'Here, nil represents both malformed text and a nonpositive integer. This is a simple starting contract; if users need different explanations, return distinct failure reasons.',
    challenge: 'Complete the maximum-quantity exercise, test both boundaries, and explain why the upper-bound check belongs in the function rather than only in the printing code.'
  },
  dart: {
    goal: 'Handle null, empty text, and whitespace-only text as distinct inputs that share a defined display fallback.',
    steps: {1: 'name?.trim() removes leading and trailing whitespace only if name is non-null. For null, trim is not called. The ?? operator supplies an empty string in that case, so cleaned is always a String.'},
    checks: {0: 'displayName(" Ada ") → "Ada", with no surrounding whitespace.'},
    question: 'Why does name ?? "Guest" not produce the same behavior?',
    answer: 'The ?? operator handles only null. Empty and whitespace-only strings are already non-null values, so they remain unchanged. Normalization and checking for emptiness are separate operations.',
    tradeoff: 'This function prepares a label for display; it does not validate a person’s name. Do not silently use Guest to repair a required registration field where an error message is needed.',
    challenge: 'Add a named fallback parameter and test both fallback: "Reader" and a call that omits it. Decide separately whether an empty fallback is allowed.'
  },
  assembler: {
    steps: {
      0: 'This example targets Linux x86-64 with NASM and GNU ld. nasm assembles lesson.o, ld links the executable lesson, and ./lesson runs it. Windows uses a different system-call contract.',
      1: 'In .rodata, the bytes for "Hello" and byte 10 form the message including its newline. message labels the starting address, and message_length equ $ - message computes its byte length. The address of the message is different from the character value H.',
      2: 'Before the first syscall, EAX holds the write syscall number, EDI the standard-output file descriptor, RSI the buffer address, and EDX the byte length. The next syscall, number 60, exits the program. xor edi,edi sets exit status zero; ret is not a substitute for explicitly exiting from _start.'
    },
    checks: {0: 'Assemble, link, and run the supplied example → the terminal displays Hello followed by one newline.', 2: 'Change only the message text to Ready → the new text is printed without manually updating message_length.'},
    answer: 'The assembler computes the difference between the current position $ and the message address at assembly time. The length includes every declared byte, including the final newline byte 10.',
    tradeoff: 'This introductory example does not yet check write’s return value. Real writes can be partial or fail; the professional lesson explains how to handle those cases.'
  },
  c: {
    steps: {
      0: 'Save the code as lesson.c and compile it with the command in the Environment section. main runs the example. The values array contains four int elements, indexed from zero: 0, 1, 2, 3.',
      1: 'count_positive receives a pointer to the first element and the number of available elements, length. const prevents modification through this parameter. size_t represents sizes and counts; count starts at zero.',
      2: 'The loop checks i < length before each read. values[i] > 0 matches 3 and 1, so count reaches 2. sizeof values / sizeof values[0] computes the element count where values is still an actual array. printf uses %zu to display size_t.'
    },
    question: 'What happens if the loop condition is changed to i <= length?',
    answer: 'The loop attempts to read values[length], one element past the valid range. This out-of-bounds access has undefined behavior, so its result is not predictable.',
    tradeoff: 'A pointer does not carry the array length. The caller must supply a valid address and matching count; const cannot protect against an incorrect length or invalid pointer.',
    challenge: 'Add a threshold parameter and test >= with a value exactly equal to it. Keep the i < length condition that bounds array access.'
  },
  sql: {
    steps: {
      0: 'Run the example as one SQL statement in PostgreSQL. WITH sales gives the VALUES rows a name scoped to this query. Each row has category, amount_cents, and paid columns, which the rest of the query references.',
      1: 'First apply WHERE paid = true: the unpaid books sale for 900 cents is excluded. GROUP BY category groups the remaining rows, and SUM adds the amounts in each group. The books total is therefore 1200 + 300.',
      2: 'SELECT returns the category and calculated total_cents; AS names the result column. ORDER BY category makes display order explicit. To exclude a group whose total is too small, place the aggregate condition in HAVING after GROUP BY.'
    },
    checks: {0: 'Original query → books, 1500 followed by stationery, 300.', 1: 'Set paid to true for the 900-cent sale → the books total becomes 2400.'},
    question: 'Why is WHERE amount_cents >= 1000 not equivalent to HAVING SUM(amount_cents) >= 1000?',
    answer: 'WHERE tests individual sales before aggregation. It would discard the paid books sale for 300. HAVING tests the completed category total and keeps the contributions to that qualifying group together.',
    tradeoff: 'Integer cents let this first example avoid fractional arithmetic. It assumes one currency and valid input data; returns, NULL values, and multiple currencies require separate policies.'
  },
  json: {
    steps: {0: 'Save the example as UTF-8 lesson.json and run python -m json.tool lesson.json. JSON is data, not executable commands. The tool parses it and displays either a formatted document or a syntax error.', 1: 'Braces enclose an object containing key-value pairs; square brackets enclose an ordered array. books remains an array even with only one book. Keys and string values use double quotes, while pages is an unquoted number.'},
    checks: {0: 'Supplied file → syntax validation succeeds and books contains one object.'},
    answer: 'No. Negative numbers are valid JSON. Requiring a positive page count is an application rule or a JSON Schema constraint, which the next lesson introduces.',
    tradeoff: 'An array preserves book order, but object property order should not determine meaning. Use unique keys: some parsers accept duplicates and silently retain only one value.',
    challenge: 'Explain the difference between an absent author property, author: null, and author: "". Assign a deliberate meaning to each state in your catalogue.'
  },
  typescript: {
    goal: 'Describe a task object’s shape and catch invalid calls before executing JavaScript.',
    steps: {
      0: 'Create lesson.ts, run tsc --strict --target ES2020 lesson.ts, check that it reports no errors, then run node lesson.js. TypeScript adds static type checking to JavaScript; checking and execution are separate steps.',
      1: 'type Task declares two required fields: title is a string and done is a boolean. task: Task requires that input shape; : string after the parameter list declares the return type. Declaring a type does not construct an object.',
      2: 'The conditional expression chooses [x] for true and [ ] for false. The function returns the marker, a space, and the task title. Try done: "yes": the type checker should reject a string where a boolean is required. Correct the data instead of hiding the error with as.'
    },
    checks: {2: 'Omit title or pass done: "yes" → tsc --strict reports a type error.'},
    answer: 'Type annotations are erased when JavaScript is emitted. External data may not match the declared shape, and as Task performs no runtime validation. Validate values at the boundary between external data and typed code.',
    tradeoff: 'Type checking catches many invalid calls quickly, but does not replace behavioral tests. By default, the compiler may emit JavaScript even when it reports errors; --noEmitOnError prevents emission in that case.',
    challenge: 'Add owner?: string, compare objects with and without that property, and ensure the displayed label never contains an accidental undefined.'
  },
  php: {
    goal: 'Select values from a list and return them from a function separately from display formatting.',
    steps: {1: 'foreach visits each record as $task. The === false condition matches the boolean false exactly; the string "false" and number 0 do not pass that strict comparison. The initially empty $titles array collects only unfinished task titles.', 2: '$titles[] appends a value, preserving input order. return gives the list to the caller. Only afterwards does implode join the titles with commas and echo print the result. Separating these steps lets callers reuse the data without printing it.'},
    answer: 'No. The array type does not specify the shape of each record. strict_types does not replace validation of fields, their types, or external data rules. In this example, the program constructs records that already satisfy the contract.',
    tradeoff: 'Returning data allows tests, serialization, and different presentation formats. Rendering titles in HTML requires escaping for the relevant HTML context; plain console output does not require HTML escaping.',
    challenge: 'Add a limit parameter, define behavior for a negative limit, and verify that limit=0 returns no titles.'
  },
  powershell: {
    goal: 'Build a pipeline of structured objects and retain their properties until the final formatting step.',
    steps: {1: 'The | operator passes objects to the next command. In Where-Object, $_ is the current object, .Minutes reads its property, and -le means less than or equal to. A limit of 15 keeps Read and Setup.', 2: 'Sort-Object Minutes, Name sorts first by duration and then by name to break ties. Select-Object retains the requested properties. $result still contains objects; Format-Table is used only at the end for display.'},
    checks: {1: 'Raise the limit to 20 → Practice is included; adding Select-Object -First 2 retains the two shortest tasks.'},
    answer: 'Format-Table emits formatting records for display. Subsequent commands no longer receive the original task objects with their properties. Filter, sort, and export before formatting.',
    tradeoff: 'An object pipeline works with properties without parsing screen output. Those property names and types form the contract between commands; an arbitrary text string cannot substitute for a task object.'
  },
  html: {
    steps: {0: 'Save the example as plain text with an .html extension. The doctype selects standards mode; lang identifies the language and charset specifies the encoding. title appears in the browser tab, while h1 appears on the page.', 2: 'href="#reading" links to the element with id="reading" in the current document. Rename the id without updating href and observe the broken link, then fix both values. This tests the relationship instead of merely copying markup.'},
    checks: {1: 'Press Tab, then Enter on Reading list → the URL includes #reading and the target element exists.'},
    challenge: 'Create a second HTML file and link to it with a relative URL. Compare navigating to that document with following a same-page #id link.'
  },
  css: {
    steps: {1: 'padding adds space inside the border, while margin adds space outside it. max-width caps the width; auto horizontal margins center the constrained block. border-box includes padding and borders within a specified width.', 2: 'Narrow the browser window and inspect the Computed panel in DevTools. The card shrinks to the available width and grows vertically to fit its text. overflow-wrap allows an otherwise unbreakable word to wrap instead of overflowing the card.'},
    checks: {0: '320px viewport → the card fits within the body’s padding.', 2: 'Put a long unbroken string in a paragraph → it wraps inside the card.'},
    answer: 'The required height changes with the number of text lines. A fixed height could clip content after a width, zoom, or translation change; automatic height keeps the content available.',
    tradeoff: 'A single flexible block often needs no media query. Add breakpoints when the composition changes, rather than to repair every unsuitable fixed dimension.'
  },
  javascript: {
    steps: {0: 'prices is a function parameter, while [250,400,150] is the argument supplied by one call. let total permits reassignment. const prices prevents reassigning that variable but does not freeze the array itself.', 1: 'for...of yields 250, 400, and 150 in order. After each total += price, the accumulator holds 250, 650, then 800. Predict this sequence before running the code and compare it with temporary console.log output inside the loop.', 2: 'return gives the number back to the caller; console.log merely displays it. For [], the loop runs zero times and the initial total of zero is returned. This is a defined boundary case, not an error.'},
    answer: 'The + operator can switch to string concatenation. This example’s contract accepts numbers; validate types at an external boundary instead of relying on implicit conversion.',
    tradeoff: 'Integer cents simplify the example. A real system also needs currency, numeric-range, and rounding policies, which this function does not yet implement.'
  },
  python: {
    goal: 'Separate calculation from presentation and handle an empty data set explicitly.',
    steps: {2: 'The caller checks result is None to identify an absent result precisely. For [-2,2], the mean is 0.0, which must be shown as a valid result rather than confused with empty input.'},
    checks: {1: '[] → None; the display branch prints No measurements.'},
    question: 'Why would checking if result be incorrect here?',
    answer: 'Both zero and None are false in a truth-value test, but they represent different states: a computed mean of zero and no mean at all.'
  },
  csharp: {
    goal: 'Read a typed function, trace its loop, and test the exact comparison boundary.',
    steps: {0: 'In the signature, int[] describes the array of ages and int minimum declares the threshold parameter. The int before the function name is the return type. The local count starts at zero on every call.', 1: 'foreach visits each age. The condition is false for 17 and true for 18, 21, and 65. count++ increments only when the condition is true, giving a final count of 3.'},
    question: 'Why does count not retain the result of the previous call?',
    tradeoff: 'The int type permits integer values but does not establish that an age is meaningful. Domain validation and handling null input are separate decisions beyond this first example.',
    challenge: 'Reject negative ages and specify whether one invalid age rejects the entire input or only that record.'
  },
  cpp: {
    goal: 'Pass a collection to a function for reading and identify who owns its data.',
    steps: {0: 'The scores vector in main owns its elements. const std::vector<int>& refers to that collection without copying it. const prevents modification through this parameter.', 1: 'std::size_t is appropriate for the count. During each iteration, score is the current integer; the condition is false for 45 and true for 60, 90, and 75. Prefix ++ increments the counter.'},
    answer: 'The function would take the vector by value, copying the caller’s vector in this example. The result would remain the same, but copying a large collection can be expensive.',
    tradeoff: 'A reference is efficient while the owner remains alive. Do not retain it for later use without an explicit guarantee that the original vector will still exist.',
    challenge: 'Temporarily try assigning to scores[0] inside the function and read the compiler error, then restore the valid code.'
  },
  java: {
    steps: {0: 'Name the file FirstLesson.java because it declares public class FirstLesson. The JVM enters main, which calls displayName with different arguments.', 1: 'raw.strip() produces a string value without surrounding whitespace, which is stored in cleaned. It does not modify the original String in place.', 2: 'If cleaned.isEmpty(), the early return produces Guest. Otherwise, the second return produces the normalized name. Both paths give a clearly defined display result.'},
    answer: 'An empty string is a String object with length zero. null means there is no object reference; calling strip on null requires separate handling.',
    tradeoff: 'Normalization can improve presentation but should not arbitrarily change meaning. For example, converting names to lowercase is not part of this function’s contract.'
  },
  rust: {
    goal: 'Distinguish an owned collection, a borrowed slice, and a newly created result.',
    steps: {0: 'values in main is an array of four i32 values. &values lets the function borrow it as a slice; ownership of the original array remains with main.', 1: 'result is a new Vec, and mut permits adding elements with push. The &value pattern reads each i32 value from the reference supplied by the loop. The numbers 3 and 1 are appended in their original order.', 2: 'Returning result transfers the new vector to the caller. main then prints both the filtered result and the original array: filtering created a new collection instead of removing elements from the input.'},
    answer: 'The function pushes elements into the new vector, so its binding must permit mutation. It only reads the input array and does not need mutable access to it.',
    tradeoff: 'A new vector makes the result convenient to use but requires extra memory. Returning a lazy iterator or modifying the input in place would require a different ownership contract.'
  },
  go: {
    goal: 'Count values with a map while keeping counting logic independent of display order.',
    steps: {0: 'make creates a map that can accept entries. strings.Fields splits text on whitespace, so repeated spaces do not create empty words.', 1: 'range supplies an index and a word. The index is unused, so _ discards it. Reading counts[word] for an absent key returns zero; ++ then stores a count of one.', 2: 'main reads specific keys in a chosen order: go, rust, java. Reading the absent java key also returns zero, without inserting it into the map. Do not rely on map iteration order when testing the algorithm.'},
    checks: {1: 'An empty string or whitespace-only string → an empty map.', 2: 'The missing java key reads as 0; len(counts) remains 2 for the original example.'},
    question: 'How can an absent key be distinguished from a stored value of zero?',
    answer: 'Use value, ok := counts[key]. The boolean ok reports whether the key exists, independently of its numeric value.',
    challenge: 'Build an alphabetically sorted key list for display while keeping the map as the counting data structure.'
  },
  ruby: {
    steps: {0: 'map visits raw_tags and returns a new array of block results. strip removes surrounding whitespace and downcase normalizes case, making the first and third tags equal.', 1: 'reject returns an array excluding values for which the block is true. strip has already turned a whitespace-only tag into an empty string, so empty? removes it from the result.', 2: 'uniq removes duplicates while preserving their first occurrence. The second p displays the original raw_tags array: none of these operations mutates its elements in place.'},
    tradeoff: 'Successive array operations create intermediate results and are easy to read for small inputs. The next lesson introduces lazy processing for larger streams.',
    challenge: 'Move reject before map, find an input whose output changes, and explain why the operation order matters.'
  },
};

export const foundationEnglishOverrides = {};
for (const [page, fields] of Object.entries(corrections)) {
  if (!foundationNotes[page]) throw new Error(`Unknown foundation editorial page: ${page}`);
  for (const [field, replacement] of Object.entries(fields)) {
    const source = foundationNotes[page][field];
    if (typeof replacement === 'string') {
      if (typeof source !== 'string') throw new Error(`Invalid foundation editorial field: ${page}/${field}`);
      foundationEnglishOverrides[source] = replacement;
    } else {
      for (const [index, text] of Object.entries(replacement)) {
        if (!Array.isArray(source) || typeof source[index] !== 'string') throw new Error(`Invalid foundation editorial item: ${page}/${field}/${index}`);
        foundationEnglishOverrides[source[index]] = text;
      }
    }
  }
}
