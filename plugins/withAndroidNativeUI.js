const { withAndroidColors, withAndroidStyles, withAndroidManifest } = require("@expo/config-plugins");

/**
 * Consolidated plugin to fix Android Native UI issues:
 * 1. Disables "Force Dark" behavior at the manifest level.
 * 2. Overrides uCrop colors to ensure high contrast in the image picker.
 * 3. Adds a Light theme style override.
 */
function withAndroidNativeUI(config) {
  // 1. Disable Force Dark and Remove Unwanted Permissions in Manifest
  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    const application = manifest.application[0];
    
    // Add tools namespace if missing
    if (!manifest.$["xmlns:tools"]) {
      manifest.$["xmlns:tools"] = "http://schemas.android.com/tools";
    }

    if (application) {
      if (!application.$) application.$ = {};
      application.$["android:forceDarkAllowed"] = "false";
    }

    // Explicitly remove unwanted permissions using tools:node="remove"
    if (!manifest["uses-permission"]) {
      manifest["uses-permission"] = [];
    }

    const permissionsToRemove = [
      "android.permission.RECORD_AUDIO",
      "android.permission.READ_MEDIA_AUDIO"
    ];

    permissionsToRemove.forEach(perm => {
      // Check if it exists and remove it first to avoid duplicate tag with remove
      manifest["uses-permission"] = manifest["uses-permission"].filter(
        (p) => p.$["android:name"] !== perm
      );
      
      // Add the remove instruction
      manifest["uses-permission"].push({
        $: {
          "android:name": perm,
          "tools:node": "remove"
        }
      });
    });

    return config;
  });

  // 2. Override uCrop Colors in colors.xml
  config = withAndroidColors(config, (config) => {
    const colors = config.modResults.resources.color;
    
    const ucropColors = [
      { name: "ucrop_color_toolbar", value: "#FFFFFF" },
      { name: "ucrop_color_statusbar", value: "#FFFFFF" },
      { name: "ucrop_color_active_controls", value: "#3B82F6" },
      { name: "ucrop_color_widget", value: "#000000" },
      { name: "ucrop_color_crop_grid", value: "#3B82F6" },
      { name: "ucrop_color_toolbar_widget", value: "#000000" }
    ];

    ucropColors.forEach(item => {
      // Check if already exists to avoid duplication
      const existing = colors.find(c => c.$.name === item.name);
      if (existing) {
        existing._ = item.value;
      } else {
        colors.push({
          $: { name: item.name },
          _: item.value
        });
      }
    });

    return config;
  });

  // 3. Add Light Theme items to styles.xml
  config = withAndroidStyles(config, (config) => {
    const styles = config.modResults.resources.style;
    
    // We can try to modify the main AppTheme or add items to it
    const appTheme = styles.find(s => s.$.name === "AppTheme" || s.$.name === "Theme.App.SplashScreen");
    if (appTheme) {
      if (!appTheme.item) appTheme.item = [];
      
      const itemsToAdd = [
        { name: "android:forceDarkAllowed", value: "false" },
        { name: "android:windowLightStatusBar", value: "true" }
      ];

      itemsToAdd.forEach(item => {
         const existing = appTheme.item.find(i => i.$.name === item.name);
         if (existing) {
           existing._ = item.value;
         } else {
           appTheme.item.push({
             $: { name: item.name },
             _: item.value
           });
         }
      });
    }

    return config;
  });

  return config;
}

module.exports = withAndroidNativeUI;
