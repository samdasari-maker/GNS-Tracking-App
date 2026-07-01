var React = require('react');

var iconMap = {
  'shield.fill': '\u{1F6E1}',
  'location.fill': '\u{1F4CD}',
  'location.north.line': '\u{2B06}\uFE0F',
  'bell.fill': '\u{1F514}',
  'wrench.fill': '\u{1F527}',
  'safari.fill': '\u{1F5FA}\uFE0F',
  'info.circle.fill': '\u2139\uFE0F',
  'map': '\u{1F5FA}\uFE0F',
  'circle.fill': '\u{2B24}',
  'gearshape.fill': '\u2699\uFE0F',
  'arrow.counterclockwise.circle.fill': '\u{1F504}\uFE0F',
  'power': '\u23FB\uFE0F',
  'bell.slash': '\u{1F515}\uFE0F',
  'antenna.radiowaves.left.and.right': '\u{1F4F6}',
  'exclamationmark.triangle.fill': '\u26A0\uFE0F',
  'signpost.right.fill': '\u{1F9ED}',
  'flag.fill': '\u{1F3F4}',
  'flag': '\u{1F3F4}',
  'trash.fill': '\u{1F5D1}\uFE0F',
  'chevron.right': '\u{25B6}\uFE0F',
  'chevron_right': '\u{25B6}\uFE0F',
  'chevron.left': '\u{25C0}\uFE0F',
  'chevron_left': '\u{25C0}\uFE0F',
  'xmark': '\u2716\uFE0F',
  'xmark.fill': '\u2716\uFE0F',
  'checkmark': '\u2713\uFE0F',
  'checkmark.fill': '\u2713\uFE0F',
  'person.fill': '\u{1F464}',
  'person.circle.fill': '\u{1F9D1}',
  'dot.circle.fill': '\u{25CF}',
};

function SymbolView(props) {
  var name = typeof props.name === 'string' ? props.name : props.name;
  var size = props.size || 24;
  var tintColor = props.tintColor || '#000';
  var style = props.style || {};

  var symbol = iconMap[name] || '\u{1F4A0}';

  return React.createElement(
    'span',
    {
      style: Object.assign({
        fontSize: size,
        color: tintColor,
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: size + 'px',
        textAlign: 'center',
        transform: style.transform || undefined,
      }, style),
      'data-icon': name,
    },
    symbol
  );
}

module.exports = { SymbolView: SymbolView };
module.exports.default = SymbolView;
