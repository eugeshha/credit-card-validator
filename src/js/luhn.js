/**
 * Валидация номера карты по алгоритму Луна
 * @param {string} cardNumber - номер карты (только цифры)
 * @returns {boolean} - true если номер валиден, false если нет
 */
export function validateLuhn(cardNumber) {
  // Удаляем все нецифровые символы
  const digits = cardNumber.replace(/\D/g, '');
  
  // Номер должен содержать от 13 до 19 цифр
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }

  let sum = 0;
  let isEven = false;

  // Проходим по цифрам справа налево
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
}

/**
 * Форматирует номер карты с пробелами
 * @param {string} cardNumber - номер карты
 * @returns {string} - отформатированный номер
 */
export function formatCardNumber(cardNumber) {
  const digits = cardNumber.replace(/\D/g, '');
  const groups = digits.match(/.{1,4}/g) || [];
  return groups.join(' ').substr(0, 19); // Максимум 16 цифр + 3 пробела
}
