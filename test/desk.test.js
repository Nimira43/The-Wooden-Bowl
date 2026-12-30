import test from 'node:test'
import assert from 'node:assert/strict'
import { edithOnTheVoyage, edithsNotes } from '../src/desk.js'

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

test('lost papers are missed, and she is whoever she said she was', () => {
  assert.match(edithOnTheVoyage({ papers: 5, named: true }).join(' '), /All five.*Kale/)
  const nobody = edithOnTheVoyage({ papers: 1, named: false }).join(' ')
  assert.match(nobody, /There is one\..*NEMO/)
  assert.doesNotMatch(nobody, /Kale/)
})
