'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I18n = require('../src/i18n');

test('English is the default and supported locales have complete message catalogs', () => {
  I18n.setLocale('en', false);
  assert.equal(I18n.getLocale(), 'en');
  for (const locale of I18n.locales) assert.deepEqual(I18n.missingKeys(locale), [], `${locale} has incomplete messages`);
});

test('all static task pane labels have English, Russian, and Simplified Chinese translations', () => {
  const html = fs.readFileSync(path.join(__dirname, '../src/taskpane.html'), 'utf8');
  const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((match) => match[1]);
  for (const locale of I18n.locales) {
    for (const key of keys) assert.equal(I18n.has(key, locale), true, `${locale} is missing ${key}`);
  }
});

test('locale changes and validation errors are translated without changing Z input', () => {
  I18n.setLocale('zh-CN', false);
  assert.equal(I18n.t('button.typeCheck'), '使用 CZT 检查');
  assert.equal(I18n.translateError('Не удалось загрузить CZT с официального сервера. Проверьте подключение к интернету и повторите проверку.'), '无法从 CZT 官方服务器下载文件。请检查网络连接后重试。');
  assert.equal(I18n.translateError('Тип Person указан несколько раз.'), '类型 Person 重复。');
  assert.equal(I18n.translateError('Выберите конструктор типа.'), '请选择类型运算符。');
  I18n.setLocale('ru', false);
  assert.equal(I18n.translateError('Java не найден. Установите Java 17 или новее и перезапустите ZWord.'), 'Java не найдена. Установите Java 17 или новее и перезапустите ZWord.');
  assert.equal(I18n.translateError('Введите тип или типовое выражение.'), 'Введите тип или типовое выражение.');
  I18n.setLocale('en', false);
  assert.equal(I18n.translateError('Введите второй тип.'), 'Enter the second type.');
});
