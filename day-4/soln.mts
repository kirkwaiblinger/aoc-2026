import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';

export function toSequences(line: string, numSequences: number): string[] {
    const sequences: string[] = new Array(numSequences).fill('');
    for (let i = 0; i < line.length; i++) {
        sequences[i % numSequences] += line[i];
    }
    return sequences;
}

export function isValidSequence(line: string) {
    return new Set(line.replaceAll('?', '')).size <= 1;
}

export function instructionsRequiredToPrint(line: string): number {
    if (isValidSequence(line)) {
        return 1;
    }

    for (let instructions = 2; instructions <= line.length; instructions++) {
        if (toSequences(line, instructions).every(isValidSequence)) {
            return instructions;
        }
    }

    return line.length;
}

/**
 * for each line, find the least number of instruction require to print and total them
 */
function part1(lines: string[]): number {
    return lines.map(line => instructionsRequiredToPrint(line)).reduce((prev, next) => prev + next, 0);
}

function part2(lines: string[]): number {
    return instructionsRequiredToPrint(lines.join(''))
}


if (import.meta.main) {
    const inputFilePath = path.join(import.meta.dirname, 'input.txt');
    
    const contents = fs.readFileSync(inputFilePath, 'utf-8');
    const lines = contents.split('\n');
    
    for (const line of lines) {
        assert(/^(r|o|y|g|b|v|\?)+$/.test(line));
    }
        
    console.log('part 1:', part1(lines));
    console.log('part 2:', part2(lines));
}
