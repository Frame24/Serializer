const assert = require("assert");
const { serialize, deserialize, compressionRatio, normalizeSet } = require("../src/setSerializer");

/**
 * Набор unit-тестов для проверки корректности и степени сжатия.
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
 * Проверяет, что serialize/deserialize сохраняют то же множество.
 */
function testRoundtripKeepsTheSameSet() {
  const source = [300, 2, 2, 1, 199, 100, 5];
  const encoded = serialize(source);
  const decoded = deserialize(encoded);
  assert.deepEqual(decoded, normalizeSet(source));
}

/**
 * Проверяет валидацию диапазона 1..300.
 */
function testThrowsForOutOfRangeValues() {
  assert.throws(() => serialize([1, 2, 3, 4, 301]), /вне диапазона/);
  assert.throws(() => serialize([0, 2, 3, 4, 5]), /вне диапазона/);
}

/**
 * Проверяет ограничение длины входа 5..1000.
 */
function testThrowsForInvalidInputLength() {
  assert.throws(() => serialize([1, 2, 3, 4]), /от 5 до 1000/);
}

/**
 * Проверяет, что на типовых средних/больших наборах коэффициент не ниже 2.
 */
function testCompressionIsAtLeastX2ForMediumAndLargeSets() {
  const cases = [
    Array.from({ length: 9 }, (_, i) => i + 1),
    uniqueRandomArray(50),
    uniqueRandomArray(100),
    uniqueRandomArray(300),
    Array.from({ length: 90 }, (_, i) => i + 10),
    Array.from({ length: 201 }, (_, i) => i + 100),
    Array.from({ length: 300 }, (_, i) => i + 1)
  ];

  for (const values of cases) {
    const { ratio } = compressionRatio(values);
    assert.ok(ratio >= 2, `Ожидали ratio >= 2, получили ${ratio}`);
  }
}

/**
 * Проверяет минимальный сценарий из 5 чисел: хотя бы какое-то сжатие.
 */
function testMinimalFiveElementsStillCompressesRelativeToSimple() {
  const values = [1, 2, 3, 4, 5];
  const { ratio } = compressionRatio(values);
  assert.ok(ratio > 1, `Ожидали ratio > 1 для 5 элементов, получили ${ratio}`);
}

/**
 * Проверяет, что дубликаты в плотном входе корректно схлопываются в множество.
 */
function testDenseDuplicatedInputIsNormalizedAndReversible() {
  const tripled = [];
  for (let i = 1; i <= 300; i += 1) {
    tripled.push(i, i, i);
  }
  const encoded = serialize(tripled);
  const decoded = deserialize(encoded);
  assert.equal(decoded.length, 300);
  assert.deepEqual(decoded, Array.from({ length: 300 }, (_, i) => i + 1));
}

module.exports = [
  ["roundtrip сохраняет то же множество", testRoundtripKeepsTheSameSet],
  ["ошибка при значениях вне диапазона", testThrowsForOutOfRangeValues],
  ["ошибка при некорректной длине входа", testThrowsForInvalidInputLength],
  ["сжатие минимум x2 для средних/больших наборов", testCompressionIsAtLeastX2ForMediumAndLargeSets],
  ["для 5 элементов есть реальное сжатие", testMinimalFiveElementsStillCompressesRelativeToSimple],
  ["дубликаты нормализуются и корректно восстанавливаются", testDenseDuplicatedInputIsNormalizedAndReversible]
];
