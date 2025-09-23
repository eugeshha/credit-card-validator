import { validateLuhn, formatCardNumber } from "./luhn.js";
import { detectCardType, isValidLength, getCardInfo, getSupportedCardTypes } from "./cardDetector.js";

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
      "4532 0151 1283 0366 123",
    ); // Обрезка лишних
  });

  test("должен форматировать длинные номера карт", () => {
    expect(formatCardNumber("4916850906471258337")).toBe("4916 8509 0647 1258 337");
    expect(formatCardNumber("6011848387114475955")).toBe("6011 8483 8711 4475 955");
    expect(formatCardNumber("491685090647125833712345")).toBe("4916 8509 0647 1258 337"); // Обрезка лишних
  });

  test("должен обрабатывать пустые и некорректные строки в форматировании", () => {
    expect(formatCardNumber("")).toBe("");
    expect(formatCardNumber("abc")).toBe("");
    expect(formatCardNumber("123abc456")).toBe("1234 56");
    expect(formatCardNumber("   ")).toBe("");
  });

  test("должен обрабатывать граничные случаи длины", () => {
    expect(validateLuhn("1234567890123")).toBe(false); // 13 цифр - невалидный
    expect(validateLuhn("1234567890123456789")).toBe(false); // 19 цифр - невалидный
    expect(validateLuhn("123456789012")).toBe(false); // 12 цифр - слишком короткий
    expect(validateLuhn("12345678901234567890")).toBe(false); // 20 цифр - слишком длинный
  });

  test("должен обрабатывать пустые и некорректные строки", () => {
    expect(validateLuhn("")).toBe(false);
    expect(validateLuhn("abc")).toBe(false);
    expect(validateLuhn("123abc456")).toBe(false);
    expect(validateLuhn("   ")).toBe(false);
  });

  test("должен правильно обрабатывать четные и нечетные позиции в алгоритме Луна", () => {
    // Тест с известным валидным номером
    expect(validateLuhn("4532015112830366")).toBe(true);
    // Тест с невалидным номером (изменена последняя цифра)
    expect(validateLuhn("4532015112830367")).toBe(false);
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

  test("должен определять Discover карты", () => {
    expect(detectCardType("6011848387114475955")).toBe("discover");
    expect(detectCardType("6011111111111117")).toBe("discover");
    expect(detectCardType("6011000000000004")).toBe("discover");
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
    expect(isValidLength("4916850906471258337", "visa")).toBe(true); // 19 цифр Visa
    expect(isValidLength("6011848387114475955", "discover")).toBe(true); // 19 цифр Discover
    expect(isValidLength("6011111111111117", "discover")).toBe(true); // 16 цифр Discover
  });

  test("должен обрабатывать граничные случаи для определения типа карты", () => {
    expect(detectCardType("4")).toBe(null); // Слишком короткий
    expect(detectCardType("41")).toBe(null); // Слишком короткий
    expect(detectCardType("411")).toBe(null); // Слишком короткий
    expect(detectCardType("4111")).toBe("visa"); // Минимальная длина для определения
  });

  test("должен возвращать информацию о карте", () => {
    const visaInfo = getCardInfo("visa");
    expect(visaInfo.name).toBe("Visa");
    expect(visaInfo.length).toContain(16);

    const amexInfo = getCardInfo("amex");
    expect(amexInfo.name).toBe("American Express");
    expect(amexInfo.length).toContain(15);

    const discoverInfo = getCardInfo("discover");
    expect(discoverInfo.name).toBe("Discover");
    expect(discoverInfo.length).toContain(16);

    const mirInfo = getCardInfo("mir");
    expect(mirInfo.name).toBe("Мир");
    expect(mirInfo.length).toContain(16);
  });

  test("должен возвращать null для неизвестного типа карты", () => {
    expect(getCardInfo("unknown")).toBe(null);
    expect(getCardInfo("")).toBe(null);
    expect(getCardInfo(null)).toBe(null);
  });

  test("должен возвращать false для неизвестного типа карты в isValidLength", () => {
    expect(isValidLength("4532015112830366", "unknown")).toBe(false);
    expect(isValidLength("4532015112830366", "")).toBe(false);
    expect(isValidLength("4532015112830366", null)).toBe(false);
  });

  test("должен возвращать все поддерживаемые типы карт", () => {
    const types = getSupportedCardTypes();
    expect(types).toContain("visa");
    expect(types).toContain("mastercard");
    expect(types).toContain("amex");
    expect(types).toContain("mir");
    expect(types).toContain("discover");
    expect(types).toHaveLength(5);
  });
});
