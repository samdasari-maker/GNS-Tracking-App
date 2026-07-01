const rn = require('react-native-web/dist/index');
const codegenNativeComponent = require('./modules/codegenNativeComponent');

if (rn && !rn.codegenNativeComponent) {
  rn.codegenNativeComponent = codegenNativeComponent;
}
if (rn && !rn.codegenNativeCommands) {
  rn.codegenNativeCommands = () => ({});
}

module.exports = rn;
