import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';

interface InstructionBase {
    type: string
}

interface BackspaceInstruction extends InstructionBase {
    type: 'bksp'
}

interface OctInstruction extends InstructionBase {
    type: 'oct'
}

interface AppendInstruction extends InstructionBase {
    type: 'append',
    value: number
}

interface TimesInstruction extends InstructionBase {
    type: 'times',
    value: number
}

interface IDivInstruction extends InstructionBase {
    type: 'idiv',
    value: number
}

interface ReplaceInstruction extends InstructionBase {
    type: 'replace',
    from: number,
    to: number
}

type Instruction = BackspaceInstruction | OctInstruction | AppendInstruction | TimesInstruction | IDivInstruction | ReplaceInstruction

export function parse(line: string): Instruction[] {
    return line.split(' ').map(buttonText => parseButton(buttonText));
}

function parseButton(buttonText: string): Instruction {
    assert(buttonText.startsWith('['));
    assert(buttonText.endsWith(']'));

    const innerText = buttonText.slice(1, -1);
    if (innerText === 'bksp') {
        return {
            type: 'bksp'
        };
    }
    if (innerText === 'oct') {
        return {
            type: 'oct'
        };
    }
    if (/^\d$/.test(innerText)) {
        return {
            type: 'append',
            value: Number(innerText)
        };
    }
    if (/^\*\d$/.test(innerText)) {
        return {
            type: 'times',
            value: Number(innerText.slice(1))
        };
    }
    if (/^\/\d$/.test(innerText)) {
        return {
            type: 'idiv',
            value: Number(innerText.slice(1))
        };
    }
    if (/^\d\-\>\d$/.test(innerText)) {
        return {
            type: 'replace',
            from: Number(innerText.slice(0, 1)),
            to: Number(innerText.slice(3, 4))
        };
    }
    assert(false, `Could not parse button text: ${JSON.stringify(buttonText)}`);
}

function evalInstruction(instruction: Instruction, currentValue: number): number {
    switch (instruction.type) {
        case 'append':
            return currentValue * 10 + instruction.value;
        case 'idiv':
            return Math.trunc(currentValue / instruction.value);
        case 'times':
            return currentValue * instruction.value;
        case 'oct':
            return Number(currentValue.toString(8));
        case 'replace':
            return Number(String(currentValue).replaceAll(String(instruction.from), String(instruction.to)));
        case 'bksp':
            return Math.trunc(currentValue / 10);
        default: 
            instruction satisfies never;
            assert(false, `Unexpected case: ${instruction.type}`);
    }
}

function part1(instructions: Instruction[]): number {
    const reachableNums = new Set([0]);
    
    for (let i = 0; i < 3; i++) {
        for (const num of [...reachableNums]) {
            for (const instruction of instructions) {
                reachableNums.add(evalInstruction(instruction, num))
            }
        }
    }

    return [...reachableNums].reduce((prev, next) => prev + next, 0);
}

function part2(instructions: Instruction[]): number {
    const queue = [0];
    const discovered = new Set(queue);

    while (queue.length > 0) {
        const currentValue = queue.shift()!;
        for (const instruction of instructions) {
            const newValue = evalInstruction(instruction, currentValue);
            if (newValue > 9999) continue;
            if (!discovered.has(newValue)) {
                discovered.add(newValue);
                queue.push(newValue);
            }
        }
    }

    return [...discovered].reduce((prev, next) => prev + next, 0);
}

const inputFilePath = path.join(import.meta.dirname, 'input.txt');    
const contents = fs.readFileSync(inputFilePath, 'utf-8');
const lines = contents.split('\n');
assert.equal(lines.length, 1);

const instructions = parse(lines[0]);
// console.log(instructions);
console.log(part1(instructions));

console.log(part2(instructions));
