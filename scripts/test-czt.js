'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { runCzt } = require('../src/typecheck');
const ZSpec = require('../src/zspec');

async function main() {
  const valid = fs.readFileSync(path.join(__dirname, '../test/PhoneDB.tex'), 'utf8');
  const invalid = fs.readFileSync(path.join(__dirname, '../test/PhoneDB-error.tex'), 'utf8');
  const goodResult = await runCzt(valid);
  process.stdout.write(`PhoneDB.tex: exit ${goodResult.exitCode}\n${goodResult.output}\n`);
  assert.equal(goodResult.ok, true, 'PhoneDB example should parse and typecheck successfully');

  const generated = ZSpec.sectionLatex([
    { kind: 'given', text: 'Person, Phone' },
    {
      kind: 'schema',
      name: 'PhoneDB',
      declarations: 'members : ℙ Person\nhasphone : Person ⇸ Phone',
      predicates: 'dom hasphone ⊆ members'
    }
  ]);
  const generatedResult = await runCzt(generated);
  process.stdout.write(`Generated PhoneDB: exit ${generatedResult.exitCode}\n${generatedResult.output}\n`);
  assert.equal(generatedResult.ok, true, 'LaTeX generated from Unicode Z should typecheck successfully');

  const typeDeclarations = ZSpec.typeOperators.map((operator, index) =>
    `t${index + 1} : ${ZSpec.typeExpression(operator.id, 'Person', 'Phone')}`
  ).join('\n');
  const fullStandard = ZSpec.sectionLatex([
    { kind: 'given', text: ZSpec.givenTypeText('Person, Phone') },
    { kind: 'free', text: ZSpec.freeTypeText('Tree', 'leaf\nnode : Tree × Tree') },
    { kind: 'typeAlias', text: ZSpec.typeAliasText('Date', 'ℕ') },
    { kind: 'axdef', declarations: 'known : ℙ Person', predicates: '' },
    { kind: 'gendef', params: 'X, Y', declarations: 'f : X → Y', predicates: '' },
    { kind: 'horizontal', text: ZSpec.horizontalSchemaText('Positive', 'count : ℕ', 'count > 0') },
    { kind: 'schema', name: 'TypeOperators', declarations: typeDeclarations, predicates: '' }
  ]);
  const fullStandardResult = await runCzt(fullStandard);
  process.stdout.write(`Types and paragraph templates: exit ${fullStandardResult.exitCode}\n${fullStandardResult.output}\n`);
  assert.equal(fullStandardResult.ok, true, 'given/free types, common paragraph forms, and type constructors should typecheck');

  const errorResult = await runCzt(invalid);
  process.stdout.write(`PhoneDB-error.tex: exit ${errorResult.exitCode}\n${errorResult.output}\n`);
  assert.equal(errorResult.ok, false, 'specification with an undefined identifier should fail');

  const invalidGenerated = ZSpec.sectionDocument([
    { kind: 'given', text: '[Person, Phone]', sourceIndex: 1, sourceId: 'given-types' },
    {
      kind: 'schema', name: 'PhoneDB', sourceIndex: 2, sourceId: 'phone-db',
      declarations: 'members : ℙ Person\nhasphone : Person ⇸ Phone',
      predicates: 'dom missingMembers ⊆ members'
    }
  ]);
  const generatedError = await runCzt(invalidGenerated.latex);
  const diagnosticLine = /ERROR\s+"[^"]+", line (\d+), column \d+:/m.exec(generatedError.output);
  assert.equal(generatedError.ok, false, 'generated specification with an undefined identifier should fail');
  assert.ok(diagnosticLine, 'CZT should report the generated source line');
  assert.equal(invalidGenerated.lineToSource[Number(diagnosticLine[1])].sourceId, 'phone-db', 'diagnostic line should map to the containing WPS schema');
  process.stdout.write(`Generated diagnostic maps to schema ${invalidGenerated.lineToSource[Number(diagnosticLine[1])].sectionName}: ${diagnosticLine[1]}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
