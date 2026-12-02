import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';

const inputFilePath = path.join(import.meta.dirname, 'input.txt');

const contents = fs.readFileSync(inputFilePath, 'utf-8');
const lines = contents.split('\n');

assert.equal(lines.length, 1);

let wayPointPos = 0;

function toWaypointIndex(char) {
    switch (char) {
        case 'r':
            return 0;
        case 'o':
            return 1;
        case 'y':
            return 2;
        case 'g':
            return 3;
        case 'b':
            return 4;
        case 'v':
            return 5;
        default:
            throw new Error(`invalid character ${JSON.stringify(char)}`);
    }
}

for (const char of lines[0]) {
    const wayPointRemainder = toWaypointIndex(char);
    const toNextWayPoint = ((wayPointRemainder - wayPointPos - 6) % 6) + 6; // massage modulo to range 1...6
    assert(toNextWayPoint > 0);
    assert(toNextWayPoint <= 6);
    wayPointPos += toNextWayPoint;
}

console.log("Part 1", wayPointPos);

// part 2 - just sort descending starting with 'r'.

const counter = new Map();
for (const char of lines[0]) {
    const idx = toWaypointIndex(char);
    const existingCount = counter.get(idx) ?? 0;
    counter.set(idx, existingCount + 1);
}

let dist = 0;
for (const wayPoint of [0, 5, 4, 3, 2, 1]) {
    const appearances = counter.get(wayPoint) ?? 0;
    if (appearances === 0) {
        continue;
    }
    dist += (wayPoint - dist - 6) % 6 + 6;
    dist += 6 * (appearances - 1)
}

console.log("part 2", dist);

// part 2 alternate - limited by what the least favorable waypoint present is

let worst = 'r';
for (const wayPoint of [...'roygbv'].reverse()) {
    if (lines[0].includes(wayPoint)) {
        worst = wayPoint;
        break;
    }
}

const rem = toWaypointIndex(worst);
const best = lines[0].length * 6 - rem

console.log("part 2 alternate", best);