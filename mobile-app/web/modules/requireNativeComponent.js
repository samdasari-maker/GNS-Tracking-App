var React = require('react');

function requireNativeComponent(componentName, componentInterface) {
  var Component = React.forwardRef(function (props, ref) {
    return React.createElement(
      'div',
      Object.assign({}, props, { ref: ref, 'data-component': componentName }),
      props.children
    );
  });
  Component.displayName = componentName;
  return Component;
}

module.exports = requireNativeComponent;
module.exports.default = requireNativeComponent;
