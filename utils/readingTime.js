function estimateReadingMinutes(blocks) {
  const text = (Array.isArray(blocks) ? blocks : [])
    .filter((block) => block && block.type === 'paragraph')
    .map((block) => String(block.html !== undefined ? block.html : block.text || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&(?:nbsp|#160);/gi, ' '))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const wordCount = text
    ? text.split(' ').reduce((total, word) => {
      const characters = Array.from(word).length;
      // Длинная строка без пробелов (например, вставленный текст) не должна
      // считаться одним словом. Приблизительно оцениваем её блоками по 6 знаков.
      return total + (characters > 40 ? Math.ceil(characters / 6) : 1);
    }, 0)
    : 0;
  return Math.max(1, Math.ceil(wordCount / 180));
}

module.exports = estimateReadingMinutes;
