/**
 * Центральное место с константами формата и ограничениями ТЗ.
 * Любые изменения диапазона значений или версии формата делаются здесь.
 */
const MIN_VALUE = 1;
const MAX_VALUE = 300;
const BITSET_SIZE = MAX_VALUE;
const BYTE_LENGTH = Math.ceil(BITSET_SIZE / 8);
const FORMAT_PREFIX = "v1:";
const BITSET_MODE = "b";
const COMB_MODE = "c";

module.exports = {
  MIN_VALUE,
  MAX_VALUE,
  BITSET_SIZE,
  BYTE_LENGTH,
  FORMAT_PREFIX,
  BITSET_MODE,
  COMB_MODE
};
