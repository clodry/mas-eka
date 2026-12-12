function estimateReadingMinutes(blocks) {
  const text = (Array.isArray(blocks) ? blocks : [])
    .map((block) => {
      if (!block || (block.type !== 'paragraph' && block.type !== 'image')) return '';
      const raw = block.type === 'image'
        ? block.caption || ''
        : (block.html || block.text || '');
      return String(raw)
        .replace(/<\/(?:p|div|li|h[1-6]|blockquote)>/gi, ' ')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'");
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = text.match(/[\p{L}\p{N}]+(?:[’'\-‑][\p{L}\p{N}]+)*/gu) || [];
  const wordCount = words.reduce((total, word) => {
    const characters = Array.from(word).length;
    // Длинная строка без пробелов (например, вставленный текст) не должна
    // считаться одним словом. Приблизительно оцениваем её блоками по 6 знаков.
    return total + (characters > 40 ? Math.ceil(characters / 6) : 1);
  }, 0);
  return Math.max(1, Math.ceil(wordCount / 180));
}

module.exports = estimateReadingMinutes;
