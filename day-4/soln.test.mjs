import { describe, it } from 'vitest';
import { instructionsRequiredToPrint, isValidSequence, toSequences } from './soln.mts';
import { expect } from 'vitest';

describe(instructionsRequiredToPrint, () => {
    for (const [input, output] of [
        ['?', 1],
        ['r', 1],
        ['v', 1],
        ['rgbvo', 5],
        ['o??v???y', 5],
        ['??bg?v??', 4],
        ['??b?????', 1],
        ['???', 1]
    ]) {
        it(`instructionsRequiredToPrint(${JSON.stringify(input)}) === ${output}`, () => {
            expect(instructionsRequiredToPrint(input)).to.equal(output);
        });
    }
    // it('tests', () => {
    //     expect(instructionsRequiredToPrint('?')).to.equal(1);
    //     expect(instructionsRequiredToPrint('r')).to.equal(1);
    //     expect(instructionsRequiredToPrint('v')).to.equal(1);
    // })
})

describe(toSequences, () => {
    it('tests', () => {
        expect(toSequences('rrrvvv', 2)).to.deep.equal(['rrv', 'rvv']);
        expect(toSequences('rrrvvv', 4)).to.deep.equal(['rv', 'rv', 'r', 'v']);
    })

    it('o??v???y', () => {
        expect(toSequences('o??v???y', 2)).to.deep.equal(['o???', '?v?y']);
    })
})

describe(isValidSequence, () => {
    it('tests', () => {
        expect(isValidSequence('rrrrrrrrrrrrrrr')).to.equal(true);
        expect(isValidSequence('rrrrrrrrrrrrvrr')).to.equal(false);
        expect(isValidSequence('r??r')).to.equal(true);
        expect(isValidSequence('r??v')).to.equal(false);
    })
})