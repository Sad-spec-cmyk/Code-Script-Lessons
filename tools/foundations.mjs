// Complete first lessons. Code is shared unchanged between locales.
import {foundationNotesExtra} from './foundation-notes-extra.mjs';
const first=(text,code,reference)=>({level:'beginner',id:'foundations',text,code,reference});
const notes=(goal,steps,checks,question,answer,tradeoff,challenge)=>({goal,steps,checks,question,answer,tradeoff,challenge});

export const foundations={
  html:first({
    title:'Build a readable page with headings and links',
    prerequisites:'No HTML knowledge required. You need to save a plain-text file and open it in a browser.',
    environment:'Save the complete example as lesson.html using UTF-8, then open it in a browser. No server or packages are required.',
    explanation:'HTML describes the meaning and structure of content. Elements surround text with opening and closing tags; attributes supply extra information. Build a small reading page with one main heading, a navigation link and a list. The browser can navigate the document even before you add CSS or JavaScript.',
    pitfall:'A heading is a section label, not a way to make arbitrary text larger. Keep id values unique and make the fragment in href match the target id exactly.',
    task:'Add a Resources section containing a useful external link. Add a second navigation link that jumps to that section, and update the browser-tab title.',
    criteria:['The tab title describes the page; the page has one main heading and meaningful section headings.','Both navigation links reach existing, uniquely identified sections.','The page remains readable without CSS, and links can be reached with Tab and activated with Enter.'],
    hint:'Copy the h2-and-id pattern from the reading section, then point href at the new id with a leading #.'
  },`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My reading plan</title>
</head>
<body>
  <header>
    <h1>My reading plan</h1>
    <nav aria-label="Page sections"><a href="#reading">Reading list</a></nav>
  </header>
  <main>
    <section aria-labelledby="reading">
      <h2 id="reading">Reading list</h2>
      <p>Start with a small page and inspect each change.</p>
      <ul>
        <li>Understand headings</li>
        <li>Connect pages with links</li>
      </ul>
    </section>
  </main>
</body>
</html>`, 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax'),
  css:first({
    title:'Style a card with the box model and flexible width',
    prerequisites:'Recognize HTML elements, classes and the head/body structure.',
    environment:'Save the complete example as lesson.html and open it in a browser. Inspect the card using the browser developer tools.',
    explanation:'A CSS rule selects elements and assigns property values. The box model combines content, padding, border and margin. Start with one card that remains inside a narrow window; use a maximum width instead of a fixed width. This establishes a reliable layout before adding more advanced selectors or responsive components.',
    pitfall:'A fixed width plus padding can exceed the viewport. border-box makes declared widths include padding and border; it does not prevent every kind of overflow.',
    task:'Add a second paragraph and a reusable .muted class. Change the card maximum width to 36rem, then verify the page at narrow and wide widths.',
    criteria:['The card stays inside a 320px-wide viewport without horizontal scrolling.','At a wide viewport the card is centered and no wider than 36rem.','Changing .muted affects only elements with that class; the heading hierarchy remains unchanged.'],
    hint:'Inspect the computed width and padding separately. Use the existing card rule for layout and a separate class for text color.'
  },`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>A flexible card</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 1rem; font: 1rem/1.6 system-ui; }
    .card { max-width: 32rem; margin: 2rem auto; padding: 1.5rem;
            border: 1px solid #bbb; border-radius: .5rem; }
    .card h1 { margin-top: 0; line-height: 1.2; }
    .card p { overflow-wrap: anywhere; }
  </style>
</head>
<body>
  <main class="card">
    <h1>One useful component</h1>
    <p>This card grows with its content and fits a narrow screen.</p>
  </main>
</body>
</html>`, 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model'),
  javascript:first({
    title:'Calculate a basket total with a function and a loop',
    prerequisites:'No JavaScript knowledge required. Recognize a list of numbers and basic arithmetic.',
    environment:'Save as lesson.js and run node lesson.js with Node.js 18+, or paste the example into a browser console.',
    explanation:'A variable names a value, an array groups values, and a function turns input into a result. In this example prices are nonnegative integers in cents. A for...of loop visits each price and updates an accumulator. The function returns a number; printing it is a separate step, which makes the calculation easy to reuse and test.',
    pitfall:'The string "250" is not the number 250. Mixing strings with + can concatenate text instead of adding numbers. This first function expects already validated integer prices.',
    task:'Add an optional deliveryCents parameter with a default of 0. Include delivery once in the result without modifying the input array.',
    criteria:['The original [250,400,150] basket returns 800 with no delivery.','The same basket with deliveryCents=100 returns 900; an empty basket returns only the delivery amount.','Calling the function twice leaves the array unchanged and returns the same result.'],
    hint:'Initialize the accumulator from deliveryCents, then keep the existing loop.'
  },`function basketTotal(prices) {
  let total = 0;
  for (const price of prices) {
    total += price;
  }
  return total;
}

const prices = [250, 400, 150];
console.log(basketTotal(prices)); // 800
console.log(basketTotal([]));     // 0`, 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions'),
  python:first({
    title:'Summarize measurements with a function and an explicit empty case',
    prerequisites:'No Python knowledge required. Understand addition and the arithmetic mean.',
    environment:'Save as lesson.py and run python lesson.py with Python 3.10+.',
    explanation:'A Python function starts with def and uses indentation to group statements. This function accepts a list of numeric measurements and returns their mean. The empty-list case returns None because there is no mean to calculate. The caller decides how to present that absence, keeping calculation and display separate.',
    pitfall:'None means no result; 0 is a valid numeric result. A condition such as if result would confuse a zero mean with missing data. Compare with None explicitly.',
    task:'Add a minimum_count parameter, defaulting to 1. Return None when there are fewer measurements than requested, and keep zero as a valid mean.',
    criteria:['[10,20,30] with minimum_count=3 returns 20.0.','An empty list and a list shorter than minimum_count return None.','[-2,2] with minimum_count=2 returns 0.0 and is displayed as a number, not as missing data.'],
    hint:'Use len(values) before division, and leave the caller’s is None check in place.'
  },`def mean(values):
    if not values:
        return None
    total = 0
    for value in values:
        total += value
    return total / len(values)

result = mean([10, 20, 30])
if result is None:
    print("No measurements")
else:
    print(result)  # 20.0`, 'https://docs.python.org/3/tutorial/controlflow.html'),
  csharp:first({
    title:'Count matching values with types, parameters and a loop',
    prerequisites:'No C# knowledge required. Understand whole numbers and comparisons.',
    environment:'Use a .NET 8+ SDK console project: run dotnet new console -n FirstLesson in a new exercise folder, replace FirstLesson/Program.cs with this code, then run dotnet run --project FirstLesson.',
    explanation:'C# declares the kinds of values a function accepts and returns. int[] is an array of integers, and an int return value represents the count. foreach reads each age, while if decides whether it meets the minimum. The function computes a result without changing its input; Console.WriteLine displays that result.',
    pitfall:'A boundary matters: >= includes the minimum, whereas > excludes it. The sample assumes a non-null array of already validated ages.',
    task:'Create a CountInRange function with inclusive minimum and maximum parameters. Count ages inside both boundaries, and reject a minimum greater than the maximum with ArgumentException.',
    criteria:['For [17,18,21,65], the inclusive range 18..21 returns 2.','An empty array returns 0, and a value exactly equal to either boundary is counted.','A reversed range produces ArgumentException rather than a misleading count.'],
    hint:'Combine the two comparisons with && and validate the parameter relationship before the loop.'
  },`using System;

static int CountAtLeast(int[] ages, int minimum)
{
    int count = 0;
    foreach (int age in ages)
    {
        if (age >= minimum) count++;
    }
    return count;
}

int[] ages = { 17, 18, 21, 65 };
Console.WriteLine(CountAtLeast(ages, 18)); // 3
Console.WriteLine(CountAtLeast(Array.Empty<int>(), 18)); // 0`, 'https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/overview'),
  cpp:first({
    title:'Read a vector without copying and count completed scores',
    prerequisites:'No C++ knowledge required. Understand integer values and a threshold comparison.',
    environment:'Save as lesson.cpp. With a C++17 compiler, run g++ -std=c++17 -Wall -Wextra -pedantic lesson.cpp -o lesson, then run the resulting lesson executable.',
    explanation:'A vector owns a sequence of values. The function accepts const std::vector<int>&: a read-only reference, so it can inspect the caller’s vector without copying it. A range-based for loop visits each score. std::size_t is an unsigned type suitable for a count; std::cout writes the result.',
    pitfall:'The & in the parameter means a reference; removing it changes the parameter to a copy. const prevents modification through this reference but does not make every object in the program immutable.',
    task:'Add a function count_between that counts scores inside an inclusive range. Keep the input read-only and define a reversed range as returning 0.',
    criteria:['For [45,60,90,75], the range 60..80 returns 2.','An empty vector and a reversed range return 0.','Scores at both boundaries are counted, and the original vector is unchanged.'],
    hint:'Use score >= low && score <= high inside the existing loop pattern.'
  },`#include <cstddef>
#include <iostream>
#include <vector>

std::size_t count_passed(const std::vector<int>& scores, int pass_mark) {
    std::size_t count = 0;
    for (int score : scores) {
        if (score >= pass_mark) ++count;
    }
    return count;
}

int main() {
    const std::vector<int> scores{45, 60, 90, 75};
    std::cout << count_passed(scores, 60) << '\n'; // 3
}`, 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-in'),
  java:first({
    title:'Normalize names and separate empty input from useful text',
    prerequisites:'No Java knowledge required. Understand that a string stores text.',
    environment:'Save as FirstLesson.java. With JDK 17+, run javac FirstLesson.java, then java FirstLesson.',
    explanation:'A Java class groups methods. main is the entry point of this command-line program. displayName accepts a String, removes surrounding whitespace and returns either the cleaned value or a fallback. Strings are immutable: strip returns a value instead of changing the caller’s string.',
    pitfall:'An empty string and null are different. This first method expects a non-null String; a real external-input boundary must define how null is handled.',
    task:'Add a fallback parameter to displayName. Return that fallback for blank input, but preserve the exact letter case and internal spaces of a nonblank name.',
    criteria:['displayName(" Ada ", "Guest") returns "Ada".','An empty or whitespace-only string returns the supplied fallback.','"Ada Lovelace" preserves its internal space and letter case; the input string remains unchanged.'],
    hint:'Keep strip for surrounding whitespace and replace the fixed Guest value with the parameter.'
  },`public class FirstLesson {
    static String displayName(String raw) {
        String cleaned = raw.strip();
        if (cleaned.isEmpty()) return "Guest";
        return cleaned;
    }

    public static void main(String[] args) {
        System.out.println(displayName(" Ada ")); // Ada
        System.out.println(displayName("   "));   // Guest
    }
}`, 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html'),
  rust:first({
    title:'Borrow a slice and build a new collection',
    prerequisites:'No Rust knowledge required. Recognize a list of integers and a comparison.',
    environment:'Save as lesson.rs. With stable Rust, run rustc --edition 2021 lesson.rs -o lesson, then run the lesson executable.',
    explanation:'A slice is a borrowed view of a sequence. &[i32] lets a function read integers without taking ownership of the caller’s array. Vec::new creates a separate growable result. The loop borrows each value, and the &value pattern reads the integer value from that reference. Returning the Vec transfers the new collection to the caller.',
    pitfall:'The function creates a new vector; it does not remove elements from the input. Make that distinction explicit before learning mutable borrowing.',
    task:'Add a minimum parameter and return values greater than or equal to it, preserving their original order.',
    criteria:['For [-2,0,3,1] and minimum=1, the result is [3,1].','An empty slice returns an empty Vec, and a value equal to the minimum is retained.','The input array is still available and unchanged after the call.'],
    hint:'Replace the fixed comparison with the parameter, keeping the borrowed slice and push operation.'
  },`fn positive_values(values: &[i32]) -> Vec<i32> {
    let mut result = Vec::new();
    for &value in values {
        if value > 0 {
            result.push(value);
        }
    }
    result
}

fn main() {
    let values = [-2, 0, 3, 1];
    let positive = positive_values(&values);
    println!("{:?}", positive); // [3, 1]
    println!("{:?}", values);   // [-2, 0, 3, 1]
}`, 'https://doc.rust-lang.org/book/ch04-03-slices.html'),
  go:first({
    title:'Count words with a map and deterministic output',
    prerequisites:'No Go knowledge required. Understand words separated by whitespace.',
    environment:'Save as lesson.go. With Go 1.20+, run go run lesson.go.',
    explanation:'A map associates each key with a value. Here string keys represent words and int values represent counts. strings.Fields splits text on whitespace. The range loop visits each word; an absent map key reads as zero, so counts[word]++ records its first occurrence as well as later ones. Print selected keys explicitly instead of depending on map iteration order.',
    pitfall:'This example is case-sensitive and does not remove punctuation. "Go" and "go" are different keys. Map iteration order must not be used as a display-order contract.',
    task:'Normalize every word to lowercase before counting. Keep punctuation unchanged and document that rule.',
    criteria:['"Go go GO" produces a count of 3 for "go".','An empty or whitespace-only input produces an empty map.','"go go!" keeps separate keys for "go" and "go!" because punctuation normalization was not requested.'],
    hint:'Call strings.ToLower(word) inside the loop before using the map key.'
  },`package main

import (
    "fmt"
    "strings"
)

func wordCounts(text string) map[string]int {
    counts := make(map[string]int)
    for _, word := range strings.Fields(text) {
        counts[word]++
    }
    return counts
}

func main() {
    counts := wordCounts("go rust go")
    fmt.Println(counts["go"], counts["rust"], counts["java"]) // 2 1 0
}`, 'https://go.dev/tour/moretypes/19'),
  ruby:first({
    title:'Turn raw tags into a useful list',
    prerequisites:'No Ruby knowledge required. Recognize a list of strings.',
    environment:'Save as lesson.rb and run ruby lesson.rb with Ruby 3.x.',
    explanation:'A Ruby method groups a transformation. map creates a new array from the block result for each input; reject removes values matching its condition. This example trims tags, lowercases them, removes blanks and removes duplicates while preserving the first occurrence. p displays an inspectable result, including brackets and quotes.',
    pitfall:'Methods without ! here return new values. The raw input remains unchanged. Do not assume a method changes an object merely because its name describes a transformation.',
    task:'Add a maximum-length parameter and exclude normalized tags longer than that length. Apply the limit after trimming.',
    criteria:['[" Ruby ","CSS",""] with maximum length 4 yields ["ruby","css"].','Repeated tags differing only in case appear once, in first-occurrence order.','An empty input produces []; the original input array and strings remain unchanged.'],
    hint:'Add a reject block comparing tag.length with the parameter after normalization.'
  },`def normalize_tags(raw_tags)
  raw_tags
    .map { |tag| tag.strip.downcase }
    .reject { |tag| tag.empty? }
    .uniq
end

raw = [" Ruby ", "CSS", "ruby", "  "]
p normalize_tags(raw) # ["ruby", "css"]
p raw                # original values are unchanged`, 'https://docs.ruby-lang.org/en/master/Array.html'),
  swift:first({
    title:'Convert text safely with optional binding',
    prerequisites:'No Swift knowledge required. Understand text and whole numbers.',
    environment:'Save as lesson.swift. With Swift 5.9+ installed, run swift lesson.swift.',
    explanation:'A conversion can fail, so Int(text) produces an optional integer instead of always producing a number. The ? in Int? means the return value can be absent. guard let unwraps a successful conversion and exits early for invalid input. A second guard applies a separate domain rule: the quantity must be positive.',
    pitfall:'A forced unwrap with ! can crash for invalid text. A syntactically valid integer such as -2 still needs a domain check; conversion and validation solve different problems.',
    task:'Add a maximum parameter and accept quantities only in the inclusive range 1...maximum. Return nil for an invalid range or a quantity outside it.',
    criteria:['"3" with maximum=5 returns 3; both boundary values 1 and 5 are accepted.','"hello", "0", "-2" and "6" with maximum=5 return nil.','A maximum below 1 returns nil without a crash.'],
    hint:'Add the upper-bound comparison to the validation guard after optional binding.'
  },`func positiveQuantity(_ text: String) -> Int? {
    guard let quantity = Int(text) else { return nil }
    guard quantity > 0 else { return nil }
    return quantity
}

for text in ["3", "0", "hello"] {
    if let quantity = positiveQuantity(text) {
        print("Quantity: \\(quantity)")
    } else {
        print("Invalid quantity")
    }
}`, 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/thebasics/#Optionals'),
  dart:first({
    title:'Give nullable input a deliberate fallback',
    prerequisites:'No Dart knowledge required. Understand strings and a missing value.',
    environment:'Save as lesson.dart. With Dart 3+, run dart run lesson.dart.',
    explanation:'String? permits either text or null. The ?. operator calls trim only when text exists, and ?? supplies a fallback for null. A blank string is still a string, so it needs an additional isEmpty check. This small function turns several input states into a single display label without forcing away null safety.',
    pitfall:'?? handles null, not an empty string. Replacing the complete function with name ?? "Guest" would preserve whitespace-only names.',
    task:'Add a named fallback parameter with the default "Guest". Use it for both null and blank input while keeping a nonblank name trimmed.',
    criteria:['" Ada " returns "Ada".','null, "" and whitespace-only input return the chosen fallback.','Omitting fallback uses "Guest"; providing fallback: "Reader" changes only missing or blank names.'],
    hint:'Keep the normalization and isEmpty decision; replace the fixed Guest value with a named parameter.'
  },`String displayName(String? name) {
  final cleaned = name?.trim() ?? '';
  if (cleaned.isEmpty) return 'Guest';
  return cleaned;
}

void main() {
  print(displayName(' Ada ')); // Ada
  print(displayName(null));    // Guest
  print(displayName('   '));   // Guest
}`, 'https://dart.dev/null-safety/understanding-null-safety'),
  assembler:first({
    title:'Follow a Linux x86-64 program from registers to output',
    prerequisites:'No assembly knowledge required. Understand that bytes can encode text and a register stores a machine value.',
    environment:'Linux x86-64 with NASM and GNU ld, including an appropriate Linux VM or WSL environment. Save as lesson.asm; run nasm -f elf64 lesson.asm -o lesson.o, then ld lesson.o -o lesson, then ./lesson. These are not Windows x64 system calls.',
    explanation:'Assembly spells out low-level operations. This program stores a short message in a data section and starts executing at _start. Before syscall, registers contain the Linux operation number and its arguments. The first call writes bytes to standard output; the second exits with a status code. This first demonstration is intentionally smaller than a robust output routine.',
    pitfall:'A buffer address is not its first character, and the length is a count of bytes. The sample does not retry short writes or errors; the professional lesson develops that contract.',
    task:'Change the message to "Ready" followed by a newline. Keep its length computed from labels, and change the successful exit status to 7.',
    criteria:['The output contains Ready followed by one newline, without leftover bytes from the old text.','The source calculates message_length rather than hard-coding the old byte count.','In a shell, echo $? immediately after ./lesson reports 7; the program is assembled for elf64 Linux.'],
    hint:'The byte 10 is a newline. Change the exit argument in EDI before syscall number 60.'
  },`bits 64
default rel
section .rodata
message: db "Hello", 10
message_length equ $ - message

section .text
global _start
_start:
    mov eax, 1                 ; Linux write
    mov edi, 1                 ; standard output
    lea rsi, [rel message]     ; address of the bytes
    mov edx, message_length
    syscall

    mov eax, 60                ; Linux exit
    xor edi, edi               ; status 0
    syscall

section .note.GNU-stack noalloc noexec nowrite progbits`, 'https://www.nasm.us/doc/nasm02.html'),
  c:first({
    title:'Traverse an array with an explicit length',
    prerequisites:'No C knowledge required. Understand integer values, zero-based positions and a count.',
    environment:'Save as lesson.c. With a C11 compiler, run cc -std=c11 -Wall -Wextra -pedantic lesson.c -o lesson, then run the lesson executable.',
    explanation:'An array stores adjacent elements. A C function receiving a pointer does not automatically know how many elements are available, so the length is a separate parameter. The loop checks i < length before reading values[i]. const expresses that this function only reads the elements; it does not make an invalid address or length safe.',
    pitfall:'Using <= instead of < reads one element past the end. Compute the array length where the real array exists, not inside a function whose parameter is a pointer.',
    task:'Add a threshold parameter and count values greater than or equal to it. Keep the explicit length and return zero when length is zero.',
    criteria:['For [-2,0,3,1] and threshold=1, the result is 2.','A zero length returns 0 without reading any elements.','The element at the threshold is counted, and the loop never indexes values[length].'],
    hint:'Only the condition inside the loop changes. Keep i < length as the memory-access boundary.'
  },`#include <stddef.h>
#include <stdio.h>

size_t count_positive(const int *values, size_t length) {
    size_t count = 0;
    for (size_t i = 0; i < length; ++i) {
        if (values[i] > 0) ++count;
    }
    return count;
}

int main(void) {
    const int values[] = {-2, 0, 3, 1};
    size_t length = sizeof values / sizeof values[0];
    printf("%zu\\n", count_positive(values, length)); // 2
    return 0;
}`, 'https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf'),
  sql:first({
    title:'Filter rows, group sales and order a result',
    prerequisites:'No SQL knowledge required. Understand a table with rows and named columns.',
    environment:'PostgreSQL 14+ query editor or psql. Run the entire example as one statement. The VALUES data is local to the query; no existing table is changed.',
    explanation:'SQL describes the result you want from rows. The WITH clause names a small input table for this query. WHERE keeps paid rows, GROUP BY gathers them by category, and SUM adds their amounts. The outer ORDER BY specifies display order. Amounts are integer cents so the example does not need floating-point rounding.',
    pitfall:'WHERE filters individual rows before aggregation; HAVING filters groups after aggregation. Without ORDER BY, result-row order is not a promise.',
    task:'Show only categories whose paid total is at least 1000 cents. Add a paid stationery sale of 400 cents, keeping all original rows.',
    criteria:['The original query returns books=1500 and stationery=300, ordered by category.','After adding the 400-cent sale, the stationery total is 700 and is excluded by the 1000-cent group threshold.','The unpaid 900-cent book sale never contributes to the total; a category with no paid rows is absent.'],
    hint:'Place HAVING SUM(amount_cents) >= 1000 after GROUP BY.'
  },`WITH sales(category, amount_cents, paid) AS (
  VALUES ('books', 1200, true),
         ('books', 300, true),
         ('books', 900, false),
         ('stationery', 300, true)
)
SELECT category, SUM(amount_cents) AS total_cents
FROM sales
WHERE paid = true
GROUP BY category
ORDER BY category;`, 'https://www.postgresql.org/docs/current/tutorial-agg.html'),
  json:first({
    title:'Represent a reading list as data with explicit types',
    prerequisites:'No programming knowledge required. Recognize text, numbers, true/false and a list.',
    environment:'Save as lesson.json using UTF-8. With Python 3, run python -m json.tool lesson.json to check syntax and format it. JSON is data, not an executable program.',
    explanation:'A JSON object maps double-quoted keys to values, and an array preserves an ordered list. Strings, numbers, booleans and null represent different kinds of data. This document contains a title and an array of books; each book has a page count and a completion flag. Valid syntax is the first check, while rules such as a positive page count need separate validation.',
    pitfall:'Comments, trailing commas and single-quoted strings are not valid JSON. The string "false" is text, whereas false is a boolean. Prefer unique object keys because duplicate-key handling varies between consumers.',
    task:'Add a second book with 120 pages and finished set to false. Give that book an author field with null to represent an explicitly absent author.',
    criteria:['The complete document passes the syntax checker without comments or trailing commas.','books remains an array of two objects; pages are numbers and finished values are booleans.','The new author field uses null, not the strings "null" or "None"; object keys are unique.'],
    hint:'Separate array elements with a comma, and leave the final element without a trailing comma.'
  },`{
  "title": "Weekend reading",
  "books": [
    {
      "title": "Small Programs",
      "pages": 80,
      "finished": true
    }
  ],
  "notes": null
}`, 'https://www.json.org/json-en.html'),
  typescript:first({
    title:'Describe a task object and let the compiler check calls',
    prerequisites:'Basic JavaScript functions, objects and if statements.',
    environment:'TypeScript 5+ compiler and Node.js. Save as lesson.ts; run tsc --strict --target ES2020 lesson.ts, then node lesson.js. Type checking must be run separately even if a runtime can execute TypeScript directly.',
    explanation:'A type alias describes the shape a value must have during checking. Task requires a string title and a boolean done flag. The function accepts that shape and promises a string result. TypeScript checks calls before producing JavaScript; the resulting program still runs with JavaScript semantics.',
    pitfall:'Type annotations do not validate JSON received at runtime. A value from an external source still needs checks; writing as Task is an assertion, not a validator.',
    task:'Add an optional owner string to Task. Include the owner in the label only when it is present, and keep the original output unchanged when it is absent.',
    criteria:['The original task still produces "[ ] Read the guide".','A completed task with owner="Ada" includes both the completed marker and Ada.','Passing done: "yes" fails tsc --strict; an omitted owner does not produce the text undefined.'],
    hint:'Use owner?: string in the type and narrow the optional value before formatting it.'
  },`type Task = {
  title: string;
  done: boolean;
};

function taskLabel(task: Task): string {
  const marker = task.done ? '[x]' : '[ ]';
  return marker + ' ' + task.title;
}

const task: Task = { title: 'Read the guide', done: false };
console.log(taskLabel(task)); // [ ] Read the guide`, 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html'),
  php:first({
    title:'Filter a collection and return data from a function',
    prerequisites:'No PHP knowledge required. Recognize named fields, a list and a boolean value.',
    environment:'Save as lesson.php and run php lesson.php with PHP 8.1+. This is a command-line example; no web server or database is required.',
    explanation:'PHP arrays can represent both a list and an associative record. Each task contains a title and a done flag. foreach visits the records, and === compares a flag strictly with false. The function collects titles into a new list; implode formats that list only at the output boundary.',
    pitfall:'A missing done field or a string such as "false" does not satisfy this data contract. The example uses trusted records; validate external records before reading their fields. HTML output would also need context-appropriate escaping.',
    task:'Add a limit parameter that returns at most that many unfinished titles in input order. Define limit=0 as returning an empty list.',
    criteria:['With the example data and limit=1, only Read the guide is returned.','With a larger limit, both unfinished titles are returned; completed tasks are excluded.','An empty list and limit=0 return []; the input records are unchanged.'],
    hint:'Return early for zero, then stop after the result count reaches the limit.'
  },`<?php
declare(strict_types=1);

function unfinishedTitles(array $tasks): array {
    $titles = [];
    foreach ($tasks as $task) {
        if ($task['done'] === false) {
            $titles[] = $task['title'];
        }
    }
    return $titles;
}

$tasks = [
    ['title' => 'Read the guide', 'done' => false],
    ['title' => 'Install PHP', 'done' => true],
    ['title' => 'Write a test', 'done' => false],
];
echo implode(', ', unfinishedTitles($tasks)), PHP_EOL;`, 'https://www.php.net/manual/en/control-structures.foreach.php'),
  powershell:first({
    title:'Filter and sort structured objects in a pipeline',
    prerequisites:'No PowerShell knowledge required. Recognize named fields, numbers and a list.',
    environment:'Save as lesson.ps1 and run pwsh -NoProfile -File ./lesson.ps1 with PowerShell 7+. The example only processes in-memory sample objects and does not change files or processes.',
    explanation:'A PowerShell pipeline passes objects rather than lines of display text. Each sample has Name and Minutes properties. Where-Object filters by a property, Sort-Object establishes an order, and Select-Object chooses the fields to keep. Formatting belongs at the end so earlier stages still receive structured data.',
    pitfall:'Format-Table produces formatting instructions, not the original task objects. Do not place it before filtering, sorting, exporting or calculating with those objects.',
    task:'Change the maximum duration to 20 minutes and show the two shortest matching tasks, preserving Name and Minutes as object properties until final display.',
    criteria:['The original query keeps Setup and Read, in increasing Minutes order.','The modified query includes tasks up to 20 minutes but returns only the two shortest.','The result can be piped to ConvertTo-Json before formatting and still contains Name and Minutes fields.'],
    hint:'Use Select-Object -First 2 after sorting, then select the named properties.'
  },`$tasks = @(
    [pscustomobject]@{ Name = 'Read'; Minutes = 10 }
    [pscustomobject]@{ Name = 'Practice'; Minutes = 20 }
    [pscustomobject]@{ Name = 'Setup'; Minutes = 5 }
)

$result = $tasks |
    Where-Object { $_.Minutes -le 15 } |
    Sort-Object Minutes, Name |
    Select-Object Name, Minutes

$result | Format-Table -AutoSize`, 'https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines'),
};

export const foundationNotes={
  ...foundationNotesExtra,
  html:notes(
    'Створити власний HTML-документ і пояснити роль кожної його основної частини.',
    ['Збережи приклад як звичайний текст із розширенням .html. doctype вмикає сучасний режим браузера; lang задає мову, charset — кодування. title видно у вкладці, а h1 — у самій сторінці.', 'header, nav і main описують призначення частин документа. Усередині section заголовок h2 називає тему, p містить абзац, а ul та li утворюють список. Теги вкладаються один в одного і закриваються у зворотному порядку.', 'Посилання href="#reading" шукає елемент з id="reading" у поточному документі. Перейменуй id без зміни href і спостерігай зламаний перехід, потім виправ обидва значення. Так ти перевіряєш зв’язок, а не просто копіюєш розмітку.'],
    ['Відкрий файл → вкладка має назву My reading plan, сторінка містить один h1.', 'Натисни Tab, потім Enter на Reading list → адреса отримує #reading, ціль існує.', 'Додай новий пункт li → браузер показує третій елемент списку без додаткового JavaScript.'],
    'Чому title і h1 не замінюють один одного?', 'title називає документ для вкладки та інших інтерфейсів браузера. h1 є видимим заголовком основного змісту. Вони можуть мати схожий текст, але виконують різні ролі.',
    'Семантичний HTML дає структуру й базову навігацію без скриптів. Зовнішній вигляд належить CSS; не вибирай рівень заголовка лише через бажаний розмір шрифту.',
    'Створи другий HTML-файл і додай звичайне відносне посилання на нього. Перевір відмінність від переходу за #id.'),
  css:notes(
    'Побачити зв’язок між CSS-правилом, розмірами блока та поведінкою сторінки на вузькому екрані.',
    ['.card — селектор класу: він застосовується до main з class="card". Усередині фігурних дужок кожна декларація має властивість і значення. Тимчасово зміни border, щоб переконатися, що редагуєш потрібне правило.', 'padding створює внутрішній простір, margin — зовнішній. max-width ставить верхню межу ширини, а auto для горизонтальних margin центрує обмежений блок. border-box включає рамку й padding у розрахунок заданої ширини.', 'Зменшуй вікно й дивись Computed у DevTools. Картка звужується разом із доступним простором, а її висота росте від тексту. overflow-wrap дозволяє розірвати надто довге слово, замість виходу тексту за рамку.'],
    ['Ширина вікна 320px → картка вміщується між відступами body.', 'Ширина 1200px → картка обмежена max-width і має вільний простір з обох боків.', 'Довгий рядок без пробілів у p → текст переноситься всередині картки.'],
    'Чому height не задано?', 'Висота залежить від кількості рядків. Фіксована висота могла б обрізати текст після зміни ширини, масштабу чи перекладу; природна висота зберігає весь зміст.',
    'Один гнучкий блок часто не потребує media query. Додавай точки перелому тоді, коли змінюється сама композиція, а не для виправлення кожного невдалого фіксованого розміру.',
    'Збільш масштаб браузера до 200% і перевір, що текст не накладається та всі посилання залишаються доступними.'),
  javascript:notes(
    'Написати функцію розрахунку, відстежити її проміжний стан і перевірити порожній вхід.',
    ['prices — параметр функції, а [250,400,150] — аргумент конкретного виклику. let total можна змінювати; const prices не дозволяє перепризначити змінну, але сам по собі не заморожує масив.', 'for...of по черзі дає 250, 400 та 150. Після кожного total += price значення накопичувача дорівнює 250, 650, 800. Запиши цю послідовність до запуску й звір її з тимчасовим console.log усередині циклу.', 'return передає число викликачу. console.log лише показує його. Для [] цикл не виконується жодного разу, тому початковий нуль стає результатом; це визначений крайовий випадок, а не окремий збій.'],
    ['[250,400,150] → 800.', '[] → 0; [0] → 0.', 'Два послідовні виклики з тим самим масивом → обидва 800, вміст масиву незмінний.'],
    'Що зміниться, якщо один елемент буде рядком "400"?', 'Оператор + може перейти до конкатенації тексту. Контракт прикладу приймає числа; на зовнішній межі потрібно перевірити типи, а не сподіватися на автоматичне перетворення.',
    'Цілі центи спрощують навчальний приклад. У справжній системі додатково визначають валюту, допустимі межі чисел і правила округлення; ця функція їх ще не реалізує.',
    'Додай перевірку, що кожна ціна є невід’ємним безпечним цілим числом, і протестуй рядок, від’ємне число та NaN.'),
  python:notes(
    'Відокремити обчислення від показу результату та правильно обробити відсутність даних.',
    ['def оголошує функцію, а відступи задають її тіло. values — список числових вимірювань. if not values спрацьовує для порожнього списку до ділення, тому помилки ділення на нуль немає.', 'total починається з нуля; цикл додає 10, потім 20, потім 30. len(values) повертає 3, а / дає середнє 20.0. Функція не друкує результат і може використовуватися в іншій програмі.', 'Викликач перевіряє result is None. Це точна перевірка відсутності. Для [-2,2] середнє дорівнює 0.0, і його потрібно показати як коректний результат, а не переплутати з порожнім входом.'],
    ['[10,20,30] → 20.0.', '[] → None, гілка показу друкує No measurements.', '[-2,2] → 0.0; [7] → 7.0.'],
    'Чому if result тут було б помилкою?', 'Нуль у логічній умові є хибним, так само як None. Проте ці значення означають різні стани: обчислене нульове середнє та відсутність середнього.',
    'Повернення None зручне, якщо відсутність вимірювань є нормальною. Якщо порожній список порушує контракт виклику, замість цього можна обрати виняток, але поведінку треба явно задокументувати.',
    'Виведи кількість вимірювань поряд із середнім та поясни, чому список текстових чисел потребує окремого парсингу.'),
  csharp:notes(
    'Прочитати типізовану функцію, пройти цикл вручну й перевірити точну межу умови.',
    ['У сигнатурі int[] описує масив вікових значень, а останній int minimum — поріг. Перший int перед назвою функції означає тип результату. Локальний count починається з нуля в кожному новому виклику.', 'foreach читає кожен age. Для 17 умова хибна, для 18, 21 та 65 — істинна. count++ додає одиницю лише за успішної перевірки, тому результат дорівнює 3.', 'Console.WriteLine показує число, повернене return. Другий виклик використовує порожній масив і повертає 0 без виконання тіла циклу. Додай тест для age=18, щоб відрізнити >= від >.'],
    ['[17,18,21,65], minimum=18 → 3.', 'Порожній масив → 0.', '[18], minimum=18 → 1; зміна >= на > помилково дає 0.'],
    'Чому count не зберігає число від попереднього виклику?', 'Це локальна змінна функції. Кожен виклик створює її заново та виконує ініціалізацію нулем, тому незалежні обчислення не змішуються.',
    'Тип int обмежує значення до цілих чисел, але не гарантує осмисленого віку. Перевірка домену та поведінка для null є окремими рішеннями за межами першого прикладу.',
    'Додай перевірку від’ємних вікових значень та поясни, чи відхиляється весь масив, чи лише окремі записи.'),
  cpp:notes(
    'Передати колекцію у функцію для читання та розуміти, де знаходиться власник її даних.',
    ['scores у main володіє елементами vector. Параметр const std::vector<int>& посилається на цю колекцію, а не створює її копію. const забороняє зміну елементів через цей параметр.', 'std::size_t підходить для невід’ємної кількості. У циклі score — поточне ціле значення; для 45 умова хибна, а для 60,90,75 — істинна. Префікс ++ збільшує лічильник.', 'main передає поріг 60 та друкує результат через std::cout. Після виклику scores залишається доступним. Додай другий виклик з іншим порогом, щоб переконатися, що сама колекція не змінюється.'],
    ['[45,60,90,75], pass_mark=60 → 3.', 'Той самий vector, pass_mark=90 → 1.', 'Порожній vector → 0; [60] з порогом 60 → 1.'],
    'Що буде, якщо прибрати & у параметрі?', 'Функція отримуватиме vector за значенням, тобто окрему копію на вході. Результат цього прикладу залишиться тим самим, але копіювання може мати помітну ціну для великої колекції.',
    'Посилання ефективне, коли функція працює в межах життя власника. Не зберігай його для пізнішого використання без чіткої гарантії, що вихідний vector ще існуватиме.',
    'Тимчасово спробуй змінити scores[0] усередині функції й прочитай помилку компілятора, потім поверни робочий код.'),
  java:notes(
    'Перетворити сирий рядок на відображуване ім’я та перевірити кожну гілку функції.',
    ['Файл називається FirstLesson.java, бо містить public class FirstLesson. JVM починає виконання з main, який двічі викликає displayName з різними аргументами.', 'raw.strip() повертає рядок без навколишніх пробілів. Значення зберігається у cleaned. Це нове посилання на рядкове значення; початковий рядок не редагується на місці.', 'Якщо cleaned.isEmpty(), ранній return повертає Guest. Інакше друга команда return передає очищене ім’я. Так дві різні форми входу мають одну зрозумілу поведінку показу.'],
    ['" Ada " → Ada.', '"" та "   " → Guest.', '"Ada Lovelace" → Ada Lovelace, внутрішній пробіл збережено.'],
    'Чому порожній рядок не дорівнює null?', 'Порожній рядок є об’єктом String із нульовою довжиною. null означає відсутність посилання на об’єкт; виклик strip через null потребує окремої обробки.',
    'Нормалізація допомагає показувати дані, але не повинна бездумно змінювати зміст. Наприклад, lowerCase для імен не входить у цей контракт.',
    'Визнач поведінку для null і додай її перед викликом strip, не змінюючи вже перевірені випадки.'),
  rust:notes(
    'Зрозуміти різницю між власною колекцією, її позиченим зрізом і новим результатом.',
    ['values у main — масив із чотирьох i32. Вираз &values дозволяє передати позичений зріз у функцію. Власник початкового масиву залишається в main.', 'result є новим Vec, а mut дозволяє змінювати його через push. Патерн &value читає число з посилання, яке дає цикл. Значення 3 та 1 додаються в початковому порядку.', 'Повернення result передає створений vector викликачу. Після цього main друкує і результат, і початковий масив: фільтрація створила нову колекцію, а не видалила елементи зі старої.'],
    ['[-2,0,3,1] → [3,1].', 'Порожній зріз → порожній vector.', 'Після виклику початковий масив досі дорівнює [-2,0,3,1].'],
    'Чому result оголошено mut, а values — ні?', 'Функція додає елементи до нового vector, тому його прив’язка повинна дозволяти зміну. Початковий масив лише читається, і змінюваний доступ до нього не потрібний.',
    'Новий vector робить результат простим у використанні, але займає додаткову пам’ять. Лінивий ітератор або зміна на місці потребуватимуть інших правил володіння.',
    'Прибери mut із result, прочитай діагностику компілятора і поясни, яка операція вимагає змінюваного доступу.'),
  go:notes(
    'Використати map для підрахунку та відділити логіку даних від порядку їхнього показу.',
    ['make створює map, у який можна записувати значення. strings.Fields розбиває рядок за пропусками, тому кілька пробілів не утворюють порожніх слів.', 'range повертає позицію та слово. Позиція тут не потрібна, тому її приймає _. Для нового ключа читання counts[word] дає нуль, і ++ одразу робить лічильник одиницею.', 'main читає конкретні ключі в заданому порядку: go, rust, java. Відсутній java теж дає нуль, але сама ця операція читання не додає його в map. Не перевіряй порядок довільного обходу map як властивість алгоритму.'],
    ['"go rust go" → go:2, rust:1.', '"" та кілька пробілів → порожній map.', 'Відсутній ключ java читається як 0; len map залишається 2 для першого прикладу.'],
    'Як відрізнити відсутній ключ від явно записаного нуля?', 'Використай форму value, ok := counts[key]. Булеве ok повідомляє про наявність ключа незалежно від числового значення.',
    'Правила поділу й нормалізації визначають, що вважається однаковим словом. Пунктуація та регістр не зникають автоматично; кожне таке правило потрібно додавати й тестувати явно.',
    'Побудуй алфавітно впорядкований список ключів для показу, залишивши map структурою підрахунку.'),
  ruby:notes(
    'Прочитати послідовність перетворень і передбачити результат після кожного кроку.',
    ['map проходить raw_tags і повертає новий масив результатів блоку. strip прибирає навколишні пробіли, downcase нормалізує регістр. Після цього перші й треті теги стають однаковими.', 'reject прибирає лише значення, для яких блок повертає true. Тег із самих пробілів уже перетворений на порожній рядок, тому його відкидає empty?.', 'uniq прибирає повтори, зберігаючи першу появу. Другий p показує початковий raw: жоден крок цього прикладу не змінює його елементи на місці.'],
    ['[" Ruby ","CSS","ruby","  "] → ["ruby","css"].', '[] → [].', '["b","a","b"] → ["b","a"], порядок перших появ збережений.'],
    'Чому видалення порожніх тегів стоїть після strip?', 'Рядок із пробілів не є порожнім до нормалізації. Якщо спочатку перевіряти empty?, такий тег пройде фільтр і перетвориться на порожній уже після нього.',
    'Послідовні операції над масивом створюють проміжні результати й добре читаються для невеликого входу. Для великого потоку наступний урок розглядає ліниву обробку.',
    'Перестав reject перед map, знайди вхід, на якому результат змінюється, і поясни причинний зв’язок.'),
};
