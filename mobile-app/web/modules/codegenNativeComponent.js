var React = require('react');

function codegenNativeComponent(componentName, options) {
  const Component = React.forwardRef(function (props, ref) {
    return React.createElement(
      'div',
      Object.assign({}, props, { ref: ref, 'data-component': componentName }),
      props.children
    );
  });
  Component.displayName = componentName;
  return Component;
}

codegenNativeComponent.displayName = 'codegenNativeComponent';
module.exports = codegenNativeComponent;
module.exports.default = codegenNativeComponent;
