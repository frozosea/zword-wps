'use strict';

const TASKPANE_KEY = 'zword_taskpane_id';
const SECTION_REQUEST_KEY = 'zword-open-section';
let ribbonUI = null;

const ribbonLabels = {
  zwordTab: 'ribbon.tab',
  groupParagraphs: 'ribbon.group.paragraphs',
  groupSchemas: 'ribbon.group.schemas',
  groupLogic: 'ribbon.group.logic',
  groupSets: 'ribbon.group.sets',
  groupRelations: 'ribbon.group.relations',
  groupFunctions: 'ribbon.group.functions',
  groupNumbers: 'ribbon.group.numbers',
  groupSequences: 'ribbon.group.sequences',
  groupBags: 'ribbon.group.bags',
  groupTools: 'ribbon.group.tools',
  ribbonOpen: 'ribbon.button.open',
  ribbonTypes: 'ribbon.button.types',
  ribbonSchema: 'ribbon.button.schema',
  ribbonDefinitions: 'ribbon.button.definitions',
  ribbonPalette: 'ribbon.button.palette',
  ribbonCheck: 'ribbon.button.check',
  ribbonBrackets: 'ribbon.button.brackets',
  ribbonIndex: 'ribbon.button.index'
};

const ribbonSections = {
  ribbonTypes: 'types-panel',
  ribbonSchema: 'schema-panel',
  ribbonDefinitions: 'definitions-panel',
  ribbonPalette: 'symbols-panel',
  ribbonCheck: 'check-panel',
  ribbonBrackets: 'check-panel',
  ribbonIndex: 'index-panel'
};

const ribbonSymbols = {
  ribbonDelta: 'Δ', ribbonXi: 'Ξ', ribbonTheta: 'θ', ribbonSchemaHide: 'hide',
  ribbonSchemaProject: 'project', ribbonSchemaPre: 'pre',
  ribbonForall: '∀', ribbonExists: '∃', ribbonAnd: '∧', ribbonOr: '∨', ribbonNot: '¬', ribbonImplies: '⇒', ribbonIff: '⇔',
  ribbonPower: 'ℙ', ribbonPowerOne: 'ℙ₁', ribbonEmpty: '∅', ribbonIn: '∈', ribbonSubset: '⊆', ribbonUnion: '∪', ribbonIntersection: '∩', ribbonProduct: '×',
  ribbonRelation: '↔', ribbonDomain: 'dom', ribbonRange: 'ran', ribbonCompose: '⨾', ribbonInverse: '∼', ribbonImageLeft: '⦇', ribbonImageRight: '⦈',
  ribbonPartialFunction: '⇸', ribbonTotalFunction: '→', ribbonPartialInjection: '⤔', ribbonInjection: '↣', ribbonSurjection: '↠', ribbonBijection: '⤖',
  ribbonNatural: 'ℕ', ribbonNaturalOne: 'ℕ₁', ribbonInteger: 'ℤ', ribbonLessEqual: '≤', ribbonGreaterEqual: '≥',
  ribbonSequence: 'seq', ribbonSequenceOne: 'seq_1', ribbonSequenceOpen: '⟨', ribbonSequenceClose: '⟩', ribbonConcat: '⁀', ribbonHead: 'head', ribbonTail: 'tail',
  ribbonBagLeft: '⟅', ribbonBagRight: '⟆', ribbonBag: 'bag', ribbonBagUnion: '⊎', ribbonBagDifference: '⊖', ribbonBagScale: '⊗', ribbonBagIn: '⋿', ribbonBagSubset: '⊑', ribbonBagCount: 'bcount'
};

function wpsApplication() {
  return window.Application || window.wps || null;
}

function controlId(control) {
  if (typeof control === 'string') return control;
  return control && (control.Id || control.id || control.ID) || '';
}

function GetRibbonLabel(control) {
  const key = ribbonLabels[controlId(control)];
  return key && window.ZWordI18n ? window.ZWordI18n.t(key) : '';
}

function OnAddinLoad(ui) {
  ribbonUI = ui || null;
  if (window.ZWordI18n) window.ZWordI18n.init(document);
  return true;
}

function findTaskPane(app) {
  let paneId;
  try { paneId = app.PluginStorage.getItem(TASKPANE_KEY); } catch { paneId = null; }
  return paneId ? app.GetTaskPane(paneId) : null;
}

function createTaskPane(app, sectionId) {
  const url = new URL('/taskpane.html', window.location.href);
  if (sectionId) url.hash = sectionId;
  const pane = app.CreateTaskPane(url.href, 'ZWord');
  if (!pane) throw new Error('WPS не смог создать панель ZWord.');
  try { app.PluginStorage.setItem(TASKPANE_KEY, pane.ID); } catch {}
  return pane;
}

function showTaskPane(sectionId) {
  const app = wpsApplication();
  if (!app) return false;

  if (sectionId) {
    try {
      localStorage.setItem(SECTION_REQUEST_KEY, JSON.stringify({ sectionId, requestedAt: Date.now() }));
    } catch {}
  }

  const pane = findTaskPane(app) || createTaskPane(app, sectionId);
  pane.Visible = true;
  return true;
}

function OpenZWordPanel() {
  const app = wpsApplication();
  if (!app) return false;
  const pane = findTaskPane(app) || createTaskPane(app);
  pane.Visible = !pane.Visible;
  return true;
}

function OpenZWordSection(control) {
  const sectionId = ribbonSections[controlId(control)];
  return sectionId ? showTaskPane(sectionId) : showTaskPane('symbols-panel');
}

function requestFormSymbolInsertion(app, symbol) {
  if (!window.ZWordFieldSymbols) return false;
  try {
    const target = JSON.parse(localStorage.getItem(window.ZWordFieldSymbols.targetStorageKey) || 'null');
    if (!target || !window.ZWordFieldSymbols.supports(target.fieldId)) return false;
    if (!Number.isFinite(target.updatedAt) || Date.now() - target.updatedAt > 5 * 60 * 1000) return false;
    const pane = findTaskPane(app);
    if (!pane || !pane.Visible) return false;
    localStorage.setItem(window.ZWordFieldSymbols.requestStorageKey, JSON.stringify({
      fieldId: target.fieldId,
      symbol,
      requestedAt: Date.now(),
      requestId: `${Date.now()}-${Math.random().toString(36).slice(2)}`
    }));
    return true;
  } catch {
    return false;
  }
}

function InsertZSymbolFromRibbon(control) {
  const symbol = ribbonSymbols[controlId(control)];
  if (!symbol) return false;
  try {
    const app = wpsApplication();
    if (!app) throw new Error('WPS Writer document is unavailable.');
    if (requestFormSymbolInsertion(app, symbol)) return true;
    if (!app.Selection) throw new Error('WPS Writer document is unavailable.');
    app.Selection.TypeText(symbol);
    return true;
  } catch (error) {
    console.error('Could not insert Z symbol from ribbon:', error);
    showTaskPane('symbols-panel');
    return false;
  }
}

window.addEventListener('storage', (event) => {
  if (event.key !== 'zword-language' || !window.ZWordI18n) return;
  window.ZWordI18n.setLocale(event.newValue || 'en', false);
  window.ZWordI18n.apply(document);
  try { (ribbonUI || wpsApplication().ribbonUI)?.Invalidate(); } catch {}
});
