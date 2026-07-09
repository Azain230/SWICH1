const Markdown = (() => {
  const renderMarkdown = async (containerSelector, sourcePath = 'assets/onboarding.md') => {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    try {
      const response = await fetch(sourcePath);
      if (!response.ok) throw new Error('Markdown file not found');
      const text = await response.text();
      container.innerHTML = renderMarkdownText(text);
    } catch (error) {
      container.innerHTML = '<p>Additional onboarding requirements are currently unavailable.</p>';
    }
  };

  const renderMarkdownText = (text) => {
    const lines = text.split(/\n/);
    const html = [];
    let inList = false;

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        if (inList) {
          html.push('</ul>');
          inList = false;
        }
        return;
      }

      if (/^#{1,6}\s/.test(trimmed)) {
        if (inList) {
          html.push('</ul>');
          inList = false;
        }
        const level = trimmed.match(/^#+/)[0].length;
        const content = trimmed.replace(/^#{1,6}\s/, '');
        html.push(`<h${level}>${Utils.escapeHtml(content)}</h${level}>`);
        return;
      }

      if (/^[-*]\s/.test(trimmed)) {
        if (!inList) {
          html.push('<ul>');
          inList = true;
        }
        html.push(`<li>${Utils.escapeHtml(trimmed.replace(/^[-*]\s/, ''))}</li>`);
        return;
      }

      if (inList) {
        html.push('</ul>');
        inList = false;
      }

      html.push(`<p>${Utils.escapeHtml(trimmed)}</p>`);
    });

    if (inList) html.push('</ul>');
    return html.join('');
  };

  return {
    renderMarkdown,
  };
})();
