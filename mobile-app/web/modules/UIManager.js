var rnUIManager = require('react-native-web/dist/exports/UIManager');
var UIManager = rnUIManager.default || rnUIManager;

if (UIManager && !UIManager.hasViewManagerConfig) {
  UIManager.hasViewManagerConfig = function () { return false; };
  UIManager.getViewManagerConfig = function () { return null; };
  UIManager.getConstants = function () { return {}; };
}

module.exports = UIManager;
module.exports.default = UIManager;
