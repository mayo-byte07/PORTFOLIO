const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const sourceName = process.argv[2] || 'building-connlink.md';
const pageName = process.argv[3] || 'connlink.html';
const source = fs.readFileSync(path.join(root, 'content', sourceName), 'utf8');
const body = source.replace(/^---[\s\S]*?---\s*/, '');
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function inline(s) {
  const tokens = [];
  const save = html => '\u0000' + (tokens.push(html) - 1) + '\u0000';
  s = s.replace(/\[([^\]]+)\]\(([^\s)]+)\)/g, (_, label, url) => {
    if (!/^(https?:\/\/|#)/i.test(url)) return label;
    return save('<a href="' + escape(url) + '">' + inline(label) + '</a>');
  });
  s = s.replace(/`([^`]+)`/g, (_, code) => save('<code>' + escape(code) + '</code>'));
  s = escape(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, n) => tokens[Number(n)]);
}
const slug = s => s.toLowerCase().replace(/[^a-z0-9 ,\-]/g, '').replace(/,/g, '').trim().replace(/\s+/g, '-');
const lines = body.replace(/\r/g, '').split('\n');
let html = '', list = '', paragraph = [];
function flush() {
  if (paragraph.length) html += '<p>' + inline(paragraph.join(' ')) + '</p>\n';
  paragraph = [];
}
function closeList() {
  if (list) html += '</' + list + '>\n';
  list = '';
}
for (let i = 0; i < lines.length; i++) {
  const line = lines[i], trimmed = line.trim();
  if (trimmed.startsWith('```')) {
    flush(); closeList();
    const language = trimmed.slice(3).trim();
    const code = [];
    while (++i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i]);
    html += '<pre><code class="language-' + escape(language) + '">' + escape(code.join('\n')) + '</code></pre>\n';
  } else if (trimmed.startsWith('> ')) {
    flush(); closeList();
    html += '<blockquote>' + inline(trimmed.slice(2)) + '</blockquote>\n';
  } else if (/^#{1,6} /.test(trimmed)) {
    flush(); closeList();
    const [, marks, title] = trimmed.match(/^(#{1,6}) (.*)$/);
    const level = marks.length === 2 ? 2 : 3;
    html += '<h' + level + ' id="' + slug(title) + '">' + inline(title) + '</h' + level + '>\n';
  } else if (trimmed === '---') {
    flush(); closeList(); html += '<hr>\n';
  } else if (/^(- |\d+\. )/.test(trimmed)) {
    flush();
    const type = trimmed.startsWith('- ') ? 'ul' : 'ol';
    if (list !== type) { closeList(); list = type; html += '<' + type + '>\n'; }
    html += '<li' + (line.startsWith('  ') ? ' class="article-subitem"' : '') + '>' + inline(trimmed.replace(/^(- |\d+\. )/, '')) + '</li>\n';
  } else if (!trimmed) {
    flush(); closeList();
  } else {
    closeList(); paragraph.push(trimmed);
  }
}
flush(); closeList();
const pagePath = path.join(root, 'pages', pageName);
const page = fs.readFileSync(pagePath, 'utf8');
const start = page.indexOf('<div class="article-body">');
const end = page.indexOf('</div>', start) + 6;
if (start < 0 || end < 6) throw Error('Article body not found');
fs.writeFileSync(pagePath, page.slice(0, start) + '<div class="article-body">\n' + html +
  '<p><a href="blog.html">← Back to articles</a></p>\n      </div>' + page.slice(end));
