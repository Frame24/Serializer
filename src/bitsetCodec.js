const {
  MIN_VALUE,
  MAX_VALUE,
  BYTE_LENGTH,
  FORMAT_PREFIX,
  BITSET_MODE
} = require("./constants");

/**
 * Кодек режима `v1:b`.
 * Представляет множество как битсет на 300 бит и кодирует его через base64url.
 */

/**
 * Преобразует множество чисел в фиксированную битовую маску на 300 бит.
 * @param {number[]} values Упорядоченное множество значений.
 * @returns {Uint8Array} Массив байтов битсета.
 */
function buildBitset(values) {
  const bytes = new Uint8Array(BYTE_LENGTH);
  for (const value of values) {
    const zeroBased = value - 1;
    const byteIndex = Math.floor(zeroBased / 8);
    const bitIndex = zeroBased % 8;
    bytes[byteIndex] |= 1 << bitIndex;
  }
  return bytes;
}

/**
 * Сериализует множество в формат режима `b`.
 * @param {number[]} values Упорядоченное множество.
 * @returns {string} Полная строка формата `v1:b<payload>`.
 */
function serializeBitset(values) {
  const bitset = buildBitset(values);
  const payload = Buffer.from(bitset).toString("base64url");
  return `${FORMAT_PREFIX}${BITSET_MODE}${payload}`;
}

/**
 * Восстанавливает множество из payload режима `b`.
 * @param {string} payload base64url-представление фиксированного битсета.
 * @returns {number[]} Упорядоченное множество.
 */
function deserializeBitset(payload) {
  const bytes = Buffer.from(payload, "base64url");
  if (bytes.length !== BYTE_LENGTH) {
    throw new Error(`Некорректный размер payload: ожидалось ${BYTE_LENGTH}, получено ${bytes.length}`);
  }

  const result = [];
  for (let n = MIN_VALUE; n <= MAX_VALUE; n += 1) {
    const zeroBased = n - 1;
    const byteIndex = Math.floor(zeroBased / 8);
    const bitIndex = zeroBased % 8;
    if ((bytes[byteIndex] & (1 << bitIndex)) !== 0) {
      result.push(n);
    }
  }
  return result;
}

module.exports = {
  serializeBitset,
  deserializeBitset
};
