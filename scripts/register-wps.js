'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PORT = Number.parseInt(process.env.PORT || '38454', 10);
const PLUGIN_NAME = 'ZWord';
const PLUGIN_URL = `http://127.0.0.1:${PORT}/`;
const DEFAULT_PUBLISH_XML = path.join(
  os.homedir(),
  'Library/Containers/com.kingsoft.wpsoffice.mac/Data/.kingsoft/wps/jsaddons/publish.xml'
);

function escapeXml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function removeZWordEntries(xml) {
  const entry = /<jspluginonline\b(?=[^>]*\bname\s*=\s*(["'])ZWord\1)[^>]*(?:\/>|>[\s\S]*?<\/jspluginonline\s*>)/g;
  return xml.replace(entry, '');
}

function addZWordEntry(xml, url = PLUGIN_URL) {
  let result = removeZWordEntries(xml || '<jsplugins></jsplugins>');
  const entry = `<jspluginonline name="${PLUGIN_NAME}" type="wps" url="${escapeXml(url)}" debug="" enable="enable_dev" install="null" customDomain="undefined"/>`;
  if (!/<jsplugins\b[^>]*>/.test(result) || !/<\/jsplugins\s*>/.test(result)) {
    throw new Error('Неизвестный формат WPS publish.xml; файл не изменён.');
  }
  return result.replace(/<\/jsplugins\s*>/, `${entry}</jsplugins>`);
}

function removeRegistration(xml) {
  if (!xml) return '';
  return removeZWordEntries(xml);
}

function targetPath() {
  return process.env.WPS_PUBLISH_XML_PATH || DEFAULT_PUBLISH_XML;
}

function writeAtomically(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temp, text, { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(temp, file);
}

function install(file = targetPath()) {
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '<jsplugins></jsplugins>';
  const updated = addZWordEntry(current);
  writeAtomically(file, updated);
  return file;
}

function uninstall(file = targetPath()) {
  if (!fs.existsSync(file)) return false;
  const current = fs.readFileSync(file, 'utf8');
  const updated = removeRegistration(current);
  if (!/<jsplugin(?:online|local)\b/.test(updated)) fs.rmSync(file);
  else writeAtomically(file, updated);
  return true;
}

if (require.main === module) {
  const action = process.argv[2];
  try {
    if (action === 'install') {
      console.log(`Registered ZWord in ${install()}`);
    } else if (action === 'uninstall') {
      uninstall();
      console.log('Removed ZWord WPS registration.');
    } else {
      throw new Error('Usage: node scripts/register-wps.js install|uninstall');
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { addZWordEntry, removeRegistration, install, uninstall };
