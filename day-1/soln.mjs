import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';

const inputFilePath = path.join(import.meta.dirname, 'input.txt');

const contents = fs.readFileSync(inputFilePath, 'utf-8');
const lines = contents.split('\n');

// console.log(lines);

const counter = new Map();

for (const line of lines) {
    const trimmed = line.trim();
    assert(/\d+/.test(trimmed), `${JSON.stringify(trimmed)} did not match expected format`);
    const num = Number(trimmed);
    const existingCount = counter.get(num) ?? 0;
    counter.set(num, existingCount + 1);
}

const sortedByFrequency = [...counter.entries()].sort(
    ([key1, val1], [key2, val2]) => val2 - val1
)

// console.log(sortedByFrequency);

const descendingByFrequency = sortedByFrequency.map(([key]) => key);

const answer = descendingByFrequency.slice(0, 3).reduce((prev, next) => prev * next);

console.log(answer);

const answerPart2 = descendingByFrequency.slice(-3).reduce((prev, next) => prev * next);

console.log(answerPart2);

