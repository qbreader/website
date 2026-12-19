import { escapeHTML } from '../shared/string-utils.js';

import { Marked } from 'marked';

const SAFE_URL = /^(https?:|mailto:|\/|#)/i;

const marked = new Marked({
  renderer: {
    html: ({ text }) => escapeHTML(text),
    image: ({ text }) => escapeHTML(text),
    heading ({ tokens }) { return `<p><strong>${this.parser.parseInline(tokens)}</strong></p>\n`; },
    link ({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      return SAFE_URL.test(href) ? `<a href="${escapeHTML(href)}">${text}</a>` : text;
    }
  }
});

export default function renderMarkdown (markdown) {
  return marked.parse(markdown);
}
