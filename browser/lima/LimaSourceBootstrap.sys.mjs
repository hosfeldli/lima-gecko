/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// Lima's compiled bootstrap. BrowserGlue calls startLima() at
// final-ui-startup; it runs Contents/Resources/lima.cfg, which Lima's
// assembly (hosfeldli/lima, browser/scripts/repack.sh) writes beside the
// engine, with autoconfig's functions. The engine is the same for every Lima
// release; there is no autoconfig, so a profile can't point it elsewhere.

let started = false;

function set(branch, name, value) {
  switch (typeof value) {
    case "boolean":
      branch.setBoolPref(name, value);
      break;
    case "number":
      branch.setIntPref(name, value);
      break;
    default:
      branch.setStringPref(name, String(value));
  }
}

function get(name) {
  const prefs = Services.prefs;
  switch (prefs.getPrefType(name)) {
    case prefs.PREF_BOOL:
      return prefs.getBoolPref(name);
    case prefs.PREF_INT:
      return prefs.getIntPref(name);
    case prefs.PREF_STRING:
      return prefs.getStringPref(name);
  }
  return undefined;
}

export function startLima() {
  if (started) {
    return;
  }
  started = true;
  const file = Services.dirsvc.get("GreD", Ci.nsIFile);
  file.append("lima.cfg");
  if (!file.exists()) {
    console.error("Lima: no lima.cfg beside the engine; Lima isn't assembled");
    return;
  }
  const prefs = Services.prefs;
  const defaults = prefs.getDefaultBranch("");
  const sandbox = Cu.Sandbox(Services.scriptSecurityManager.getSystemPrincipal(), {
    sandboxName: "lima.cfg",
    wantComponents: true,
  });
  Object.assign(sandbox, {
    Services,
    ChromeUtils,
    Cc,
    Ci,
    Cu,
    Cr,
    defaultPref: (name, value) => set(defaults, name, value),
    pref: (name, value) => set(prefs, name, value),
    lockPref: (name, value) => {
      if (prefs.prefIsLocked(name)) {
        prefs.unlockPref(name);
      }
      set(defaults, name, value);
      prefs.lockPref(name);
    },
    unlockPref: name => prefs.unlockPref(name),
    clearPref: name => prefs.clearUserPref(name),
    getPref: get,
    getenv: name => Services.env.get(name),
    displayError: (where, message) => console.error(`lima.cfg ${where}: ${message}`),
  });
  Cu.evalInSandbox(Cu.readUTF8File(file), sandbox, "latest", "resource://gre/lima.cfg", 1);
}
