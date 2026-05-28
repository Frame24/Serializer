const { MAX_VALUE, FORMAT_PREFIX, COMB_MODE } = require("./constants");
const { encodeBigInt, decodeBigInt, encodeFixedBigInt } = require("./base94");

/**
 * Кодек режима `v1:c`.
 * Хранит множество через размер (k) и индекс (rank):
 * rank — это порядковый номер набора среди всех комбинаций C(300, k).
 */

const FIXED_K_WIDTH = 2;
const BINOM = buildBinomialTable(MAX_VALUE);

/**
 * Строит таблицу биномиальных коэффициентов 0..n.
 * @param {number} n Верхняя граница.
 * @returns {bigint[][]} Треугольник Паскаля в BigInt.
 */
function buildBinomialTable(n) {
  const table = Array.from({ length: n + 1 }, () => []);
  for (let row = 0; row <= n; row += 1) {
    table[row][0] = 1n;
    table[row][row] = 1n;
    for (let col = 1; col < row; col += 1) {
      table[row][col] = table[row - 1][col - 1] + table[row - 1][col];
    }
  }
  return table;
}

/**
 * Возвращает биномиальный коэффициент C(n, k).
 * @param {number} n Размер множества.
 * @param {number} k Размер комбинации.
 * @returns {bigint} Значение C(n, k).
 */
function choose(n, k) {
  if (k < 0 || k > n) {
    return 0n;
  }
  return BINOM[n][k] ?? 0n;
}

/**
 * Переводит отсортированную комбинацию в ее лексикографический rank.
 * @param {number[]} values Упорядоченное множество чисел 1..300.
 * @returns {bigint} Ранг комбинации.
 */
function rankCombination(values) {
  const zeroBased = values.map((v) => v - 1);
  const n = MAX_VALUE;
  const k = zeroBased.length;

  let rank = 0n;
  let prev = -1;
  for (let i = 0; i < k; i += 1) {
    const current = zeroBased[i];
    for (let candidate = prev + 1; candidate < current; candidate += 1) {
      rank += choose(n - 1 - candidate, k - 1 - i);
    }
    prev = current;
  }
  return rank;
}

/**
 * Восстанавливает комбинацию по размеру и rank.
 * @param {number} k Размер комбинации.
 * @param {bigint} rank Ранг комбинации.
 * @returns {number[]} Упорядоченное множество.
 */
function unrankCombination(k, rank) {
  const n = MAX_VALUE;
  const maxRank = choose(n, k);
  if (rank < 0n || rank >= maxRank) {
    throw new RangeError("Rank вне допустимого диапазона");
  }

  const zeroBased = [];
  let currentRank = rank;
  let lowerBound = 0;

  for (let i = 0; i < k; i += 1) {
    let selected = -1;
    for (let candidate = lowerBound; candidate <= n - (k - i); candidate += 1) {
      const block = choose(n - 1 - candidate, k - 1 - i);
      if (currentRank < block) {
        selected = candidate;
        break;
      }
      currentRank -= block;
    }
    if (selected === -1) {
      throw new Error("Не удалось восстановить комбинацию по rank");
    }
    zeroBased.push(selected);
    lowerBound = selected + 1;
  }

  return zeroBased.map((v) => v + 1);
}

/**
 * Сериализует множество в формат режима `c`.
 * @param {number[]} values Упорядоченное множество.
 * @returns {string} Полная строка формата `v1:c<payload>`.
 */
function serializeCombinadic(values) {
  const k = values.length;
  const rank = rankCombination(values);
  const kEncoded = encodeFixedBigInt(BigInt(k), FIXED_K_WIDTH);
  const rankEncoded = encodeBigInt(rank);
  return `${FORMAT_PREFIX}${COMB_MODE}${kEncoded}${rankEncoded}`;
}

/**
 * Восстанавливает множество из payload режима `c`.
 * @param {string} payload Закодированные `k` и `rank`.
 * @returns {number[]} Упорядоченное множество.
 */
function deserializeCombinadic(payload) {
  if (payload.length < FIXED_K_WIDTH + 1) {
    throw new Error("Payload режима c слишком короткий");
  }

  const k = Number(decodeBigInt(payload.slice(0, FIXED_K_WIDTH)));
  if (!Number.isInteger(k) || k < 0 || k > MAX_VALUE) {
    throw new RangeError("Некорректное значение k в payload режима c");
  }

  const rank = decodeBigInt(payload.slice(FIXED_K_WIDTH));
  return unrankCombination(k, rank);
}

module.exports = {
  serializeCombinadic,
  deserializeCombinadic
};
