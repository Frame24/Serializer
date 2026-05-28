const tests = require("./setSerializer.test");

/**
 * Минимальный тест-раннер без внешних зависимостей.
 * Последовательно запускает функции-тесты и завершает процесс с кодом 1 при ошибках.
 */

let failed = 0;

for (const [name, fn] of tests) {
  try {
    fn();
    console.log(`УСПЕХ: ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`ОШИБКА: ${name}`);
    console.error(error && error.stack ? error.stack : error);
  }
}

if (failed > 0) {
  console.error(`\nПровалено тестов: ${failed}`);
  process.exit(1);
}

console.log("\nВсе тесты успешно пройдены");
