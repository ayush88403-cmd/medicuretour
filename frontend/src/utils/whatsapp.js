export function buildWhatsAppChatUrl(rawNumber, message = '') {
  const raw = String(rawNumber || '').trim();
  if (
    !raw ||
    raw.includes('NOT_CONFIGURED') ||
    raw.includes('PLACEHOLDER') ||
    raw.startsWith('YOUR_')
  ) {
    return null;
  }

  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length < 8 || digits.length > 15) {
    return null;
  }

  const encodedText = encodeURIComponent(String(message || '').trim());
  return encodedText ? `https://wa.me/${digits}?text=${encodedText}` : `https://wa.me/${digits}`;
}
