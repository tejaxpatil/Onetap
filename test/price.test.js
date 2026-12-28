import test from 'node:test';
import assert from 'node:assert/strict';
import { RATE, toINR, unitINR, orderINR } from '../shared/price.js';

test('converts dollars to whole rupees', () => assert.equal(toINR(2), 2 * RATE));
test('applies the discount before converting', () => assert.equal(unitINR({ price: 100, discountPercentage: 10 }), 90 * RATE));
test('leaves rupee orders unchanged', () => assert.equal(orderINR({ total: 500, currency: 'INR' }), 500));
test('converts older dollar orders', () => assert.equal(orderINR({ total: '10.00' }), 10 * RATE));
