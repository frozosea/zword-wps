# ZWord для WPS Office на macOS

Локальная WPS Writer надстройка для редактирования Z-нотации и типовой проверки через Community Z Tools. Интерфейс использует HTML/CSS/Vanilla JavaScript, интеграция с документом — WPS JS Add-in API, backend — встроенный HTTP-модуль Node.js.

Интерфейс по умолчанию на английском языке. Переключатель в верхней части панели предлагает русский и упрощённый китайский; выбор сохраняется локально в браузере WPS.

## Возможности

- Вкладка Z в ленте WPS повторяет структуру Z Word Tools 3.3: группы Paragraphs, Schemas, Logic, Sets, Relations, Functions, Numbers, Sequences, Bags и Tools. Кнопки символов вставляют запись в позицию курсора, а кнопки форм открывают нужный раздел панели.
- Палитра Z оформлена как компактное окно старого Word и показывает группы символов Z. Кнопка Ω рядом с полями выражений открывает контекстную палитру и вставляет символ в позицию курсора; кнопки ленты тоже отправляют символ в последнее активное поле, пока панель открыта. Выбор языка синхронизируется с подписями вкладки WPS.
- Схемы с рамкой, именем и разделительной линией между объявлениями и предикатами. Это обычные редактируемые таблицы WPS, не изображения.
- Вставка Schema, Axiomatic Definition, Generic Definition, Given Types, Free Types и Horizontal Schema.
- Формы создания базовых типов (`[Person, Phone]`) и свободных типов с конструкторами, включая конструкторы с аргументами. Конструктор типа помогает собрать множества, произведения, отношения и распространённые виды функций.
- Форма именованного определения типа, например `Date == ℕ`, и каталог найденных типов.
- Указатель схем, объявлений и определений, карта найденных ссылок между блоками и переход к соответствующему месту документа.
- Отдельная проверка парности скобок перед полной типовой проверкой.
- Content controls с тегами `zword:<kind>` сохраняются в DOCX. Type Check читает их из текущего открытого документа, поэтому учитывает правки в WPS и повторное открытие.
- Конвертация Unicode Z в CZT LaTeX и вызов настоящего CZT через `java -jar <czt.jar> <temp.tex>`. Панель показывает LaTeX, stdout, stderr и exit code; для диагностики с номером строки доступна кнопка перехода к содержащему её блоку WPS.
- Backend слушает только `127.0.0.1`; API принимает спецификацию, но не путь к программе или команду.

## Требования

- WPS Office для macOS с Writer и поддержкой JS Add-ins.
- Node.js 18+ и Java 17+.
- CZT JAR: `~/.local/share/czt/czt.jar`, либо переменная `CZT_JAR`. Также проверяется JAR в `~/Library/Application Support/CZT Word Integration/czt.jar`.

WPS использует собственные `Application` / `Selection` / `Tables` APIs, а не Office.js. Структура надстройки — `manifest.xml`, `ribbon.xml` и локальная веб-панель. Для схем используется API таблиц, потому что WPS документирует `WordOpenXML` как чтение.

## Установка и запуск

```bash
./install.sh
./start.sh
```

Установщик добавляет локальную запись `ZWord` в WPS `publish.xml` пользователя без `sudo` и не отправляет данные наружу. Backend и веб-панель доступны на `http://127.0.0.1:38454`. Пока панель используется, оставьте `start.sh` запущенным. Перезапустите WPS Writer, откройте вкладку **Z** и выберите нужную команду либо **Open ZWord**.

Удаление регистрации:

```bash
./uninstall.sh
```

Установщик сохраняет остальные записи WPS надстроек и обновляет только запись с именем `ZWord`.

## Проверки

```bash
npm test
npm run test:czt
```

`test/PhoneDB.tex` проверяет Given Types и схему состояния PhoneDB. `test/PhoneDB-error.tex` содержит необъявленное имя `missingMembers`. Тест CZT проверяет правильную спецификацию, ошибочную спецификацию и LaTeX, созданный из Unicode-полей.

Ручная проверка в WPS Writer:

1. Вставьте Given Types `Person, Phone`, именованный тип `Date == ℕ`, свободный тип `Tree` и PhoneDB-схему.
2. Сохраните DOCX, закройте и откройте его снова.
3. Измените объявление или предикат непосредственно в таблице схемы; проверьте скобки и затем запустите Type Check.
4. Нажмите на схему или объявление в указателе и убедитесь, что WPS выделил этот блок.
5. Для проверки ошибки замените `members` в предикате на `missingMembers`, запустите CZT и нажмите на появившуюся диагностику.

## Ограничения MVP

- Проверяются ZWord-конструкции внутри размеченных content controls. Если пользователь удалит сам content control, фрагмент перестанет входить в проверку; редактирование текста или ячеек сохраняет тег.
- Переход к записи указателя выделяет весь соответствующий блок, а не отдельную ячейку или символ внутри него.
- Карта зависимостей строится по точным именам в тексте размеченных блоков; она не заменяет синтаксический анализ CZT.
- Надстройка ориентирована на Z Standard и CZT. Старый Z Word Tools также описывает режим скрытия Z и конвертацию Spivey Z; эти режимы в WPS-надстройке пока не реализованы.
- В Basic Structures используются редактируемые заполнители (`Type`, `predicate`, `SchemaA`, `SchemaB`). Перед проверкой замените их корректным текстом.
- Конвертер переводит кнопочные Unicode-символы и `dom` / `ran`; произвольные Unicode-выражения могут потребовать ручной записи CZT LaTeX.
- WPS JS APIs различаются между выпусками. Поддержка локальной регистрации проверяется на установленной версии WPS; если панель не появляется, обновите WPS и проверьте, что `publish.xml` содержит запись ZWord.

## Документация WPS

- [Разработка WPS-клиента и поддержка macOS](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/wps-integration-mode/wps-client-dev-introduction)
- [Создание первого JS Add-in](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/wps-integration-mode/wps-addin-development/generate-the-first-wps-addin)
- [Настройка ленты WPS](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/addin-api/customize-ribbon/overview)
- [Selection API](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/wps/Selection/obj)
- [Range.Select API](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/wps/Range/member/Select)
- [Tables.Add API](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/wps/Tables/member/Add)
- [ContentControls API](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/wps/ContentControls/obj)
