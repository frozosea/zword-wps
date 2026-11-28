'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { addZWordEntry, removeRegistration } = require('../scripts/register-wps');

test('adds or updates only the ZWord entry in WPS publish.xml', () => {
  const existing = '<jsplugins><jspluginonline name="Other" type="wps" url="http://127.0.0.1:3000/"/></jsplugins>';
  const installed = addZWordEntry(existing);
  assert.match(installed, /name="Other"/);
  assert.match(installed, /name="ZWord" type="wps" url="http:\/\/127\.0\.0\.1:38454\/"/);
  assert.equal((addZWordEntry(installed).match(/name="ZWord"/g) || []).length, 1);
  assert.doesNotMatch(removeRegistration(installed), /name="ZWord"/);
  assert.match(removeRegistration(installed), /name="Other"/);
});

test('refuses to replace an unrecognized WPS registration file', () => {
  assert.throws(() => addZWordEntry('<unexpected></unexpected>'), /Неизвестный формат/);
});
