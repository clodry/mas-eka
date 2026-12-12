function estimateReadingMinutes(blocks) {
  const text = (Array.isArray(blocks) ? blocks : [])
    .filter((block) => block && block.type === 'paragraph')
    .map((block) => String(block.html !== undefined ? block.html : block.text || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&(?:nbsp|#160);/gi, ' '))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const wordCount = text ? text.split(' ').length : 0;
  return Math.max(1, Math.ceil(wordCount / 180));
}

module.exports = estimateReadingMinutes;
