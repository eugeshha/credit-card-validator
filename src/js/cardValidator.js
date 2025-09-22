import { validateLuhn, formatCardNumber } from "./luhn.js";
import { detectCardType, isValidLength, getCardInfo } from "./cardDetector.js";

/**
 * Основной класс валидатора карт
 */
export default class CardValidator {
  constructor() {
    this.cardInput = document.getElementById("cardInput");
    this.validationResult = document.getElementById("validation-result");
    this.cardLogos = document.querySelectorAll(".card-logo");

    this.init();
  }

  init() {
    this.cardInput.addEventListener("input", (e) => this.handleInput(e));
    this.cardInput.addEventListener("keydown", (e) => this.handleKeydown(e));
  }

  handleInput(e) {
    const input = e.target.value;
    const formatted = formatCardNumber(input);

    // Обновляем значение с форматированием
    if (formatted !== input) {
      e.target.value = formatted;
    }

    this.validateCard(formatted);
  }

  handleKeydown(e) {
    // Разрешаем только цифры, пробелы, backspace, delete, стрелки
    const allowedKeys = [
      "Backspace",
      "Delete",
      "Tab",
      "Escape",
      "Enter",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
    ];

    if (
      allowedKeys.includes(e.key) ||
      (e.key >= "0" && e.key <= "9") ||
      e.key === " " ||
      (e.ctrlKey && ["a", "c", "v", "x"].includes(e.key.toLowerCase()))
    ) {
      return;
    }

    e.preventDefault();
  }

  validateCard(cardNumber) {
    const cleanNumber = cardNumber.replace(/\s/g, "");

    // Сбрасываем состояния
    this.resetCardLogos();
    this.cardInput.className = "";

    if (cleanNumber.length === 0) {
      this.showResult("", "empty");
      return;
    }

    const cardType = detectCardType(cleanNumber);

    // Всегда подсвечиваем тип карты если он определен
    if (cardType) {
      this.highlightCardLogo(cardType);
    }

    // Проверяем валидность только если номер достаточно длинный
    if (cleanNumber.length >= 13) {
      const isLuhnValid = validateLuhn(cleanNumber);
      const isLengthValid = cardType
        ? isValidLength(cleanNumber, cardType)
        : false;
      const isValid = isLuhnValid && isLengthValid;

      if (isValid) {
        const cardInfo = getCardInfo(cardType);
        this.cardInput.classList.add("valid");
        this.markCardLogoValid(cardType, true);
        this.showResult(`✓ Valid ${cardInfo.name} card`, "valid");
      } else {
        this.cardInput.classList.add("invalid");
        if (cardType) {
          this.markCardLogoValid(cardType, false);
        }
        this.showResult("✗ Invalid card number", "invalid");
      }
    } else if (cleanNumber.length > 0) {
      // Показываем текущий тип карты если определен
      if (cardType) {
        const cardInfo = getCardInfo(cardType);
        this.showResult(`${cardInfo.name} card detected`, "");
      } else {
        this.showResult("Unknown card type", "");
      }
    }
  }

  resetCardLogos() {
    this.cardLogos.forEach((logo) => {
      logo.classList.remove("active", "valid", "invalid");
    });
  }

  highlightCardLogo(cardType) {
    const logo = document.querySelector(`[data-type="${cardType}"]`);
    if (logo) {
      logo.classList.add("active");
    }
  }

  markCardLogoValid(cardType, isValid) {
    const logo = document.querySelector(`[data-type="${cardType}"]`);
    if (logo) {
      logo.classList.add(isValid ? "valid" : "invalid");
    }
  }

  showResult(message, type) {
    this.validationResult.textContent = message;
    this.validationResult.className = `validation-result ${type}`;
  }
}
