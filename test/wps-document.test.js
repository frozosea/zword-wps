'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const WpsDocument = require('../src/wps-document');
const ZSpec = require('../src/zspec');

function fakeTable(rows) {
  const data = rows.slice();
  const border = { Item: () => ({ LineStyle: null }) };
  return {
    data,
    Cell(row) {
      return { Range: { Text: data[row - 1], Font: { Bold: false } } };
    },
    Rows: { Count: rows.length, Item: () => ({ Borders: border }) },
    Borders: { OutsideLineStyle: 0, InsideLineStyle: 0 }
  };
}

function fakeControl(tag, rowsOrText) {
  const table = Array.isArray(rowsOrText) ? fakeTable(rowsOrText) : null;
  return {
    Tag: tag,
    Range: {
      Text: table ? '' : rowsOrText,
      Tables: { Count: table ? 1 : 0, Item: () => table }
    }
  };
}

function insertionApplication() {
  const controls = [];
  const tableData = [];
  let body = '';
  const separatorBorder = { LineStyle: null };
  const table = {
    Cell(row) {
      return {
        Range: {
          get Text() { return tableData[row - 1]; },
          set Text(value) { tableData[row - 1] = value; },
          Font: { Bold: false }
        }
      };
    },
    Rows: {
      Count: 0,
      Item: () => ({ Borders: { Item: () => separatorBorder } })
    },
    Borders: { OutsideLineStyle: null, InsideLineStyle: null },
    Range: { Tables: { Count: 1, Item: () => table } }
  };
  const document = {
    ContentControls: {
      get Count() { return controls.length; },
      Item: (index) => controls[index - 1],
      Add(type, range) {
        const control = { Type: type, Range: range };
        controls.push(control);
        return control;
      }
    },
    Tables: {
      Add(_range, rowCount, columnCount) {
        tableData.length = rowCount;
        tableData.fill('');
        table.Rows.Count = rowCount;
        table.columnCount = columnCount;
        return table;
      }
    },
    Range(start, end) {
      return {
        Start: start,
        End: end,
        get Text() { return body.slice(start, end); },
        Select() {}
      };
    }
  };
  const app = {
    ActiveDocument: document,
    Selection: {
      Range: { Start: 0, End: 0 },
      TypeText(text) {
        const start = this.Range.Start;
        body = `${body.slice(0, start)}${text}${body.slice(this.Range.End)}`;
        this.Range = { Start: start, End: start + text.length };
      }
    },
    Enum: { wdContentControlRichText: 0, wdLineStyleSingle: 1, wdLineStyleNone: 0, wdBorderBottom: -3 }
  };
  return { app, table, tableData, controls, separatorBorder, getBody: () => body };
}

test('re-reads edited schema text from WPS content controls', () => {
  const controls = [
    fakeControl('zword:given', 'Person, Phone\r'),
    fakeControl('zword:schema', ['PhoneDB', 'members : ℙ Person\rhasphone : Person ⇸ Phone\r\u0007', 'dom members ⊆ members'])
  ];
  const document = { ContentControls: { Count: controls.length, Item: (index) => controls[index - 1] } };
  assert.deepEqual(WpsDocument.extractManagedSections(document), [
    { kind: 'given', text: 'Person, Phone', sourceIndex: 1, sourceId: '' },
    { kind: 'schema', name: 'PhoneDB', declarations: 'members : ℙ Person\nhasphone : Person ⇸ Phone', predicates: 'dom members ⊆ members', sourceIndex: 2, sourceId: '' }
  ]);
});

test('re-reads named type definitions from tagged WPS paragraphs', () => {
  const control = fakeControl('zword:typeAlias', 'Date == ℕ\r');
  const document = { ContentControls: { Count: 1, Item: () => control } };
  assert.deepEqual(WpsDocument.extractManagedSections(document), [
    { kind: 'typeAlias', text: 'Date == ℕ', sourceIndex: 1, sourceId: '' }
  ]);
});

test('inserts a named type definition as an editable tagged WPS paragraph', () => {
  const { app, controls, getBody } = insertionApplication();
  const control = WpsDocument.insertStructure(app, 'typeAlias', { text: 'Date == ℕ' });
  assert.equal(getBody(), 'Date == ℕ');
  assert.equal(control.Tag, 'zword:typeAlias');
  assert.equal(control.Title, 'ZWord: Type Definition');
  assert.deepEqual(WpsDocument.extractManagedSections(app.ActiveDocument), [
    { kind: 'typeAlias', text: 'Date == ℕ', sourceIndex: 1, sourceId: '' }
  ]);
});

test('selects a managed WPS block by its stable content-control ID', () => {
  let selected = false;
  const controls = [
    { Tag: 'zword:given', ID: 'given-id', Range: { Select() {} } },
    { Tag: 'zword:schema', ID: 'schema-id', Range: { Select() { selected = true; } } }
  ];
  const app = { ActiveDocument: { ContentControls: { Count: controls.length, Item: (index) => controls[index - 1] } } };
  const control = WpsDocument.selectManagedSection(app, { sourceIndex: 1, sourceId: 'schema-id', kind: 'schema' });
  assert.equal(control.ID, 'schema-id');
  assert.equal(selected, true);
  assert.throws(() => WpsDocument.selectManagedSection(app, { sourceIndex: 2, sourceId: 'schema-id', kind: 'given' }), /Структура документа изменилась/);
  assert.throws(() => WpsDocument.selectManagedSection(app, { sourceIndex: 2, sourceId: 'deleted-id', kind: 'schema' }), /Блок больше не найден/);
});

test('cleans WPS cell and range terminators', () => {
  assert.equal(WpsDocument.cleanRangeText('member : ℙ Person\r\u0007'), 'member : ℙ Person');
  assert.equal(WpsDocument.cleanRangeText('members : ℙ Person\rhasphone : Person ⇸ Phone\r\u0007'), 'members : ℙ Person\nhasphone : Person ⇸ Phone');
});

test('inserts an editable WPS table and tags the full table range', () => {
  const { app, table, tableData, controls, separatorBorder } = insertionApplication();
  WpsDocument.insertSchema(app, {
    name: 'PhoneDB', declarations: 'members : ℙ Person', predicates: 'dom members ⊆ members'
  });

  assert.deepEqual(tableData, ['PhoneDB', 'members : ℙ Person', 'dom members ⊆ members']);
  assert.equal(table.columnCount, 1);
  assert.equal(table.Borders.OutsideLineStyle, 1);
  assert.equal(table.Borders.InsideLineStyle, 0);
  assert.equal(separatorBorder.LineStyle, 1);
  assert.equal(controls.length, 1);
  assert.equal(controls[0].Type, 0);
  assert.equal(controls[0].Range, table.Range);
  assert.equal(controls[0].Tag, 'zword:schema');
  assert.equal(controls[0].Title, 'ZWord: Schema');
});

test('round-trips WPS paragraph marks from a schema table into CZT LaTeX', () => {
  const { app, controls } = insertionApplication();
  controls.push(fakeControl('zword:given', 'Person, Phone\r'));
  WpsDocument.insertSchema(app, {
    name: 'PhoneDB',
    declarations: 'members : ℙ Person\nhasphone : Person ⇸ Phone',
    predicates: 'dom hasphone ⊆ members'
  });

  const sections = WpsDocument.extractManagedSections(app.ActiveDocument);
  const latex = ZSpec.sectionLatex(sections);
  assert.match(latex, /\\begin\{zed\}\n\[Person, Phone\]/);
  assert.match(latex, /members : \\power Person \\\\\nhasphone : Person \\pfun Phone/);
});
