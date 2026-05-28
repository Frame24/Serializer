/**
 * Инфраструктурный модуль для кодирования BigInt в ASCII (base94).
 * Используется в компактном режиме, где множество представляется
 * через его размер (k) и уникальный индекс (rank).
 */
const BASE = 94n;
const BASE_CHAR_START = 33; // "!"
const BASE_CHAR_END = 126; // "~"

/**
 * Кодирует неотрицательное BigInt-число в строку base94.
 * @param {bigint} value Исходное значение.
 * @returns {string} ASCII-строка из диапазона "!".."~".
 */
function encodeBigInt(value) {
  if (value < 0n) {
    throw new RangeError("Нельзя кодировать отрицательное значение");
  }
  if (value === 0n) {
    return String.fromCharCode(BASE_CHAR_START);
  }

  let current = value;
  let out = "";
  while (current > 0n) {
    const digit = Number(current % BASE);
    out = String.fromCharCode(BASE_CHAR_START + digit) + out;
    current /= BASE;
  }
  return out;
}

/**
 * Декодирует строку base94 обратно в BigInt.
 * @param {string} text ASCII-строка в формате base94.
 * @returns {bigint} Восстановленное число.
 */
function decodeBigInt(text) {
  if (typeof text !== "string" || text.length === 0) {
    throw new TypeError("Пустая строка в decodeBigInt");
  }

  let value = 0n;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code < BASE_CHAR_START || code > BASE_CHAR_END) {
      throw new Error("Некорректный символ в base94");
    }
    value = value * BASE + BigInt(code - BASE_CHAR_START);
  }
  return value;
}

/**
 * Кодирует BigInt в base94 и дополняет строку слева до фиксированной ширины.
 * @param {bigint} value Исходное значение.
 * @param {number} width Требуемая длина строки.
 * @returns {string} Base94-строка фиксированной длины.
 */
function encodeFixedBigInt(value, width) {
  let encoded = encodeBigInt(value);
  while (encoded.length < width) {
    encoded = String.fromCharCode(BASE_CHAR_START) + encoded;
  }
  if (encoded.length > width) {
    throw new RangeError(`Значение ${value} не помещается в ${width} символа(ов)`);
  }
  return encoded;
}

module.exports = {
  encodeBigInt,
  decodeBigInt,
  encodeFixedBigInt
};
