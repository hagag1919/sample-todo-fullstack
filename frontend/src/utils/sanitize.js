export function sanitizeText(input) {
  if (!input) return '';
  // Remove any HTML tags
  return String(input).replace(/<[^>]*>/g, '').trim();
}
