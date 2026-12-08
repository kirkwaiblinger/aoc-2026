import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';

const inputFilePath = path.join(import.meta.dirname, 'input.txt');
const contents = fs.readFileSync(inputFilePath, 'utf-8');
const lines = contents.split('\n');

const adjacencyMap = new Map<string, Set<string>>();

for (const line of lines) {
    const parts = line.split('-');

    assert.equal(parts.length, 2); // better just be 2 parts

    const [from, toList] = parts;

    assert(/^\d+$/.test(from)); // should look like a number

    const toParts = toList.split(',');
    assert(toParts.length >= 1);
    assert(toParts.length <= 4, `Invalid list: ${JSON.stringify(toList)}`);

    for (const to of toParts) {
        assert(/^\d+$/.test(to)); // should look like a number

        if (!adjacencyMap.has(from)) {
            adjacencyMap.set(from, new Set());
        }

        const fromList = adjacencyMap.get(from)!;
        assert(!fromList.has(to)); // I expect the input not to be redundant
        fromList.add(to);

        if (!adjacencyMap.has(to)) {
            adjacencyMap.set(to, new Set());
        }

        const toList = adjacencyMap.get(to)!;
        assert(!toList.has(from)); // I expect the input not to be redundant
        toList.add(from);
    }
}

const numNodes = adjacencyMap.size;
const sideCount = Math.sqrt(adjacencyMap.size);

assert(Number.isInteger(sideCount), `Must be a square number of nodes (found ${numNodes} nodes)`);
assert(sideCount % 2 === 1, `Must be an odd number of nodes on each side (found ${sideCount})`);

const centerCoordinate = Math.floor(sideCount / 2);

const numEdgesToNodeMap = new Map<number, Set<string>>();
for (const [node, list] of adjacencyMap) {
    const numEdges = list.size;
    if (!numEdgesToNodeMap.has(numEdges)) {
        numEdgesToNodeMap.set(numEdges, new Set());
    }
    numEdgesToNodeMap.get(numEdges)!.add(node);
}

const cornerNodes = numEdgesToNodeMap.get(2)
assert.equal(cornerNodes?.size, 4);

const edgeNodes = numEdgesToNodeMap.get(3);
assert(edgeNodes != null);
assert(edgeNodes.size > 0);

const middleNodes = numEdgesToNodeMap.get(4);
assert(middleNodes != null);
assert(middleNodes.size > 0);

assert(Math.pow(edgeNodes.size / 4, 2) === middleNodes.size, `Invalid dimensions: ${JSON.stringify({ corners: cornerNodes.size, edges: edgeNodes.size, middles: middleNodes.size})}`);


const grid = new Array(sideCount).fill(0).map(() => new Array<string | undefined>(sideCount).fill(undefined));
const placedPositions = new Map<string, Vector>();

const seedCorner = [...cornerNodes][0];
const seedNeighbors = [...adjacencyMap.get(seedCorner)!];

function placeNode(i: number, j: number, node: string): string {
    assert(!placedPositions.has(node));
    assert(grid[i][j] == null);
    grid[i][j] = node;
    placedPositions.set(node, [i, j]);
    return node;
}

placeNode(0, 0, seedCorner);;
placeNode(0, 1, seedNeighbors[0]);
placeNode(1, 0, seedNeighbors[1]);


function fillNode(i: number, j: number): string {
    // console.log(`placing i=${i}, j=${j}`);

    if (grid[i][j] != null) {
        return grid[i][j];
    }

    const hasINeighbor = i > 0;
    const hasJNeighbor = j > 0;

    if (hasINeighbor && hasJNeighbor) {
        const iNeighbor = fillNode(i - 1, j);
        const jNeighbor = fillNode(i, j - 1);

        const iNeighborNeighbors = adjacencyMap.get(iNeighbor)!;
        const jNeighborNeighbors = adjacencyMap.get(jNeighbor)!;
        
        const sharedNeighbors = [...iNeighborNeighbors.intersection(jNeighborNeighbors)];
        if (sharedNeighbors.length === 1) {
            return placeNode(i, j, sharedNeighbors[0]);
        } else if (sharedNeighbors.length === 2) {
            if (placedPositions.has(sharedNeighbors[0])) {
                return placeNode(i, j, sharedNeighbors[1]);
            } else {
                assert(placedPositions.has(sharedNeighbors[1]));
                return placeNode(i, j, sharedNeighbors[0]);
            }
        } else {
            assert(false);        
        }
    } else if (hasINeighbor) {
        const iNeighbor = fillNode(i - 1, j);
        fillNode(i - 1, j + 1);

        const iNeighborNeighbors = adjacencyMap.get(iNeighbor)!;

        const unplacedINeighborNeighbors = [...iNeighborNeighbors.difference(placedPositions)];
        assert.equal(unplacedINeighborNeighbors.length, 1);

        return placeNode(i, j, unplacedINeighborNeighbors[0]);
    } else {
        assert(hasJNeighbor);

        const jNeighbor = fillNode(i, j - 1);
        fillNode(i + 1, j - 1);

        const jNeighborNeighbors = adjacencyMap.get(jNeighbor)!;

        const unplacedJNeighborNeighbors = [...jNeighborNeighbors.difference(placedPositions)];
        assert.equal(unplacedJNeighborNeighbors.length, 1);

        return placeNode(i, j, unplacedJNeighborNeighbors[0]);
    }
}

const result = fillNode(centerCoordinate, centerCoordinate);
console.log(result); // part 1

fillNode(sideCount - 1, sideCount - 1); // fill the rest

// function printPossiblePositionsOfNode(node: string) {
//     console.log(`possible positions for node ${node}`)
//     const [i, j] = placedPositions.get(node)!;
//     console.log(`i: ${i} or ${sideCount - 1 - i} (0 based)`)
//     console.log(`j: ${j} or ${sideCount - 1 - j} (0 based)`)
//     console.log(`i: ${i + 1} or ${sideCount - i} (1 based)`);
//     console.log(`j: ${j + 1} or ${sideCount - j} (1 based)`);
// }

// printPossiblePositionsOfNode('1');
// printPossiblePositionsOfNode('2');
// printPossiblePositionsOfNode('3');

// None of these neatly correspond to the desired coordinate system....
// Evidently, the coordinates are not necessarily grid-aligned. We may need to 
// do a bit of linear algebra here.

// Well, let's check if we can just translate and reflect, or if we need to include rotations as well.

type Vector = [i: number, j: number];

const desired1: Vector = [47, 30];
const desired2: Vector = [29, 59];
const desired3: Vector = [56, 35];

const desiredPositions = new Map<string, Vector>([["1", desired1], ["2", desired2], ["3", desired3]])

// function compareVectorDiffs(node1: string, node2: string) {
//     const actualDiff = vectorDiff(placedPositions.get(node1)!,  placedPositions.get(node2)!);
//     const desiredDiff = vectorDiff(desiredPositions.get(node1)!, desiredPositions.get(node2)!);

//     console.log(`actual diff from ${node1} to ${node2}:`, actualDiff);
//     console.log(`desired diff from ${node1} to ${node2}:`, desiredDiff)
// }

function vectorDiff(v1: Vector, v2: Vector): Vector {
    return [v1[0] - v2[0], v1[1] - v2[1]];
}

function vectorAdd(v1: Vector, v2: Vector): Vector {
    return [v1[0] + v2[0], v1[1] + v2[1]];
}

// compareVectorDiffs("1", "2");
// compareVectorDiffs("2", "3");
// compareVectorDiffs("1", "3");

// Ah! So these are compatible with translation only!

const translationVector = vectorDiff(desiredPositions.get("1")!, placedPositions.get("1")!);

function toCorrectCoordinateSystem(vec: Vector) {
    return vectorAdd(vec, translationVector);
}

for (const n of ["1", "2", "3"]) {
    assert.deepStrictEqual(toCorrectCoordinateSystem(placedPositions.get(n)!), desiredPositions.get(n));
}

console.log(toCorrectCoordinateSystem(placedPositions.get("2026")!));