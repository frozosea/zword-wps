'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const FieldSymbols = require('../src/field-symbols');

function field(id, value, start, end) {
  return {
    id,
    value,
    selectionStart: start,
    selectionEnd: end,
    setRangeText(text, from, to) {
      this.value = `${this.value.slice(0, from)}${text}${this.value.slice(to)}`;
      this.selectionStart = from + text.length;
      this.selectionEnd = this.selectionStart;
    },
    setSelectionRange(from, to) {
      this.selectionStart = from;
      this.selectionEnd = to;
    }
  };
}

test('symbol picker is attached to every Z expression field and excludes identifiers', () => {
  const html = fs.readFileSync(path.join(__dirname, '../src/taskpane.html'), 'utf8');
  for (const id of FieldSymbols.fieldIds) {
    assert.match(html, new RegExp(`id="${id}"`), `${id} exists`);
    assert.match(html, new RegExp(`data-symbol-target="${id}"`), `${id} has a symbol picker button`);
  }
  assert.equal(FieldSymbols.supports('type-alias-name'), false);
  assert.equal(FieldSymbols.supports('schema-name'), false);
});

test('inserts a special symbol at the caret without requiring WPS', () => {
  const input = field('type-alias-expression', 'N', 0, 1);
  assert.equal(FieldSymbols.insertAtSelection(input, 'ℙ ℕ'), true);
  assert.equal(input.value, 'ℙ ℕ');
  assert.equal(input.selectionStart, 3);
  assert.equal(input.selectionEnd, 3);
});

test('replaces the selected range and rejects non-expression fields', () => {
  const input = field('predicates', 'x <= 3', 2, 4);
  assert.equal(FieldSymbols.insertAtSelection(input, '≤'), true);
  assert.equal(input.value, 'x ≤ 3');
  assert.equal(FieldSymbols.insertAtSelection(field('schema-name', 'S', 1, 1), 'ℕ'), false);
});

test('supports text controls without setRangeText', () => {
  const input = {
    id: 'declarations', value: 'x :  ℕ', selectionStart: 4, selectionEnd: 4,
    setSelectionRange(from, to) {
      this.selectionStart = from;
      this.selectionEnd = to;
    }
  };
  assert.equal(FieldSymbols.insertAtSelection(input, 'ℙ '), true);
  assert.equal(input.value, 'x : ℙ  ℕ');
  assert.equal(input.selectionStart, 6);
  assert.equal(input.selectionEnd, 6);
});
