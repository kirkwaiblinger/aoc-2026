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
const placedSet = new Set<string>();

const seedCorner = [...cornerNodes][0];
const seedNeighbors = [...adjacencyMap.get(seedCorner)!];

function placeNode(i: number, j: number, node: string): string {
    assert(!placedSet.has(node));
    assert(grid[i][j] == null);
    grid[i][j] = node;
    placedSet.add(node);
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
            if (placedSet.has(sharedNeighbors[0])) {
                return placeNode(i, j, sharedNeighbors[1]);
            } else {
                assert(placedSet.has(sharedNeighbors[1]));
                return placeNode(i, j, sharedNeighbors[0]);
            }
        } else {
            assert(false);        
        }
    } else if (hasINeighbor) {
        const iNeighbor = fillNode(i - 1, j);
        fillNode(i - 1, j + 1);

        const iNeighborNeighbors = adjacencyMap.get(iNeighbor)!;

        const unplacedINeighborNeighbors = [...iNeighborNeighbors.difference(placedSet)];
        assert.equal(unplacedINeighborNeighbors.length, 1);

        return placeNode(i, j, unplacedINeighborNeighbors[0]);
    } else {
        assert(hasJNeighbor);

        const jNeighbor = fillNode(i, j - 1);
        fillNode(i + 1, j - 1);

        const jNeighborNeighbors = adjacencyMap.get(jNeighbor)!;

        const unplacedJNeighborNeighbors = [...jNeighborNeighbors.difference(placedSet)];
        assert.equal(unplacedJNeighborNeighbors.length, 1);

        return placeNode(i, j, unplacedJNeighborNeighbors[0]);
    }
}

const result = fillNode(centerCoordinate, centerCoordinate);
console.log(result);