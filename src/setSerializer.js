const {
  MIN_VALUE,
  MAX_VALUE,
  BYTE_LENGTH,
  FORMAT_PREFIX,
  BITSET_MODE,
  COMB_MODE
} = require("./constants");
const { normalizeSet } = require("./normalization");
const { serializeBitset, deserializeBitset } = require("./bitsetCodec");
const { serializeCombinadic, deserializeCombinadic } = require("./combinadicCodec");

/**
 * Публичный фасад сериализатора.
 * Здесь собран внешний API и логика выбора самого компактного кодека.
 */

/**
 * Сериализует множество чисел в ASCII-строку формата `v1:<mode><payload>`.
 * На вход можно передавать массив с дубликатами и любым порядком.
 * Внутри выбирается более короткий из режимов `b` и `c`.
 *
 * @param {number[]} input Исходный массив чисел.
 * @returns {string} Компактная ASCII-строка.
 */
function serialize(input) {
  const normalized = normalizeSet(input);
  const variants = [
    serializeCombinadic(normalized),
    serializeBitset(normalized)
  ];
  return variants.sort((a, b) => a.length - b.length)[0];
}

/**
 * Десериализует ASCII-строку формата `v1:<mode><payload>` обратно в множество.
 *
 * @param {string} serialized Строка в формате сериализатора.
 * @returns {number[]} Восстановленное множество чисел.
 */
function deserialize(serialized) {
  if (typeof serialized !== "string" || !serialized.startsWith(FORMAT_PREFIX) || serialized.length <= FORMAT_PREFIX.length) {
    throw new TypeError("Неподдерживаемый формат сериализации");
  }

  const mode = serialized[FORMAT_PREFIX.length];
  const payload = serialized.slice(FORMAT_PREFIX.length + 1);

  if (mode === BITSET_MODE) {
    return deserializeBitset(payload);
  }

  if (mode === COMB_MODE) {
    return deserializeCombinadic(payload);
  }

  throw new Error(`Неподдерживаемый режим сериализации: ${mode}`);
}

/**
 * Простая базовая сериализация через запятую.
 * Используется для сравнения длины.
 *
 * @param {number[]} values Упорядоченное множество чисел.
 * @returns {string} Строка вида "1,2,3".
 */
function simpleSerialization(values) {
  return values.join(",");
}

/**
 * Возвращает данные для оценки коэффициента сжатия относительно
 * простой сериализации.
 *
 * @param {number[]} values Исходный массив чисел.
 * @returns {{source:string, compact:string, sourceLength:number, compactLength:number, ratio:number}}
 */
function compressionRatio(values) {
  const normalized = normalizeSet(values);
  const source = simpleSerialization(normalized);
  const compact = serialize(normalized);
  return {
    source,
    compact,
    sourceLength: source.length,
    compactLength: compact.length,
    ratio: Number((source.length / compact.length).toFixed(3))
  };
}

module.exports = {
  serialize,
  deserialize,
  compressionRatio,
  normalizeSet,
  constants: {
    MIN_VALUE,
    MAX_VALUE,
    BYTE_LENGTH,
    FORMAT_PREFIX,
    BITSET_MODE,
    COMB_MODE
  }
};
