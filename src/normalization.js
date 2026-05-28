const { MIN_VALUE, MAX_VALUE } = require("./constants");

/**
 * Модуль нормализации входа.
 */

/**
 * Нормализует входные данные до упорядоченного множества чисел.
 * - проверяет тип и диапазон значений;
 * - удаляет дубликаты;
 * - сортирует по возрастанию.
 *
 * @param {number[]} input Исходный массив чисел.
 * @returns {number[]} Упорядоченное множество без дубликатов.
 */
function normalizeSet(input) {
  if (!Array.isArray(input)) {
    throw new TypeError("Ожидается массив целых чисел");
  }
  if (input.length < 5 || input.length > 1000) {
    throw new RangeError("Размер входного массива должен быть от 5 до 1000 чисел");
  }

  const unique = new Set();
  for (const value of input) {
    if (!Number.isInteger(value)) {
      throw new TypeError(`Нецелое значение: ${value}`);
    }
    if (value < MIN_VALUE || value > MAX_VALUE) {
      throw new RangeError(`Число вне диапазона 1..300: ${value}`);
    }
    unique.add(value);
  }

  return [...unique].sort((a, b) => a - b);
}

module.exports = {
  normalizeSet
};
