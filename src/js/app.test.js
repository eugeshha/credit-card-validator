import { validateLuhn, formatCardNumber } from "./luhn.js";
import { detectCardType, isValidLength, getCardInfo } from "./cardDetector.js";

describe("Luhn Algorithm", () => {
  test("должен валидировать правильные номера карт", () => {
    // Тестовые номера карт от FreeFormatter
    expect(validateLuhn("4532015112830366")).toBe(true); // Visa
    expect(validateLuhn("5555555555554444")).toBe(true); // MasterCard
    expect(validateLuhn("378282246310005")).toBe(true); // AmEx
    expect(validateLuhn("2200000000000004")).toBe(true); // Мир
  });

  test("должен отклонять неправильные номера карт", () => {
    expect(validateLuhn("4532015112830367")).toBe(false); // Неверная контрольная сумма
    expect(validateLuhn("1234567812345678")).toBe(false); // Случайные цифры
    expect(validateLuhn("123")).toBe(false); // Слишком короткий
    expect(validateLuhn("")).toBe(false); // Пустой
  });

  test("должен обрабатывать номера с пробелами и дефисами", () => {
    expect(validateLuhn("4532 0151 1283 0366")).toBe(true);
    expect(validateLuhn("4532-0151-1283-0366")).toBe(true);
    expect(validateLuhn("4532.0151.1283.0366")).toBe(true);
  });

  test("должен форматировать номера карт", () => {
    expect(formatCardNumber("4532015112830366")).toBe("4532 0151 1283 0366");
    expect(formatCardNumber("4532 0151 1283 0366")).toBe("4532 0151 1283 0366");
    expect(formatCardNumber("453201511283036612345")).toBe(
      "4532 0151 1283 0366",
    ); // Обрезка лишних
  });
});

describe("Card Type Detection", () => {
  test("должен определять Visa карты", () => {
    expect(detectCardType("4532015112830366")).toBe("visa");
    expect(detectCardType("4000000000000002")).toBe("visa");
    expect(detectCardType("4111111111111111")).toBe("visa");
  });

  test("должен определять MasterCard карты", () => {
    expect(detectCardType("5555555555554444")).toBe("mastercard");
    expect(detectCardType("5105105105105100")).toBe("mastercard");
    expect(detectCardType("2223000048400011")).toBe("mastercard"); // Новый диапазон
  });

  test("должен определять American Express карты", () => {
    expect(detectCardType("378282246310005")).toBe("amex");
    expect(detectCardType("371449635398431")).toBe("amex");
    expect(detectCardType("349999999999999")).toBe("amex");
  });

  test("должен определять карты Мир", () => {
    expect(detectCardType("2200000000000004")).toBe("mir");
    expect(detectCardType("2204000000000004")).toBe("mir");
  });

  test("должен возвращать null для неизвестных карт", () => {
    expect(detectCardType("123456789")).toBe(null);
    expect(detectCardType("9999999999999999")).toBe(null);
    expect(detectCardType("")).toBe(null);
  });

  test("должен проверять длину номера для типа карты", () => {
    expect(isValidLength("4532015112830366", "visa")).toBe(true); // 16 цифр
    expect(isValidLength("378282246310005", "amex")).toBe(true); // 15 цифр
    expect(isValidLength("4532015112830366", "amex")).toBe(false); // Неверная длина для AmEx
  });

  test("должен возвращать информацию о карте", () => {
    const visaInfo = getCardInfo("visa");
    expect(visaInfo.name).toBe("Visa");
    expect(visaInfo.length).toContain(16);

    const amexInfo = getCardInfo("amex");
    expect(amexInfo.name).toBe("American Express");
    expect(amexInfo.length).toContain(15);
  });
});
