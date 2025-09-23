/**
 * Определение типа платежной системы по номеру карты
 */

// Паттерны для разных платежных систем
const CARD_PATTERNS = {
  visa: {
    pattern: /^4/,
    length: [13, 16, 19],
    name: "Visa",
  },
  mir: {
    pattern: /^220[0-4]/,
    length: [16, 18, 19],
    name: "Мир",
  },
  mastercard: {
    pattern: /^5[1-5]|^2[2-7]/,
    length: [16],
    name: "MasterCard",
  },
  amex: {
    pattern: /^3[47]/,
    length: [15],
    name: "American Express",
  },
  discover: {
    pattern: /^6(?:011|5)/,
    length: [16, 19],
    name: "Discover",
  },
};

/**
 * Определяет тип карты по номеру
 * @param {string} cardNumber - номер карты
 * @returns {string|null} - тип карты или null если не определен
 */
export function detectCardType(cardNumber) {
  const digits = cardNumber.replace(/\D/g, "");

  if (digits.length < 4) {
    return null;
  }

  for (const [type, config] of Object.entries(CARD_PATTERNS)) {
    if (config.pattern.test(digits)) {
      return type;
    }
  }

  return null;
}

/**
 * Проверяет, подходит ли длина номера для данного типа карты
 * @param {string} cardNumber - номер карты
 * @param {string} cardType - тип карты
 * @returns {boolean} - true если длина подходит
 */
export function isValidLength(cardNumber, cardType) {
  const digits = cardNumber.replace(/\D/g, "");
  const config = CARD_PATTERNS[cardType];

  if (!config) {
    return false;
  }

  return config.length.includes(digits.length);
}

/**
 * Получает информацию о карте
 * @param {string} cardType - тип карты
 * @returns {object|null} - информация о карте
 */
export function getCardInfo(cardType) {
  return CARD_PATTERNS[cardType] || null;
}

/**
 * Получает все поддерживаемые типы карт
 * @returns {Array} - массив типов карт
 */
export function getSupportedCardTypes() {
  return Object.keys(CARD_PATTERNS);
}
