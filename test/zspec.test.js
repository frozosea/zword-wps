'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const ZSpec = require('../src/zspec');

test('groups a broad Z Standard palette without duplicate entries', () => {
  const required = [
    'ℕ', 'ℤ', 'ℙ', '∅', '∈', '∉', '⊆', '⊂', '∪', '∩', '↔', '→', '⇸', '↦',
    '∀', '∃', '∧', '∨', '¬', '⇒', '⇔', 'Δ', 'Ξ', '×', '⤔', '↣', '⤀', '↠', '⤖',
    'seq', 'dom', 'ran', 'pre', 'head', 'tail', '≤', '≥', 'div', 'mod'
  ];
  for (const symbol of required) assert.ok(ZSpec.symbols.includes(symbol), `missing ${symbol}`);
  assert.equal(ZSpec.symbols.length, new Set(ZSpec.symbols).size);
  assert.ok(ZSpec.symbolGroups.some((group) => group.name === 'Функции'));
});

test('converts standard toolkit operators, free-type brackets and toolkit words to CZT LaTeX', () => {
  assert.equal(ZSpec.toLatex('ℙ Person ⇸ Phone'), '\\power Person \\pfun Phone');
  assert.equal(ZSpec.toLatex('dom hasphone ⊆ members'), '\\dom hasphone \\subseteq members');
  assert.equal(ZSpec.toLatex('Tree ::= leaf | node⟪ Tree × Tree ⟫'), 'Tree ::= leaf | node\\ldata Tree \\cross Tree \\rdata');
  assert.equal(ZSpec.toLatex('ℕ₁ ℙ₁ ℱ₁ seq_1'), '\\nat_1 \\power_1 \\finset_1 \\seq_1');
  assert.equal(ZSpec.toLatex('Person ⤔ Phone, Person ↣ Phone, Person ⤀ Phone'), 'Person \\pinj Phone, Person \\inj Phone, Person \\psurj Phone');
});

test('builds and validates configurable given and free type paragraphs', () => {
  assert.equal(ZSpec.givenTypeText('Person, Phone\nRoom'), '[Person, Phone, Room]');
  assert.equal(ZSpec.freeTypeText('Tree', 'leaf\nnode : Tree × Tree'), 'Tree ::= leaf | node⟪ Tree × Tree ⟫');
  assert.throws(() => ZSpec.givenTypeText('Person, Person'), /несколько раз/);
  assert.throws(() => ZSpec.givenTypeText('Person; Phone'), /Имя типа/);
  assert.throws(() => ZSpec.freeTypeText('Tree', 'node : '), /Неверный конструктор/);
});

test('builds common Z type expressions and generic parameter lists', () => {
  assert.equal(ZSpec.typeExpression('power', 'Person'), 'ℙ Person');
  assert.equal(ZSpec.typeExpression('product', 'Person', 'Phone'), 'Person × Phone');
  assert.equal(ZSpec.typeExpression('partialFunction', 'Person', 'Phone'), 'Person ⇸ Phone');
  assert.equal(ZSpec.typeExpression('bijection', 'A', 'B'), 'A ⤖ B');
  assert.equal(ZSpec.genericParams('X, Y'), 'X, Y');
  assert.throws(() => ZSpec.typeExpression('totalFunction', 'Person', ''), /второй тип/);
  assert.throws(() => ZSpec.genericParams('X, X'), /несколько раз/);
});

test('builds named type definitions for standard Z paragraphs', () => {
  assert.equal(ZSpec.typeAliasText('Date', 'ℕ'), 'Date == ℕ');
  assert.throws(() => ZSpec.typeAliasText('2Date', 'ℕ'), /Имя типа/);
  assert.throws(() => ZSpec.typeAliasText('Date', ''), /выражение типа/);
  assert.match(ZSpec.sectionLatex([{ kind: 'typeAlias', text: 'Date == ℕ', sourceIndex: 1 }]), /Date == \\nat/);
  assert.equal(ZSpec.typeCatalog([{ kind: 'typeAlias', text: 'Date == ℕ', sourceIndex: 1 }])[0].name, 'Date');
});

test('converts a PhoneDB state schema from Unicode values into a CZT document', () => {
  const latex = ZSpec.sectionLatex([
    { kind: 'given', text: '[Person, Phone]' },
    {
      kind: 'schema', name: 'PhoneDB',
      declarations: 'members : ℙ Person\nhasphone : Person ⇸ Phone',
      predicates: 'dom hasphone ⊆ members'
    }
  ]);
  assert.match(latex, /\\SECTION ZWordDocument \\parents standard\\_toolkit/);
  assert.match(latex, /members : \\power Person \\\\\nhasphone : Person \\pfun Phone/);
  assert.match(latex, /\\where\n\\dom hasphone \\subseteq members/);
});

test('creates valid free-type, generic-definition and horizontal-schema LaTeX', () => {
  const sections = [
    { kind: 'free', text: ZSpec.freeTypeText('Tree', 'leaf\nnode : Tree × Tree') },
    { kind: 'typeAlias', text: ZSpec.typeAliasText('Date', 'ℕ') },
    { kind: 'gendef', params: 'X, Y', declarations: 'f : X → Y', predicates: '' },
    { kind: 'horizontal', text: ZSpec.horizontalSchemaText('Positive', 'x : ℕ', 'x > 0') }
  ];
  const latex = ZSpec.sectionLatex(sections);
  assert.match(latex, /Tree ::= leaf \| node\\ldata Tree \\cross Tree \\rdata/);
  assert.match(latex, /Date == \\nat/);
  assert.match(latex, /\\begin\{gendef\}\[X, Y\]/);
  assert.match(latex, /Positive == \[ x : \\nat \| x > 0 \]/);
});

test('lists user-defined types, schemas and declarations for the document index', () => {
  const index = ZSpec.specIndex([
    { kind: 'given', text: '[Person, Phone]' },
    { kind: 'free', text: 'Tree ::= leaf | node⟪ Tree × Tree ⟫' },
    { kind: 'schema', name: 'PhoneDB', declarations: 'members : ℙ Person\nhasphone : Person ⇸ Phone', predicates: '' }
  ]);
  assert.deepEqual(index.types.map((item) => item.name), ['Person', 'Phone', 'Tree', 'leaf', 'node']);
  assert.deepEqual(index.paragraphs, [{ name: 'PhoneDB', kind: 'Схема' }]);
  assert.deepEqual(index.declarations.map((item) => item.name), ['members', 'hasphone']);
});

test('maps CZT source lines and index entries back to their WPS content controls', () => {
  const sections = [
    { kind: 'given', text: '[Person, Phone]', sourceIndex: 2, sourceId: 'given-id' },
    {
      kind: 'schema', name: 'PhoneDB', sourceIndex: 4, sourceId: 'schema-id',
      declarations: 'members : ℙ Person', predicates: 'missingMembers ∈ members'
    }
  ];
  const document = ZSpec.sectionDocument(sections);
  assert.deepEqual(document.lineToSource[12], {
    sourceIndex: 4, sourceId: 'schema-id', kind: 'schema', sectionName: 'PhoneDB'
  });
  const index = ZSpec.specIndex(sections);
  assert.equal(index.types.find((item) => item.name === 'Person').sourceId, 'given-id');
  assert.equal(index.paragraphs[0].sourceIndex, 4);
  assert.equal(index.declarations[0].sourceId, 'schema-id');
});

test('indexes cross-block uses as navigable specification references', () => {
  const index = ZSpec.specIndex([
    { kind: 'given', text: '[Person]', sourceIndex: 1, sourceId: 'types' },
    { kind: 'schema', name: 'State', declarations: 'members : ℙ Person', predicates: '', sourceIndex: 2, sourceId: 'state' },
    { kind: 'schema', name: 'Init', declarations: 'State', predicates: 'members ≠ ∅', sourceIndex: 3, sourceId: 'init' }
  ]);
  assert.ok(index.references.some((item) => item.name === 'Person' && item.scope === 'State' && item.target.sourceId === 'types'));
  assert.ok(index.references.some((item) => item.name === 'State' && item.scope === 'Init' && item.target.sourceId === 'state'));
  assert.ok(index.references.some((item) => item.name === 'members' && item.scope === 'Init' && item.sourceId === 'init'));
});

test('checks matching Z brackets while ignoring brackets inside quoted text', () => {
  assert.deepEqual(ZSpec.checkBalancedBrackets([
    { kind: 'free', text: 'Tree ::= leaf | node⟪ Tree × Tree ⟫' },
    { kind: 'typeAlias', text: 'Text == "(example]"' }
  ]), []);
  const errors = ZSpec.checkBalancedBrackets([
    { kind: 'typeAlias', text: 'Date == (ℕ', sourceIndex: 5, sourceId: 'date-id' }
  ]);
  assert.equal(errors.length, 1);
  assert.equal(errors[0].type, 'unclosed');
  assert.equal(errors[0].bracket, '(');
  assert.equal(errors[0].sourceId, 'date-id');
});

test('rejects schema names that cannot be represented safely in CZT LaTeX', () => {
  assert.throws(() => ZSpec.schemaLatex('Bad}Name', 'x : ℕ', ''), /Имя схемы/);
});
