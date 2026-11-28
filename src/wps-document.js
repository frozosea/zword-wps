(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.WpsDocument = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const TITLES = {
    schema: 'Schema', axdef: 'Axiomatic Definition', gendef: 'Generic Definition',
    given: 'Given Types', free: 'Free Types', typeAlias: 'Type Definition', horizontal: 'Horizontal Schema'
  };

  function appEnums(app) {
    return app.Enum || {};
  }

  function enumValue(app, name, fallback) {
    const value = appEnums(app)[name];
    return value === undefined || value === null ? fallback : value;
  }

  function textToWord(text) {
    return String(text || '').replace(/\r?\n/g, '\r');
  }

  function setCellText(table, row, text) {
    table.Cell(row, 1).Range.Text = textToWord(text);
  }

  function setTableBorders(app, table, separatorRow) {
    const single = enumValue(app, 'wdLineStyleSingle', 1);
    const none = enumValue(app, 'wdLineStyleNone', 0);
    const bottom = enumValue(app, 'wdBorderBottom', -3);
    table.Borders.OutsideLineStyle = single;
    table.Borders.InsideLineStyle = none;
    table.Rows.Item(separatorRow).Borders.Item(bottom).LineStyle = single;
  }

  function tagRange(app, range, kind) {
    const richText = enumValue(app, 'wdContentControlRichText', 0);
    const control = app.ActiveDocument.ContentControls.Add(richText, range);
    control.Tag = `zword:${kind}`;
    control.Title = `ZWord: ${TITLES[kind]}`;
    control.Temporary = false;
    control.LockContents = false;
    control.LockContentControl = false;
    return control;
  }

  function insertTable(app, rows, separatorRow, titleRow) {
    const document = app.ActiveDocument;
    if (!document) throw new Error('Сначала откройте документ WPS Writer.');
    const range = app.Selection.Range;
    const table = document.Tables.Add(range, rows.length, 1);
    rows.forEach((text, index) => setCellText(table, index + 1, text));
    setTableBorders(app, table, separatorRow);
    if (titleRow) table.Cell(titleRow, 1).Range.Font.Bold = true;
    tagRange(app, table.Range, rows.kind || 'schema');
    return table;
  }

  function insertSchema(app, schema) {
    const rows = [schema.name || 'SchemaName', schema.declarations || 'x : Type', schema.predicates || 'predicate'];
    rows.kind = 'schema';
    return insertTable(app, rows, 2, 1);
  }

  function insertStructure(app, kind, options = {}) {
    if (kind === 'schema') return insertSchema(app, { name: 'SchemaName', declarations: 'x : Type', predicates: 'predicate' });
    if (kind === 'axdef') {
      const rows = [options.declarations || 'x : Type', options.predicates || 'predicate'];
      rows.kind = 'axdef';
      return insertTable(app, rows, 1);
    }
    if (kind === 'gendef') {
      const rows = [`[${options.params || 'X'}]`, options.declarations || 'f : X → X', options.predicates || ''];
      rows.kind = 'gendef';
      return insertTable(app, rows, 2, 1);
    }
    const templates = {
      given: 'Person, Phone',
      free: 'Tree ::= leaf | node⟪ Tree × Tree ⟫',
      typeAlias: 'Date == ℕ',
      horizontal: 'SchemaA ∧ SchemaB'
    };
    if (!Object.prototype.hasOwnProperty.call(templates, kind)) throw new Error('Неизвестная Z-структура.');
    const appDocument = app.ActiveDocument;
    if (!appDocument) throw new Error('Сначала откройте документ WPS Writer.');
    const range = app.Selection.Range;
    const start = range.Start;
    app.Selection.TypeText(options.text || templates[kind]);
    const end = app.Selection.Range.End;
    const insertedRange = appDocument.Range(start, end);
    return tagRange(app, insertedRange, kind);
  }

  function cleanRangeText(value) {
    return String(value || '')
      .replace(/[\u0007\u0000]+/g, '')
      .replace(/\r\n/g, '\n')
      .replace(/\r+$/g, '')
      .replace(/\r/g, '\n')
      .trim();
  }

  function readTableText(control) {
    const tables = control.Range.Tables;
    if (!tables || !tables.Count) return [];
    const table = tables.Item(1);
    const rows = [];
    for (let index = 1; index <= table.Rows.Count; index += 1) {
      rows.push(cleanRangeText(table.Cell(index, 1).Range.Text));
    }
    return rows;
  }

  function extractManagedSections(document) {
    const controls = document.ContentControls;
    const sections = [];
    for (let index = 1; index <= controls.Count; index += 1) {
      const control = controls.Item(index);
      const kind = String(control.Tag || '').replace(/^zword:/, '');
      if (!Object.prototype.hasOwnProperty.call(TITLES, kind)) continue;
      const sourceId = control.ID === undefined || control.ID === null ? '' : String(control.ID);
      const source = { sourceIndex: index, sourceId };
      const rows = readTableText(control);
      if (kind === 'schema') {
        sections.push({ kind, name: rows[0] || 'SchemaName', declarations: rows[1] || '', predicates: rows[2] || '', ...source });
      } else if (kind === 'axdef') {
        sections.push({ kind, declarations: rows[0] || '', predicates: rows[1] || '', ...source });
      } else if (kind === 'gendef') {
        const params = (rows[0] || '[X]').replace(/^\[|\]$/g, '');
        sections.push({ kind, params, declarations: rows[1] || '', predicates: rows[2] || '', ...source });
      } else {
        sections.push({ kind, text: cleanRangeText(control.Range.Text), ...source });
      }
    }
    return sections;
  }

  function selectManagedSection(app, locator) {
    const document = app && app.ActiveDocument;
    if (!document) throw new Error('Сначала откройте документ WPS Writer.');
    const controls = document.ContentControls;
    if (!controls) throw new Error('В документе не найдены блоки ZWord.');
    const target = typeof locator === 'number' ? { sourceIndex: locator } : (locator || {});
    let control = null;
    if (target.sourceId) {
      for (let index = 1; index <= controls.Count; index += 1) {
        const candidate = controls.Item(index);
        if (String(candidate.ID || '') === String(target.sourceId)) {
          control = candidate;
          break;
        }
      }
    }
    if (!control && !target.sourceId && Number.isInteger(target.sourceIndex) && target.sourceIndex >= 1 && target.sourceIndex <= controls.Count) {
      control = controls.Item(target.sourceIndex);
    }
    if (!control || !String(control.Tag || '').startsWith('zword:')) {
      throw new Error('Блок больше не найден. Обновите указатель документа и повторите переход.');
    }
    if (target.kind && control.Tag !== `zword:${target.kind}`) {
      throw new Error('Структура документа изменилась. Обновите указатель и повторите переход.');
    }
    if (!control.Range || typeof control.Range.Select !== 'function') {
      throw new Error('Эта версия WPS не поддерживает переход к диапазону ZWord.');
    }
    control.Range.Select();
    return control;
  }

  return { insertSchema, insertStructure, extractManagedSections, selectManagedSection, cleanRangeText };
});
