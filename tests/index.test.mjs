import assert from 'node:assert/strict';
import test from 'node:test';
import { computeGs1CheckDigit, inspectBarcode, isValidGs1Barcode } from '../src/index.ts';

test('computes GS1 Mod-10 check digits and validates UPC-A & EAN-13', () => {
  assert.equal(computeGs1CheckDigit('03600029145'), 2);
  assert.equal(isValidGs1Barcode('036000291452'), true);
  assert.equal(isValidGs1Barcode('4006381333931'), true);
  assert.equal(isValidGs1Barcode('036000291459'), false);
});

test('recovers Excel stripped leading zeros and flags E+11 scientific notation', () => {
  const recovered = inspectBarcode('36000291452');
  assert.equal(recovered.status, 'stripped-leading-zero');
  assert.equal(recovered.recovered, '036000291452');

  const sci = inspectBarcode('8.50E+11');
  assert.equal(sci.status, 'scientific-notation');
  assert.equal(sci.recovered, null);
});
