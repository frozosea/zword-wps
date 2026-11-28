(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ZSpec = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const symbolGroups = [
    { id: 'schemas', name: 'Схемы', symbols: ['Δ', 'Ξ', 'θ', 'hide', 'project', 'pre', 'semi', 'pipe'] },
    { id: 'logic', name: 'Логика', symbols: ['∀', '∃', '∧', '∨', '¬', '⇒', '⇔', '⊢', '•', '@'] },
    { id: 'sets', name: 'Типы и множества', symbols: ['ℙ', 'ℙ₁', 'ℱ', 'ℱ₁', '∅', '∈', '∉', '⊆', '⊂', '∪', '∩', '∖', '△', '⋃', '⋂', 'disjoint', 'partition', '×'] },
    { id: 'relations', name: 'Отношения', symbols: ['↔', 'dom', 'ran', 'id', '⨾', '∘', '◁', '▷', '⩤', '⩥', '∼', '⦇', '⦈', '⊕', '⁺', '⁎'] },
    { id: 'functions', name: 'Функции', symbols: ['⇸', '→', '⤔', '↣', '⤀', '↠', '⤖', '⇻', '⤕', '↦'] },
    { id: 'numbers', name: 'Числа', symbols: ['ℕ', 'ℕ₁', 'ℤ', 'succ', '−', '≤', '<', '≥', '>', '∗', 'div', 'mod', '..', '#', 'min', 'max'] },
    { id: 'sequences', name: 'Последовательности', symbols: ['seq', 'seq_1', 'iseq', '⟨', '⟩', '⁀', 'rev', 'head', 'last', 'tail', 'front', 'squash', '↾', '↿', 'prefix', 'suffix', 'infix', 'dcat'] },
    { id: 'bags', name: 'Мультимножества', symbols: ['⟅', '⟆', 'bag', '⊎', '⊖', '⊗', '⋿', '⊑', 'bcount'] },
    { id: 'greek', name: 'Греческие имена', symbols: ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'ι', 'κ', 'μ', 'ν', 'ξ', 'π', 'ρ', 'σ', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω', 'Γ', 'Θ', 'Λ', 'Π', 'Σ', 'Υ', 'Φ', 'Ψ', 'Ω'] }
  ];

  const symbols = [...new Set(symbolGroups.flatMap((group) => group.symbols))];
  const latexSymbols = new Map([
    ['ℕ', '\\nat'], ['ℤ', '\\num'], ['ℙ', '\\power'], ['ℱ', '\\finset'],
    ['∅', '\\emptyset'], ['∈', '\\in'], ['∉', '\\notin'], ['⊆', '\\subseteq'],
    ['⊂', '\\subset'], ['∪', '\\cup'], ['∩', '\\cap'], ['∖', '\\setminus'],
    ['△', '\\symdiff'], ['⋃', '\\bigcup'], ['⋂', '\\bigcap'], ['×', '\\cross'],
    ['↔', '\\rel'], ['→', '\\fun'], ['⇸', '\\pfun'], ['⤔', '\\pinj'],
    ['↣', '\\inj'], ['⤀', '\\psurj'], ['↠', '\\surj'], ['⤖', '\\bij'],
    ['⇻', '\\ffun'], ['⤕', '\\finj'], ['↦', '\\mapsto'], ['∀', '\\forall'],
    ['∃', '\\exists'], ['∧', '\\land'], ['∨', '\\lor'], ['¬', '\\lnot'],
    ['⇒', '\\implies'], ['⇔', '\\iff'], ['⊢', '\\vdash'], ['•', '\\spot'],
    ['Δ', '\\Delta'], ['Ξ', '\\Xi'], ['θ', '\\theta'], ['μ', '\\mu'],
    ['⨾', '\\comp'], ['∘', '\\circ'], ['◁', '\\dres'], ['▷', '\\rres'],
    ['⩤', '\\ndres'], ['⩥', '\\nrres'], ['∼', '\\inv'], ['⦇', '\\limg'],
    ['⦈', '\\rimg'], ['⊕', '\\oplus'], ['⁺', '\\plus'], ['⁎', '\\star'],
    ['⟪', '\\ldata'], ['⟫', '\\rdata'], ['⟨', '\\langle'], ['⟩', '\\rangle'],
    ['⁀', '\\cat'], ['↾', '\\extract'], ['↿', '\\filter'], ['ℕ₁', '\\nat_1'],
    ['ℙ₁', '\\power_1'], ['ℱ₁', '\\finset_1'], ['≤', '\\leq'], ['≥', '\\geq'],
    ['⟅', '\\lbag'], ['⟆', '\\rbag'], ['⋿', '\\inbag'], ['⊑', '\\subbageq'],
    ['⊎', '\\uplus'], ['⊖', '\\uminus'], ['⊗', '\\otimes'],
    ['≠', '\\neq'], ['−', '\\negate'], ['∗', '*'], ['≙', '=='],
    ['α', '\\alpha'], ['β', '\\beta'], ['γ', '\\gamma'], ['δ', '\\delta'],
    ['ε', '\\epsilon'], ['ζ', '\\zeta'], ['η', '\\eta'], ['ι', '\\iota'],
    ['κ', '\\kappa'], ['ν', '\\nu'], ['ξ', '\\xi'], ['π', '\\pi'],
    ['ρ', '\\rho'], ['σ', '\\sigma'], ['τ', '\\tau'], ['υ', '\\upsilon'],
    ['φ', '\\phi'], ['χ', '\\chi'], ['ψ', '\\psi'], ['ω', '\\omega'],
    ['Γ', '\\Gamma'], ['Θ', '\\Theta'], ['Λ', '\\Lambda'], ['Π', '\\Pi'],
    ['Σ', '\\Sigma'], ['Υ', '\\Upsilon'], ['Φ', '\\Phi'], ['Ψ', '\\Psi'],
    ['Ω', '\\Omega']
  ]);
  const textualMacros = new Map([
    ['seq_1', '\\seq_1'], ['seq', '\\seq'], ['iseq', '\\iseq'],
    ['succ', '\\succ'], ['div', '\\div'], ['mod', '\\mod'], ['pre', '\\pre'],
    ['hide', '\\hide'], ['project', '\\project'], ['semi', '\\semi'],
    ['pipe', '\\pipe'], ['disjoint', '\\disjoint'], ['partition', '\\partition'],
    ['bag', '\\bag'], ['bcount', '\\bcount']
  ]);

  const typeOperators = [
    { id: 'power', label: 'Множество элементов', glyph: 'ℙ', arity: 1 },
    { id: 'nonEmptyPower', label: 'Непустое множество', glyph: 'ℙ₁', arity: 1 },
    { id: 'finiteSet', label: 'Конечное множество', glyph: 'ℱ', arity: 1 },
    { id: 'product', label: 'Произведение', glyph: '×', arity: 2 },
    { id: 'relation', label: 'Отношение', glyph: '↔', arity: 2 },
    { id: 'partialFunction', label: 'Частичная функция', glyph: '⇸', arity: 2 },
    { id: 'totalFunction', label: 'Полная функция', glyph: '→', arity: 2 },
    { id: 'partialInjection', label: 'Частичная инъекция', glyph: '⤔', arity: 2 },
    { id: 'totalInjection', label: 'Полная инъекция', glyph: '↣', arity: 2 },
    { id: 'partialSurjection', label: 'Частичная сюръекция', glyph: '⤀', arity: 2 },
    { id: 'totalSurjection', label: 'Полная сюръекция', glyph: '↠', arity: 2 },
    { id: 'bijection', label: 'Биекция', glyph: '⤖', arity: 2 },
    { id: 'finiteFunction', label: 'Конечная функция', glyph: '⇻', arity: 2 },
    { id: 'finiteInjection', label: 'Конечная инъекция', glyph: '⤕', arity: 2 }
  ];

  function toLatex(text) {
    let value = String(text || '')
      .replace(/ℕ₁/g, '\\nat_1')
      .replace(/ℙ₁/g, '\\power_1')
      .replace(/ℱ₁/g, '\\finset_1');
    value = Array.from(value, (char) => latexSymbols.get(char) || char).join('');
    for (const [word, macro] of textualMacros) {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      value = value.replace(new RegExp(`(^|[^\\\\A-Za-z0-9_])${escaped}\\b`, 'g'), `$1${macro}`);
    }
    return value.replace(/(^|[^\\A-Za-z0-9_])dom\b/g, '$1\\dom')
      .replace(/(^|[^\\A-Za-z0-9_])ran\b/g, '$1\\ran');
  }

  function nonEmptyLines(text) {
    return String(text || '').replace(/\r/g, '').split('\n').map((line) => line.trim()).filter(Boolean);
  }

  function latexLines(text) {
    return nonEmptyLines(toLatex(text)).join(' \\\\\n');
  }

  function validateIdentifier(value, label) {
    const identifier = String(value || '').trim();
    if (!/^[A-Za-z][A-Za-z0-9_']*$/.test(identifier)) {
      throw new Error(`${label} должен начинаться с латинской буквы и содержать только буквы, цифры, _ или '.`);
    }
    return identifier;
  }

  function schemaName(name) {
    return validateIdentifier(name, 'Имя схемы').replace(/_/g, '\\_');
  }

  function givenTypeText(namesText) {
    const names = String(namesText || '').split(/[\n,]+/).map((name) => name.trim()).filter(Boolean);
    if (!names.length) throw new Error('Добавьте хотя бы одно имя базового типа.');
    const unique = new Set();
    for (const name of names) {
      validateIdentifier(name, 'Имя типа');
      if (unique.has(name)) throw new Error(`Тип ${name} указан несколько раз.`);
      unique.add(name);
    }
    return `[${names.join(', ')}]`;
  }

  function freeTypeText(name, constructorsText) {
    const type = validateIdentifier(name, 'Имя свободного типа');
    const lines = nonEmptyLines(constructorsText);
    if (!lines.length) throw new Error('Добавьте хотя бы один конструктор.');
    const seen = new Set();
    const constructors = lines.map((line) => {
      const match = /^([A-Za-z][A-Za-z0-9_']*)(?:\s*:\s*(.+))?$/.exec(line);
      if (!match) throw new Error(`Неверный конструктор «${line}». Формат: имя или имя : тип аргумента.`);
      const nameValue = validateIdentifier(match[1], 'Имя конструктора');
      if (seen.has(nameValue)) throw new Error(`Конструктор ${nameValue} указан несколько раз.`);
      seen.add(nameValue);
      const argumentType = match[2] && match[2].trim();
      if (argumentType && /[|\n\r]/.test(argumentType)) throw new Error(`Неверный тип аргумента у конструктора ${nameValue}.`);
      return argumentType ? `${nameValue}⟪ ${argumentType} ⟫` : nameValue;
    });
    return `${type} ::= ${constructors.join(' | ')}`;
  }

  function genericParams(paramsText) {
    const params = String(paramsText || '').split(/[\s,]+/).map((param) => param.trim()).filter(Boolean);
    if (!params.length) throw new Error('Добавьте хотя бы один параметр обобщённого определения.');
    const unique = new Set();
    for (const param of params) {
      validateIdentifier(param, 'Параметр типа');
      if (unique.has(param)) throw new Error(`Параметр ${param} указан несколько раз.`);
      unique.add(param);
    }
    return params.join(', ');
  }

  function typeExpression(operatorId, left, right) {
    const operator = typeOperators.find((item) => item.id === operatorId);
    if (!operator) throw new Error('Выберите конструктор типа.');
    const first = String(left || '').trim();
    if (!first || /[\r\n]/.test(first)) throw new Error('Введите тип или типовое выражение.');
    if (operator.arity === 1) return `${operator.glyph} ${first}`;
    const second = String(right || '').trim();
    if (!second || /[\r\n]/.test(second)) throw new Error('Введите второй тип.');
    return `${first} ${operator.glyph} ${second}`;
  }

  function typeAliasText(name, expression) {
    const typeName = validateIdentifier(name, 'Имя типа');
    const typeExpressionText = String(expression || '').trim();
    if (!typeExpressionText || /[\r\n]/.test(typeExpressionText)) throw new Error('Введите одно строковое выражение типа.');
    return `${typeName} == ${typeExpressionText}`;
  }

  function horizontalSchemaText(name, declarations, predicates) {
    const schema = validateIdentifier(name, 'Имя схемы');
    const decls = nonEmptyLines(declarations).join(' ; ');
    const preds = nonEmptyLines(predicates).join(' ∧ ');
    if (!decls) throw new Error('Добавьте объявления горизонтальной схемы.');
    return `${schema} == [ ${decls}${preds ? ` | ${preds}` : ''} ]`;
  }

  function schemaLatex(name, declarations, predicates) {
    const decls = latexLines(declarations);
    const preds = latexLines(predicates);
    return [
      `\\begin{schema}{${schemaName(name)}}`,
      decls,
      preds ? '\\where' : '',
      preds,
      '\\end{schema}'
    ].filter((line, index, lines) => line || (index > 0 && index < lines.length - 1 && lines[index - 1])).join('\n');
  }

  function sectionBlockLatex(section) {
    if (section.kind === 'schema') {
      return schemaLatex(section.name, section.declarations, section.predicates);
    }
    if (section.kind === 'given') {
      const given = toLatex(section.text).trim();
      const declaration = given.startsWith('[') && given.endsWith(']') ? given : `[${given}]`;
      return `\\begin{zed}\n${declaration}\n\\end{zed}`;
    }
    if (section.kind === 'axdef') {
      const decls = latexLines(section.declarations);
      const preds = latexLines(section.predicates);
      return ['\\begin{axdef}', decls, preds ? '\\where' : '', preds, '\\end{axdef}'].filter(Boolean).join('\n');
    }
    if (section.kind === 'gendef') {
      const params = genericParams(section.params || 'X');
      const decls = latexLines(section.declarations);
      const preds = latexLines(section.predicates);
      return [`\\begin{gendef}[${toLatex(params)}]`, decls, preds ? '\\where' : '', preds, '\\end{gendef}'].filter(Boolean).join('\n');
    }
    if (section.kind === 'free' || section.kind === 'horizontal' || section.kind === 'typeAlias') {
      return `\\begin{zed}\n${toLatex(section.text).trim()}\n\\end{zed}`;
    }
    return '';
  }

  function sourceLocator(section) {
    if (!Number.isInteger(section.sourceIndex)) return null;
    return {
      sourceIndex: section.sourceIndex,
      sourceId: section.sourceId || '',
      kind: section.kind,
      sectionName: section.name || ''
    };
  }

  function sectionDocument(sections) {
    const body = [];
    for (const section of sections) {
      const latex = sectionBlockLatex(section);
      if (latex) body.push({ latex, locator: sourceLocator(section) });
    }
    if (!body.length) throw new Error('В документе не найдены конструкции ZWord. Добавьте схему или Z-структуру.');
    const header = [
      '\\begin{zsection}',
      '\\SECTION ZWordDocument \\parents standard\\_toolkit',
      '\\end{zsection}',
    ].join('\n');
    const lineToSource = {};
    let line = header.split('\n').length + 2;
    for (const block of body) {
      const blockLines = block.latex.split('\n').length;
      if (block.locator) {
        for (let offset = 0; offset < blockLines; offset += 1) {
          lineToSource[line + offset] = block.locator;
        }
      }
      line += blockLines + 2;
    }
    return { latex: `${header}\n\n${body.map((block) => block.latex).join('\n\n')}`, lineToSource };
  }

  function sectionLatex(sections) {
    return sectionDocument(sections).latex;
  }

  function typeCatalog(sections) {
    const types = [];
    const add = (name, kind, detail, section) => {
      if (name && !types.some((item) => item.name === name)) {
        types.push({ name, kind, detail, ...sourceLocator(section) });
      }
    };
    for (const section of sections || []) {
      if (section.kind === 'given') {
        const match = /^\s*\[([^\]]+)\]/.exec(section.text || '');
        if (match) match[1].split(/[\s,]+/).filter(Boolean).forEach((name) => add(name, 'given', 'Базовый тип', section));
      } else if (section.kind === 'free') {
        const match = /^\s*([A-Za-z][A-Za-z0-9_']*)\s*::=\s*(.*)$/s.exec(section.text || '');
        if (match) {
          add(match[1], 'free', 'Свободный тип', section);
          for (const constructor of match[2].split('|')) {
            const name = /^\s*([A-Za-z][A-Za-z0-9_']*)/.exec(constructor);
            if (name) add(name[1], 'constructor', `Конструктор ${match[1]}`, section);
          }
        }
      } else if (section.kind === 'typeAlias') {
        const match = /^\s*([A-Za-z][A-Za-z0-9_']*)\s*==/.exec(section.text || '');
        if (match) add(match[1], 'alias', 'Определённый тип', section);
      }
    }
    return types;
  }

  function sectionLabel(section) {
    if (section.name) return section.name;
    if (section.kind === 'horizontal') {
      const match = /^\s*([A-Za-z][A-Za-z0-9_']*)\s*==/.exec(section.text || '');
      if (match) return match[1];
    }
    return section.kind;
  }

  function sectionText(section) {
    return [section.name, section.params, section.declarations, section.predicates, section.text].filter(Boolean).join('\n');
  }

  function containsName(text, name) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^A-Za-z0-9_'])${escaped}($|[^A-Za-z0-9_'])`).test(text);
  }

  function specIndex(sections) {
    const sectionList = sections || [];
    const paragraphs = [];
    const declarations = [];
    for (const section of sectionList) {
      if (section.kind === 'schema') paragraphs.push({ name: section.name, kind: 'Схема', ...sourceLocator(section) });
      else if (section.kind === 'horizontal') {
        const match = /^\s*([A-Za-z][A-Za-z0-9_']*)\s*==/.exec(section.text || '');
        if (match) paragraphs.push({ name: match[1], kind: 'Горизонтальная схема', ...sourceLocator(section) });
      }
      const declarationText = section.declarations || '';
      for (const line of nonEmptyLines(declarationText)) {
        const match = /^\s*([A-Za-z][A-Za-z0-9_']*(?:\s*,\s*[A-Za-z][A-Za-z0-9_']*)*)\s*:/.exec(line);
        if (match) match[1].split(',').map((name) => name.trim()).forEach((name) => declarations.push({ name, kind: 'Объявление', scope: section.name || section.kind, ...sourceLocator(section) }));
      }
    }
    const types = typeCatalog(sectionList);
    const definitions = [
      ...types.map((item) => ({ ...item, section: findSourceSection(sectionList, item) })),
      ...paragraphs.map((item) => ({ ...item, section: findSourceSection(sectionList, item) })),
      ...declarations.map((item) => ({ ...item, section: findSourceSection(sectionList, item) }))
    ];
    const references = [];
    for (const section of sectionList) {
      const text = sectionText(section);
      for (const definition of definitions) {
        if (!definition.section || definition.section === section) continue;
        if (!containsName(text, definition.name)) continue;
        references.push({
          name: definition.name,
          definitionKind: definition.kind,
          scope: sectionLabel(section),
          target: sourceLocator(definition.section),
          ...sourceLocator(section)
        });
      }
    }
    return { types, paragraphs, declarations, references };
  }

  function findSourceSection(sections, locator) {
    if (locator.sourceId) return sections.find((section) => String(section.sourceId || '') === String(locator.sourceId));
    if (Number.isInteger(locator.sourceIndex)) return sections.find((section) => section.sourceIndex === locator.sourceIndex);
    return undefined;
  }

  function checkBalancedBrackets(sections) {
    const openings = new Set(['(', '[', '{', '⟨', '⟪', '⦇']);
    const closingToOpening = new Map([[')', '('], [']', '['], ['}', '{'], ['⟩', '⟨'], ['⟫', '⟪'], ['⦈', '⦇']]);
    const errors = [];
    for (const section of sections || []) {
      const stack = [];
      const text = sectionText(section).replace(/\r/g, '');
      let line = 1;
      let column = 0;
      let inString = false;
      for (let index = 0; index < text.length; index += 1) {
        const character = text[index];
        if (character === '\n') {
          line += 1;
          column = 0;
          continue;
        }
        column += 1;
        if (character === '"') {
          if (inString && text[index + 1] === '"') {
            index += 1;
            column += 1;
          } else {
            inString = !inString;
          }
          continue;
        }
        if (inString) continue;
        if (openings.has(character)) {
          stack.push({ character, line, column });
        } else if (closingToOpening.has(character)) {
          const expected = closingToOpening.get(character);
          const opening = stack.pop();
          if (!opening || opening.character !== expected) {
            if (opening) stack.push(opening);
            errors.push({ type: 'mismatch', bracket: character, expected, line, column, ...sourceLocator(section) });
          }
        }
      }
      for (const opening of stack) {
        errors.push({ type: 'unclosed', bracket: opening.character, line: opening.line, column: opening.column, ...sourceLocator(section) });
      }
    }
    return errors;
  }

  return {
    symbols, symbolGroups, typeOperators, toLatex, latexLines, schemaLatex, sectionLatex, sectionDocument,
    givenTypeText, freeTypeText, genericParams, typeExpression, typeAliasText, horizontalSchemaText, typeCatalog, specIndex,
    checkBalancedBrackets
  };
});
