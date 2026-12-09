import { defineConfig } from "wxt";

const ICONS = {
  16: "icons/icon16.png",
  32: "icons/icon32.png",
  48: "icons/icon48.png",
  128: "icons/icon128.png",
};

// The manifest is generated from this config plus the entrypoints/ folder.
// name, version and description come from package.json.
export default defineConfig({
  outDir: "dist",
  manifest: {
    // The store searches the name, so it carries what PauseTube does.
    // short_name is for places with little room.
    name: "PauseTube: Mindful Timer & Autoplay Stop for YouTube",
    short_name: "PauseTube",
    homepage_url: "https://pausetube.com",
    permissions: ["storage", "scripting", "tabs", "webNavigation", "alarms"],
    host_permissions: ["https://www.youtube.com/*"],
    icons: ICONS,
    action: { default_icon: ICONS },
  },
});
