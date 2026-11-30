'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {clampScore,parseJsonObject}=require('../lib/tutor-utils');
test('clampScore limita i valori a 0–100 e arrotonda',()=>{
  assert.equal(clampScore(-4),0); assert.equal(clampScore(120),100);
  assert.equal(clampScore(78.6),79); assert.equal(clampScore('n/a'),null);
});
test('parseJsonObject accetta solo oggetti JSON',()=>{
  assert.deepEqual(parseJsonObject('{"reply":"Hello"}'),{reply:'Hello'});
  assert.equal(parseJsonObject('not json'),null);
  assert.equal(parseJsonObject('[]'),null);
});
