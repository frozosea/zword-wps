'use strict';

const TASKPANE_KEY = 'zword_taskpane_id';

function wpsApplication() {
  return window.Application || window.wps || null;
}

function OnAddinLoad(ribbonUI) {
  // WPS invokes this after loading the add-in page and uses the named callbacks
  // from ribbon.xml to dispatch button actions.
  void ribbonUI;
  return true;
}

function OpenZWordPanel() {
  const app = wpsApplication();
  if (!app) return false;

  let paneId = app.PluginStorage.getItem(TASKPANE_KEY);
  let pane = paneId ? app.GetTaskPane(paneId) : null;
  if (!pane) {
    pane = app.CreateTaskPane(new URL('/taskpane.html', window.location.href).href, 'ZWord');
    if (!pane) throw new Error('WPS не смог создать панель ZWord.');
    paneId = pane.ID;
    app.PluginStorage.setItem(TASKPANE_KEY, paneId);
  }
  pane.Visible = !pane.Visible;
  return true;
}
