(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ZWordI18n = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const messages = {
    en: {
      'app.subtitle': 'Z notation tools for WPS Writer',
      'language.label': 'Language',
      'ribbon.tab': 'Z',
      'ribbon.group.paragraphs': 'Paragraphs',
      'ribbon.group.schemas': 'Schemas',
      'ribbon.group.logic': 'Logic',
      'ribbon.group.sets': 'Sets',
      'ribbon.group.relations': 'Relations',
      'ribbon.group.functions': 'Functions',
      'ribbon.group.numbers': 'Numbers',
      'ribbon.group.sequences': 'Sequences',
      'ribbon.group.bags': 'Bags',
      'ribbon.group.tools': 'Tools',
      'ribbon.button.open': 'Open ZWord',
      'ribbon.button.types': 'Types',
      'ribbon.button.schema': 'Schema',
      'ribbon.button.definitions': 'Definitions',
      'ribbon.button.palette': 'Z Palette',
      'ribbon.button.check': 'Type check',
      'ribbon.button.brackets': 'Brackets',
      'ribbon.button.index': 'Index',
      'section.types': 'Types',
      'hint.types': 'Create given, free, and named types, then build typed declarations for your schema.',
      'label.givenTypes': 'New given types',
      'button.addGivenTypes': 'Add given types to document',
      'summary.freeType': 'Create a free type',
      'label.freeTypeName': 'Type name',
      'label.freeConstructors': 'Constructors, one per line',
      'hint.freeType': 'Use leaf for a simple constructor or node : Tree × Tree for a constructor with arguments.',
      'button.addFreeType': 'Add free type',
      'summary.typeAlias': 'Create a named type',
      'label.typeAliasName': 'Type name',
      'label.typeAliasExpression': 'Definition',
      'hint.typeAlias': 'For example, Date == ℕ. Use a free type for a type with alternatives.',
      'button.addTypeAlias': 'Add type definition',
      'heading.typeBuilder': 'Type builder',
      'label.typeOperator': 'Type operator',
      'label.typeLeft': 'Type',
      'label.typeRight': 'Second type',
      'label.typeVariable': 'Variable name',
      'button.addTypeDeclaration': 'Add declaration to schema',
      'summary.typeCatalog': 'Types in document',
      'button.refreshTypes': 'Refresh types',
      'empty.types': 'No types yet.',
      'section.schema': 'Schema',
      'label.schemaName': 'Schema name',
      'label.declarations': 'Declarations',
      'label.predicates': 'Predicates',
      'heading.preview': 'Preview',
      'button.insertSchema': 'Insert schema at cursor',
      'section.definitions': 'Definitions',
      'summary.axdef': 'Axiomatic definition',
      'summary.gendef': 'Generic definition',
      'summary.horizontal': 'Horizontal schema',
      'label.predicatesOptional': 'Predicates (optional)',
      'label.genericParams': 'Type parameters',
      'label.horizontalName': 'Name',
      'button.insertAxdef': 'Insert axdef',
      'button.insertGendef': 'Insert gendef',
      'button.insertHorizontal': 'Insert horizontal schema',
      'section.palette': 'Z Palette',
      'hint.palette': 'Choose a symbol for a form field or the current WPS document cursor.',
      'button.insertSymbolIntoField': 'Insert a Z symbol into this field',
      'picker.title': 'Insert a Z symbol',
      'picker.category': 'Symbol group',
      'picker.close': 'Close symbol picker',
      'picker.symbols': 'Z symbols',
      'section.index': 'Document index',
      'button.refreshIndex': 'Refresh index',
      'empty.indexIntro': 'Types, schemas, declarations, and their links will appear here.',
      'section.check': 'Specification checks',
      'hint.check': 'Add the given types used by your schemas. Checks run on ZWord blocks in the current document.',
      'button.typeCheck': 'Check with CZT',
      'button.bracketCheck': 'Check matching brackets',
      'section.results': 'Results',
      'status.notRun': 'No check has run yet.',
      'summary.showLatex': 'Show generated CZT LaTeX',
      'footer.local': 'Your document stays on this computer. The local service accepts connections only from 127.0.0.1.',
      'connection.initial': 'Connecting to WPS Writer and checking local CZT…',
      'group.logic': 'Logic',
      'group.schemas': 'Schemas',
      'group.sets': 'Sets',
      'group.relations': 'Relations',
      'group.functions': 'Functions',
      'group.sequences': 'Sequences',
      'group.numbers': 'Numbers',
      'group.bags': 'Bags',
      'group.greek': 'Greek letters',
      'operator.power': 'Power set',
      'operator.nonEmptyPower': 'Non-empty set',
      'operator.finiteSet': 'Finite set',
      'operator.product': 'Cartesian product',
      'operator.relation': 'Relation',
      'operator.partialFunction': 'Partial function',
      'operator.totalFunction': 'Total function',
      'operator.partialInjection': 'Partial injection',
      'operator.totalInjection': 'Total injection',
      'operator.partialSurjection': 'Partial surjection',
      'operator.totalSurjection': 'Total surjection',
      'operator.bijection': 'Bijection',
      'operator.finiteFunction': 'Finite function',
      'operator.finiteInjection': 'Finite injection',
      'typeDetail.given': 'Given type',
      'typeDetail.free': 'Free type',
      'typeDetail.constructor': 'Constructor of {name}',
      'typeDetail.alias': 'Named type',
      'kind.schema': 'Schema',
      'kind.horizontal': 'Horizontal schema',
      'kind.given': 'Given types',
      'kind.free': 'Free type',
      'kind.typeAlias': 'Type definition',
      'kind.axdef': 'Axiomatic definition',
      'kind.gendef': 'Generic definition',
      'kind.declaration': 'Declaration',
      'index.schemasAndDefinitions': 'Schemas and definitions',
      'index.declarations': 'Declarations',
      'index.types': 'Types',
      'index.links': 'Specification links',
      'empty.records': 'No entries.',
      'empty.references': 'No links between Z blocks found yet.',
      'connection.wpsAndCztReady': 'WPS Writer and local CZT are ready.',
      'connection.wpsReadyNoCzt': 'WPS Writer is connected. CZT will download automatically when you run Type Check.',
      'connection.wpsUnavailable': 'Could not connect to WPS. Open this pane from the ZWord tab in Writer.',
      'connection.cztMissing': 'CZT JAR is missing. Run Type Check while online to install it automatically.',
      'connection.cztDownloadFailed': 'Could not download CZT from its official server. Check your internet connection and retry Type Check.',
      'connection.cztIntegrityFailed': 'The downloaded CZT file failed its SHA-256 check and was not installed.',
      'connection.cztInvalidArchive': 'The downloaded file is not a valid CZT JAR archive.',
      'connection.cztTooLarge': 'The downloaded CZT file is larger than the allowed size.',
      'connection.javaMissing': 'Java was not found. Install Java 17 or later, then restart ZWord.',
      'connection.checking': 'Connecting to WPS Writer and checking local CZT…',
      'connection.insertedSymbol': 'Inserted: {symbol}',
      'connection.insertedSymbolIntoField': 'Inserted {symbol} into {field}.',
      'connection.insertSymbolFailed': 'Could not insert “{symbol}”: {error}',
      'connection.selectedBlock': 'Selected {name} in the document.',
      'connection.addedGiven': 'Added given types: {names}.',
      'connection.addedFree': 'Added free type {name}.',
      'connection.addedAlias': 'Added type definition {name}.',
      'connection.addedDeclaration': 'Added declaration: {declaration}.',
      'connection.insertedSchema': 'Inserted editable schema {name}.',
      'connection.insertedAxdef': 'Inserted axiomatic definition.',
      'connection.insertedGendef': 'Inserted generic definition [{params}].',
      'connection.insertedHorizontal': 'Inserted horizontal schema {name}.',
      'connection.typesRefreshed': 'Type list refreshed from the document.',
      'connection.indexRefreshed': 'Index refreshed from the document.',
      'connection.noDocument': 'Open a document in WPS Writer first.',
      'connection.unknownStructure': 'Unknown Z structure.',
      'connection.noManagedBlocks': 'No ZWord blocks were found in the document.',
      'connection.blockGone': 'This block was not found. Refresh the document index and try again.',
      'connection.documentChanged': 'The document structure changed. Refresh the index and try again.',
      'connection.selectUnsupported': 'This WPS version does not support selecting a ZWord range.',
      'connection.wpsApi': 'WPS Writer is connected. Install CZT to run type checks.',
      'check.typeBusy': 'Reading ZWord blocks and running CZT…',
      'check.typePassed': 'CZT type check passed.',
      'check.typeFailed': 'CZT found an issue in the specification.',
      'check.bracketsPassed': 'All brackets in Z blocks are balanced.',
      'check.bracketsFailed': 'Unmatched brackets found: {count}.',
      'check.serverError': 'Server error ({status}).',
      'check.exitCode': 'Exit code: {code}',
      'check.cztOutput': 'CZT output:',
      'check.emptyOutput': '(no diagnostics)',
      'check.stdout': 'stdout:',
      'check.stderr': 'stderr:',
      'check.emptyStream': '(empty)',
      'check.latexError': 'Could not build the CZT input. Add a schema or Z structure to the document.',
      'diagnostic.goTo': 'Go to {name}: {description}',
      'diagnostic.lineColumn': '{message} (line {line}, column {column})',
      'diagnostic.unclosedBracket': 'Unclosed bracket “{bracket}” (line {line}, column {column})',
      'diagnostic.wrongClosingBracket': 'Unexpected closing bracket “{bracket}” (line {line}, column {column})',
      'diagnostic.goToUse': 'Go to the block using these names',
      'diagnostic.goToDefinition': 'Go to the definition',
      'czt.undeclaredName': 'Undeclared name: {name}',
      'validation.variableName': 'Variable names must start with a Latin letter.',
      'validation.givenRequired': 'Enter at least one given type name.',
      'validation.givenDuplicate': 'Type {name} is listed more than once.',
      'validation.freeConstructorRequired': 'Enter at least one constructor.',
      'validation.freeConstructor': 'Invalid constructor “{value}”. Use name or name : argument type.',
      'validation.constructorDuplicate': 'Constructor {name} is listed more than once.',
      'validation.constructorArgument': 'Invalid argument type for constructor {name}.',
      'validation.genericParamRequired': 'Enter at least one generic parameter.',
      'validation.genericParamDuplicate': 'Parameter {name} is listed more than once.',
      'validation.operatorRequired': 'Choose a type operator.',
      'validation.typeRequired': 'Enter a type or type expression.',
      'validation.secondTypeRequired': 'Enter the second type.',
      'validation.typeAliasExpression': 'Enter a single-line type expression.',
      'validation.horizontalDeclarations': 'Enter declarations for the horizontal schema.',
      'validation.noZStructures': 'No ZWord structures were found. Add a schema or Z structure.',
      'validation.identifier': '{label} must start with a Latin letter and contain only letters, digits, underscore, or apostrophe.',
      'validation.identifier.type': 'Type name',
      'validation.identifier.freeType': 'Free type name',
      'validation.identifier.constructor': 'Constructor name',
      'validation.identifier.schema': 'Schema name',
      'validation.identifier.parameter': 'Type parameter',
      'validation.error': 'Could not complete the action: {error}',
      'button.navigate': 'Go to this block in the document',
      'button.insertSymbol': 'Insert {symbol}',
      'option.predicatesOptional': 'Predicates (optional)'
    },
    ru: {
      'app.subtitle': 'Z-нотация в WPS Writer', 'language.label': 'Язык',
      'section.types': 'Типы', 'hint.types': 'Создавайте базовые, свободные и именованные типы, затем добавляйте типизированные объявления в схему.',
      'label.givenTypes': 'Новые базовые типы', 'button.addGivenTypes': 'Добавить базовые типы в документ',
      'summary.freeType': 'Создать свободный тип', 'label.freeTypeName': 'Имя типа', 'label.freeConstructors': 'Конструкторы, по одному на строку',
      'hint.freeType': 'Укажите leaf для простого конструктора или node : Tree × Tree для конструктора с аргументами.', 'button.addFreeType': 'Добавить свободный тип',
      'summary.typeAlias': 'Создать именованный тип', 'label.typeAliasName': 'Имя типа', 'label.typeAliasExpression': 'Определение',
      'hint.typeAlias': 'Например, Date == ℕ. Для типа с вариантами используйте свободный тип.', 'button.addTypeAlias': 'Добавить определение типа',
      'heading.typeBuilder': 'Конструктор типа', 'label.typeOperator': 'Операция над типами', 'label.typeLeft': 'Тип', 'label.typeRight': 'Второй тип',
      'label.typeVariable': 'Имя переменной', 'button.addTypeDeclaration': 'Добавить объявление в схему', 'summary.typeCatalog': 'Типы в документе',
      'button.refreshTypes': 'Обновить список типов', 'empty.types': 'Типы пока не добавлены.', 'section.schema': 'Схема',
      'label.schemaName': 'Имя схемы', 'label.declarations': 'Объявления', 'label.predicates': 'Предикаты', 'heading.preview': 'Предпросмотр',
      'button.insertSchema': 'Вставить схему в позицию курсора', 'section.definitions': 'Определения', 'summary.axdef': 'Аксиоматическое определение',
      'summary.gendef': 'Обобщённое определение', 'summary.horizontal': 'Горизонтальная схема', 'label.predicatesOptional': 'Предикаты (необязательно)',
      'label.genericParams': 'Параметры типа', 'label.horizontalName': 'Имя', 'button.insertAxdef': 'Вставить axdef', 'button.insertGendef': 'Вставить gendef',
      'button.insertHorizontal': 'Вставить горизонтальную схему', 'section.palette': 'Палитра Z', 'hint.palette': 'Выберите символ для поля формы или текущей позиции курсора WPS.',
      'button.insertSymbolIntoField': 'Вставить символ Z в это поле', 'picker.title': 'Вставить символ Z', 'picker.category': 'Группа символов',
      'picker.close': 'Закрыть палитру символов', 'picker.symbols': 'Символы Z',
      'section.index': 'Указатель документа', 'button.refreshIndex': 'Обновить указатель', 'empty.indexIntro': 'Здесь появятся типы, схемы, объявления и связи между ними.',
      'section.check': 'Проверка спецификации', 'hint.check': 'Добавьте базовые типы, используемые в схемах. Проверяются ZWord-блоки текущего документа.',
      'button.typeCheck': 'Проверить через CZT', 'button.bracketCheck': 'Проверить парность скобок', 'section.results': 'Результаты',
      'status.notRun': 'Проверка ещё не запускалась.', 'summary.showLatex': 'Показать сгенерированный CZT LaTeX',
      'footer.local': 'Документ остаётся на этом компьютере. Локальный сервис принимает подключения только с 127.0.0.1.',
      'connection.initial': 'Подключаюсь к WPS Writer и проверяю локальный CZT…',
      'ribbon.tab': 'Z', 'ribbon.group.paragraphs': 'Абзацы', 'ribbon.group.schemas': 'Схемы', 'ribbon.group.logic': 'Логика',
      'ribbon.group.sets': 'Множества', 'ribbon.group.relations': 'Отношения', 'ribbon.group.functions': 'Функции',
      'ribbon.group.numbers': 'Числа', 'ribbon.group.sequences': 'Последовательности', 'ribbon.group.bags': 'Мультимножества',
      'ribbon.group.tools': 'Инструменты', 'ribbon.button.open': 'Открыть ZWord', 'ribbon.button.types': 'Типы',
      'ribbon.button.schema': 'Схема', 'ribbon.button.definitions': 'Определения', 'ribbon.button.palette': 'Палитра Z',
      'ribbon.button.check': 'Проверка типов', 'ribbon.button.brackets': 'Скобки', 'ribbon.button.index': 'Указатель',
      'group.logic': 'Логика', 'group.schemas': 'Схемы', 'group.sets': 'Множества', 'group.relations': 'Отношения',
      'group.functions': 'Функции', 'group.sequences': 'Последовательности', 'group.numbers': 'Числа',
      'group.bags': 'Мультимножества', 'group.greek': 'Греческие буквы',
      'operator.power': 'Множество элементов', 'operator.nonEmptyPower': 'Непустое множество', 'operator.finiteSet': 'Конечное множество',
      'operator.product': 'Произведение', 'operator.relation': 'Отношение', 'operator.partialFunction': 'Частичная функция', 'operator.totalFunction': 'Полная функция',
      'operator.partialInjection': 'Частичная инъекция', 'operator.totalInjection': 'Полная инъекция', 'operator.partialSurjection': 'Частичная сюръекция',
      'operator.totalSurjection': 'Полная сюръекция', 'operator.bijection': 'Биекция', 'operator.finiteFunction': 'Конечная функция', 'operator.finiteInjection': 'Конечная инъекция',
      'typeDetail.given': 'Базовый тип', 'typeDetail.free': 'Свободный тип', 'typeDetail.constructor': 'Конструктор типа {name}', 'typeDetail.alias': 'Именованный тип',
      'kind.schema': 'Схема', 'kind.horizontal': 'Горизонтальная схема', 'kind.given': 'Базовые типы', 'kind.free': 'Свободный тип',
      'kind.typeAlias': 'Определение типа', 'kind.axdef': 'Аксиоматическое определение', 'kind.gendef': 'Обобщённое определение', 'kind.declaration': 'Объявление',
      'index.schemasAndDefinitions': 'Схемы и определения', 'index.declarations': 'Объявления', 'index.types': 'Типы', 'index.links': 'Связи спецификации',
      'empty.records': 'Нет записей.', 'empty.references': 'Ссылки между Z-блоками пока не найдены.',
      'connection.wpsAndCztReady': 'WPS Writer и локальный CZT готовы.', 'connection.wpsReadyNoCzt': 'WPS Writer подключён. CZT автоматически загрузится при запуске проверки типов.',
      'connection.wpsUnavailable': 'Не удалось подключиться к WPS. Откройте панель из вкладки ZWord в Writer.',
      'connection.cztMissing': 'CZT JAR не найден. Запустите проверку типов при подключении к интернету, чтобы установить его автоматически.',
      'connection.cztDownloadFailed': 'Не удалось загрузить CZT с официального сервера. Проверьте интернет и повторите проверку типов.',
      'connection.cztIntegrityFailed': 'SHA-256 загруженного файла CZT не совпал. Файл не был установлен.',
      'connection.cztInvalidArchive': 'Загруженный файл CZT не является корректным архивом JAR.',
      'connection.cztTooLarge': 'Размер загруженного файла CZT превышает допустимый предел.',
      'connection.javaMissing': 'Java не найдена. Установите Java 17 или новее и перезапустите ZWord.',
      'connection.checking': 'Подключаюсь к WPS Writer и проверяю локальный CZT…', 'connection.insertedSymbol': 'Вставлено: {symbol}',
      'connection.insertedSymbolIntoField': 'Вставлен {symbol} в поле «{field}».',
      'connection.insertSymbolFailed': 'Не удалось вставить «{symbol}»: {error}', 'connection.selectedBlock': 'Выбран блок {name} в документе.',
      'connection.addedGiven': 'Добавлены базовые типы: {names}.', 'connection.addedFree': 'Добавлен свободный тип {name}.',
      'connection.addedAlias': 'Добавлено определение типа {name}.', 'connection.addedDeclaration': 'Добавлено объявление: {declaration}.',
      'connection.insertedSchema': 'Вставлена редактируемая схема {name}.', 'connection.insertedAxdef': 'Вставлено аксиоматическое определение.',
      'connection.insertedGendef': 'Вставлено обобщённое определение [{params}].', 'connection.insertedHorizontal': 'Вставлена горизонтальная схема {name}.',
      'connection.typesRefreshed': 'Список типов обновлён из документа.', 'connection.indexRefreshed': 'Указатель обновлён из документа.',
      'connection.noDocument': 'Сначала откройте документ WPS Writer.', 'connection.unknownStructure': 'Неизвестная Z-структура.',
      'connection.noManagedBlocks': 'В документе не найдены блоки ZWord.', 'connection.blockGone': 'Блок больше не найден. Обновите указатель документа и повторите переход.',
      'connection.documentChanged': 'Структура документа изменилась. Обновите указатель и повторите переход.',
      'connection.selectUnsupported': 'Эта версия WPS не поддерживает переход к диапазону ZWord.',
      'connection.wpsApi': 'WPS Writer подключён. Установите CZT для типовой проверки.',
      'check.typeBusy': 'Читаю Z-блоки документа и запускаю CZT…', 'check.typePassed': 'Типовая проверка CZT пройдена.',
      'check.typeFailed': 'CZT обнаружил ошибку в спецификации.', 'check.bracketsPassed': 'Скобки во всех Z-блоках согласованы.',
      'check.bracketsFailed': 'Найдены несогласованные скобки: {count}.', 'check.serverError': 'Ошибка сервера ({status}).',
      'check.exitCode': 'Код завершения: {code}', 'check.cztOutput': 'Вывод CZT:', 'check.emptyOutput': '(диагностик нет)',
      'check.stdout': 'stdout:', 'check.stderr': 'stderr:', 'check.emptyStream': '(пусто)',
      'check.latexError': 'Не удалось подготовить CZT LaTeX. Добавьте схему или Z-структуру в документ.',
      'diagnostic.goTo': 'Перейти к {name}: {description}', 'diagnostic.lineColumn': '{message} (строка {line}, столбец {column})',
      'diagnostic.unclosedBracket': 'Не закрыта скобка «{bracket}» (строка {line}, столбец {column})',
      'diagnostic.wrongClosingBracket': 'Лишняя или неверная закрывающая скобка «{bracket}» (строка {line}, столбец {column})',
      'diagnostic.goToUse': 'Перейти к блоку, где используются имена', 'diagnostic.goToDefinition': 'Перейти к определению',
      'czt.undeclaredName': 'Необъявленное имя: {name}', 'validation.variableName': 'Имя переменной должно начинаться с латинской буквы.',
      'validation.givenRequired': 'Добавьте хотя бы одно имя базового типа.', 'validation.givenDuplicate': 'Тип {name} указан несколько раз.',
      'validation.freeConstructorRequired': 'Добавьте хотя бы один конструктор.', 'validation.freeConstructor': 'Неверный конструктор «{value}». Формат: имя или имя : тип аргумента.',
      'validation.constructorDuplicate': 'Конструктор {name} указан несколько раз.', 'validation.constructorArgument': 'Неверный тип аргумента у конструктора {name}.',
      'validation.genericParamRequired': 'Добавьте хотя бы один параметр обобщённого определения.', 'validation.genericParamDuplicate': 'Параметр {name} указан несколько раз.',
      'validation.operatorRequired': 'Выберите конструктор типа.', 'validation.typeRequired': 'Введите тип или типовое выражение.',
      'validation.secondTypeRequired': 'Введите второй тип.', 'validation.typeAliasExpression': 'Введите одно строковое выражение типа.',
      'validation.horizontalDeclarations': 'Добавьте объявления горизонтальной схемы.',
      'validation.identifier': 'Идентификатор «{label}» должен начинаться с латинской буквы и содержать только буквы, цифры, подчёркивание или апостроф.',
      'validation.identifier.type': 'Имя типа', 'validation.identifier.freeType': 'Имя свободного типа', 'validation.identifier.constructor': 'Имя конструктора',
      'validation.identifier.schema': 'Имя схемы', 'validation.identifier.parameter': 'Параметр типа',
      'validation.noZStructures': 'В документе не найдены конструкции ZWord. Добавьте схему или Z-структуру.',
      'validation.error': 'Не удалось выполнить действие: {error}', 'button.navigate': 'Перейти к этому месту в документе',
      'button.insertSymbol': 'Вставить {symbol}', 'option.predicatesOptional': 'Предикаты (необязательно)'
    },
    'zh-CN': {
      'app.subtitle': '适用于 WPS Writer 的 Z 记法工具', 'language.label': '语言',
      'section.types': '类型', 'hint.types': '创建给定类型、自由类型和命名类型，然后为模式添加带类型的声明。',
      'label.givenTypes': '新建给定类型', 'button.addGivenTypes': '将给定类型添加到文档',
      'summary.freeType': '创建自由类型', 'label.freeTypeName': '类型名称', 'label.freeConstructors': '构造子（每行一个）',
      'hint.freeType': '简单构造子可写 leaf；带参数的构造子可写 node : Tree × Tree。', 'button.addFreeType': '添加自由类型',
      'summary.typeAlias': '创建命名类型', 'label.typeAliasName': '类型名称', 'label.typeAliasExpression': '定义',
      'hint.typeAlias': '例如 Date == ℕ。包含多个选项的类型请使用自由类型。', 'button.addTypeAlias': '添加类型定义',
      'heading.typeBuilder': '类型构造器', 'label.typeOperator': '类型运算符', 'label.typeLeft': '类型', 'label.typeRight': '第二个类型',
      'label.typeVariable': '变量名称', 'button.addTypeDeclaration': '将声明添加到模式', 'summary.typeCatalog': '文档中的类型',
      'button.refreshTypes': '刷新类型列表', 'empty.types': '尚未添加类型。', 'section.schema': '模式',
      'label.schemaName': '模式名称', 'label.declarations': '声明', 'label.predicates': '谓词', 'heading.preview': '预览',
      'button.insertSchema': '在光标处插入模式', 'section.definitions': '定义', 'summary.axdef': '公理定义', 'summary.gendef': '泛型定义',
      'summary.horizontal': '水平模式', 'label.predicatesOptional': '谓词（可选）', 'label.genericParams': '类型参数', 'label.horizontalName': '名称',
      'button.insertAxdef': '插入 axdef', 'button.insertGendef': '插入 gendef', 'button.insertHorizontal': '插入水平模式',
      'section.palette': 'Z 符号面板', 'hint.palette': '选择符号，将其插入到表单字段或 WPS 当前光标位置。',
      'button.insertSymbolIntoField': '在此字段中插入 Z 符号', 'picker.title': '插入 Z 符号', 'picker.category': '符号组',
      'picker.close': '关闭符号面板', 'picker.symbols': 'Z 符号',
      'section.index': '文档索引', 'button.refreshIndex': '刷新索引', 'empty.indexIntro': '类型、模式、声明及其引用关系会显示在这里。',
      'section.check': '规格检查', 'hint.check': '添加模式中使用的给定类型。检查当前文档中由 ZWord 标记的内容。',
      'button.typeCheck': '使用 CZT 检查', 'button.bracketCheck': '检查括号匹配', 'section.results': '结果',
      'status.notRun': '尚未运行检查。', 'summary.showLatex': '显示生成的 CZT LaTeX',
      'footer.local': '文档保留在此电脑上。本地服务只接受来自 127.0.0.1 的连接。',
      'connection.initial': '正在连接 WPS Writer 并检查本地 CZT…',
      'ribbon.tab': 'Z', 'ribbon.group.paragraphs': '段落', 'ribbon.group.schemas': '模式', 'ribbon.group.logic': '逻辑',
      'ribbon.group.sets': '集合', 'ribbon.group.relations': '关系', 'ribbon.group.functions': '函数',
      'ribbon.group.numbers': '数字', 'ribbon.group.sequences': '序列', 'ribbon.group.bags': '多重集',
      'ribbon.group.tools': '工具', 'ribbon.button.open': '打开 ZWord', 'ribbon.button.types': '类型',
      'ribbon.button.schema': '模式', 'ribbon.button.definitions': '定义', 'ribbon.button.palette': 'Z 符号板',
      'ribbon.button.check': '类型检查', 'ribbon.button.brackets': '括号', 'ribbon.button.index': '索引',
      'group.logic': '逻辑', 'group.schemas': '模式', 'group.sets': '集合', 'group.relations': '关系', 'group.functions': '函数',
      'group.sequences': '序列', 'group.numbers': '数字', 'group.bags': '多重集', 'group.greek': '希腊字母',
      'operator.power': '幂集', 'operator.nonEmptyPower': '非空集合', 'operator.finiteSet': '有限集合', 'operator.product': '笛卡尔积',
      'operator.relation': '关系', 'operator.partialFunction': '部分函数', 'operator.totalFunction': '全函数', 'operator.partialInjection': '部分单射',
      'operator.totalInjection': '全单射', 'operator.partialSurjection': '部分满射', 'operator.totalSurjection': '全满射', 'operator.bijection': '双射',
      'operator.finiteFunction': '有限函数', 'operator.finiteInjection': '有限单射',
      'typeDetail.given': '给定类型', 'typeDetail.free': '自由类型', 'typeDetail.constructor': '{name} 的构造子', 'typeDetail.alias': '命名类型',
      'kind.schema': '模式', 'kind.horizontal': '水平模式', 'kind.given': '给定类型', 'kind.free': '自由类型', 'kind.typeAlias': '类型定义',
      'kind.axdef': '公理定义', 'kind.gendef': '泛型定义', 'kind.declaration': '声明',
      'index.schemasAndDefinitions': '模式与定义', 'index.declarations': '声明', 'index.types': '类型', 'index.links': '规格引用关系',
      'empty.records': '没有条目。', 'empty.references': '尚未发现 Z 块之间的引用。',
      'connection.wpsAndCztReady': 'WPS Writer 和本地 CZT 已就绪。', 'connection.wpsReadyNoCzt': '已连接 WPS Writer。运行类型检查时将自动下载 CZT。',
      'connection.wpsUnavailable': '无法连接 WPS。请从 Writer 的 ZWord 选项卡打开此面板。',
      'connection.cztMissing': '未找到 CZT JAR。联网运行类型检查即可自动安装。',
      'connection.cztDownloadFailed': '无法从 CZT 官方服务器下载文件。请检查网络连接后重试。',
      'connection.cztIntegrityFailed': '下载的 CZT 文件未通过 SHA-256 校验，因此未安装。',
      'connection.cztInvalidArchive': '下载的文件不是有效的 CZT JAR 存档。',
      'connection.cztTooLarge': '下载的 CZT 文件超过了允许的大小。',
      'connection.javaMissing': '未找到 Java。请安装 Java 17 或更高版本，然后重新启动 ZWord。',
      'connection.checking': '正在连接 WPS Writer 并检查本地 CZT…', 'connection.insertedSymbol': '已插入：{symbol}',
      'connection.insertedSymbolIntoField': '已将 {symbol} 插入到“{field}”字段。',
      'connection.insertSymbolFailed': '无法插入“{symbol}”：{error}', 'connection.selectedBlock': '已在文档中选中 {name}。',
      'connection.addedGiven': '已添加给定类型：{names}。', 'connection.addedFree': '已添加自由类型 {name}。',
      'connection.addedAlias': '已添加类型定义 {name}。', 'connection.addedDeclaration': '已添加声明：{declaration}。',
      'connection.insertedSchema': '已插入可编辑模式 {name}。', 'connection.insertedAxdef': '已插入公理定义。',
      'connection.insertedGendef': '已插入泛型定义 [{params}]。', 'connection.insertedHorizontal': '已插入水平模式 {name}。',
      'connection.typesRefreshed': '已从文档刷新类型列表。', 'connection.indexRefreshed': '已从文档刷新索引。',
      'connection.noDocument': '请先在 WPS Writer 中打开文档。', 'connection.unknownStructure': '未知的 Z 结构。',
      'connection.noManagedBlocks': '文档中没有找到 ZWord 内容块。', 'connection.blockGone': '找不到此内容块。请刷新文档索引后重试。',
      'connection.documentChanged': '文档结构已更改。请刷新索引后重试。', 'connection.selectUnsupported': '此 WPS 版本不支持选中 ZWord 范围。',
      'connection.wpsApi': '已连接 WPS Writer。安装 CZT 后可运行类型检查。',
      'check.typeBusy': '正在读取 ZWord 内容并运行 CZT…', 'check.typePassed': 'CZT 类型检查通过。', 'check.typeFailed': 'CZT 在规格中发现问题。',
      'check.bracketsPassed': '所有 Z 内容块中的括号均匹配。', 'check.bracketsFailed': '发现不匹配的括号：{count}。',
      'check.serverError': '服务器错误（{status}）。', 'check.exitCode': '退出代码：{code}', 'check.cztOutput': 'CZT 输出：',
      'check.emptyOutput': '（无诊断信息）', 'check.stdout': '标准输出：', 'check.stderr': '错误输出：', 'check.emptyStream': '（空）',
      'check.latexError': '无法准备 CZT LaTeX。请在文档中添加模式或 Z 结构。',
      'diagnostic.goTo': '转到 {name}：{description}', 'diagnostic.lineColumn': '{message}（第 {line} 行，第 {column} 列）',
      'diagnostic.unclosedBracket': '括号“{bracket}”未闭合（第 {line} 行，第 {column} 列）',
      'diagnostic.wrongClosingBracket': '多余或不匹配的右括号“{bracket}”（第 {line} 行，第 {column} 列）',
      'diagnostic.goToUse': '转到使用这些名称的内容块', 'diagnostic.goToDefinition': '转到定义',
      'czt.undeclaredName': '未声明的名称：{name}', 'validation.variableName': '变量名称必须以英文字母开头。',
      'validation.givenRequired': '请输入至少一个给定类型名称。', 'validation.givenDuplicate': '类型 {name} 重复。',
      'validation.freeConstructorRequired': '请输入至少一个构造子。', 'validation.freeConstructor': '构造子“{value}”无效。格式：名称 或 名称 : 参数类型。',
      'validation.constructorDuplicate': '构造子 {name} 重复。', 'validation.constructorArgument': '构造子 {name} 的参数类型无效。',
      'validation.genericParamRequired': '请输入至少一个泛型参数。', 'validation.genericParamDuplicate': '参数 {name} 重复。',
      'validation.operatorRequired': '请选择类型运算符。', 'validation.typeRequired': '请输入类型或类型表达式。',
      'validation.secondTypeRequired': '请输入第二个类型。', 'validation.typeAliasExpression': '请输入单行类型表达式。',
      'validation.horizontalDeclarations': '请为水平模式输入声明。',
      'validation.identifier': '{label}必须以英文字母开头，且只能包含字母、数字、下划线或撇号。',
      'validation.identifier.type': '类型名称', 'validation.identifier.freeType': '自由类型名称', 'validation.identifier.constructor': '构造子名称',
      'validation.identifier.schema': '模式名称', 'validation.identifier.parameter': '类型参数',
      'validation.noZStructures': '未找到 ZWord 结构。请添加模式或 Z 结构。', 'validation.error': '操作失败：{error}',
      'button.navigate': '转到文档中的此位置', 'button.insertSymbol': '插入 {symbol}', 'option.predicatesOptional': '谓词（可选）'
    }
  };

  const exactErrors = {
    'Добавьте хотя бы одно имя базового типа.': 'validation.givenRequired',
    'Добавьте хотя бы один конструктор.': 'validation.freeConstructorRequired',
    'Добавьте хотя бы один параметр обобщённого определения.': 'validation.genericParamRequired',
    'Выберите конструктор типа.': 'validation.operatorRequired',
    'Введите тип или типовое выражение.': 'validation.typeRequired',
    'Введите второй тип.': 'validation.secondTypeRequired',
    'Введите одно строковое выражение типа.': 'validation.typeAliasExpression',
    'Добавьте объявления горизонтальной схемы.': 'validation.horizontalDeclarations',
    'В документе не найдены конструкции ZWord. Добавьте схему или Z-структуру.': 'validation.noZStructures',
    'Сначала откройте документ WPS Writer.': 'connection.noDocument',
    'Неизвестная Z-структура.': 'connection.unknownStructure',
    'В документе не найдены блоки ZWord.': 'connection.noManagedBlocks',
    'Блок больше не найден. Обновите указатель документа и повторите переход.': 'connection.blockGone',
    'Структура документа изменилась. Обновите указатель и повторите переход.': 'connection.documentChanged',
    'Эта версия WPS не поддерживает переход к диапазону ZWord.': 'connection.selectUnsupported',
    'Имя переменной должно начинаться с латинской буквы.': 'validation.variableName',
    'Не удалось загрузить CZT с официального сервера. Проверьте подключение к интернету и повторите проверку.': 'connection.cztDownloadFailed',
    'Downloaded CZT failed its SHA-256 verification and was not installed.': 'connection.cztIntegrityFailed',
    'Загруженный файл CZT не является корректным архивом JAR.': 'connection.cztInvalidArchive',
    'Размер загруженного файла CZT превышает допустимый предел.': 'connection.cztTooLarge',
    'Java не найден. Установите Java 17 или новее и перезапустите ZWord.': 'connection.javaMissing'
  };

  const identifierLabels = {
    'Имя типа': 'validation.identifier.type',
    'Имя свободного типа': 'validation.identifier.freeType',
    'Имя конструктора': 'validation.identifier.constructor',
    'Имя схемы': 'validation.identifier.schema',
    'Параметр типа': 'validation.identifier.parameter'
  };
  const locales = Object.keys(messages);
  let activeLocale = 'en';

  function normalize(locale) {
    if (locale === 'zh' || locale === 'zh-CN') return 'zh-CN';
    return locale === 'ru' ? 'ru' : 'en';
  }

  function interpolate(template, params = {}) {
    return String(template).replace(/\{([A-Za-z0-9_]+)\}/g, (_match, name) => params[name] === undefined ? '' : String(params[name]));
  }

  function t(key, params) {
    const localeMessages = messages[activeLocale] || messages.en;
    return interpolate(localeMessages[key] || messages.en[key] || key, params);
  }

  function setLocale(locale, persist = true) {
    activeLocale = normalize(locale);
    if (persist && typeof localStorage !== 'undefined') {
      try { localStorage.setItem('zword-language', activeLocale); } catch {}
    }
    return activeLocale;
  }

  function init(documentRef) {
    let stored = 'en';
    if (typeof localStorage !== 'undefined') {
      try { stored = localStorage.getItem('zword-language') || 'en'; } catch {}
    }
    setLocale(stored, false);
    apply(documentRef);
    return activeLocale;
  }

  function apply(documentRef = typeof document !== 'undefined' ? document : null) {
    if (!documentRef) return;
    documentRef.documentElement.lang = activeLocale === 'zh-CN' ? 'zh-CN' : activeLocale;
    for (const element of documentRef.querySelectorAll('[data-i18n]')) element.textContent = t(element.dataset.i18n);
    for (const element of documentRef.querySelectorAll('[data-i18n-placeholder]')) element.placeholder = t(element.dataset.i18nPlaceholder);
    for (const element of documentRef.querySelectorAll('[data-i18n-title]')) element.title = t(element.dataset.i18nTitle);
    for (const element of documentRef.querySelectorAll('[data-i18n-aria-label]')) element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
    const select = documentRef.getElementById('language-select');
    if (select) select.value = activeLocale;
  }

  function translateError(value) {
    const message = value && value.message ? String(value.message) : String(value || '');
    const key = exactErrors[message];
    if (key) return t(key);

    let match = /^(.+) должен начинаться с латинской буквы и содержать только буквы, цифры, _ или '\.$/.exec(message);
    if (match) return t('validation.identifier', { label: t(identifierLabels[match[1]] || 'validation.identifier.type') });
    match = /^Тип (.+) указан несколько раз\.$/.exec(message);
    if (match) return t('validation.givenDuplicate', { name: match[1] });
    match = /^Неверный конструктор «(.*)»\. Формат: имя или имя : тип аргумента\.$/.exec(message);
    if (match) return t('validation.freeConstructor', { value: match[1] });
    match = /^Конструктор (.+) указан несколько раз\.$/.exec(message);
    if (match) return t('validation.constructorDuplicate', { name: match[1] });
    match = /^Неверный тип аргумента у конструктора (.+)\.$/.exec(message);
    if (match) return t('validation.constructorArgument', { name: match[1] });
    match = /^Параметр (.+) указан несколько раз\.$/.exec(message);
    if (match) return t('validation.genericParamDuplicate', { name: match[1] });
    if (/^CZT (?:JAR )?не найден/.test(message)) return t('connection.cztMissing');
    return message;
  }

  function missingKeys(locale) {
    const selected = messages[normalize(locale)];
    return Object.keys(messages.en).filter((key) => !Object.prototype.hasOwnProperty.call(selected, key));
  }

  function has(key, locale = activeLocale) {
    return Object.prototype.hasOwnProperty.call(messages[normalize(locale)], key);
  }

  return {
    locales,
    t,
    setLocale,
    getLocale: () => activeLocale,
    init,
    apply,
    translateError,
    missingKeys,
    has
  };
});
