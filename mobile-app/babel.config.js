const path = require('path');

function absP(p) {
  return path.resolve(__dirname, p).replace(/\\/g, '/');
}

const codegenPolyfill = absP('web/modules/codegenNativeComponent.js');
const commandsPolyfill = absP('web/modules/codegenNativeCommands.js');
const uiManagerPolyfill = absP('web/modules/UIManager.js');
const rncPolyfill = absP('web/modules/requireNativeComponent.js');

const POLYFILL_MAP = {
  codegenNativeComponent: codegenPolyfill,
  codegenNativeCommands: commandsPolyfill,
  UIManager: uiManagerPolyfill,
  requireNativeComponent: rncPolyfill,
};

function rewriteCodegenImports(api) {
  const { types: t } = api;

  return {
    name: 'rewrite-codegen-imports',
    visitor: {
      ImportDeclaration(nodePath) {
        const { node } = nodePath;
        if (!node.source) return;
        const src = node.source.value;
        if (src !== 'react-native' && src !== 'react-native-web') return;

        const matched = node.specifiers.filter(
          (s) => t.isImportSpecifier(s) && POLYFILL_MAP[s.imported.name]
        );
        if (matched.length === 0) return;

        const remaining = node.specifiers.filter(
          (s) => !(t.isImportSpecifier(s) && POLYFILL_MAP[s.imported.name])
        );

        const newImports = matched.map((spec) =>
          t.importDeclaration(
            [t.importDefaultSpecifier(t.identifier(spec.local.name))],
            t.stringLiteral(POLYFILL_MAP[spec.imported.name])
          )
        );

        if (remaining.length > 0) {
          nodePath.replaceWithMultiple([
            t.importDeclaration(remaining, node.source),
            ...newImports,
          ]);
        } else {
          nodePath.replaceWithMultiple(newImports);
        }
      },
    },
  };
}

module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [rewriteCodegenImports],
  };
};
