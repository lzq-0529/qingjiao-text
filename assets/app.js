/* ==========================================================================
   QingJiao Text — 42-Style Surrogate-Safe Unicode Engine + Interactive Studio
   ========================================================================== */
(function (root) {
  'use strict';

  // Helper: map ASCII A-Z, a-z, 0-9 via base codepoints + Unicode Letterlike exceptions
  function mapRanges(str, cfg) {
    var out = '';
    var chars = Array.from(str);
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var code = ch.codePointAt(0);
      if (cfg.exceptions && cfg.exceptions[ch]) {
        out += String.fromCodePoint(cfg.exceptions[ch]);
      } else if (cfg.upper && code >= 65 && code <= 90) {
        out += String.fromCodePoint(cfg.upper + (code - 65)) + (cfg.suffix || '');
      } else if (cfg.lower && code >= 97 && code <= 122) {
        out += String.fromCodePoint(cfg.lower + (code - 97)) + (cfg.suffix || '');
      } else if (cfg.digit && code >= 48 && code <= 57) {
        out += String.fromCodePoint(cfg.digit + (code - 48)) + (cfg.suffix || '');
      } else if (cfg.map && Object.prototype.hasOwnProperty.call(cfg.map, ch)) {
        out += cfg.map[ch];
      } else {
        out += ch;
      }
    }
    return out;
  }

  function mapTable(str, table, fallbackLower) {
    var out = '';
    var chars = Array.from(str);
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (Object.prototype.hasOwnProperty.call(table, ch)) {
        out += table[ch];
      } else if (fallbackLower && Object.prototype.hasOwnProperty.call(table, ch.toLowerCase())) {
        out += table[ch.toLowerCase()];
      } else {
        out += ch;
      }
    }
    return out;
  }

  function combineMarks(str, mark) {
    var out = '';
    var chars = Array.from(str);
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (ch === '\n' || ch === '\r' || ch === ' ') {
        out += ch;
      } else {
        out += ch + mark;
      }
    }
    return out;
  }

  var SMALL_CAPS = {
    a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
    j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
    s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ'
  };

  var SUPERSCRIPT = {
    a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ',
    j: 'ʲ', k: 'ᵏ', l: 'ˡ', m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', q: 'ᑫ', r: 'ʳ',
    s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ',
    A: 'ᴬ', B: 'ᴮ', C: 'ᶜ', D: 'ᴰ', E: 'ᴱ', F: 'ᶠ', G: 'ᴳ', H: 'ᴴ', I: 'ᴵ',
    J: 'ᴶ', K: 'ᴷ', L: 'ᴸ', M: 'ᴹ', N: 'ᴺ', O: 'ᴼ', P: 'ᴾ', Q: 'ᑫ', R: 'ᴿ',
    S: 'ˢ', T: 'ᵀ', U: 'ᵁ', V: 'ⱽ', W: 'ᵂ', X: 'ˣ', Y: 'ʸ', Z: 'ᶻ',
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶',
    '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾'
  };

  var SUBSCRIPT = {
    a: 'ₐ', b: 'ᵦ', c: '𝒸', d: '𝒹', e: 'ₑ', f: '𝒻', g: '₉', h: 'ₕ', i: 'ᵢ',
    j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', q: 'ᵩ', r: 'ᵣ',
    s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', w: '𝓌', x: 'ₓ', y: 'ᵧ', z: '𝓏',
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆',
    '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎'
  };

  var FLIP_TABLE = {
    a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ',
    j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ',
    s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z',
    A: '∀', B: '𐐒', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'Ⅎ', G: 'פ', H: 'H', I: 'I',
    J: 'ſ', K: 'ʞ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', Q: 'Ό', R: 'ᴚ',
    S: 'S', T: '┴', U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z',
    '1': 'Ɩ', '2': 'ᄅ', '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ', '6': '9', '7': 'ㄥ',
    '8': '8', '9': '6', '0': '0', '.': '˙', ',': '\'', '\'': ',', '"': '„',
    '!': '¡', '?': '¿', '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{',
    '<': '>', '>': '<', '&': '⅋', '_': '‾'
  };

  var BUBBLE_DIGITS = {
    '0': '⓪', '1': '①', '2': '②', '3': '③', '4': '④',
    '5': '⑤', '6': '⑥', '7': '⑦', '8': '⑧', '9': '⑨'
  };

  var DARK_BUBBLE_DIGITS = {
    '0': '⓿', '1': '❶', '2': '❷', '3': '❸', '4': '❹',
    '5': '❺', '6': '❻', '7': '❼', '8': '❽', '9': '❾'
  };

  var PAREN_DIGITS = {
    '1': '⑴', '2': '⑵', '3': '⑶', '4': '⑷', '5': '⑸',
    '6': '⑹', '7': '⑺', '8': '⑻', '9': '⑼'
  };

  var ZALGO_UP = ['\u030d', '\u030e', '\u0304', '\u0305', '\u033f', '\u0311', '\u0306', '\u0310', '\u0352', '\u0357', '\u0351', '\u0307', '\u0308', '\u030a', '\u0342', '\u0343', '\u0344', '\u034a', '\u034b', '\u034c', '\u0303', '\u0302', '\u030c', '\u0350', '\u0300', '\u0301', '\u030b', '\u030f', '\u0312', '\u0313', '\u0314', '\u033d', '\u0309'];
  var ZALGO_MID = ['\u0315', '\u031b', '\u0340', '\u0341', '\u0358', '\u0321', '\u0322', '\u0327', '\u0328', '\u0334', '\u0335', '\u0336', '\u034f', '\u035c', '\u035d', '\u035e', '\u035f', '\u0360', '\u0362', '\u0338', '\u0337'];
  var ZALGO_DOWN = ['\u0316', '\u0317', '\u0318', '\u0319', '\u031c', '\u031d', '\u031e', '\u031f', '\u0320', '\u0324', '\u0325', '\u0326', '\u0329', '\u032a', '\u032b', '\u032c', '\u032d', '\u032e', '\u032f', '\u0330', '\u0331', '\u0332', '\u0333', '\u0339', '\u033a', '\u033b', '\u033c', '\u0345', '\u0347', '\u0348', '\u0349', '\u034d', '\u034e', '\u0353', '\u0354', '\u0355', '\u0356', '\u0359', '\u035a'];

  function zalgoTransform(str, intensity) {
    var level = Math.max(1, Math.min(5, Number(intensity) || 2));
    var chars = Array.from(str);
    var out = '';
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      out += ch;
      if (ch === ' ' || ch === '\n' || ch === '\r') continue;
      var seed = (ch.codePointAt(0) * 31 + i * 17 + level * 13) >>> 0;
      var pick = function (arr, offset) {
        seed = (seed * 1664525 + 1013904223 + offset) >>> 0;
        return arr[seed % arr.length];
      };
      for (var u = 0; u < level; u++) out += pick(ZALGO_UP, u + 1);
      if (level >= 2) out += pick(ZALGO_MID, 7);
      for (var d = 0; d < level; d++) out += pick(ZALGO_DOWN, d + 11);
    }
    return out;
  }

  function fullwidthTransform(str) {
    var out = '';
    var chars = Array.from(str);
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var code = ch.codePointAt(0);
      if (code === 32) {
        out += '\u3000';
      } else if (code >= 33 && code <= 126) {
        out += String.fromCodePoint(code + 0xFEE0);
      } else {
        out += ch;
      }
    }
    return out;
  }

  function spacedTransform(str, sep) {
    return str.split('\n').map(function (line) {
      return Array.from(line).join(sep || ' ');
    }).join('\n');
  }

  function boldSans(str) {
    return mapRanges(str, { upper: 0x1D5D4, lower: 0x1D5EE, digit: 0x1D7EC });
  }
  function boldSerif(str) {
    return mapRanges(str, { upper: 0x1D400, lower: 0x1D41A, digit: 0x1D7CE });
  }
  function italicSans(str) {
    return mapRanges(str, { upper: 0x1D608, lower: 0x1D622 });
  }
  function italicSerif(str) {
    return mapRanges(str, { upper: 0x1D434, lower: 0x1D44E, exceptions: { h: 0x210E } });
  }
  function boldItalicSans(str) {
    return mapRanges(str, { upper: 0x1D63C, lower: 0x1D656 });
  }
  function boldItalicSerif(str) {
    return mapRanges(str, { upper: 0x1D468, lower: 0x1D482 });
  }
  function scriptCursive(str) {
    return mapRanges(str, {
      upper: 0x1D49C,
      lower: 0x1D4B6,
      exceptions: {
        B: 0x212C, E: 0x2130, F: 0x2131, H: 0x210B, I: 0x2110, L: 0x2112,
        M: 0x2133, R: 0x211B, e: 0x212F, g: 0x210A, o: 0x2134
      }
    });
  }
  function boldScript(str) {
    return mapRanges(str, { upper: 0x1D4D0, lower: 0x1D4EA });
  }
  function frakturGothic(str) {
    return mapRanges(str, {
      upper: 0x1D504,
      lower: 0x1D51E,
      exceptions: { C: 0x212D, H: 0x210C, I: 0x2111, R: 0x211C, Z: 0x2128 }
    });
  }
  function boldFraktur(str) {
    return mapRanges(str, { upper: 0x1D56C, lower: 0x1D586 });
  }
  function doubleStruck(str) {
    return mapRanges(str, {
      upper: 0x1D538,
      lower: 0x1D552,
      digit: 0x1D7D8,
      exceptions: { C: 0x2102, H: 0x210D, N: 0x2115, P: 0x2119, Q: 0x211A, R: 0x211D, Z: 0x2124 }
    });
  }
  function cleanSans(str) {
    return mapRanges(str, { upper: 0x1D5A0, lower: 0x1D5BA, digit: 0x1D7E2 });
  }
  function monospace(str) {
    return mapRanges(str, { upper: 0x1D670, lower: 0x1D68A, digit: 0x1D7F6 });
  }
  function smallCaps(str) {
    return mapTable(str, SMALL_CAPS, false);
  }
  function bubbleCircled(str) {
    return mapRanges(str, { upper: 0x24B6, lower: 0x24D0, map: BUBBLE_DIGITS });
  }
  function darkBubble(str) {
    return mapRanges(str.toUpperCase(), { upper: 0x1F150, map: DARK_BUBBLE_DIGITS });
  }
  function squaredOutline(str) {
    return mapRanges(str.toUpperCase(), { upper: 0x1F130 });
  }
  function darkSquared(str) {
    return mapRanges(str.toUpperCase(), { upper: 0x1F170, suffix: '\uFE0E' });
  }
  function parenthesized(str) {
    return mapRanges(str, { upper: 0x1F110, lower: 0x249C, map: PAREN_DIGITS });
  }
  function regionalIndicator(str) {
    var out = [];
    var chars = Array.from(str.toUpperCase());
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var code = ch.codePointAt(0);
      if (code >= 65 && code <= 90) {
        out.push(String.fromCodePoint(0x1F1E6 + (code - 65)));
      } else {
        out.push(ch);
      }
    }
    return out.join('\u200B');
  }
  function upsideDown(str) {
    return str.split('\n').map(function (line) {
      return Array.from(line).reverse().map(function (ch) {
        return Object.prototype.hasOwnProperty.call(FLIP_TABLE, ch) ? FLIP_TABLE[ch] : ch;
      }).join('');
    }).join('\n');
  }
  function mirrorReverse(str) {
    return str.split('\n').map(function (line) {
      return Array.from(line).reverse().join('');
    }).join('\n');
  }

  // 42 Complete Surrogate-Safe Unicode Styles
  var STYLES = [
    { id: 'bold-sans', name: 'Bold Sans', cat: 'bold', code: 'U+1D5D4', slug: 'bold-text-generator', fn: boldSans },
    { id: 'bold-serif', name: 'Bold Serif', cat: 'bold', code: 'U+1D400', slug: 'bold-serif-font-generator', fn: boldSerif },
    { id: 'italic-sans', name: 'Italic Sans', cat: 'bold', code: 'U+1D608', slug: 'italic-text-generator', fn: italicSans },
    { id: 'italic-serif', name: 'Italic Serif', cat: 'bold', code: 'U+1D434', slug: 'italic-serif-font-generator', fn: italicSerif },
    { id: 'bold-italic-sans', name: 'Bold Italic Sans', cat: 'bold', code: 'U+1D63C', slug: 'bold-italic-text-generator', fn: boldItalicSans },
    { id: 'bold-italic-serif', name: 'Bold Italic Serif', cat: 'bold', code: 'U+1D468', slug: 'bold-italic-serif-generator', fn: boldItalicSerif },
    { id: 'cursive', name: 'Script / Cursive', cat: 'cursive', code: 'U+1D49C', slug: 'cursive-font-generator', fn: scriptCursive },
    { id: 'bold-cursive', name: 'Bold Script', cat: 'cursive', code: 'U+1D4D0', slug: 'bold-cursive-font-generator', fn: boldScript },
    { id: 'gothic', name: 'Fraktur / Gothic', cat: 'gothic', code: 'U+1D504', slug: 'gothic-text-generator', fn: frakturGothic },
    { id: 'bold-gothic', name: 'Bold Fraktur', cat: 'gothic', code: 'U+1D56C', slug: 'bold-gothic-font-generator', fn: boldFraktur },
    { id: 'double-struck', name: 'Double-Struck', cat: 'tech', code: 'U+1D538', slug: 'double-struck-font-generator', fn: doubleStruck },
    { id: 'clean-sans', name: 'Clean Studio Sans', cat: 'bold', code: 'U+1D5A0', slug: 'sans-serif-font-generator', fn: cleanSans },
    { id: 'monospace', name: 'Monospace', cat: 'tech', code: 'U+1D670', slug: 'monospace-text-generator', fn: monospace },
    { id: 'small-caps', name: 'Small Caps', cat: 'bold', code: 'U+1D00', slug: 'small-caps-generator', fn: smallCaps },
    { id: 'bubble', name: 'Bubble / Circled', cat: 'framed', code: 'U+24B6', slug: 'bubble-text-generator', fn: bubbleCircled },
    { id: 'dark-bubble', name: 'Dark Bubble', cat: 'framed', code: 'U+1F150', slug: 'dark-bubble-text-generator', fn: darkBubble },
    { id: 'squared', name: 'Squared Outline', cat: 'tech', code: 'U+1F130', slug: 'squared-text-generator', fn: squaredOutline },
    { id: 'dark-squared', name: 'Dark Squared', cat: 'tech', code: 'U+1F170', slug: 'dark-squared-text-generator', fn: darkSquared },
    { id: 'parenthesized', name: 'Parenthesized', cat: 'framed', code: 'U+249C', slug: 'parenthesized-text-generator', fn: parenthesized },
    { id: 'vaporwave', name: 'Fullwidth Vaporwave', cat: 'gothic', code: 'U+FF01', slug: 'vaporwave-text-generator', fn: fullwidthTransform },
    { id: 'upside-down', name: 'Upside Down', cat: 'gothic', code: 'FLIP', slug: 'upside-down-text-generator', fn: upsideDown },
    { id: 'mirror', name: 'Mirror / Reverse', cat: 'tech', code: 'REV', slug: 'mirror-reverse-text-generator', fn: mirrorReverse },
    { id: 'superscript', name: 'Tiny Superscript', cat: 'tech', code: 'U+1D43', slug: 'tiny-superscript-text-generator', fn: function (s) { return mapTable(s, SUPERSCRIPT, false); } },
    { id: 'subscript', name: 'Tiny Subscript', cat: 'tech', code: 'U+2080', slug: 'tiny-subscript-text-generator', fn: function (s) { return mapTable(s, SUBSCRIPT, true); } },
    { id: 'strikethrough', name: 'Strikethrough', cat: 'bold', code: 'U+0336', slug: 'strikethrough-text-generator', fn: function (s) { return combineMarks(s, '\u0336'); } },
    { id: 'slash-through', name: 'Slash-Through', cat: 'gothic', code: 'U+0338', slug: 'slash-through-text-generator', fn: function (s) { return combineMarks(s, '\u0338'); } },
    { id: 'underline', name: 'Underline', cat: 'bold', code: 'U+0332', slug: 'underline-text-generator', fn: function (s) { return combineMarks(s, '\u0332'); } },
    { id: 'double-underline', name: 'Double Underline', cat: 'bold', code: 'U+0333', slug: 'double-underline-text-generator', fn: function (s) { return combineMarks(s, '\u0333'); } },
    { id: 'overline', name: 'Overline', cat: 'tech', code: 'U+0305', slug: 'overline-text-generator', fn: function (s) { return combineMarks(s, '\u0305'); } },
    { id: 'spaced', name: 'Spaced Aesthetic', cat: 'framed', code: 'TRACK', slug: 'spaced-aesthetic-text-generator', fn: function (s) { return spacedTransform(s, ' '); } },
    { id: 'editorial-caps', name: 'Editorial Caps', cat: 'bold', code: 'EDIT', slug: 'editorial-caps-generator', fn: function (s) { return spacedTransform(smallCaps(s), '\u2009'); } },
    { id: 'typewriter', name: 'Typewriter Frame', cat: 'tech', code: 'TTY', slug: 'typewriter-text-generator', fn: function (s) { return '[ ' + monospace(s) + ' ]'; } },
    { id: 'regional', name: 'Regional Indicator', cat: 'tech', code: 'U+1F1E6', slug: 'regional-indicator-text-generator', fn: regionalIndicator },
    { id: 'zalgo', name: 'Glitch / Zalgo', cat: 'gothic', code: 'DIAC', slug: 'zalgo-glitch-text-generator', hasSlider: true, fn: zalgoTransform },
    { id: 'sparkle', name: 'Sparkle Framed', cat: 'framed', code: '✦', slug: 'sparkle-text-generator', fn: function (s) { return '✦ ' + boldSerif(s) + ' ✦'; } },
    { id: 'brackets', name: 'Brackets Framed', cat: 'framed', code: '【】', slug: 'aesthetic-brackets-text-generator', fn: function (s) { return '【 ' + boldSans(s) + ' 】'; } },
    { id: 'jp-quotes', name: 'Corner Quotes', cat: 'framed', code: '「」', slug: 'japanese-quotes-text-generator', fn: function (s) { return '「 ' + smallCaps(s) + ' 」'; } },
    { id: 'crown', name: 'Crown Luxe', cat: 'framed', code: '♛', slug: 'crown-text-generator', fn: function (s) { return '♛ ' + boldSerif(s) + ' ♛'; } },
    { id: 'minimal-divider', name: 'Minimal Divider', cat: 'framed', code: '━━', slug: 'minimal-divider-text-generator', fn: function (s) { return '━━ ' + smallCaps(s) + ' ━━'; } },
    { id: 'coquette', name: 'Coquette Ribbon', cat: 'cursive', code: '୨୧', slug: 'coquette-ribbon-text-generator', fn: function (s) { return '୨୧ ' + italicSerif(s) + ' ୨୧'; } },
    { id: 'y2k-star', name: 'Y2K Starburst', cat: 'gothic', code: '✩°｡⋆', slug: 'y2k-starburst-text-generator', fn: function (s) { return '⋆｡°✩ ' + boldItalicSans(s) + ' ✩°｡⋆'; } },
    { id: 'cyber-term', name: 'Cyber Terminal', cat: 'tech', code: '//_', slug: 'cyber-terminal-text-generator', fn: function (s) { return '// ' + monospace(s.toUpperCase()) + ' _'; } },
    { id: 'invisible-pad', name: 'Zero-Width Guard', cat: 'invisible', code: 'U+200B', slug: 'zero-width-space-generator', fn: function (s) { return Array.from(s).join('\u200B'); } },
    { id: 'ig-linebreak', name: 'IG Clean Line Break', cat: 'invisible', code: 'U+2800', slug: 'instagram-line-break-generator', fn: function (s) { return s.replace(/\n+/g, '\n\u2800\n'); } }
  ];

  var INVISIBLE_CHARS = [
    { id: 'hangul', char: '\u3164', code: 'U+3164', name: 'Hangul Filler', desc: 'Best for TikTok, Discord & IG blank display names' },
    { id: 'braille', char: '\u2800', code: 'U+2800', name: 'Braille Pattern Blank', desc: 'Best for invisible Instagram bio line breaks & centering' },
    { id: 'zwsp', char: '\u200B', code: 'U+200B', name: 'Zero-Width Space', desc: 'Zero-width separator to prevent auto-linking & flag merges' },
    { id: 'nbsp', char: '\u00A0', code: 'U+00A0', name: 'Non-Breaking Space', desc: 'Preserves leading indents & prevents awkward line wraps' }
  ];

  var SYMBOLS_DATA = {
    stars: {
      label: 'Stars & Sparkles',
      wide: false,
      items: ['✦', '✧', '⋆', '✩', '⊹', '˚', '✶', '✷', '✸', '✹', '✺', '✻', '✼', '✽', '✾', '✿', '❀', '❁', '❂', '❃', '❄', '❅', '❆', '❇', '❈', '❉', '❊', '❋', '⭑', '⭒', '★', '☆']
    },
    arrows: {
      label: 'Arrows & Pointers',
      wide: false,
      items: ['↗', '→', '↳', '⟶', '➔', '➜', '➝', '➞', '➟', '➠', '➡', '➢', '➣', '➤', '➥', '➦', '➧', '➨', '➩', '➪', '➫', '➬', '➭', '➮', '➯', '↪', '⇢', '╰┈➤']
    },
    aesthetic: {
      label: 'Aesthetic & Y2K',
      wide: false,
      items: ['♡', '❥', '❦', '❧', 'ღ', '♛', '♕', '♚', '♔', '❖', '◇', '◆', '◈', '◉', '○', '◎', '●', '◐', '◑', '☾', '☽', '☀', '☁', '⚡', '♾', '⌘', '⌥', '†', '‡', '§', '୨୧', '🫧']
    },
    dividers: {
      label: 'Dividers & Borders',
      wide: true,
      items: [
        '─── ･ ｡ﾟ☆: *.☽ .* :☆ﾟ. ───',
        '━━━━━━ ◦ ❖ ◦ ━━━━━━',
        '⋆｡°✩ ──────────── ✩°｡⋆',
        '· · ─────── ·𖥸· ─────── · ·',
        '✧･ﾟ: *✧･ﾟ:* *:･ﾟ✧*:･ﾟ✧',
        '⎯⎯⎯⎯⎯ ✦ ⎯⎯⎯⎯⎯',
        '── ⋆⋅☆⋅⋆ ──',
        '୨୧ ────────── ୨୧',
        '╔═══*.·:·.☽✧ ✦ ✧☾.·:·.*═══╗',
        '╚═══*.·:·.☽✧ ✦ ✧☾.·:·.*═══╝',
        '︵‿︵‿୨♡୧‿︵‿︵',
        '•·················•·················•',
        '══✿══╡°˖✧✿✧˖°╞══✿══',
        '╰── ⋅ ⋅ ── ✩ ── ⋅ ⋅ ──╯',
        '━━━━━━ ✦ ━━━━━━',
        '｡･:*:･ﾟ★,｡･:*:･ﾟ☆',
        '░▒▓█ ✦ █▓▒░',
        '─── ❖ ── ✦ ── ❖ ───',
        '• ₊°✧* ੈ‧₊˚ ✧* ੈ‧₊˚ •',
        '━━━ ◦ ☾ ◦ ━━━'
      ]
    },
    kaomoji: {
      label: 'Minimalist Kaomoji',
      wide: true,
      items: [
        '( ˘ ³˘)♥', '(˶˃ ᵕ ˂˶)', '( ˶ˆ ᗜ ˆ˵ )', '¯\\_(ツ)_/¯',
        '(ノ°▽°)ノ', '(づ｡◕‿‿◕｡)づ', 'ʕ•ᴥ•ʔ', '(´｡• ᵕ •｡`)',
        '(¬‿¬ )', 'ヾ(•ω•`)o', '(⌐■_■)', '✧( •⌄• )✧',
        '(；′⌒`)', '(╥﹏╥)', '(๑•̀ㅂ•́)و✧', 'ヽ(>∀<☆)ノ',
        '( ◡‿◡ *)', 'ฅ^•ﻌ•^ฅ', '( ˙꒳​˙ )', '(*ᴗ͈ˬᴗ͈)ꕤ*.ﾟ',
        '(っ˘ω˘ς )', '٩(ˊᗜˋ*)و', '( ˘▽˘)っ♨', '♡(˃͈ દ ˂͈ ༶ )'
      ]
    }
  };

  var SAFE_ZONE_PRESETS = {
    tiktok: {
      label: 'TikTok 9:16',
      topCss: '78px',
      rightCss: '58px',
      bottomCss: '158px',
      topLabel: 'TOP 130px · NAV & SEARCH',
      rightLabel: 'RIGHT 120px · RAIL',
      bottomLabel: 'BOTTOM 340px · CAPTION & NAV',
      safeLabel: '✓ SAFE · 960×1450px'
    },
    reels: {
      label: 'IG Reels',
      topCss: '92px',
      rightCss: '58px',
      bottomCss: '182px',
      topLabel: 'TOP 220px · CAMERA & REELS',
      rightLabel: 'RIGHT 120px · ACTIONS',
      bottomLabel: 'BOTTOM 420px · BIO & AUDIO',
      safeLabel: '✓ SAFE · 960×1280px'
    },
    shorts: {
      label: 'YT Shorts',
      topCss: '84px',
      rightCss: '64px',
      bottomCss: '168px',
      topLabel: 'TOP 180px · SEARCH & MENU',
      rightLabel: 'RIGHT 135px · ACTIONS',
      bottomLabel: 'BOTTOM 380px · CHANNEL & SUB',
      safeLabel: '✓ SAFE · 945×1360px'
    }
  };

  function transformText(styleId, text, opts) {
    var st = STYLES.find(function (s) { return s.id === styleId; }) || STYLES[0];
    return st.fn(text || '', opts && opts.zalgoLevel);
  }

  // =========================================================================
  // AI Hidden Watermark & Invisible Character Detector + Cleaner Engine
  // =========================================================================
  var HIDDEN_CHAR_DEFS = {
    0x200B: { code: 'U+200B', short: 'ZWSP', name: 'Zero-Width Space', kind: 'invisible', replace: '' },
    0x200C: { code: 'U+200C', short: 'ZWNJ', name: 'Zero-Width Non-Joiner', kind: 'invisible', replace: '' },
    0x200D: { code: 'U+200D', short: 'ZWJ', name: 'Zero-Width Joiner', kind: 'invisible', replace: '' },
    0xFEFF: { code: 'U+FEFF', short: 'BOM', name: 'Byte Order Mark', kind: 'invisible', replace: '' },
    0x2060: { code: 'U+2060', short: 'WJ', name: 'Word Joiner', kind: 'invisible', replace: '' },
    0x00AD: { code: 'U+00AD', short: 'SHY', name: 'Soft Hyphen', kind: 'invisible', replace: '' },
    0x034F: { code: 'U+034F', short: 'CGJ', name: 'Combining Grapheme Joiner', kind: 'invisible', replace: '' },
    0x180E: { code: 'U+180E', short: 'MVS', name: 'Mongolian Vowel Sep', kind: 'invisible', replace: '' },
    0x200E: { code: 'U+200E', short: 'LRM', name: 'Left-to-Right Mark', kind: 'invisible', replace: '' },
    0x200F: { code: 'U+200F', short: 'RLM', name: 'Right-to-Left Mark', kind: 'invisible', replace: '' },
    0x2061: { code: 'U+2061', short: 'FA', name: 'Function Application', kind: 'invisible', replace: '' },
    0x2062: { code: 'U+2062', short: 'IT', name: 'Invisible Times', kind: 'invisible', replace: '' },
    0x2063: { code: 'U+2063', short: 'IS', name: 'Invisible Separator', kind: 'invisible', replace: '' },
    0x2064: { code: 'U+2064', short: 'IP', name: 'Invisible Plus', kind: 'invisible', replace: '' },
    0x202F: { code: 'U+202F', short: 'NNBSP', name: 'Narrow NBSP (ChatGPT)', kind: 'space', replace: ' ' },
    0x00A0: { code: 'U+00A0', short: 'NBSP', name: 'Non-Breaking Space', kind: 'space', replace: ' ' },
    0x3164: { code: 'U+3164', short: 'HANGUL', name: 'Hangul Filler', kind: 'space', replace: '' },
    0x2800: { code: 'U+2800', short: 'BRAILLE', name: 'Braille Blank', kind: 'space', replace: ' ' },
    0x2000: { code: 'U+2000', short: 'ENQUAD', name: 'En Quad Space', kind: 'space', replace: ' ' },
    0x2001: { code: 'U+2001', short: 'EMQUAD', name: 'Em Quad Space', kind: 'space', replace: ' ' },
    0x2002: { code: 'U+2002', short: 'ENSP', name: 'En Space', kind: 'space', replace: ' ' },
    0x2003: { code: 'U+2003', short: 'EMSP', name: 'Em Space', kind: 'space', replace: ' ' },
    0x2004: { code: 'U+2004', short: '3/EM', name: 'Three-Per-Em Space', kind: 'space', replace: ' ' },
    0x2005: { code: 'U+2005', short: '4/EM', name: 'Four-Per-Em Space', kind: 'space', replace: ' ' },
    0x2006: { code: 'U+2006', short: '6/EM', name: 'Six-Per-Em Space', kind: 'space', replace: ' ' },
    0x2007: { code: 'U+2007', short: 'FIGSP', name: 'Figure Space', kind: 'space', replace: ' ' },
    0x2008: { code: 'U+2008', short: 'PUNCSP', name: 'Punctuation Space', kind: 'space', replace: ' ' },
    0x2009: { code: 'U+2009', short: 'THINSP', name: 'Thin Space', kind: 'space', replace: ' ' },
    0x200A: { code: 'U+200A', short: 'HAIRSP', name: 'Hair Space', kind: 'space', replace: ' ' },
    0x3000: { code: 'U+3000', short: 'IDEO', name: 'Ideographic Space', kind: 'space', replace: ' ' },
    0x201C: { code: 'U+201C', short: '“', name: 'Left Curly Quote', kind: 'punct', replace: '"' },
    0x201D: { code: 'U+201D', short: '”', name: 'Right Curly Quote', kind: 'punct', replace: '"' },
    0x2018: { code: 'U+2018', short: '‘', name: 'Left Single Quote', kind: 'punct', replace: '\'' },
    0x2019: { code: 'U+2019', short: '’', name: 'Right Single Quote', kind: 'punct', replace: '\'' },
    0x2014: { code: 'U+2014', short: '—', name: 'Em-Dash', kind: 'punct', replace: ' - ' },
    0x2013: { code: 'U+2013', short: '–', name: 'En-Dash', kind: 'punct', replace: '-' },
    0x2026: { code: 'U+2026', short: '…', name: 'Ellipsis', kind: 'punct', replace: '...' }
  };

  var AI_WATERMARK_SAMPLE =
    '\uFEFF\u201CModern AI tools\u201D often inject subtle\u202Funicode\u202Fmarkers\u200B\u2014\u200Clike Narrow No-Break Spaces (U+202F), Zero-Width Spaces (U+200B), and curly\u00A0quotes\u2019.\n' +
    'Inspecting\u202Fyour\u2060copy\u200Dbefore\u202Fpublishing\u3164keeps\u2800posts\u202F100% clean.';

  function getHiddenCharInfo(cp) {
    if (Object.prototype.hasOwnProperty.call(HIDDEN_CHAR_DEFS, cp)) {
      return HIDDEN_CHAR_DEFS[cp];
    }
    if (cp >= 0xE0000 && cp <= 0xE007F) {
      var hex = cp.toString(16).toUpperCase();
      return {
        code: 'U+' + hex,
        short: 'TAG',
        name: 'Unicode Tag Watermark',
        kind: 'invisible',
        replace: ''
      };
    }
    return null;
  }

  function detectHiddenChars(text) {
    var str = String(text || '');
    var chars = Array.from(str);
    var counts = {};
    var order = [];
    var hits = [];
    var invisibleCount = 0;
    var spaceCount = 0;
    var punctCount = 0;

    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var cp = ch.codePointAt(0);
      var info = getHiddenCharInfo(cp);
      if (info) {
        if (!counts[info.code]) {
          counts[info.code] = {
            code: info.code,
            short: info.short,
            name: info.name,
            kind: info.kind,
            count: 0
          };
          order.push(info.code);
        }
        counts[info.code].count++;
        hits.push({ index: i, char: ch, codePoint: cp, info: info });
        if (info.kind === 'invisible') invisibleCount++;
        else if (info.kind === 'space') spaceCount++;
        else if (info.kind === 'punct') punctCount++;
      }
    }

    var summary = order.map(function (code) {
      return counts[code];
    }).sort(function (a, b) {
      return b.count - a.count;
    });

    return {
      total: hits.length,
      invisibleCount: invisibleCount,
      spaceCount: spaceCount,
      punctCount: punctCount,
      byCode: counts,
      summary: summary,
      hits: hits
    };
  }

  function cleanHiddenChars(text, opts) {
    var cfg = opts || {};
    var stripInvisible = cfg.stripInvisible !== false;
    var normalizeSpaces = cfg.normalizeSpaces !== false;
    var normalizePunct = cfg.normalizePunct !== false;
    var collapseSpaces = cfg.collapseSpaces !== false;

    var chars = Array.from(String(text || ''));
    var out = '';
    var removedInvisible = 0;
    var normalizedSpaces = 0;
    var normalizedPunct = 0;

    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var cp = ch.codePointAt(0);
      var info = getHiddenCharInfo(cp);
      if (!info) {
        out += ch;
        continue;
      }
      if (info.kind === 'invisible') {
        if (stripInvisible) {
          out += info.replace;
          removedInvisible++;
        } else {
          out += ch;
        }
      } else if (info.kind === 'space') {
        if (normalizeSpaces) {
          out += info.replace;
          normalizedSpaces++;
        } else {
          out += ch;
        }
      } else if (info.kind === 'punct') {
        if (normalizePunct) {
          if (cp === 0x2014) {
            var prevSpace = out.length > 0 && out[out.length - 1] === ' ';
            var nextCh = i + 1 < chars.length ? chars[i + 1] : '';
            var nextSpace = nextCh === ' ' || nextCh === '\n' || nextCh === '';
            out += (prevSpace ? '' : ' ') + '-' + (nextSpace ? '' : ' ');
          } else {
            out += info.replace;
          }
          normalizedPunct++;
        } else {
          out += ch;
        }
      } else {
        out += ch;
      }
    }

    if (collapseSpaces) {
      out = out.split('\n').map(function (line) {
        return line.replace(/ {2,}/g, ' ').replace(/ +$/g, '');
      }).join('\n');
    }

    return {
      text: out,
      removedInvisible: removedInvisible,
      normalizedSpaces: normalizedSpaces,
      normalizedPunct: normalizedPunct,
      totalFixed: removedInvisible + normalizedSpaces + normalizedPunct
    };
  }

  // =========================================================================
  // Instant Case & Format Transform Engine
  // =========================================================================
  function transformCase(text, mode) {
    var str = String(text || '');
    switch (mode) {
      case 'upper':
        return str.toUpperCase();
      case 'lower':
        return str.toLowerCase();
      case 'title':
        return str.toLowerCase().replace(/(^|[\s(\["“\/·—\-])([a-z\u00E0-\u00F6\u00F8-\u00FF])/g, function (m, p1, p2) {
          return p1 + p2.toUpperCase();
        });
      case 'sentence':
        return str.toLowerCase().replace(/(^|[.!?]\s+|\n+)([a-z\u00E0-\u00F6\u00F8-\u00FF])/g, function (m, p1, p2) {
          return p1 + p2.toUpperCase();
        });
      case 'alternating': {
        var idx = 0;
        return Array.from(str).map(function (ch) {
          if (/[a-zA-Z\u00C0-\u024F]/.test(ch)) {
            var res = (idx % 2 === 0) ? ch.toLowerCase() : ch.toUpperCase();
            idx++;
            return res;
          }
          return ch;
        }).join('');
      }
      case 'reverse':
        return str.split('\n').map(function (line) {
          return Array.from(line).reverse().join('');
        }).join('\n');
      case 'clean':
        return cleanHiddenChars(str, {
          stripInvisible: true,
          normalizeSpaces: true,
          normalizePunct: true,
          collapseSpaces: true
        }).text.trim();
      default:
        return str;
    }
  }

  // =========================================================================
  // Ray.so / Shots.so PNG Export Presets (Retina 2x Canvas 2D)
  // =========================================================================
  var PNG_BACKDROPS = [
    {
      id: 'obsidian-violet',
      name: 'Obsidian Violet',
      base: '#080614',
      swatch: 'linear-gradient(135deg, #8B5CF6 0%, #4F46E5 50%, #38BDF8 100%)',
      accent: '#A78BFA',
      blobs: [
        { x: 0.16, y: 0.18, r: 0.72, color: 'rgba(139, 92, 246, 0.72)' },
        { x: 0.86, y: 0.22, r: 0.65, color: 'rgba(56, 189, 248, 0.56)' },
        { x: 0.55, y: 0.88, r: 0.70, color: 'rgba(99, 102, 241, 0.54)' },
        { x: 0.12, y: 0.85, r: 0.52, color: 'rgba(236, 72, 153, 0.34)' }
      ]
    },
    {
      id: 'sunset-coral',
      name: 'Sunset Coral',
      base: '#1A0B16',
      swatch: 'linear-gradient(135deg, #FB7185 0%, #F97316 55%, #FBBF24 100%)',
      accent: '#FDA4AF',
      blobs: [
        { x: 0.18, y: 0.18, r: 0.74, color: 'rgba(244, 63, 94, 0.72)' },
        { x: 0.84, y: 0.28, r: 0.68, color: 'rgba(249, 115, 22, 0.64)' },
        { x: 0.58, y: 0.90, r: 0.65, color: 'rgba(251, 191, 36, 0.50)' },
        { x: 0.15, y: 0.82, r: 0.55, color: 'rgba(168, 85, 247, 0.42)' }
      ]
    },
    {
      id: 'arctic-cyan',
      name: 'Arctic Cyan',
      base: '#05111E',
      swatch: 'linear-gradient(135deg, #22D3EE 0%, #3B82F6 55%, #2DD4BF 100%)',
      accent: '#67E8F9',
      blobs: [
        { x: 0.16, y: 0.22, r: 0.72, color: 'rgba(34, 211, 238, 0.68)' },
        { x: 0.84, y: 0.20, r: 0.66, color: 'rgba(59, 130, 246, 0.66)' },
        { x: 0.32, y: 0.88, r: 0.65, color: 'rgba(45, 212, 191, 0.52)' },
        { x: 0.86, y: 0.84, r: 0.52, color: 'rgba(99, 102, 241, 0.44)' }
      ]
    },
    {
      id: 'emerald-noir',
      name: 'Emerald Noir',
      base: '#04120E',
      swatch: 'linear-gradient(135deg, #10B981 0%, #0D9488 52%, #34D399 100%)',
      accent: '#6EE7B7',
      blobs: [
        { x: 0.18, y: 0.20, r: 0.70, color: 'rgba(16, 185, 129, 0.66)' },
        { x: 0.84, y: 0.78, r: 0.68, color: 'rgba(20, 184, 166, 0.56)' },
        { x: 0.78, y: 0.16, r: 0.54, color: 'rgba(52, 211, 153, 0.38)' },
        { x: 0.18, y: 0.85, r: 0.52, color: 'rgba(14, 165, 233, 0.32)' }
      ]
    },
    {
      id: 'champagne-gold',
      name: 'Champagne Gold',
      base: '#120E08',
      swatch: 'linear-gradient(135deg, #F59E0B 0%, #FDE68A 50%, #B45309 100%)',
      accent: '#FDE68A',
      blobs: [
        { x: 0.20, y: 0.20, r: 0.70, color: 'rgba(245, 158, 11, 0.62)' },
        { x: 0.84, y: 0.24, r: 0.60, color: 'rgba(253, 230, 138, 0.42)' },
        { x: 0.62, y: 0.86, r: 0.66, color: 'rgba(217, 119, 6, 0.55)' },
        { x: 0.14, y: 0.84, r: 0.50, color: 'rgba(180, 83, 9, 0.44)' }
      ]
    },
    {
      id: 'pure-monochrome',
      name: 'Pure Monochrome',
      base: '#09090B',
      swatch: 'linear-gradient(135deg, #F4F4F5 0%, #71717A 52%, #18181B 100%)',
      accent: '#E4E4E7',
      blobs: [
        { x: 0.50, y: 0.14, r: 0.75, color: 'rgba(228, 228, 231, 0.24)' },
        { x: 0.18, y: 0.82, r: 0.62, color: 'rgba(113, 113, 122, 0.32)' },
        { x: 0.84, y: 0.76, r: 0.60, color: 'rgba(82, 82, 91, 0.38)' }
      ]
    }
  ];

  var PNG_ASPECTS = {
    og: { id: 'og', label: '1200×630', sub: 'X / OG Card', width: 1200, height: 630 },
    square: { id: 'square', label: '1080×1080', sub: 'Instagram Square', width: 1080, height: 1080 },
    story: { id: 'story', label: '1080×1920', sub: 'TikTok / Story', width: 1080, height: 1920 }
  };

  // Export for Node verification tests
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      STYLES: STYLES,
      transformText: transformText,
      INVISIBLE_CHARS: INVISIBLE_CHARS,
      SYMBOLS_DATA: SYMBOLS_DATA,
      HIDDEN_CHAR_DEFS: HIDDEN_CHAR_DEFS,
      AI_WATERMARK_SAMPLE: AI_WATERMARK_SAMPLE,
      detectHiddenChars: detectHiddenChars,
      cleanHiddenChars: cleanHiddenChars,
      transformCase: transformCase,
      PNG_BACKDROPS: PNG_BACKDROPS,
      PNG_ASPECTS: PNG_ASPECTS
    };
    return;
  }

  // =========================================================================
  // Browser Studio Runtime
  // =========================================================================
  document.addEventListener('DOMContentLoaded', function () {
    var cfg = window.QJ_PAGE_CONFIG || {};
    var STORAGE_THEME = 'qj_theme';
    var STORAGE_FAVS = 'qj_text_favs';
    var STORAGE_PHONE_THEME = 'qj_phone_theme';

    // 1. Theme Init (Dark Studio Default)
    var savedTheme = null;
    try { savedTheme = localStorage.getItem(STORAGE_THEME); } catch (e) {}
    var currentTheme = savedTheme === 'light' ? 'light' : 'dark';
    applyTheme(currentTheme);

    function applyTheme(t) {
      currentTheme = t;
      if (t === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      var sun = document.getElementById('iconSun');
      var moon = document.getElementById('iconMoon');
      if (sun && moon) {
        sun.style.display = t === 'light' ? 'none' : 'block';
        moon.style.display = t === 'light' ? 'block' : 'none';
      }
      try { localStorage.setItem(STORAGE_THEME, t); } catch (e) {}
    }

    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        applyTheme(currentTheme === 'light' ? 'dark' : 'light');
      });
    }

    // 2. State
    var favs = new Set();
    try {
      var rawFavs = JSON.parse(localStorage.getItem(STORAGE_FAVS) || '[]');
      if (Array.isArray(rawFavs)) rawFavs.forEach(function (id) { favs.add(id); });
    } catch (e) {}

    var savedPhoneTheme = null;
    try { savedPhoneTheme = localStorage.getItem(STORAGE_PHONE_THEME); } catch (e) {}

    var state = {
      text: cfg.defaultText || 'Craft a bio that stands out ✦',
      category: cfg.defaultCategory || 'all',
      deckQuery: '',
      previewStyleId: cfg.featuredStyle || 'bold-serif',
      platformTab: cfg.defaultTab || 'tiktok',
      phoneTheme: savedPhoneTheme === 'light' ? 'light' : 'dark',
      safeZoneOn: cfg.safeZoneDefault !== undefined ? Boolean(cfg.safeZoneDefault) : true,
      safeZonePreset: cfg.safeZonePreset || 'tiktok',
      zalgoLevel: 2,
      linkedinExpanded: false,
      symbolCat: cfg.defaultSymbolCat || 'stars',
      symbolAppendMode: false,
      coverUrl: null,
      pngBackdrop: 'obsidian-violet',
      pngAspect: 'og',
      pngChrome: 'frosted',
      pngStyleId: cfg.featuredStyle || 'bold-serif'
    };

    var RANDOM_VIBES = [
      { text: 'Founder · Building AI ✦', style: 'bold-sans' },
      { text: 'NYC Creative Director', style: 'editorial-caps' },
      { text: 'New drop live ↓', style: 'sparkle' },
      { text: 'minimal aesthetic', style: 'small-caps' },
      { text: 'designing at the edge of craft ↗', style: 'italic-serif' },
      { text: 'ship fast · stay obsidian', style: 'cyber-term' },
      { text: 'soft dreams & late nights', style: 'coquette' },
      { text: 'nocturne studio · vol. 04', style: 'gothic' },
      { text: 'after hours 2099', style: 'y2k-star' }
    ];

    // DOM Refs
    var inputEl = document.getElementById('studioInput');
    var deckEl = document.getElementById('fontDeck');
    var spotlightEl = document.getElementById('spotlightSlot');
    var deckSearchEl = document.getElementById('deckSearch');
    var toastEl = document.getElementById('studioToast');
    var toastMsgEl = document.getElementById('toastMsg');
    var toastTimer = null;

    function showToast(msg) {
      if (!toastEl || !toastMsgEl) return;
      toastMsgEl.textContent = msg;
      toastEl.classList.add('visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.classList.remove('visible');
      }, 1900);
    }

    function copyText(str, label) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(str).then(function () {
          showToast(label || 'Copied to clipboard ✓');
        }).catch(function () {
          fallbackCopy(str, label);
        });
      } else {
        fallbackCopy(str, label);
      }
    }

    function fallbackCopy(str, label) {
      var ta = document.createElement('textarea');
      ta.value = str;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      showToast(label || 'Copied to clipboard ✓');
    }

    function saveFavs() {
      try { localStorage.setItem(STORAGE_FAVS, JSON.stringify(Array.from(favs))); } catch (e) {}
      updateFavCount();
    }

    function updateFavCount() {
      var el = document.getElementById('favCountBadge');
      if (el) el.textContent = String(favs.size);
    }

    function escapeHtml(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    // 3. Gauges & Input Sync
    function updateGauges() {
      var txt = state.text;
      var len = Array.from(txt).length;
      var dockLen = document.getElementById('dockCharMeta');
      if (dockLen) dockLen.textContent = len + ' chars · ' + txt.length + ' UTF-16';

      var limits = [
        { id: 'gaugeTiktok', max: 80 },
        { id: 'gaugeIg', max: 150 },
        { id: 'gaugeX', max: 160 },
        { id: 'gaugeLinkedin', max: 210 }
      ];
      limits.forEach(function (g) {
        var box = document.getElementById(g.id);
        if (!box) return;
        var cnt = box.querySelector('.gauge-count');
        var fill = box.querySelector('.gauge-fill');
        var pct = Math.min(100, Math.round((len / g.max) * 100));
        if (cnt) cnt.textContent = len + '/' + g.max;
        if (fill) fill.style.width = pct + '%';
        box.classList.remove('warn', 'over');
        if (len > g.max) box.classList.add('over');
        else if (len >= Math.round(g.max * 0.82)) box.classList.add('warn');
      });

      // Live AI Watermark & Hidden Char alert in Input Dock
      updateDockHiddenAlert();
    }

    function updateDockHiddenAlert() {
      var alertBar = document.getElementById('dockHiddenAlert');
      var alertText = document.getElementById('dockHiddenAlertText');
      if (!alertBar || !alertText) return;
      var scan = detectHiddenChars(state.text);
      if (scan.total > 0) {
        var topParts = scan.summary.slice(0, 3).map(function (item) {
          return item.count + '× ' + item.code + ' ' + item.short;
        }).join(' · ');
        alertText.textContent = 'Detected ' + scan.total + ' AI/hidden char' + (scan.total === 1 ? '' : 's') + ': ' + topParts;
        alertBar.classList.add('visible');
      } else {
        alertBar.classList.remove('visible');
      }
    }

    function syncAllStudioViews() {
      updateGauges();
      renderSpotlight();
      renderDeck();
      updateMockup();
    }

    // 4. Spotlight + 44-Card Font Deck Render
    function renderSpotlight() {
      if (!spotlightEl || !cfg.featuredStyle) return;
      var st = STYLES.find(function (s) { return s.id === cfg.featuredStyle; });
      if (!st) return;
      var transformed = transformText(st.id, state.text, { zalgoLevel: state.zalgoLevel });
      spotlightEl.innerHTML =
        '<div class="spotlight-card" id="spotlightCard">' +
          '<div class="font-card-head">' +
            '<span class="spotlight-badge">✦ FEATURED STYLE · ' + escapeHtml(st.name) + ' (' + escapeHtml(st.code) + ')</span>' +
            '<div class="font-actions">' +
              '<button type="button" class="card-mini-btn ' + (state.previewStyleId === st.id ? 'active-preview' : '') + '" data-spot-preview>Preview ↗</button>' +
              '<button type="button" class="card-mini-btn card-mini-png" data-spot-png title="Export PNG Card">PNG</button>' +
              '<button type="button" class="card-mini-btn" data-spot-copy>Copy</button>' +
            '</div>' +
          '</div>' +
          '<div class="spotlight-output">' + escapeHtml(transformed || 'Start typing above...') + '</div>' +
        '</div>';

      var card = document.getElementById('spotlightCard');
      if (card) {
        card.addEventListener('click', function (e) {
          if (e.target.closest('[data-spot-preview]')) {
            e.stopPropagation();
            state.previewStyleId = st.id;
            updateMockup();
            renderDeck();
            renderSpotlight();
            showToast('Previewing ' + st.name + ' on iPhone ↗');
            return;
          }
          if (e.target.closest('[data-spot-png]')) {
            e.stopPropagation();
            openPngModal(st.id);
            return;
          }
          copyText(transformed, 'Copied ' + st.name + ' ✓');
          card.classList.add('copied-pulse');
          setTimeout(function () { card.classList.remove('copied-pulse'); }, 450);
        });
      }
    }

    function renderDeck() {
      if (!deckEl) return;
      var q = state.deckQuery.trim().toLowerCase();
      var list = STYLES.filter(function (st) {
        if (state.category === 'favorites' && !favs.has(st.id)) return false;
        if (state.category !== 'all' && state.category !== 'favorites' && st.cat !== state.category) return false;
        if (q && st.name.toLowerCase().indexOf(q) === -1 && st.code.toLowerCase().indexOf(q) === -1) return false;
        return true;
      });

      if (!list.length) {
        deckEl.innerHTML =
          '<div class="deck-empty">' +
            (state.category === 'favorites'
              ? 'No favorites starred yet — click <strong>★</strong> on any font card to pin it here.'
              : 'No styles match "' + escapeHtml(q) + '". Try clearing your filter.') +
          '</div>';
        return;
      }

      var frag = document.createDocumentFragment();
      list.forEach(function (st) {
        var transformed = transformText(st.id, state.text, { zalgoLevel: state.zalgoLevel });
        var isFav = favs.has(st.id);
        var isPrev = state.previewStyleId === st.id;

        var card = document.createElement('div');
        card.className = 'font-card' + (isPrev ? ' is-previewing' : '');
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', 'Copy ' + st.name);

        var sliderHtml = st.hasSlider
          ? '<div class="zalgo-controls">' +
              '<span>GLITCH LVL ' + state.zalgoLevel + '</span>' +
              '<input type="range" min="1" max="5" value="' + state.zalgoLevel + '" class="zalgo-slider" aria-label="Glitch intensity">' +
            '</div>'
          : '';

        card.innerHTML =
          '<div class="font-card-head">' +
            '<div class="font-meta">' +
              '<span class="font-name">' + escapeHtml(st.name) + '</span>' +
              '<span class="font-code">' + escapeHtml(st.code) + '</span>' +
            '</div>' +
            '<div class="font-actions">' +
              '<button type="button" class="card-mini-btn ' + (isPrev ? 'active-preview' : '') + '" data-action="preview" title="Preview inside iPhone mockup">Preview ↗</button>' +
              '<button type="button" class="card-mini-btn card-mini-png" data-action="png" title="Export Retina PNG Card">PNG</button>' +
              '<button type="button" class="card-mini-btn ' + (isFav ? 'is-fav' : '') + '" data-action="fav" title="Save to favorites">' + (isFav ? '★' : '☆') + '</button>' +
              '<button type="button" class="card-mini-btn" data-action="copy">Copy</button>' +
            '</div>' +
          '</div>' +
          '<div class="font-preview-text">' + escapeHtml(transformed || 'Type above to transform...') + '</div>' +
          sliderHtml;

        card.addEventListener('click', function (e) {
          if (e.target.closest('.zalgo-slider')) return;
          var btn = e.target.closest('[data-action]');
          if (btn) {
            e.stopPropagation();
            var act = btn.getAttribute('data-action');
            if (act === 'fav') {
              if (favs.has(st.id)) favs.delete(st.id);
              else favs.add(st.id);
              saveFavs();
              renderDeck();
              showToast(favs.has(st.id) ? 'Starred ' + st.name + ' ★' : 'Removed ' + st.name);
              return;
            }
            if (act === 'preview') {
              state.previewStyleId = st.id;
              updateMockup();
              renderDeck();
              renderSpotlight();
              showToast('Previewing ' + st.name + ' on iPhone ↗');
              return;
            }
            if (act === 'png') {
              openPngModal(st.id);
              return;
            }
          }
          // Copy action (card body or Copy button)
          var outStr = transformText(st.id, state.text, { zalgoLevel: state.zalgoLevel });
          copyText(outStr, 'Copied ' + st.name + ' ✓');
          card.classList.add('copied-pulse');
          var copyBtn = card.querySelector('[data-action="copy"]');
          if (copyBtn) {
            copyBtn.textContent = 'Copied ✓';
            copyBtn.classList.add('copied-state');
            setTimeout(function () {
              copyBtn.textContent = 'Copy';
              copyBtn.classList.remove('copied-state');
            }, 950);
          }
          setTimeout(function () { card.classList.remove('copied-pulse'); }, 450);
        });

        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            if (e.target === card) {
              e.preventDefault();
              card.click();
            }
          }
        });

        var slider = card.querySelector('.zalgo-slider');
        if (slider) {
          slider.addEventListener('input', function (e) {
            e.stopPropagation();
            state.zalgoLevel = Number(e.target.value);
            var previewEl = card.querySelector('.font-preview-text');
            var lbl = card.querySelector('.zalgo-controls span');
            if (lbl) lbl.textContent = 'GLITCH LVL ' + state.zalgoLevel;
            if (previewEl) previewEl.textContent = transformText('zalgo', state.text, { zalgoLevel: state.zalgoLevel });
            if (state.previewStyleId === 'zalgo') updateMockup();
            renderSpotlight();
          });
        }

        frag.appendChild(card);
      });

      deckEl.innerHTML = '';
      deckEl.appendChild(frag);
    }

    // 5. Realistic iPhone 16 Pro Live Mockup Update
    function updateMockup() {
      var st = STYLES.find(function (s) { return s.id === state.previewStyleId; }) || STYLES[0];
      var styled = transformText(st.id, state.text, { zalgoLevel: state.zalgoLevel }) || 'Craft a bio that stands out ✦';
      var firstLine = styled.split('\n')[0] || styled;

      var activeStyleLabel = document.getElementById('mockupActiveStyle');
      if (activeStyleLabel) activeStyleLabel.textContent = st.name;

      // TikTok
      var ttCenter = document.getElementById('ttCenterCaption');
      var ttCap = document.getElementById('ttBottomCaption');
      if (ttCenter) ttCenter.textContent = firstLine;
      if (ttCap) ttCap.textContent = styled;

      // Instagram
      var igName = document.getElementById('igDisplayName');
      var igBio = document.getElementById('igBioPreview');
      if (igName) igName.textContent = firstLine.slice(0, 42);
      if (igBio) igBio.textContent = styled;

      // X / Twitter
      var xName = document.getElementById('xDisplayName');
      var xBio = document.getElementById('xBioPreview');
      var xPost = document.getElementById('xPostPreview');
      if (xName) xName.textContent = firstLine.slice(0, 36);
      if (xBio) xBio.textContent = styled;
      if (xPost) xPost.textContent = styled;

      // LinkedIn 210-char "...see more" Fold Logic
      var liBody = document.getElementById('liPostPreview');
      var liStatus = document.getElementById('liFoldStatus');
      var chars = Array.from(styled);
      var foldLimit = 210;
      if (liStatus) {
        liStatus.textContent = chars.length > foldLimit
          ? 'FOLDS AT 210 (' + chars.length + ' chars)'
          : chars.length + '/210 ABOVE FOLD ✓';
      }
      if (liBody) {
        if (chars.length <= foldLimit) {
          liBody.textContent = styled;
        } else if (!state.linkedinExpanded) {
          var cut = chars.slice(0, foldLimit).join('');
          liBody.innerHTML = escapeHtml(cut) + ' <span class="li-seemore" id="liToggleMore">...see more</span>';
        } else {
          var head = chars.slice(0, foldLimit).join('');
          var tail = chars.slice(foldLimit).join('');
          liBody.innerHTML =
            escapeHtml(head) +
            '<div class="li-fold-line"><span>▼ 210-CHAR "...see more" FOLD LINE ▼</span></div>' +
            escapeHtml(tail) +
            ' <span class="li-seemore" id="liToggleMore">Show less</span>';
        }
        var toggle = document.getElementById('liToggleMore');
        if (toggle) {
          toggle.addEventListener('click', function () {
            state.linkedinExpanded = !state.linkedinExpanded;
            updateMockup();
          });
        }
      }

      // Active Platform Tab UI
      document.querySelectorAll('.mockup-tab').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-platform') === state.platformTab);
      });
      document.querySelectorAll('.screen-view').forEach(function (v) {
        v.classList.toggle('active', v.getAttribute('data-view') === state.platformTab);
      });
      document.querySelectorAll('.gauge-item').forEach(function (g) {
        g.classList.toggle('active', g.getAttribute('data-platform') === state.platformTab);
      });

      // Safe-zone extra controls visibility
      var szControls = document.getElementById('safeZoneControls');
      if (szControls) {
        szControls.style.display = state.platformTab === 'tiktok' ? 'flex' : 'none';
      }
      var szToggle = document.getElementById('toggleSafeZoneBtn');
      if (szToggle) {
        szToggle.style.display = state.platformTab === 'tiktok' ? 'inline-flex' : 'none';
      }
      applySafeZoneOverlay();
      applyPhoneTheme();
    }

    function applyPhoneTheme() {
      var screen = document.getElementById('iphoneScreen');
      var toggleBtn = document.getElementById('phoneThemeToggle');
      var isLight = state.phoneTheme === 'light';
      if (screen) {
        screen.classList.toggle('phone-light', isLight);
        screen.setAttribute('data-active-app', state.platformTab);
      }
      if (toggleBtn) {
        toggleBtn.classList.toggle('is-light', isLight);
        toggleBtn.innerHTML = isLight ? '<span aria-hidden="true">☀</span> Light' : '<span aria-hidden="true">☾</span> Dark';
        toggleBtn.setAttribute('aria-pressed', String(isLight));
        toggleBtn.setAttribute('title', isLight ? 'Switch iPhone preview to Dark Mode' : 'Switch iPhone preview to Light Mode');
      }
      try { localStorage.setItem(STORAGE_PHONE_THEME, state.phoneTheme); } catch (e) {}
    }

    var phoneThemeBtn = document.getElementById('phoneThemeToggle');
    if (phoneThemeBtn) {
      phoneThemeBtn.addEventListener('click', function () {
        state.phoneTheme = state.phoneTheme === 'light' ? 'dark' : 'light';
        applyPhoneTheme();
        showToast('iPhone preview → ' + (state.phoneTheme === 'light' ? 'Light Mode ☀' : 'Dark Mode ☾'));
      });
    }

    function applySafeZoneOverlay() {
      var overlay = document.getElementById('safeZoneOverlay');
      if (!overlay) return;
      var preset = SAFE_ZONE_PRESETS[state.safeZonePreset] || SAFE_ZONE_PRESETS.tiktok;
      overlay.classList.toggle('visible', state.safeZoneOn);
      overlay.style.setProperty('--sz-top', preset.topCss);
      overlay.style.setProperty('--sz-right', preset.rightCss);
      overlay.style.setProperty('--sz-bottom', preset.bottomCss);

      var t = overlay.querySelector('.sz-top');
      var r = overlay.querySelector('.sz-right');
      var b = overlay.querySelector('.sz-bottom');
      var s = overlay.querySelector('.sz-safe-label');
      if (t) t.textContent = preset.topLabel;
      if (r) r.textContent = preset.rightLabel;
      if (b) b.textContent = preset.bottomLabel;
      if (s) s.textContent = preset.safeLabel;

      var toggleBtn = document.getElementById('toggleSafeZoneBtn');
      if (toggleBtn) {
        toggleBtn.textContent = state.safeZoneOn ? 'Grid: ON' : 'Grid: OFF';
        toggleBtn.classList.toggle('active-preview', state.safeZoneOn);
      }

      document.querySelectorAll('.sz-ratio-btn').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-ratio') === state.safeZonePreset);
      });
    }

    // 6. Wire Input Dock & Controls
    if (inputEl) {
      inputEl.value = state.text;
      inputEl.addEventListener('input', function () {
        state.text = inputEl.value;
        updateGauges();
        renderSpotlight();
        renderDeck();
        updateMockup();
      });
    }

    document.querySelectorAll('.preset-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var val = chip.getAttribute('data-preset') || chip.textContent;
        state.text = val;
        if (inputEl) inputEl.value = val;
        updateGauges();
        renderSpotlight();
        renderDeck();
        updateMockup();
        showToast('Loaded preset into studio ✦');
      });
    });

    function randomizeAesthetic() {
      var pick = RANDOM_VIBES[Math.floor(Math.random() * RANDOM_VIBES.length)];
      state.previewStyleId = pick.style;
      if (!state.text.trim() || RANDOM_VIBES.some(function (v) { return v.text === state.text; }) || state.text === (cfg.defaultText || 'Craft a bio that stands out ✦')) {
        state.text = pick.text;
        if (inputEl) inputEl.value = pick.text;
      }
      updateGauges();
      renderSpotlight();
      renderDeck();
      updateMockup();
      var st = STYLES.find(function (s) { return s.id === pick.style; });
      showToast('Randomized → ' + (st ? st.name : 'Studio Style') + ' ✦');
    }

    var randBtn = document.getElementById('randomizeBtn');
    if (randBtn) randBtn.addEventListener('click', randomizeAesthetic);

    var clearBtn = document.getElementById('clearInputBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.text = '';
        if (inputEl) {
          inputEl.value = '';
          inputEl.focus();
        }
        updateGauges();
        renderSpotlight();
        renderDeck();
        updateMockup();
      });
    }

    var resetBtn = document.getElementById('resetInputBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.text = cfg.defaultText || 'Craft a bio that stands out ✦';
        if (inputEl) inputEl.value = state.text;
        updateGauges();
        renderSpotlight();
        renderDeck();
        updateMockup();
      });
    }

    // Category Filter Pills + AI Watermark Cleaner Studio Tab
    var cleanerPanelEl = document.getElementById('aiCleanerPanel');
    var deckSearchWrapEl = document.querySelector('.deck-search-wrap');

    function setStudioCategory(cat, opts) {
      state.category = cat;
      document.querySelectorAll('.cat-pill[data-cat]').forEach(function (p) {
        p.classList.toggle('active', p.getAttribute('data-cat') === cat);
      });
      var isCleaner = cat === 'cleaner';
      if (cleanerPanelEl) cleanerPanelEl.classList.toggle('active', isCleaner);
      if (deckEl) deckEl.style.display = isCleaner ? 'none' : '';
      if (deckSearchWrapEl) deckSearchWrapEl.style.display = isCleaner ? 'none' : '';
      if (isCleaner) {
        if (cleanerInputEl && !cleanerInputEl.value) {
          cleanerInputEl.value = detectHiddenChars(state.text).total > 0 ? state.text : AI_WATERMARK_SAMPLE;
        }
        renderCleanerInspector();
      } else {
        renderDeck();
        if (cat === 'invisible' && !(opts && opts.silent)) {
          var invSec = document.getElementById('invisibleStudio');
          if (invSec) invSec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }

    document.querySelectorAll('.cat-pill[data-cat]').forEach(function (pill) {
      pill.addEventListener('click', function () {
        setStudioCategory(pill.getAttribute('data-cat'));
      });
    });

    // Instant Case & Format Micro-Bar inside Input Dock
    document.querySelectorAll('[data-case-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-case-mode');
        if (!mode) return;
        var before = state.text;
        var next = transformCase(before, mode);
        state.text = next;
        if (inputEl) inputEl.value = next;
        syncAllStudioViews();
        var labels = {
          upper: 'UPPERCASE',
          lower: 'lowercase',
          title: 'Title Case',
          sentence: 'Sentence case',
          alternating: 'aLtErNaTiNg cAsE',
          reverse: 'Reversed text',
          clean: 'Cleaned hidden chars & spaces'
        };
        showToast((labels[mode] || mode) + ' applied ✓');
      });
    });

    // Dock Live Hidden-Char Alert actions
    var dockQuickCleanBtn = document.getElementById('dockHiddenCleanBtn');
    if (dockQuickCleanBtn) {
      dockQuickCleanBtn.addEventListener('click', function () {
        var cleaned = cleanHiddenChars(state.text, {
          stripInvisible: true,
          normalizeSpaces: true,
          normalizePunct: true,
          collapseSpaces: true
        });
        state.text = cleaned.text;
        if (inputEl) inputEl.value = cleaned.text;
        syncAllStudioViews();
        showToast('Stripped ' + cleaned.totalFixed + ' AI/hidden characters ✓');
      });
    }

    var dockInspectHiddenBtn = document.getElementById('dockHiddenInspectBtn');
    if (dockInspectHiddenBtn) {
      dockInspectHiddenBtn.addEventListener('click', function () {
        if (cleanerInputEl) cleanerInputEl.value = state.text;
        setStudioCategory('cleaner');
        if (cleanerPanelEl) cleanerPanelEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }

    // =========================================================================
    // 6B. AI Hidden Watermark & Invisible Character Cleaner Runtime
    // =========================================================================
    var cleanerInputEl = document.getElementById('cleanerInput');
    var cleanerBadgesEl = document.getElementById('cleanerBadges');
    var cleanerHighlightEl = document.getElementById('cleanerHighlightView');
    var cleanerSummaryEl = document.getElementById('cleanerStatusSummary');
    var cleanOptInvisibleEl = document.getElementById('cleanOptInvisible');
    var cleanOptSpacesEl = document.getElementById('cleanOptSpaces');
    var cleanOptPunctEl = document.getElementById('cleanOptPunct');
    var cleanerLastCleanText = '';

    function getCleanerOptions() {
      return {
        stripInvisible: cleanOptInvisibleEl ? cleanOptInvisibleEl.checked : true,
        normalizeSpaces: cleanOptSpacesEl ? cleanOptSpacesEl.checked : true,
        normalizePunct: cleanOptPunctEl ? cleanOptPunctEl.checked : true,
        collapseSpaces: true
      };
    }

    function renderCleanerInspector() {
      if (!cleanerInputEl) return;
      var raw = cleanerInputEl.value;
      var scan = detectHiddenChars(raw);
      var cleaned = cleanHiddenChars(raw, getCleanerOptions());
      cleanerLastCleanText = cleaned.text;

      // Update cleaner badge pill on category tab if present
      var tabBadge = document.getElementById('cleanerTabCount');
      if (tabBadge) {
        tabBadge.textContent = scan.total > 0 ? String(scan.total) : '✓';
      }

      if (cleanerSummaryEl) {
        if (!raw.length) {
          cleanerSummaryEl.className = 'cleaner-status-pill is-idle';
          cleanerSummaryEl.textContent = 'Paste ChatGPT, Claude, or copied web text above to scan';
        } else if (scan.total === 0) {
          cleanerSummaryEl.className = 'cleaner-status-pill is-clean';
          cleanerSummaryEl.textContent = '✓ 0 hidden watermarks or suspicious chars detected · 100% clean';
        } else {
          cleanerSummaryEl.className = 'cleaner-status-pill is-warn';
          cleanerSummaryEl.textContent =
            '⚠ Found ' + scan.total + ' flagged char' + (scan.total === 1 ? '' : 's') +
            ' (' + scan.invisibleCount + ' invisible · ' + scan.spaceCount + ' special spaces · ' + scan.punctCount + ' AI punctuation)';
        }
      }

      if (cleanerBadgesEl) {
        if (!scan.summary.length) {
          cleanerBadgesEl.innerHTML = '<span class="cleaner-badge-clean">✓ Clean Unicode · No U+202F, U+200B, BOM, or curly quotes found</span>';
        } else {
          cleanerBadgesEl.innerHTML = scan.summary.map(function (item) {
            return (
              '<span class="cleaner-code-badge kind-' + item.kind + '" title="' + escapeHtml(item.name) + '">' +
                '<strong>' + item.count + '×</strong> ' + escapeHtml(item.code) + ' ' + escapeHtml(item.name) +
              '</span>'
            );
          }).join('');
        }
      }

      if (cleanerHighlightEl) {
        if (!raw.length) {
          cleanerHighlightEl.innerHTML = '<span class="cleaner-empty-hint">Highlighted codepoint tags ([U+202F], [U+200B], [U+FEFF], [“], [—]) will appear here live…</span>';
        } else {
          var chars = Array.from(raw);
          var htmlParts = [];
          for (var i = 0; i < chars.length; i++) {
            var ch = chars[i];
            var cp = ch.codePointAt(0);
            var info = getHiddenCharInfo(cp);
            if (info) {
              var chipText = info.kind === 'punct'
                ? info.short + ' ' + info.code
                : info.code + ' ' + info.short;
              htmlParts.push(
                '<mark class="wc-token kind-' + info.kind + '" title="' + escapeHtml(info.name + ' (' + info.code + ')') + '">' +
                  escapeHtml(chipText) +
                '</mark>'
              );
            } else if (ch === '\n') {
              htmlParts.push('<br>');
            } else {
              htmlParts.push(escapeHtml(ch));
            }
          }
          cleanerHighlightEl.innerHTML = htmlParts.join('');
        }
      }
    }

    if (cleanerInputEl) {
      if (cfg.defaultCleanerText) {
        cleanerInputEl.value = cfg.defaultCleanerText;
      } else if (cfg.focusSection === 'cleaner') {
        cleanerInputEl.value = AI_WATERMARK_SAMPLE;
      }
      cleanerInputEl.addEventListener('input', renderCleanerInspector);
    }

    [cleanOptInvisibleEl, cleanOptSpacesEl, cleanOptPunctEl].forEach(function (el) {
      if (el) el.addEventListener('change', renderCleanerInspector);
    });

    var cleanerStripBtn = document.getElementById('cleanerStripBtn');
    if (cleanerStripBtn) {
      cleanerStripBtn.addEventListener('click', function () {
        if (!cleanerInputEl) return;
        var res = cleanHiddenChars(cleanerInputEl.value, getCleanerOptions());
        cleanerInputEl.value = res.text;
        renderCleanerInspector();
        if (res.totalFixed > 0) {
          showToast('Stripped & normalized ' + res.totalFixed + ' hidden/AI chars ✓');
        } else {
          showToast('Text is already 100% clean ✓');
        }
      });
    }

    var cleanerCopyBtn = document.getElementById('cleanerCopyCleanBtn');
    if (cleanerCopyBtn) {
      cleanerCopyBtn.addEventListener('click', function () {
        if (!cleanerInputEl) return;
        var res = cleanHiddenChars(cleanerInputEl.value, getCleanerOptions());
        copyText(res.text, res.totalFixed > 0 ? 'Copied clean text (' + res.totalFixed + ' chars fixed) ✓' : 'Copied clean text ✓');
      });
    }

    var cleanerSampleBtn = document.getElementById('cleanerSampleBtn');
    if (cleanerSampleBtn) {
      cleanerSampleBtn.addEventListener('click', function () {
        if (!cleanerInputEl) return;
        cleanerInputEl.value = AI_WATERMARK_SAMPLE;
        renderCleanerInspector();
        showToast('Loaded ChatGPT watermark sample ✦');
      });
    }

    var cleanerSendBtn = document.getElementById('cleanerSendToStudioBtn');
    if (cleanerSendBtn) {
      cleanerSendBtn.addEventListener('click', function () {
        if (!cleanerInputEl) return;
        var res = cleanHiddenChars(cleanerInputEl.value, getCleanerOptions());
        state.text = res.text;
        if (inputEl) inputEl.value = res.text;
        syncAllStudioViews();
        setStudioCategory('all');
        showToast('Sent clean text to Unicode Font Studio ↗');
      });
    }

    var cleanerClearBtn = document.getElementById('cleanerClearBtn');
    if (cleanerClearBtn) {
      cleanerClearBtn.addEventListener('click', function () {
        if (!cleanerInputEl) return;
        cleanerInputEl.value = '';
        cleanerInputEl.focus();
        renderCleanerInspector();
      });
    }

    // =========================================================================
    // 6C. Ray.so / Shots.so 1-Click Retina 2x PNG Card Exporter Modal
    // =========================================================================
    var pngBackdropModal = document.getElementById('pngModalBackdrop');
    var pngCanvas = document.getElementById('pngPreviewCanvas');
    var pngStyleSelect = document.getElementById('pngStyleSelect');
    var pngBackdropGrid = document.getElementById('pngBackdropGrid');
    var pngDimsMeta = document.getElementById('pngDimsMeta');

    function drawRoundedRect(ctx, x, y, w, h, r) {
      var rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }

    function wrapCanvasLines(ctx, text, maxWidth) {
      var paragraphs = String(text || '').split('\n');
      var lines = [];
      for (var p = 0; p < paragraphs.length; p++) {
        var para = paragraphs[p];
        if (!para.length) {
          lines.push('');
          continue;
        }
        var words = para.split(/( +)/);
        var current = '';
        for (var w = 0; w < words.length; w++) {
          var token = words[w];
          if (!token) continue;
          var candidate = current + token;
          if (ctx.measureText(candidate).width <= maxWidth) {
            current = candidate;
          } else {
            if (current.trim().length > 0) {
              lines.push(current.replace(/ +$/g, ''));
              current = token.replace(/^ +/g, '');
            } else {
              current = token;
            }
            // If single word still wider than maxWidth, break safely by Unicode codepoint
            while (current && ctx.measureText(current).width > maxWidth) {
              var cps = Array.from(current);
              var chunk = '';
              var splitIdx = 0;
              for (var c = 0; c < cps.length; c++) {
                var nextChunk = chunk + cps[c];
                if (c > 0 && ctx.measureText(nextChunk).width > maxWidth) {
                  break;
                }
                chunk = nextChunk;
                splitIdx = c + 1;
              }
              lines.push(chunk);
              current = cps.slice(splitIdx).join('');
            }
          }
        }
        if (current.length > 0) {
          lines.push(current.replace(/ +$/g, ''));
        }
      }
      return lines.length ? lines : [''];
    }

    function renderPngCardCanvas() {
      if (!pngCanvas) return;
      var ctx = pngCanvas.getContext('2d');
      if (!ctx) return;

      var aspect = PNG_ASPECTS[state.pngAspect] || PNG_ASPECTS.og;
      var backdrop = PNG_BACKDROPS.find(function (b) { return b.id === state.pngBackdrop; }) || PNG_BACKDROPS[0];
      var styleObj = STYLES.find(function (s) { return s.id === state.pngStyleId; }) || STYLES[0];
      var rawText = state.text && state.text.trim() ? state.text : 'Craft a bio that stands out ✦';
      var styledText = transformText(styleObj.id, rawText, { zalgoLevel: state.zalgoLevel });

      var SCALE = 2; // Retina 2x resolution
      var W = aspect.width;
      var H = aspect.height;
      pngCanvas.width = W * SCALE;
      pngCanvas.height = H * SCALE;
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

      // 1. Base Fill + Mesh Gradient Blobs
      ctx.fillStyle = backdrop.base;
      ctx.fillRect(0, 0, W, H);

      var diag = Math.hypot(W, H);
      backdrop.blobs.forEach(function (blob) {
        var gx = blob.x * W;
        var gy = blob.y * H;
        var gr = blob.r * diag * 0.56;
        var grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        grad.addColorStop(0, blob.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      });

      // Subtle architectural dot grid
      ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
      var dotStep = 34;
      for (var dy = 24; dy < H; dy += dotStep) {
        for (var dx = 24; dx < W; dx += dotStep) {
          ctx.fillRect(dx, dy, 1.5, 1.5);
        }
      }

      // Soft vignette
      var vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.25, W * 0.5, H * 0.5, diag * 0.65);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.36)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      var unicodeStack = '"Inter", "Apple Symbols", "Segoe UI Symbol", "Noto Sans Math", "Noto Sans Symbols 2", -apple-system, BlinkMacSystemFont, sans-serif';
      var monoStack = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
      var isStory = aspect.id === 'story';
      var isSquare = aspect.id === 'square';

      if (state.pngChrome === 'frosted') {
        // Frosted Glass Window Chrome (Ray.so × Shots.so)
        var padX = isStory ? 76 : (isSquare ? 88 : 92);
        var padY = isStory ? 280 : (isSquare ? 130 : 74);
        var cardX = padX;
        var cardY = padY;
        var cardW = W - padX * 2;
        var cardH = H - padY * 2;
        var cardR = 30;
        var headerH = 66;
        var footerH = 52;

        // Ambient shadow
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
        ctx.shadowBlur = 72;
        ctx.shadowOffsetY = 28;
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardR);
        ctx.fillStyle = 'rgba(11, 11, 17, 0.78)';
        ctx.fill();
        ctx.restore();

        // Subtle inner top gloss
        ctx.save();
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardR);
        ctx.clip();
        var topGloss = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
        topGloss.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
        topGloss.addColorStop(0.28, 'rgba(255, 255, 255, 0.015)');
        topGloss.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
        ctx.fillStyle = topGloss;
        ctx.fillRect(cardX, cardY, cardW, cardH);

        // Header divider
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardX, cardY + headerH);
        ctx.lineTo(cardX + cardW, cardY + headerH);
        ctx.stroke();
        ctx.restore();

        // Crisp luminous glass border
        drawRoundedRect(ctx, cardX + 0.75, cardY + 0.75, cardW - 1.5, cardH - 1.5, cardR);
        var borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
        borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.30)');
        borderGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
        borderGrad.addColorStop(1, 'rgba(255, 255, 255, 0.22)');
        ctx.strokeStyle = borderGrad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // macOS Traffic Light Dots
        var dotColors = ['#FF5F56', '#FFBD2E', '#27C93F'];
        for (var d = 0; d < 3; d++) {
          ctx.beginPath();
          ctx.arc(cardX + 34 + d * 24, cardY + headerH / 2, 7.2, 0, Math.PI * 2);
          ctx.fillStyle = dotColors[d];
          ctx.fill();
        }

        // Style Pill in Window Title Bar
        var badgeLabel = (styleObj.name + ' · ' + styleObj.code).toUpperCase();
        ctx.font = '600 14px ' + monoStack;
        var badgeTextW = ctx.measureText(badgeLabel).width;
        var pillW = badgeTextW + 26;
        var pillH = 28;
        var pillX = cardX + cardW - pillW - 24;
        var pillY = cardY + (headerH - pillH) / 2;
        drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 999);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = backdrop.accent;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeLabel, pillX + pillW / 2, pillY + pillH / 2 + 0.5);

        // Auto-fit Typography Inside Card Body
        var textAreaX = cardX + 56;
        var textAreaY = cardY + headerH + 30;
        var textMaxW = cardW - 112;
        var textMaxH = cardH - headerH - footerH - 56;

        var fontSize = isStory ? 74 : (isSquare ? 68 : 62);
        var minFont = 26;
        var lines = [];
        var lineHeight = 1.38;

        while (fontSize >= minFont) {
          ctx.font = '600 ' + fontSize + 'px ' + unicodeStack;
          lines = wrapCanvasLines(ctx, styledText, textMaxW);
          if (lines.length * fontSize * lineHeight <= textMaxH) break;
          fontSize -= 3;
        }

        var totalTextH = lines.length * fontSize * lineHeight;
        var startY = textAreaY + Math.max(0, (textMaxH - totalTextH) / 2) + fontSize * 0.55;

        ctx.fillStyle = '#F8FAFC';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 4;
        for (var li = 0; li < lines.length; li++) {
          ctx.fillText(lines[li], cardX + cardW / 2, startY + li * fontSize * lineHeight);
        }
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Footer Watermark Inside Card
        ctx.font = '500 13.5px ' + monoStack;
        ctx.fillStyle = 'rgba(248, 250, 252, 0.44)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('✦ QINGJIAO TEXT STUDIO', cardX + 30, cardY + cardH - footerH / 2);
        ctx.textAlign = 'right';
        ctx.fillText('text.qingjiaolab.com', cardX + cardW - 30, cardY + cardH - footerH / 2);
      } else {
        // Minimal Typographic Poster Chrome
        var m = isStory ? 64 : 52;
        var frameW = W - m * 2;
        var frameH = H - m * 2;

        drawRoundedRect(ctx, m, m, frameW, frameH, 22);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Top Editorial Masthead
        ctx.font = '600 14px ' + monoStack;
        ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('✦ QINGJIAO TEXT', m + 34, m + 42);

        ctx.fillStyle = backdrop.accent;
        ctx.textAlign = 'right';
        ctx.fillText((styleObj.name + ' · ' + styleObj.code).toUpperCase(), W - m - 34, m + 42);

        // Top subtle hairline
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(m + 34, m + 68);
        ctx.lineTo(W - m - 34, m + 68);
        ctx.stroke();

        // Oversized Centered Poster Typography
        var pMaxW = frameW - 120;
        var pMaxH = frameH - 220;
        var pFontSize = isStory ? 90 : (isSquare ? 84 : 76);
        var pMinFont = 28;
        var pLines = [];
        var pLineH = 1.32;

        while (pFontSize >= pMinFont) {
          ctx.font = '700 ' + pFontSize + 'px ' + unicodeStack;
          pLines = wrapCanvasLines(ctx, styledText, pMaxW);
          if (pLines.length * pFontSize * pLineH <= pMaxH) break;
          pFontSize -= 3;
        }

        var pTotalH = pLines.length * pFontSize * pLineH;
        var pStartY = m + 96 + Math.max(0, (pMaxH - pTotalH) / 2) + pFontSize * 0.52;

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 32;
        ctx.shadowOffsetY = 8;
        for (var pi = 0; pi < pLines.length; pi++) {
          ctx.fillText(pLines[pi], W / 2, pStartY + pi * pFontSize * pLineH);
        }
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Bottom Poster Rule & Metadata
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.beginPath();
        ctx.moveTo(m + 34, H - m - 68);
        ctx.lineTo(W - m - 34, H - m - 68);
        ctx.stroke();

        ctx.font = '500 13.5px ' + monoStack;
        ctx.fillStyle = 'rgba(248, 250, 252, 0.56)';
        ctx.textAlign = 'left';
        ctx.fillText('OBSIDIAN TYPOGRAPHY · RETINA 2×', m + 34, H - m - 40);
        ctx.textAlign = 'right';
        ctx.fillText('text.qingjiaolab.com', W - m - 34, H - m - 40);
      }

      if (pngDimsMeta) {
        pngDimsMeta.textContent = (W * SCALE) + '×' + (H * SCALE) + 'px Retina PNG (' + aspect.label + ' @2x)';
      }
    }

    function initPngModalControls() {
      if (pngStyleSelect) {
        pngStyleSelect.innerHTML = STYLES.map(function (s) {
          return '<option value="' + escapeHtml(s.id) + '">' + escapeHtml(s.name + ' (' + s.code + ')') + '</option>';
        }).join('');
        pngStyleSelect.addEventListener('change', function () {
          state.pngStyleId = pngStyleSelect.value;
          renderPngCardCanvas();
        });
      }

      if (pngBackdropGrid) {
        pngBackdropGrid.innerHTML = PNG_BACKDROPS.map(function (b) {
          return (
            '<button type="button" class="png-swatch-btn' + (b.id === state.pngBackdrop ? ' active' : '') + '" data-png-backdrop="' + b.id + '">' +
              '<span class="png-swatch-dot" style="background:' + b.swatch + ';"></span>' +
              '<span>' + escapeHtml(b.name) + '</span>' +
            '</button>'
          );
        }).join('');

        pngBackdropGrid.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-png-backdrop]');
          if (!btn) return;
          state.pngBackdrop = btn.getAttribute('data-png-backdrop');
          pngBackdropGrid.querySelectorAll('[data-png-backdrop]').forEach(function (el) {
            el.classList.toggle('active', el === btn);
          });
          renderPngCardCanvas();
        });
      }

      document.querySelectorAll('[data-png-aspect]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.pngAspect = btn.getAttribute('data-png-aspect') || 'og';
          document.querySelectorAll('[data-png-aspect]').forEach(function (el) {
            el.classList.toggle('active', el === btn);
          });
          renderPngCardCanvas();
        });
      });

      document.querySelectorAll('[data-png-chrome]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.pngChrome = btn.getAttribute('data-png-chrome') || 'frosted';
          document.querySelectorAll('[data-png-chrome]').forEach(function (el) {
            el.classList.toggle('active', el === btn);
          });
          renderPngCardCanvas();
        });
      });
    }

    function openPngModal(styleId) {
      if (!pngBackdropModal) return;
      state.pngStyleId = styleId || state.previewStyleId || 'bold-serif';
      if (pngStyleSelect) pngStyleSelect.value = state.pngStyleId;
      pngBackdropModal.classList.add('open');
      renderPngCardCanvas();
    }

    function closePngModal() {
      if (!pngBackdropModal) return;
      pngBackdropModal.classList.remove('open');
    }

    var dockExportPngBtn = document.getElementById('dockExportPngBtn');
    if (dockExportPngBtn) {
      dockExportPngBtn.addEventListener('click', function () {
        openPngModal(state.previewStyleId);
      });
    }

    var pngCloseBtn = document.getElementById('pngCloseBtn');
    if (pngCloseBtn) pngCloseBtn.addEventListener('click', closePngModal);
    if (pngBackdropModal) {
      pngBackdropModal.addEventListener('click', function (e) {
        if (e.target === pngBackdropModal) closePngModal();
      });
    }

    var pngDownloadBtn = document.getElementById('pngDownloadBtn');
    if (pngDownloadBtn) {
      pngDownloadBtn.addEventListener('click', function () {
        if (!pngCanvas) return;
        renderPngCardCanvas();
        var triggerDownload = function (href, revoke) {
          var a = document.createElement('a');
          a.href = href;
          a.download = 'qingjiao-text-card.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          if (revoke) setTimeout(function () { try { URL.revokeObjectURL(href); } catch (e) {} }, 2500);
          showToast('Downloaded qingjiao-text-card.png (Retina 2×) ✓');
        };
        if (pngCanvas.toBlob) {
          pngCanvas.toBlob(function (blob) {
            if (!blob) {
              triggerDownload(pngCanvas.toDataURL('image/png'), false);
              return;
            }
            triggerDownload(URL.createObjectURL(blob), true);
          }, 'image/png');
        } else {
          triggerDownload(pngCanvas.toDataURL('image/png'), false);
        }
      });
    }

    var pngCopyBtn = document.getElementById('pngCopyBtn');
    if (pngCopyBtn) {
      pngCopyBtn.addEventListener('click', function () {
        if (!pngCanvas) return;
        if (!(navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== 'undefined' && pngCanvas.toBlob)) {
          showToast('PNG clipboard copy unavailable here — use Download PNG ↓');
          return;
        }
        renderPngCardCanvas();
        pngCanvas.toBlob(function (blob) {
          if (!blob) {
            showToast('Unable to render PNG blob — try Download PNG');
            return;
          }
          try {
            var item = new ClipboardItem({ 'image/png': blob });
            navigator.clipboard.write([item]).then(function () {
              showToast('Copied Retina PNG Card to clipboard ✓');
            }).catch(function () {
              showToast('Clipboard permission denied — use Download PNG ↓');
            });
          } catch (err) {
            showToast('PNG clipboard copy unsupported — use Download PNG ↓');
          }
        }, 'image/png');
      });
    }

    initPngModalControls();

    if (deckSearchEl) {
      deckSearchEl.addEventListener('input', function () {
        state.deckQuery = deckSearchEl.value;
        renderDeck();
      });
    }

    // Platform Tabs & Gauge Click Sync
    document.querySelectorAll('.mockup-tab, .gauge-item').forEach(function (el) {
      el.addEventListener('click', function () {
        var plat = el.getAttribute('data-platform');
        if (!plat) return;
        state.platformTab = plat;
        updateMockup();
      });
    });

    var toggleSzBtn = document.getElementById('toggleSafeZoneBtn');
    if (toggleSzBtn) {
      toggleSzBtn.addEventListener('click', function () {
        state.safeZoneOn = !state.safeZoneOn;
        applySafeZoneOverlay();
      });
    }

    document.querySelectorAll('.sz-ratio-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.safeZonePreset = btn.getAttribute('data-ratio') || 'tiktok';
        state.safeZoneOn = true;
        applySafeZoneOverlay();
      });
    });

    var copyPreviewBtn = document.getElementById('copyPreviewBtn');
    if (copyPreviewBtn) {
      copyPreviewBtn.addEventListener('click', function () {
        var st = STYLES.find(function (s) { return s.id === state.previewStyleId; }) || STYLES[0];
        var outStr = transformText(st.id, state.text, { zalgoLevel: state.zalgoLevel });
        copyText(outStr, 'Copied ' + st.name + ' preview ✓');
      });
    }

    // 7. 100% Local Cover Image Dropzone (Zero Uploads)
    var coverInput = document.getElementById('coverFileInput');
    var dropzone = document.getElementById('coverDropzone');
    var ttStage = document.getElementById('ttStage');
    var ttBgImg = document.getElementById('ttBgImg');
    var clearCoverBtn = document.getElementById('clearCoverBtn');

    function loadLocalCover(file) {
      if (!file || !file.type || file.type.indexOf('image/') !== 0) {
        showToast('Please select a PNG, JPG, or WebP image');
        return;
      }
      if (state.coverUrl) {
        try { URL.revokeObjectURL(state.coverUrl); } catch (e) {}
      }
      state.coverUrl = URL.createObjectURL(file);
      if (ttBgImg) {
        ttBgImg.src = state.coverUrl;
        ttBgImg.classList.add('visible');
      }
      if (clearCoverBtn) clearCoverBtn.style.display = 'inline-flex';
      state.platformTab = 'tiktok';
      state.safeZoneOn = true;
      updateMockup();
      showToast('Loaded local cover (100% private in browser) ✓');
    }

    if (coverInput) {
      coverInput.addEventListener('change', function () {
        if (coverInput.files && coverInput.files[0]) {
          loadLocalCover(coverInput.files[0]);
        }
      });
    }

    [dropzone, ttStage].forEach(function (zone) {
      if (!zone) return;
      zone.addEventListener('dragover', function (e) {
        e.preventDefault();
        zone.classList.add('drag-over');
      });
      zone.addEventListener('dragleave', function () {
        zone.classList.remove('drag-over');
      });
      zone.addEventListener('drop', function (e) {
        e.preventDefault();
        zone.classList.remove('drag-over');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          loadLocalCover(e.dataTransfer.files[0]);
        }
      });
    });

    if (dropzone && coverInput) {
      dropzone.addEventListener('click', function (e) {
        if (e.target.closest('#clearCoverBtn')) return;
        coverInput.click();
      });
    }

    if (clearCoverBtn) {
      clearCoverBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (state.coverUrl) {
          try { URL.revokeObjectURL(state.coverUrl); } catch (err) {}
          state.coverUrl = null;
        }
        if (ttBgImg) {
          ttBgImg.removeAttribute('src');
          ttBgImg.classList.remove('visible');
        }
        if (coverInput) coverInput.value = '';
        clearCoverBtn.style.display = 'none';
        showToast('Cleared local cover image');
      });
    }

    // 8. Invisible Character Lab
    var invGrid = document.getElementById('invisibleCards');
    if (invGrid) {
      invGrid.innerHTML = INVISIBLE_CHARS.map(function (item) {
        return (
          '<div class="inv-card" data-inv-id="' + item.id + '" role="button" tabindex="0">' +
            '<span class="inv-code">' + item.code + '</span>' +
            '<div class="inv-title">' + escapeHtml(item.name) + '</div>' +
            '<div class="inv-desc">' + escapeHtml(item.desc) + '</div>' +
            '<span class="inv-copy-pill">Copy 1× Invisible</span>' +
          '</div>'
        );
      }).join('');

      invGrid.addEventListener('click', function (e) {
        var card = e.target.closest('[data-inv-id]');
        if (!card) return;
        var item = INVISIBLE_CHARS.find(function (c) { return c.id === card.getAttribute('data-inv-id'); });
        if (item) copyText(item.char, 'Copied ' + item.name + ' (' + item.code + ') ✓');
      });
    }

    var invSelect = document.getElementById('invCharSelect');
    var invCount = document.getElementById('invRepeatCount');
    var invCopyBtn = document.getElementById('invCopyRepeatBtn');
    var invPreviewMeta = document.getElementById('invVisualPreview');
    var invTester = document.getElementById('invTestInput');
    var invTesterOut = document.getElementById('invTestReadout');

    function updateInvRepeatPreview() {
      if (!invSelect || !invCount || !invPreviewMeta) return;
      var item = INVISIBLE_CHARS.find(function (c) { return c.id === invSelect.value; }) || INVISIBLE_CHARS[0];
      var n = Math.max(1, Math.min(500, parseInt(invCount.value, 10) || 1));
      var shown = Math.min(n, 8);
      var tokens = Array(shown).fill('[' + item.code + ']').join('') + (n > 8 ? ' … ×' + n : '');
      invPreviewMeta.textContent = 'Ready: ' + n + '× ' + item.name + ' → ' + tokens;
    }

    if (invSelect) invSelect.addEventListener('change', updateInvRepeatPreview);
    if (invCount) invCount.addEventListener('input', updateInvRepeatPreview);
    document.querySelectorAll('[data-inv-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (invCount) invCount.value = btn.getAttribute('data-inv-preset');
        updateInvRepeatPreview();
      });
    });

    if (invCopyBtn) {
      invCopyBtn.addEventListener('click', function () {
        var item = INVISIBLE_CHARS.find(function (c) { return c.id === (invSelect ? invSelect.value : 'hangul'); }) || INVISIBLE_CHARS[0];
        var n = Math.max(1, Math.min(500, parseInt(invCount ? invCount.value : '5', 10) || 5));
        copyText(item.char.repeat(n), 'Copied ' + n + '× ' + item.code + ' invisible string ✓');
      });
    }

    if (invTester && invTesterOut) {
      invTester.addEventListener('input', function () {
        var arr = Array.from(invTester.value);
        if (!arr.length) {
          invTesterOut.textContent = 'Paste any invisible text above to inspect exact Unicode codepoints.';
          return;
        }
        var codes = arr.slice(0, 12).map(function (ch) {
          return 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
        }).join(' ');
        invTesterOut.textContent = arr.length + ' chars detected: ' + codes + (arr.length > 12 ? ' …' : '');
      });
    }
    updateInvRepeatPreview();

    // 9. Curated 136+ Aesthetic Symbols, Dividers & Kaomoji Studio
    var symbolGrid = document.getElementById('symbolGrid');
    var appendToggle = document.getElementById('symbolAppendToggle');

    function renderSymbols() {
      if (!symbolGrid) return;
      var group = SYMBOLS_DATA[state.symbolCat] || SYMBOLS_DATA.stars;
      symbolGrid.classList.toggle('wide-mode', Boolean(group.wide));
      symbolGrid.innerHTML = group.items.map(function (sym) {
        return '<button type="button" class="sym-btn" data-sym="' + escapeHtml(sym) + '">' + escapeHtml(sym) + '</button>';
      }).join('');

      document.querySelectorAll('[data-sym-tab]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-sym-tab') === state.symbolCat);
      });
    }

    document.querySelectorAll('[data-sym-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.symbolCat = btn.getAttribute('data-sym-tab');
        renderSymbols();
      });
    });

    if (appendToggle) {
      appendToggle.addEventListener('change', function () {
        state.symbolAppendMode = appendToggle.checked;
      });
    }

    if (symbolGrid) {
      symbolGrid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-sym]');
        if (!btn) return;
        var sym = btn.getAttribute('data-sym');
        if (state.symbolAppendMode && inputEl) {
          state.text = (state.text ? state.text + ' ' : '') + sym;
          inputEl.value = state.text;
          updateGauges();
          renderSpotlight();
          renderDeck();
          updateMockup();
          showToast('Appended ' + sym + ' to input dock ✦');
        } else {
          copyText(sym, 'Copied ' + (sym.length > 16 ? 'divider' : sym) + ' ✓');
        }
      });
    }

    // Niche Template Cards (Load into Studio / Copy)
    document.querySelectorAll('[data-template-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        copyText(btn.getAttribute('data-template-copy'), 'Copied bio template ✓');
      });
    });
    document.querySelectorAll('[data-template-load]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-template-load');
        state.text = val;
        if (inputEl) {
          inputEl.value = val;
          inputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        updateGauges();
        renderSpotlight();
        renderDeck();
        updateMockup();
        showToast('Loaded template into studio ✦');
      });
    });

    // 10. ⌘K Studio Command Palette
    var cmdBackdrop = document.getElementById('cmdBackdrop');
    var cmdInput = document.getElementById('cmdInput');
    var cmdResults = document.getElementById('cmdResults');
    var cmdTrigger = document.getElementById('cmdTrigger');
    var cmdSelected = 0;
    var cmdCurrentItems = [];

    function openCmd() {
      if (!cmdBackdrop) return;
      cmdBackdrop.classList.add('open');
      cmdSelected = 0;
      if (cmdInput) {
        cmdInput.value = '';
        cmdInput.focus();
      }
      renderCmdResults('');
    }

    function closeCmd() {
      if (!cmdBackdrop) return;
      cmdBackdrop.classList.remove('open');
    }

    function renderCmdResults(query) {
      if (!cmdResults) return;
      var q = (query || '').trim().toLowerCase();
      var pages = Array.isArray(window.QJ_SEARCH_INDEX) ? window.QJ_SEARCH_INDEX : [];
      var out = [];

      // Quick actions: styles
      STYLES.forEach(function (s) {
        if (!q || s.name.toLowerCase().indexOf(q) !== -1 || s.code.toLowerCase().indexOf(q) !== -1) {
          out.push({
            type: 'style',
            title: s.name,
            sub: transformText(s.id, state.text || 'QingJiao Text', { zalgoLevel: 2 }).slice(0, 44),
            badge: 'STYLE · ' + s.code,
            styleId: s.id
          });
        }
      });

      // Pages from 160+ programmatic index
      var pageHits = [];
      for (var i = 0; i < pages.length; i++) {
        var p = pages[i];
        if (!q || p.t.toLowerCase().indexOf(q) !== -1 || p.k.toLowerCase().indexOf(q) !== -1 || p.u.toLowerCase().indexOf(q) !== -1) {
          pageHits.push({
            type: 'page',
            title: p.t,
            sub: p.u,
            badge: p.c,
            url: p.u
          });
        }
        if (pageHits.length >= 24) break;
      }

      var combined = (q ? pageHits.slice(0, 14).concat(out.slice(0, 8)) : out.slice(0, 6).concat(pageHits.slice(0, 12)));
      cmdCurrentItems = combined;
      cmdSelected = Math.min(cmdSelected, Math.max(0, combined.length - 1));

      if (!combined.length) {
        cmdResults.innerHTML = '<div style="padding:26px;text-align:center;color:var(--text-3);font-size:13px;">No matching tools or Unicode styles.</div>';
        return;
      }

      cmdResults.innerHTML = combined.map(function (item, idx) {
        return (
          '<button type="button" class="cmd-item ' + (idx === cmdSelected ? 'selected' : '') + '" data-cmd-idx="' + idx + '">' +
            '<div>' +
              '<div class="cmd-item-title">' + escapeHtml(item.title) + '</div>' +
              '<div class="cmd-item-sub">' + escapeHtml(item.sub) + '</div>' +
            '</div>' +
            '<span class="cmd-item-badge">' + escapeHtml(item.badge) + '</span>' +
          '</button>'
        );
      }).join('');
    }

    function executeCmdItem(item) {
      if (!item) return;
      closeCmd();
      if (item.type === 'style') {
        state.previewStyleId = item.styleId;
        updateMockup();
        renderDeck();
        var st = STYLES.find(function (s) { return s.id === item.styleId; });
        copyText(transformText(item.styleId, state.text, { zalgoLevel: state.zalgoLevel }), 'Copied & previewing ' + (st ? st.name : '') + ' ✓');
      } else if (item.url) {
        window.location.href = item.url;
      }
    }

    if (cmdTrigger) cmdTrigger.addEventListener('click', openCmd);
    if (cmdBackdrop) {
      cmdBackdrop.addEventListener('click', function (e) {
        if (e.target === cmdBackdrop) closeCmd();
      });
    }
    if (cmdInput) {
      cmdInput.addEventListener('input', function () {
        cmdSelected = 0;
        renderCmdResults(cmdInput.value);
      });
    }
    if (cmdResults) {
      cmdResults.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-cmd-idx]');
        if (!btn) return;
        executeCmdItem(cmdCurrentItems[Number(btn.getAttribute('data-cmd-idx'))]);
      });
    }

    // Global Keyboard Shortcuts: ⌘K / Ctrl+K + Space Randomize
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdBackdrop && cmdBackdrop.classList.contains('open')) closeCmd();
        else openCmd();
        return;
      }
      if (pngBackdropModal && pngBackdropModal.classList.contains('open')) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closePngModal();
        }
        return;
      }
      if (cmdBackdrop && cmdBackdrop.classList.contains('open')) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeCmd();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (cmdCurrentItems.length) {
            cmdSelected = (cmdSelected + 1) % cmdCurrentItems.length;
            renderCmdResults(cmdInput ? cmdInput.value : '');
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (cmdCurrentItems.length) {
            cmdSelected = (cmdSelected - 1 + cmdCurrentItems.length) % cmdCurrentItems.length;
            renderCmdResults(cmdInput ? cmdInput.value : '');
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          executeCmdItem(cmdCurrentItems[cmdSelected]);
        }
        return;
      }
      // Spacebar Randomize when not typing in a form field
      var tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (e.code === 'Space' && tag !== 'textarea' && tag !== 'input' && tag !== 'select' && tag !== 'button') {
        e.preventDefault();
        randomizeAesthetic();
      }
    });

    // Initial Hydrate
    updateFavCount();
    updateGauges();
    renderSpotlight();
    setStudioCategory(state.category, { silent: true });
    renderCleanerInspector();
    renderSymbols();
    updateMockup();
  });
})(typeof window !== 'undefined' ? window : globalThis);
