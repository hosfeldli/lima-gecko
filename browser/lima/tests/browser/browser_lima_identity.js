/* Any copyright is dedicated to the Public Domain.
 * https://creativecommons.org/publicdomain/zero/1.0/ */

// Lima's identity and bootstrap: the engine names itself Lima, keeps
// Firefox's application ID, and BrowserGlue ran lima.cfg when assembled.

add_task(async function test_identity() {
  is(AppConstants.MOZ_APP_NAME, "lima", "app name");
  is(AppConstants.MOZ_APP_BASENAME, "Lima", "app base name");
  is(Services.appinfo.ID, "{ec8030f7-c20a-464f-9b0e-13a3a9e97384}", "Firefox's application ID");
  const bundle = Services.strings.createBundle("chrome://branding/locale/brand.properties");
  is(bundle.GetStringFromName("brandShortName"), "Lima", "brand name");
});

add_task(async function test_bootstrap() {
  const { startLima } = ChromeUtils.importESModule("resource:///modules/LimaSourceBootstrap.sys.mjs");
  is(typeof startLima, "function", "the bootstrap is compiled in");
  const cfg = Services.dirsvc.get("GreD", Ci.nsIFile);
  cfg.append("lima.cfg");
  if (cfg.exists()) {
    ok(Services.prefs.prefIsLocked("zen.welcome-screen.seen"), "lima.cfg ran at startup");
  }
});
