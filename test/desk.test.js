import test from 'node:test'
import assert from 'node:assert/strict'
import { edithsNotes } from '../src/desk.js'

const read = (outcome) => edithsNotes(outcome).join(' ')

test('the place can always be defended', () => {
  for (const whole of [1, 0.6, 0.35]) assert.match(read({ whole, named: false }), /Patras/)
})

test('the date needs every word of the writing', () => {
  assert.match(read({ whole: 1, named: true }), /burned books/)
  assert.doesNotMatch(read({ whole: 0.7, named: true }), /burned books/)
})

test('her name is only there if Hermias said it', () => {
  assert.match(read({ whole: 1, named: true }), /Zosime/)
  assert.doesNotMatch(read({ whole: 1, named: false }), /Zosime/)
})
