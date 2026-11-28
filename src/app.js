'use strict';

const I18n = window.ZWordI18n;
const connection = document.getElementById('connection');
const schemaName = document.getElementById('schema-name');
const declarations = document.getElementById('declarations');
const predicates = document.getElementById('predicates');
const schemaPreview = document.getElementById('schema-preview');
const insertSchemaButton = document.getElementById('insert-schema');
const typeCheckButton = document.getElementById('type-check');
const bracketCheckButton = document.getElementById('check-brackets');
const resultStatus = document.getElementById('result-status');
const cztOutput = document.getElementById('czt-output');
const latexOutput = document.getElementById('latex-output');
const symbolHost = document.getElementById('symbols');
const formSymbolPicker = document.getElementById('form-symbol-picker');
const formSymbolCategory = document.getElementById('form-symbol-category');
const formSymbolGrid = document.getElementById('form-symbol-grid');
const givenNames = document.getElementById('given-type-names');
const givenPreview = document.getElementById('given-type-preview');
const freeTypeName = document.getElementById('free-type-name');
const freeConstructors = document.getElementById('free-type-constructors');
const freePreview = document.getElementById('free-type-preview');
const typeAliasName = document.getElementById('type-alias-name');
const typeAliasExpression = document.getElementById('type-alias-expression');
const typeAliasPreview = document.getElementById('type-alias-preview');
const typeOperator = document.getElementById('type-operator');
const typeLeft = document.getElementById('type-left');
const typeRight = document.getElementById('type-right');
const typeRightField = document.getElementById('type-right-field');
const typePreview = document.getElementById('type-expression-preview');
const typeVariable = document.getElementById('type-variable');
const typeCatalog = document.getElementById('type-catalog');
const documentIndex = document.getElementById('document-index');
const diagnosticLinks = document.getElementById('diagnostic-links');
const axdefDeclarations = document.getElementById('axdef-declarations');
const axdefPredicates = document.getElementById('axdef-predicates');
const genericParams = document.getElementById('generic-params');
const genericDeclarations = document.getElementById('generic-declarations');
const genericPredicates = document.getElementById('generic-predicates');
const horizontalName = document.getElementById('horizontal-name');
const horizontalDeclarations = document.getElementById('horizontal-declarations');
const horizontalPredicates = document.getElementById('horizontal-predicates');
const horizontalPreview = document.getElementById('horizontal-preview');
const languageSelect = document.getElementById('language-select');
const SECTION_REQUEST_KEY = 'zword-open-section';
const FORM_SYMBOL_TARGET_KEY = ZWordFieldSymbols.targetStorageKey;
const FORM_SYMBOL_REQUEST_KEY = ZWordFieldSymbols.requestStorageKey;
const FORM_SYMBOL_TARGET_MAX_AGE = 5 * 60 * 1000;

const wpsButtons = [
  'insert-given-types', 'insert-free-type', 'insert-type-alias', 'add-type-declaration', 'refresh-types',
  'insert-schema', 'insert-axdef', 'insert-gendef', 'insert-horizontal', 'refresh-index', 'check-brackets'
].map((id) => document.getElementById(id));
let wpsReady = false;
let cztReady = false;
let lastCztResult = null;
let lastCztLineMap = null;
let lastBracketErrors = null;
let activeFormSymbolEditor = null;
let activeFormSymbolEditorAt = 0;
let pickerTarget = null;
let pickerTrigger = null;
let selectedSymbolGroup = 'sets';
let lastAppBlurAt = 0;
let lastRibbonRequestAt = 0;

I18n.init(document);

function rememberFormSymbolEditor(field) {
  if (!ZWordFieldSymbols.supports(field)) return false;
  activeFormSymbolEditor = field;
  activeFormSymbolEditorAt = Date.now();
  try {
    localStorage.setItem(FORM_SYMBOL_TARGET_KEY, JSON.stringify({ fieldId: field.id, updatedAt: Date.now() }));
  } catch {}
  return true;
}

function clearFormSymbolEditor(removeStored = true) {
  activeFormSymbolEditor = null;
  activeFormSymbolEditorAt = 0;
  if (removeStored) {
    try { localStorage.removeItem(FORM_SYMBOL_TARGET_KEY); } catch {}
  }
}

function insertIntoFormSymbolEditor(field, symbol) {
  if (!ZWordFieldSymbols.insertAtSelection(field, symbol)) return false;
  field.focus({ preventScroll: true });
  field.dispatchEvent(new Event('input', { bubbles: true }));
  rememberFormSymbolEditor(field);
  const label = document.querySelector(`label[for="${field.id}"]`);
  localizedState(connection, 'connection.insertedSymbolIntoField', {
    symbol,
    field: label ? label.textContent.trim() : field.id
  }, 'success');
  return true;
}

function closeFormSymbolPicker(restoreTarget = false) {
  formSymbolPicker.hidden = true;
  if (pickerTrigger) pickerTrigger.setAttribute('aria-expanded', 'false');
  const target = pickerTarget;
  pickerTarget = null;
  pickerTrigger = null;
  if (restoreTarget && target) target.focus({ preventScroll: true });
}

function renderFormSymbolCategory() {
  formSymbolCategory.replaceChildren();
  for (const group of ZSpec.symbolGroups) {
    const option = document.createElement('option');
    option.value = group.id;
    option.textContent = I18n.t(`group.${group.id}`);
    formSymbolCategory.append(option);
  }
  if (!ZSpec.symbolGroups.some((group) => group.id === selectedSymbolGroup)) {
    selectedSymbolGroup = ZSpec.symbolGroups[0]?.id || '';
  }
  formSymbolCategory.value = selectedSymbolGroup;
}

function renderFormSymbolGrid() {
  formSymbolGrid.replaceChildren();
  const group = ZSpec.symbolGroups.find((item) => item.id === formSymbolCategory.value);
  if (!group) return;
  for (const symbol of group.symbols) {
    const button = document.createElement('button');
    button.type = 'button';
    if (Array.from(symbol).length > 2) button.classList.add('symbol-text');
    button.textContent = symbol;
    button.title = I18n.t('button.insertSymbol', { symbol });
    button.setAttribute('aria-label', I18n.t('button.insertSymbol', { symbol }));
    button.addEventListener('click', () => {
      const target = pickerTarget;
      if (!insertIntoFormSymbolEditor(target, symbol)) {
        closeFormSymbolPicker(true);
        return;
      }
      closeFormSymbolPicker();
    });
    formSymbolGrid.append(button);
  }
}

function openFormSymbolPicker(targetId, trigger) {
  const target = document.getElementById(targetId);
  if (!ZWordFieldSymbols.supports(target)) return;
  pickerTarget = target;
  pickerTrigger = trigger;
  rememberFormSymbolEditor(target);
  renderFormSymbolCategory();
  renderFormSymbolGrid();
  formSymbolPicker.hidden = false;
  trigger.setAttribute('aria-expanded', 'true');

  const rect = trigger.getBoundingClientRect();
  const popup = formSymbolPicker.getBoundingClientRect();
  const margin = 8;
  const left = Math.max(margin, Math.min(rect.left, window.innerWidth - popup.width - margin));
  let top = rect.bottom + 6;
  if (top + popup.height > window.innerHeight - margin) top = Math.max(margin, rect.top - popup.height - 6);
  formSymbolPicker.style.left = `${left}px`;
  formSymbolPicker.style.top = `${top}px`;
  formSymbolCategory.focus({ preventScroll: true });
}

document.addEventListener('focusin', (event) => {
  const target = event.target;
  if (ZWordFieldSymbols.supports(target)) {
    rememberFormSymbolEditor(target);
    return;
  }
  if (target.closest?.('#form-symbol-picker, .field-symbol-trigger, #symbols-panel')) return;
  if (target.matches?.('input, textarea, select, button')) clearFormSymbolEditor();
});

for (const eventName of ['input', 'keyup', 'pointerup', 'select']) {
  document.addEventListener(eventName, (event) => {
    if (ZWordFieldSymbols.supports(event.target)) rememberFormSymbolEditor(event.target);
  }, true);
}

document.querySelectorAll('.field-symbol-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => openFormSymbolPicker(trigger.dataset.symbolTarget, trigger));
});

formSymbolCategory.addEventListener('change', () => {
  selectedSymbolGroup = formSymbolCategory.value;
  renderFormSymbolGrid();
});
document.getElementById('close-form-symbol-picker').addEventListener('click', () => closeFormSymbolPicker(true));
document.addEventListener('pointerdown', (event) => {
  if (formSymbolPicker.hidden || formSymbolPicker.contains(event.target) || event.target.closest?.('.field-symbol-trigger')) return;
  closeFormSymbolPicker();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !formSymbolPicker.hidden) {
    event.preventDefault();
    closeFormSymbolPicker(true);
  }
});
document.addEventListener('scroll', (event) => {
  if (!formSymbolPicker.hidden && !formSymbolPicker.contains(event.target)) closeFormSymbolPicker();
}, true);

window.addEventListener('blur', () => {
  const blurAt = Date.now();
  lastAppBlurAt = blurAt;
  window.setTimeout(() => {
    if (lastAppBlurAt === blurAt && lastRibbonRequestAt < blurAt) clearFormSymbolEditor();
  }, 900);
});
window.addEventListener('focus', () => {
  if (lastAppBlurAt && lastRibbonRequestAt < lastAppBlurAt) clearFormSymbolEditor();
});

function openPanelSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (!section) return false;
  section.scrollIntoView({ block: 'start', behavior: 'auto' });
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
  return true;
}

function readSectionRequest(value) {
  try {
    const request = JSON.parse(value || 'null');
    if (request && typeof request.sectionId === 'string') openPanelSection(request.sectionId);
  } catch {}
}

window.addEventListener('storage', (event) => {
  if (event.key === SECTION_REQUEST_KEY) readSectionRequest(event.newValue);
});

window.addEventListener('storage', (event) => {
  if (event.key !== FORM_SYMBOL_REQUEST_KEY) return;
  lastRibbonRequestAt = Date.now();
  try {
    const request = JSON.parse(event.newValue || 'null');
    if (!request || typeof request.symbol !== 'string' || !ZSpec.symbols.includes(request.symbol)) return;
    if (!Number.isFinite(request.requestedAt) || Date.now() - request.requestedAt > 15000) return;
    const field = document.getElementById(request.fieldId);
    if (!ZWordFieldSymbols.supports(field)) return;
    insertIntoFormSymbolEditor(field, request.symbol);
  } catch {} finally {
    try {
      if (localStorage.getItem(FORM_SYMBOL_REQUEST_KEY) === event.newValue) localStorage.removeItem(FORM_SYMBOL_REQUEST_KEY);
    } catch {}
  }
});

if (window.location.hash) {
  openPanelSection(decodeURIComponent(window.location.hash.slice(1)));
} else {
  try { readSectionRequest(localStorage.getItem(SECTION_REQUEST_KEY)); } catch {}
}

function application() {
  return window.Application || window.wps || null;
}

function setState(element, message, state) {
  if (message && typeof message === 'object' && message.key) {
    element.dataset.localeKey = message.key;
    element.dataset.localeParams = JSON.stringify(message.params || {});
    delete element.dataset.localeError;
    element.textContent = I18n.t(message.key, message.params);
  } else {
    delete element.dataset.localeKey;
    delete element.dataset.localeParams;
    delete element.dataset.localeError;
    element.textContent = message;
  }
  element.dataset.state = state || '';
}

function localizedState(element, key, params, state) {
  setState(element, { key, params }, state);
}

function refreshLocalizedStates() {
  for (const element of document.querySelectorAll('[data-locale-key]')) {
    let params = {};
    try { params = JSON.parse(element.dataset.localeParams || '{}'); } catch {}
    localizedState(element, element.dataset.localeKey, params, element.dataset.state);
  }
  for (const element of document.querySelectorAll('[data-locale-error]')) {
    const rawError = element.dataset.localeError;
    element.textContent = I18n.translateError(rawError);
  }
}

function showError(element, error) {
  if (error && error.i18nKey) {
    localizedState(element, error.i18nKey, error.i18nParams || {}, 'error');
    return;
  }
  const rawError = error && error.message ? error.message : String(error || '');
  setState(element, I18n.translateError(rawError), 'error');
  element.dataset.localeError = rawError;
}

function refreshControls() {
  for (const button of wpsButtons) button.disabled = !wpsReady;
  typeCheckButton.disabled = !wpsReady;
  bracketCheckButton.disabled = !wpsReady;
}

function makeSymbolButton(symbol) {
  const button = document.createElement('button');
  button.type = 'button';
  if (Array.from(symbol).length > 2) button.classList.add('symbol-text');
  button.textContent = symbol;
  button.title = I18n.t('button.insertSymbol', { symbol });
  button.setAttribute('aria-label', I18n.t('button.insertSymbol', { symbol }));
  button.addEventListener('mousedown', (event) => {
    if (ZWordFieldSymbols.supports(document.activeElement)) event.preventDefault();
  });
  button.addEventListener('click', () => {
    const focusedEditor = ZWordFieldSymbols.supports(document.activeElement)
      ? document.activeElement
      : (document.hasFocus() && Date.now() - activeFormSymbolEditorAt <= FORM_SYMBOL_TARGET_MAX_AGE ? activeFormSymbolEditor : null);
    if (focusedEditor && insertIntoFormSymbolEditor(focusedEditor, symbol)) return;
    const app = application();
    if (!app || !app.Selection) {
      localizedState(connection, 'connection.wpsUnavailable', {}, 'error');
      return;
    }
    try {
      app.Selection.TypeText(symbol);
      localizedState(connection, 'connection.insertedSymbol', { symbol }, 'success');
    } catch (error) {
      localizedState(connection, 'connection.insertSymbolFailed', { symbol, error: I18n.translateError(error) }, 'error');
    }
  });
  return button;
}

function renderSymbols() {
  symbolHost.replaceChildren();
  for (const group of ZSpec.symbolGroups) {
    const details = document.createElement('details');
    details.open = true;
    const summary = document.createElement('summary');
    const grid = document.createElement('div');
    summary.textContent = I18n.t(`group.${group.id}`);
    grid.className = 'symbol-grid';
    for (const symbol of group.symbols) grid.append(makeSymbolButton(symbol));
    details.append(summary, grid);
    symbolHost.append(details);
  }
}

function updateSchemaPreview() {
  const name = schemaName.value.trim() || 'SchemaName';
  const decls = declarations.value.trim().split(/\r?\n/).filter(Boolean).map((line) => `│ ${line}`);
  const preds = predicates.value.trim().split(/\r?\n/).filter(Boolean).map((line) => `│ ${line}`);
  schemaPreview.textContent = [
    `┌ ${name}`,
    ...(decls.length ? decls : ['│']),
    '├────────────────────────',
    ...(preds.length ? preds : ['│']),
    '└────────────────────────'
  ].join('\n');
}

function updateGivenPreview() {
  try {
    setState(givenPreview, ZSpec.givenTypeText(givenNames.value), '');
  } catch (error) {
    showError(givenPreview, error);
  }
}

function updateFreePreview() {
  try {
    setState(freePreview, ZSpec.freeTypeText(freeTypeName.value, freeConstructors.value), '');
  } catch (error) {
    showError(freePreview, error);
  }
}

function updateTypeAliasPreview() {
  try {
    setState(typeAliasPreview, ZSpec.typeAliasText(typeAliasName.value, typeAliasExpression.value), '');
  } catch (error) {
    showError(typeAliasPreview, error);
  }
}

function updateTypeExpression() {
  const operator = ZSpec.typeOperators.find((item) => item.id === typeOperator.value);
  typeRightField.hidden = Boolean(operator && operator.arity === 1);
  try {
    setState(typePreview, ZSpec.typeExpression(typeOperator.value, typeLeft.value, typeRight.value), '');
  } catch (error) {
    showError(typePreview, error);
  }
}

function updateHorizontalPreview() {
  try {
    setState(horizontalPreview, ZSpec.horizontalSchemaText(horizontalName.value, horizontalDeclarations.value, horizontalPredicates.value), '');
  } catch (error) {
    showError(horizontalPreview, error);
  }
}

function renderList(list, items, emptyMessageKey, formatItem) {
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement('li');
    empty.textContent = I18n.t(emptyMessageKey);
    list.append(empty);
    return;
  }
  for (const item of items) {
    const row = document.createElement('li');
    if (Number.isInteger(item.sourceIndex)) {
      const link = document.createElement('button');
      link.type = 'button';
      link.className = 'index-link';
      link.textContent = formatItem(item);
      link.title = I18n.t('button.navigate');
      link.addEventListener('click', () => navigateToSource(item));
      row.append(link);
    } else {
      row.textContent = formatItem(item);
    }
    list.append(row);
  }
}

function navigateToSource(locator) {
  try {
    WpsDocument.selectManagedSection(application(), locator);
    localizedState(connection, 'connection.selectedBlock', { name: locator.sectionName || locator.name || kindLabel(locator.kind) || 'ZWord' }, 'success');
  } catch (error) {
    showError(connection, error);
  }
}

function currentSections() {
  const app = application();
  if (!app || !app.ActiveDocument) throw new Error('Сначала откройте документ WPS Writer.');
  return WpsDocument.extractManagedSections(app.ActiveDocument);
}

function refreshTypeCatalog() {
  const sections = currentSections();
  const types = ZSpec.typeCatalog(sections);
  renderList(typeCatalog, types, 'empty.types', (item) => `${item.name} — ${typeDetail(item)}`);
  return sections;
}

function typeDetail(item) {
  if (item.kind === 'constructor') {
    return I18n.t('typeDetail.constructor', { name: String(item.detail).replace(/^Конструктор /, '') });
  }
  return I18n.t(`typeDetail.${item.kind}`);
}

function kindLabel(kind) {
  const labels = {
    'Схема': 'kind.schema',
    'Горизонтальная схема': 'kind.horizontal',
    'Объявление': 'kind.declaration',
    given: 'kind.given',
    free: 'kind.free',
    typeAlias: 'kind.typeAlias',
    axdef: 'kind.axdef',
    gendef: 'kind.gendef',
    schema: 'kind.schema',
    horizontal: 'kind.horizontal'
  };
  return labels[kind] ? I18n.t(labels[kind]) : String(kind || 'ZWord');
}

function scopeLabel(scope) {
  const normalized = String(scope || '');
  return ['schema', 'horizontal', 'given', 'free', 'typeAlias', 'axdef', 'gendef'].includes(normalized)
    ? kindLabel(normalized)
    : normalized;
}

function renderIndexGroup(container, title, items, formatter) {
  const heading = document.createElement('h3');
  heading.textContent = title;
  container.append(heading);
  if (!items.length) {
    const note = document.createElement('p');
    note.className = 'hint';
    note.textContent = I18n.t('empty.records');
    container.append(note);
    return;
  }
  const list = document.createElement('ul');
  list.className = 'catalog-list';
  for (const item of items) {
    const row = document.createElement('li');
    if (Number.isInteger(item.sourceIndex)) {
      const link = document.createElement('button');
      link.type = 'button';
      link.className = 'index-link';
      link.textContent = formatter(item);
      link.title = I18n.t('button.navigate');
      link.addEventListener('click', () => navigateToSource(item));
      row.append(link);
    } else {
      row.textContent = formatter(item);
    }
    list.append(row);
  }
  container.append(list);
}

function showDiagnosticLinks(output, lineToSource) {
  diagnosticLinks.replaceChildren();
  const pattern = /ERROR\s+"[^"]+", line (\d+), column (\d+):\s*([^\r\n]*)/g;
  for (const match of String(output || '').matchAll(pattern)) {
    const line = Number(match[1]);
    const column = Number(match[2]);
    const rawMessage = match[3].trim();
    const undeclared = /^Undeclared name:\s*(.*)$/.exec(rawMessage);
    const message = undeclared ? I18n.t('czt.undeclaredName', { name: undeclared[1] }) : rawMessage;
    const locator = lineToSource[line];
    const row = document.createElement('p');
    row.className = 'diagnostic-item';
    const description = I18n.t('diagnostic.lineColumn', { message, line, column });
    if (locator) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'index-link';
      button.textContent = I18n.t('diagnostic.goTo', { name: locator.sectionName || locator.name || kindLabel(locator.kind), description });
      button.addEventListener('click', () => navigateToSource(locator));
      row.append(button);
    } else {
      row.textContent = description;
    }
    diagnosticLinks.append(row);
  }
}

function renderCztOutput(result) {
  cztOutput.textContent = [
    I18n.t('check.exitCode', { code: result.exitCode }),
    '',
    I18n.t('check.cztOutput'),
    result.output || I18n.t('check.emptyOutput'),
    '',
    I18n.t('check.stdout'), result.stdout || I18n.t('check.emptyStream'),
    '',
    I18n.t('check.stderr'), result.stderr || I18n.t('check.emptyStream')
  ].join('\n');
}

function showBracketErrors(errors) {
  diagnosticLinks.replaceChildren();
  for (const issue of errors) {
    const row = document.createElement('p');
    row.className = 'diagnostic-item';
    const description = issue.type === 'unclosed'
      ? I18n.t('diagnostic.unclosedBracket', issue)
      : I18n.t('diagnostic.wrongClosingBracket', issue);
    if (Number.isInteger(issue.sourceIndex)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'index-link';
      button.textContent = I18n.t('diagnostic.goTo', { name: issue.sectionName || kindLabel(issue.kind), description });
      button.addEventListener('click', () => navigateToSource(issue));
      row.append(button);
    } else {
      row.textContent = description;
    }
    diagnosticLinks.append(row);
  }
}

function refreshDocumentIndex(sections = currentSections()) {
  const index = ZSpec.specIndex(sections);
  documentIndex.replaceChildren();
  renderIndexGroup(documentIndex, I18n.t('index.types'), index.types, (item) => `${item.name} — ${typeDetail(item)}`);
  renderIndexGroup(documentIndex, I18n.t('index.schemasAndDefinitions'), index.paragraphs, (item) => `${item.name} — ${kindLabel(item.kind)}`);
  renderIndexGroup(documentIndex, I18n.t('index.declarations'), index.declarations, (item) => `${item.name} — ${scopeLabel(item.scope)}`);
  renderReferenceMap(documentIndex, index.references);
  return sections;
}

function renderReferenceMap(container, references) {
  const heading = document.createElement('h3');
  heading.textContent = I18n.t('index.links');
  container.append(heading);
  if (!references.length) {
    const note = document.createElement('p');
    note.className = 'hint';
    note.textContent = I18n.t('empty.references');
    container.append(note);
    return;
  }
  const groups = new Map();
  for (const reference of references) {
    const key = `${reference.sourceId || reference.sourceIndex}:${reference.scope}`;
    if (!groups.has(key)) groups.set(key, { source: reference, targets: [] });
    groups.get(key).targets.push(reference);
  }
  const list = document.createElement('ul');
  list.className = 'dependency-list';
  for (const group of groups.values()) {
    const row = document.createElement('li');
    row.className = 'dependency-row';
    const source = document.createElement('button');
    source.type = 'button';
    source.className = 'index-link';
    source.textContent = scopeLabel(group.source.scope);
    source.title = I18n.t('diagnostic.goToUse');
    source.addEventListener('click', () => navigateToSource(group.source));
    row.append(source, document.createTextNode(' → '));
    const targets = document.createElement('span');
    for (const [index, reference] of group.targets.entries()) {
      if (index) targets.append(document.createTextNode(', '));
      const target = document.createElement('button');
      target.type = 'button';
      target.className = 'index-link';
      target.textContent = `${reference.name} (${kindLabel(reference.definitionKind)})`;
      target.title = I18n.t('diagnostic.goToDefinition');
      target.addEventListener('click', () => navigateToSource(reference.target));
      targets.append(target);
    }
    row.append(targets);
    list.append(row);
  }
  container.append(list);
}

function appendTypeDeclaration() {
  const name = typeVariable.value.trim();
  if (!/^[A-Za-z][A-Za-z0-9_']*$/.test(name)) throw new Error('Имя переменной должно начинаться с латинской буквы.');
  const expression = ZSpec.typeExpression(typeOperator.value, typeLeft.value, typeRight.value);
  const line = `${name} : ${expression}`;
  const lines = declarations.value.replace(/\r/g, '').split('\n');
  const existing = lines.findIndex((candidate) => {
    const match = /^\s*([A-Za-z][A-Za-z0-9_']*(?:\s*,\s*[A-Za-z][A-Za-z0-9_']*)*)\s*:/.exec(candidate);
    return match && match[1].split(',').map((entry) => entry.trim()).includes(name);
  });
  if (existing < 0) lines.push(line);
  else lines[existing] = line;
  declarations.value = lines.filter((value, index) => value.trim() || index < lines.length - 1).join('\n');
  updateSchemaPreview();
  declarations.focus();
  return line;
}

function populateTypeOperators(selectedId = 'partialFunction') {
  typeOperator.replaceChildren();
  for (const operator of ZSpec.typeOperators) {
    const option = document.createElement('option');
    option.value = operator.id;
    option.textContent = `${I18n.t(`operator.${operator.id}`)} (${operator.glyph})`;
    typeOperator.append(option);
  }
  typeOperator.value = selectedId;
}

populateTypeOperators();
renderSymbols();
renderFormSymbolCategory();
renderFormSymbolGrid();

languageSelect.addEventListener('change', () => {
  const selectedOperator = typeOperator.value;
  I18n.setLocale(languageSelect.value);
  I18n.apply(document);
  refreshLocalizedStates();
  populateTypeOperators(selectedOperator);
  renderSymbols();
  renderFormSymbolCategory();
  renderFormSymbolGrid();
  updateSchemaPreview();
  updateGivenPreview();
  updateFreePreview();
  updateTypeAliasPreview();
  updateTypeExpression();
  updateHorizontalPreview();
  if (lastCztResult) {
    renderCztOutput(lastCztResult);
    showDiagnosticLinks(lastCztResult.output, lastCztLineMap || {});
  } else if (lastBracketErrors) {
    showBracketErrors(lastBracketErrors);
  }
  if (wpsReady) {
    try {
      const sections = refreshTypeCatalog();
      refreshDocumentIndex(sections);
    } catch (error) {
      showError(connection, error);
    }
  }
});

for (const field of [schemaName, declarations, predicates]) field.addEventListener('input', updateSchemaPreview);
for (const field of [givenNames]) field.addEventListener('input', updateGivenPreview);
for (const field of [freeTypeName, freeConstructors]) field.addEventListener('input', updateFreePreview);
for (const field of [typeAliasName, typeAliasExpression]) field.addEventListener('input', updateTypeAliasPreview);
for (const field of [typeOperator, typeLeft, typeRight]) field.addEventListener('input', updateTypeExpression);
for (const field of [typeOperator]) field.addEventListener('change', updateTypeExpression);
for (const field of [horizontalName, horizontalDeclarations, horizontalPredicates]) field.addEventListener('input', updateHorizontalPreview);

updateSchemaPreview();
updateGivenPreview();
updateFreePreview();
updateTypeAliasPreview();
updateTypeExpression();
updateHorizontalPreview();

document.getElementById('insert-given-types').addEventListener('click', () => {
  try {
    const text = ZSpec.givenTypeText(givenNames.value);
    WpsDocument.insertStructure(application(), 'given', { text });
    localizedState(connection, 'connection.addedGiven', { names: givenNames.value }, 'success');
    const sections = refreshTypeCatalog();
    refreshDocumentIndex(sections);
  } catch (error) {
    showError(connection, error);
  }
});

document.getElementById('insert-free-type').addEventListener('click', () => {
  try {
    const text = ZSpec.freeTypeText(freeTypeName.value, freeConstructors.value);
    WpsDocument.insertStructure(application(), 'free', { text });
    localizedState(connection, 'connection.addedFree', { name: freeTypeName.value }, 'success');
    const sections = refreshTypeCatalog();
    refreshDocumentIndex(sections);
  } catch (error) {
    showError(connection, error);
  }
});

document.getElementById('insert-type-alias').addEventListener('click', () => {
  try {
    const text = ZSpec.typeAliasText(typeAliasName.value, typeAliasExpression.value);
    WpsDocument.insertStructure(application(), 'typeAlias', { text });
    localizedState(connection, 'connection.addedAlias', { name: typeAliasName.value }, 'success');
    const sections = refreshTypeCatalog();
    refreshDocumentIndex(sections);
  } catch (error) {
    showError(connection, error);
  }
});

document.getElementById('add-type-declaration').addEventListener('click', () => {
  try {
    localizedState(connection, 'connection.addedDeclaration', { declaration: appendTypeDeclaration() }, 'success');
  } catch (error) {
    showError(connection, error);
  }
});

insertSchemaButton.addEventListener('click', () => {
  try {
    WpsDocument.insertSchema(application(), {
      name: schemaName.value,
      declarations: declarations.value,
      predicates: predicates.value
    });
    localizedState(connection, 'connection.insertedSchema', { name: schemaName.value }, 'success');
    const sections = refreshTypeCatalog();
    refreshDocumentIndex(sections);
  } catch (error) {
    showError(connection, error);
  }
});

document.getElementById('insert-axdef').addEventListener('click', () => {
  try {
    WpsDocument.insertStructure(application(), 'axdef', {
      declarations: axdefDeclarations.value,
      predicates: axdefPredicates.value
    });
    localizedState(connection, 'connection.insertedAxdef', {}, 'success');
    refreshDocumentIndex();
  } catch (error) {
    showError(connection, error);
  }
});

document.getElementById('insert-gendef').addEventListener('click', () => {
  try {
    const params = ZSpec.genericParams(genericParams.value);
    WpsDocument.insertStructure(application(), 'gendef', {
      params,
      declarations: genericDeclarations.value,
      predicates: genericPredicates.value
    });
    localizedState(connection, 'connection.insertedGendef', { params }, 'success');
    refreshDocumentIndex();
  } catch (error) {
    showError(connection, error);
  }
});

document.getElementById('insert-horizontal').addEventListener('click', () => {
  try {
    const text = ZSpec.horizontalSchemaText(horizontalName.value, horizontalDeclarations.value, horizontalPredicates.value);
    WpsDocument.insertStructure(application(), 'horizontal', { text });
    localizedState(connection, 'connection.insertedHorizontal', { name: horizontalName.value }, 'success');
    refreshDocumentIndex();
  } catch (error) {
    showError(connection, error);
  }
});

document.getElementById('refresh-types').addEventListener('click', () => {
  try {
    const sections = refreshTypeCatalog();
    refreshDocumentIndex(sections);
    localizedState(connection, 'connection.typesRefreshed', {}, 'success');
  } catch (error) {
    showError(connection, error);
  }
});

document.getElementById('refresh-index').addEventListener('click', () => {
  try {
    const sections = currentSections();
    refreshTypeCatalog();
    refreshDocumentIndex(sections);
    localizedState(connection, 'connection.indexRefreshed', {}, 'success');
  } catch (error) {
    showError(connection, error);
  }
});

typeCheckButton.addEventListener('click', async () => {
  typeCheckButton.disabled = true;
  lastCztResult = null;
  lastCztLineMap = null;
  lastBracketErrors = null;
  cztOutput.textContent = '';
  diagnosticLinks.replaceChildren();
  localizedState(resultStatus, 'check.typeBusy', {}, 'busy');
  try {
    const sections = currentSections();
    const generatedDocument = ZSpec.sectionDocument(sections);
    latexOutput.textContent = generatedDocument.latex;
    const response = await fetch('/api/typecheck', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latex: generatedDocument.latex })
    });
    const result = await response.json();
    if (!response.ok) {
      const error = new Error(result.error || I18n.t('check.serverError', { status: response.status }));
      if (!result.error) {
        error.i18nKey = 'check.serverError';
        error.i18nParams = { status: response.status };
      }
      throw error;
    }
    cztReady = true;
    localizedState(connection, 'connection.wpsAndCztReady', {}, 'success');
    lastCztResult = result;
    lastCztLineMap = generatedDocument.lineToSource;
    renderCztOutput(result);
    showDiagnosticLinks(result.output, lastCztLineMap);
    localizedState(resultStatus, result.ok ? 'check.typePassed' : 'check.typeFailed', {}, result.ok ? 'success' : 'error');
    refreshTypeCatalog();
    refreshDocumentIndex(sections);
  } catch (error) {
    showError(resultStatus, error);
  } finally {
    refreshControls();
  }
});

bracketCheckButton.addEventListener('click', () => {
  try {
    const errors = ZSpec.checkBalancedBrackets(currentSections());
    lastCztResult = null;
    lastCztLineMap = null;
    lastBracketErrors = errors;
    cztOutput.textContent = '';
    latexOutput.textContent = '';
    showBracketErrors(errors);
    localizedState(resultStatus, errors.length ? 'check.bracketsFailed' : 'check.bracketsPassed', { count: errors.length }, errors.length ? 'error' : 'success');
  } catch (error) {
    showError(resultStatus, error);
  }
});

async function checkLocalCzt() {
  try {
    const response = await fetch('/api/health', { cache: 'no-store' });
    const health = await response.json();
    if (!response.ok) throw new Error(I18n.t('check.serverError', { status: response.status }));
    cztReady = Boolean(health.cztReady);
    if (wpsReady) {
      localizedState(connection, cztReady ? 'connection.wpsAndCztReady' : 'connection.wpsReadyNoCzt', {}, cztReady ? 'success' : 'busy');
    }
  } catch (error) {
    cztReady = false;
    showError(connection, error);
  }
  refreshControls();
}

async function waitForWpsApplication() {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (application()) return true;
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
  return Boolean(application());
}

async function initialize() {
  localizedState(connection, 'connection.checking', {}, 'busy');
  refreshControls();
  const [wpsConnected] = await Promise.all([waitForWpsApplication(), checkLocalCzt()]);
  wpsReady = wpsConnected;
  if (!wpsReady) {
    localizedState(connection, 'connection.wpsUnavailable', {}, 'error');
  } else {
    localizedState(connection, cztReady ? 'connection.wpsAndCztReady' : 'connection.wpsReadyNoCzt', {}, cztReady ? 'success' : 'busy');
    try {
      const sections = refreshTypeCatalog();
      refreshDocumentIndex(sections);
    } catch {}
  }
  refreshControls();
}

initialize();
