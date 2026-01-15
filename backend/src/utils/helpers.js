// Email validation
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Format price for display
function formatPrice(price, currency = 'USD') {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(price);
  return formatted;
}

// Parse date string
function parseDate(dateString) {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return null;
    }
    return date;
  } catch (error) {
    return null;
  }
}

// Extract price from text
function extractPrice(text) {
  if (!text) return null;

  // Look for various price formats
  const pricePatterns = [
    /\$[\d,]+\.?\d*/g,
    /[\d,]+\.?\d*\s*(USD|dollars?|$)/gi,
  ];

  for (const pattern of pricePatterns) {
    const matches = text.match(pattern);
    if (matches && matches.length > 0) {
      // Return the first match, removing currency symbols
      const priceStr = matches[0]
        .replace(/[^\d.]/g, '')
        .replace(/\.(?=.*\.)/, '');
      const price = parseFloat(priceStr);
      if (!isNaN(price)) {
        return price;
      }
    }
  }

  return null;
}

// Escape HTML special characters
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

module.exports = {
  validateEmail,
  formatPrice,
  parseDate,
  extractPrice,
  escapeHtml,
};
