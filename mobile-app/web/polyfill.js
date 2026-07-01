const rnWeb = require('react-native-web/dist/index');
const codegenNativeComponent = require('./modules/codegenNativeComponent');

if (rnWeb && !rnWeb.codegenNativeComponent) {
  rnWeb.codegenNativeComponent = codegenNativeComponent;
}
