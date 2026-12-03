import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';

const inputFilePath = path.join(import.meta.dirname, 'input.txt');

const contents = fs.readFileSync(inputFilePath, 'utf-8');
const lines = contents.split('\n');

const height = lines.length;
const width = lines[0].length;

// assume all rows equal width

let squares = 0;

let squaresFound = new Set();

for (let upperRowIndex = 0; upperRowIndex < height - 1; upperRowIndex++) {
    for (let leftColIndex = 0; leftColIndex < width - 1; leftColIndex++) {
        const upperLeft = lines[upperRowIndex][leftColIndex];
        if (upperLeft !== '#') {
            assert.equal(upperLeft, '.');
            continue;
        }
        for (let rightColIndex = leftColIndex + 1; rightColIndex < width; rightColIndex++) {
            const upperRight = lines[upperRowIndex][rightColIndex];
            if (upperRight !== '#') {
                assert.equal(upperRight, '.');
                continue;
            }

            let lowerRowIndex = upperRowIndex + (rightColIndex - leftColIndex)
            if (lowerRowIndex >= height) {
                break;
            }
            const {
                [leftColIndex]: lowerLeft,
                [rightColIndex]: lowerRight
            } = lines[lowerRowIndex]

            if (lowerLeft !== '#' || lowerRight !== '#') {
                continue;
            }

            // console.log('square at', { upperRowIndex, lowerRowIndex, leftColIndex, rightColIndex})
            assert.equal(lines[upperRowIndex][leftColIndex], '#');
            assert.equal(lines[upperRowIndex][rightColIndex], '#');
            assert.equal(lines[lowerRowIndex][leftColIndex], '#');
            assert.equal(lines[lowerRowIndex][rightColIndex], '#');

            assert(lowerRowIndex > upperRowIndex);
            assert(leftColIndex < rightColIndex);
            assert.equal(lowerRowIndex - upperRowIndex, rightColIndex - leftColIndex)

            const setKey = `${upperRowIndex}#${lowerRowIndex}#${leftColIndex}#${rightColIndex}`
            assert(!squaresFound.has(setKey))
            squaresFound.add(setKey)
            
            squares++;            
        }
    }
}

assert.equal(squaresFound.size, squares);
console.log('part 1', squares);

// ---

// part 2 - rotated squares

// brute-ish force approach is to fix an upper left coordinate and sweep through
// all candidate 'upper right' coordinates including ones below. Some pruning
// could be done based on impossibility of orientation but oh well.

let rotatedSquares = 0;

// first point could be anything.
for (let i1 = 0; i1 < height; i1++) {
    for (let j1 = 0; j1 < width; j1++) {
        const p1 = lines[i1][j1];
        if (p1 !== '#') {
            assert.equal(p1, '.');
            continue;
        }

        // second point is at the same row or lower
        for (let i2 = i1; i2 < height; i2++) {
            // and strictly to the right
            for (let j2 = j1 + 1; j2 < width; j2++) {
                const p2 = lines[i2][j2];
                if (p2 !== '#') {
                    assert.equal(p2, '.');
                    continue;
                }

                // then p3 and p4 are fixed
                const iDiff = i2 - i1;
                const jDiff = j2 - j1;

                assert(iDiff >= 0);
                assert(jDiff > 0);

                const i3 = i2 + jDiff;
                const j3 = j2 - iDiff;

                const i4 = i1 + jDiff;
                const j4 = j1 - iDiff;

                if (!(i3 < height && i4 < height && j4 >= 0 && j3 >= 0)) {
                    continue;
                }
                assert(i3 >= 0);
                assert(i4 >= 0);
                assert(j3 < width);
                assert(j4 < width);

                const p3 = lines[i3][j3];
                const p4 = lines[i4][j4];

                if (p3 !== '#') {
                    assert.equal(p3, '.');
                    continue;
                }
                if (p4 !== '#') {
                    assert.equal(p4, '.');
                    continue;
                }

                rotatedSquares++;
            }
        }
    }
}
console.log('part 2', rotatedSquares);