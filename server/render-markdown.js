import { Marked } from 'marked';

const SAFE_URL = /^(https?:|mailto:|\/|#)/i;

const escapeHtml = text => text
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const marked = new Marked({
  renderer: {
    html: ({ text }) => escapeHtml(text),
    image: ({ text }) => escapeHtml(text),
    heading ({ tokens }) { return `<p><strong>${this.parser.parseInline(tokens)}</strong></p>\n`; },
    link ({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      return SAFE_URL.test(href) ? `<a href="${escapeHtml(href)}">${text}</a>` : text;
    }
  }
});

export default function renderMarkdown (markdown) {
  return marked.parse(markdown);
}
