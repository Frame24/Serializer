const { compressionRatio } = require("../src/setSerializer");

/**
 * Скрипт для ручной демонстрации качества сжатия.
 * Выводит исходную/компактную строку и коэффициент по типовым кейсам из ТЗ.
 */

/**
 * Генерирует массив уникальных случайных чисел.
 * @param {number} length Размер массива.
 * @param {number} [min=1] Нижняя граница.
 * @param {number} [max=300] Верхняя граница.
 * @returns {number[]} Массив уникальных значений.
 */
function uniqueRandomArray(length, min = 1, max = 300) {
  const values = new Set();
  while (values.size < length) {
    const v = Math.floor(Math.random() * (max - min + 1)) + min;
    values.add(v);
  }
  return [...values];
}

/**
 * Возвращает вход, где каждое число 1..300 повторено 3 раза.
 * @returns {number[]} Массив длиной 900.
 */
function caseTripled() {
  const values = [];
  for (let i = 1; i <= 300; i += 1) {
    values.push(i, i, i);
  }
  return values;
}

const testCases = [
  { name: "simple_5", values: [1, 2, 3, 4, 5] },
  { name: "random_50", values: uniqueRandomArray(50) },
  { name: "random_100", values: uniqueRandomArray(100) },
  { name: "random_500_input", values: Array.from({ length: 500 }, () => Math.floor(Math.random() * 300) + 1) },
  { name: "random_1000_input", values: Array.from({ length: 1000 }, () => Math.floor(Math.random() * 300) + 1) },
  { name: "all_one_digit", values: Array.from({ length: 9 }, (_, i) => i + 1) },
  { name: "all_two_digits", values: Array.from({ length: 90 }, (_, i) => i + 10) },
  { name: "all_three_digits", values: Array.from({ length: 201 }, (_, i) => i + 100) },
  { name: "each_number_x3_input900", values: caseTripled() }
];

console.log("имя | режим | длинаИсходной | длинаКомпактной | коэффициент");
console.log("-----|-------|--------------|---------------|------");

for (const entry of testCases) {
  const result = compressionRatio(entry.values);
  const mode = result.compact.slice(3, 4);
  console.log(
    `${entry.name} | ${mode} | ${result.sourceLength} | ${result.compactLength} | ${result.ratio}`
  );
  console.log(`исходная: ${result.source}`);
  console.log(`компактная: ${result.compact}`);
  console.log("");
}
