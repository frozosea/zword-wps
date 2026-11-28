(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ZWordFieldSymbols = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const fieldIds = Object.freeze([
    'free-type-constructors', 'type-alias-expression', 'type-left', 'type-right',
    'declarations', 'predicates', 'axdef-declarations', 'axdef-predicates',
    'generic-declarations', 'generic-predicates', 'horizontal-declarations', 'horizontal-predicates'
  ]);
  const supportedFieldIds = new Set(fieldIds);
  const targetStorageKey = 'zword-form-symbol-target';
  const requestStorageKey = 'zword-form-symbol-request';

  function supports(fieldOrId) {
    const id = typeof fieldOrId === 'string' ? fieldOrId : fieldOrId && fieldOrId.id;
    return supportedFieldIds.has(id);
  }

  function insertAtSelection(field, text) {
    if (!supports(field) || field.disabled || field.readOnly || typeof field.value !== 'string') return false;

    const length = field.value.length;
    const start = Number.isInteger(field.selectionStart) ? Math.max(0, Math.min(length, field.selectionStart)) : length;
    const end = Number.isInteger(field.selectionEnd) ? Math.max(start, Math.min(length, field.selectionEnd)) : start;
    const insertion = String(text);

    if (typeof field.setRangeText === 'function') {
      field.setRangeText(insertion, start, end, 'end');
    } else {
      field.value = `${field.value.slice(0, start)}${insertion}${field.value.slice(end)}`;
      if (typeof field.setSelectionRange === 'function') field.setSelectionRange(start + insertion.length, start + insertion.length);
    }
    return true;
  }

  return { fieldIds, targetStorageKey, requestStorageKey, supports, insertAtSelection };
});
