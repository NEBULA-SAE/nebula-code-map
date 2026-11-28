/* =========================================================================
   05-parser.js
   Парсер дампов Repomix (.md и .xml) → массив { path, code }
   ========================================================================= */

function parseRepomixContent(content, filename = '') {
  const files = [];
  const trimmed = content.trim();

  if (filename.toLowerCase().endsWith('.xml') || trimmed.includes('<file path="')) {
    const xmlRegex = /<file\s+path="([^"]+)">([\s\S]*?)<\/file>/g;
    let match;
    while ((match = xmlRegex.exec(content)) !== null) {
      const path = normalizePath(match[1]);
      const code = match[2].replace(/^\r?\n/, '').replace(/\r?\n$/, '');
      if (path) files.push({ path, code });
    }
    if (files.length > 0) return files;
  }

  const lines = content.split(/\r?\n/);
  let currentPath = null;
  let inCodeBlock = false;
  let fenceMarker = '';
  let codeBuffer = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!inCodeBlock) {
      const headerMatch = line.match(/^#{2,4}\s+(?:File:\s*)?`?([^\s`][^`]*?(?:\.[a-zA-Z0-9_-]{1,12}|\/\.env(?:\.[a-zA-Z0-9_-]+)?|\.env(?:\.[a-zA-Z0-9_-]+)?))`?\s*$/);
      if (headerMatch) {
        const candidate = normalizePath(headerMatch[1]);
        if (candidate && !candidate.startsWith('http')) currentPath = candidate;
        continue;
      }
      const fenceStart = line.match(/^(`{3,})/);
      if (fenceStart && currentPath) {
        inCodeBlock = true;
        fenceMarker = fenceStart[1];
        codeBuffer = [];
        continue;
      }
    } else {
      if (line.trim().startsWith(fenceMarker) && line.trim().replace(/`/g, '') === '') {
        files.push({ path: currentPath, code: codeBuffer.join('\n') });
        inCodeBlock = false;
        currentPath = null;
        fenceMarker = '';
        codeBuffer = [];
      } else {
        codeBuffer.push(line);
      }
    }
  }
  return files;
}