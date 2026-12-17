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

  // Export for Node verification tests
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      STYLES: STYLES,
      transformText: transformText,
      INVISIBLE_CHARS: INVISIBLE_CHARS,
      SYMBOLS_DATA: SYMBOLS_DATA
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

    var state = {
      text: cfg.defaultText || 'Craft a bio that stands out ✦',
      category: cfg.defaultCategory || 'all',
      deckQuery: '',
      previewStyleId: cfg.featuredStyle || 'bold-serif',
      platformTab: cfg.defaultTab || 'tiktok',
      safeZoneOn: cfg.safeZoneDefault !== undefined ? Boolean(cfg.safeZoneDefault) : true,
      safeZonePreset: cfg.safeZonePreset || 'tiktok',
      zalgoLevel: 2,
      linkedinExpanded: false,
      symbolCat: cfg.defaultSymbolCat || 'stars',
      symbolAppendMode: false,
      coverUrl: null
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

    // Category Filter Pills
    document.querySelectorAll('.cat-pill').forEach(function (pill) {
      pill.addEventListener('click', function () {
        var cat = pill.getAttribute('data-cat');
        state.category = cat;
        document.querySelectorAll('.cat-pill').forEach(function (p) {
          p.classList.toggle('active', p === pill);
        });
        renderDeck();
        if (cat === 'invisible') {
          var invSec = document.getElementById('invisibleStudio');
          if (invSec) invSec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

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
    renderDeck();
    renderSymbols();
    updateMockup();
  });
})(typeof window !== 'undefined' ? window : globalThis);
