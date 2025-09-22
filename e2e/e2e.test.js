import puppeteer from "puppeteer";
import { fork } from "child_process";

jest.setTimeout(30000);

describe("Credit Card Validator E2E", () => {
  let browser = null;
  let page = null;
  let server = null;
  const baseUrl = "http://localhost:9000";

  beforeAll(async () => {
    server = fork(`${__dirname}/e2e.server.js`);
    await new Promise((resolve, reject) => {
      server.on("error", reject);
      server.on("message", (message) => {
        if (message === "ok") {
          resolve();
        }
      });
    });

    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    page = await browser.newPage();
  });

  afterAll(async () => {
    if (browser) {
      await browser.close();
    }
    if (server) {
      server.kill();
    }
  });

  test("should load the Credit Card Validator page", async () => {
    await page.goto(baseUrl);

    const title = await page.title();
    expect(title).toBe("Credit Card Validator");

    const heading = await page.$eval("h1", (el) => el.textContent);
    expect(heading).toBe("Credit Card Validator");
  });

  test("should validate Visa card number", async () => {
    await page.goto(baseUrl);

    const input = await page.$("#cardInput");
    await input.type("4532015112830366");

    // Ждем обновления результата
    await page.waitForSelector(".validation-result.valid", { timeout: 5000 });

    const result = await page.$eval(
      ".validation-result",
      (el) => el.textContent,
    );
    expect(result).toContain("Valid Visa card");

    // Проверяем, что логотип Visa подсвечен
    const visaLogo = await page.$('.card-logo[data-type="visa"].valid');
    expect(visaLogo).toBeTruthy();
  });

  test("should detect invalid card number", async () => {
    await page.goto(baseUrl);

    const input = await page.$("#cardInput");
    await input.type("1234567812345678");

    // Ждем обновления результата
    await page.waitForSelector(".validation-result.invalid", { timeout: 5000 });

    const result = await page.$eval(
      ".validation-result",
      (el) => el.textContent,
    );
    expect(result).toContain("Invalid card number");
  });

  test("should format card number with spaces", async () => {
    await page.goto(baseUrl);

    const input = await page.$("#cardInput");
    await input.type("4532015112830366");

    const value = await page.$eval("#cardInput", (el) => el.value);
    expect(value).toBe("4532 0151 1283 0366");
  });

  test("should detect MasterCard", async () => {
    await page.goto(baseUrl);

    const input = await page.$("#cardInput");
    await input.type("5555555555554444");

    await page.waitForSelector(".validation-result.valid", { timeout: 5000 });

    const result = await page.$eval(
      ".validation-result",
      (el) => el.textContent,
    );
    expect(result).toContain("Valid MasterCard card");

    const mcLogo = await page.$('.card-logo[data-type="mastercard"].valid');
    expect(mcLogo).toBeTruthy();
  });

  test("should clear input and reset state", async () => {
    await page.goto(baseUrl);

    const input = await page.$("#cardInput");
    await input.type("4532015112830366");

    // Очищаем поле
    await input.click({ clickCount: 3 });
    await input.press("Backspace");

    // Проверяем, что результат скрыт
    const resultClass = await page.$eval(
      ".validation-result",
      (el) => el.className,
    );
    expect(resultClass).toContain("empty");
  });
});
