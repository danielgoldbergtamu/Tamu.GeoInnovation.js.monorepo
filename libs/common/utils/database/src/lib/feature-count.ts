/**
 * How we count a layer's features: by asking for their object ids and taking the length, never with
 * `returnCountOnly`.
 *
 * Transportation's joined single-layer services on production answer `returnCountOnly` with `0`, as a success,
 * about one request in seven, while the same query for ids or features is right every time: measured on
 * 8 December 2026 as 7 of 30 and 8 of 30 zeros on `TS_Events/RetireeParking/MapServer/0` and
 * `TS_Events/VendorParking/MapServer/0`, against 30 of 30 correct id lists on each (#4147). A wrong `0` cannot be
 * told from an empty layer, so a check that trusts it fails at random, or passes a layer that is really empty.
 * Asking a different question that is right every time is the fix; a retry would only hide the wrong answer.
 */

/**
 * The query parameters that count the features matching `where`, to send to a layer's `/query`.
 */
export function featureCountParams(where = '1=1'): { where: string; returnIdsOnly: 'true'; f: 'json' } {
  return { where, returnIdsOnly: 'true', f: 'json' };
}

/**
 * The number of features in an answer to {@link featureCountParams}: the length of its `objectIds`. A service answers
 * `"objectIds": null` when nothing matches, which is a count of 0.
 */
export function countObjectIds(objectIds: readonly unknown[] | null | undefined): number {
  return Array.isArray(objectIds) ? objectIds.length : 0;
}

/**
 * An answer to {@link featureCountParams} in the shape a `returnCountOnly` answer has, `{ count }`, so a caller that
 * read `.count` reads the same number. An error answer, or anything that is not an answer to an ids query, is returned
 * as it is, so it is still reported as before.
 */
export function featureCountAnswer<T>(body: T): T | { count: number } {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const answer = body as { error?: unknown; objectIds?: unknown };

  if (answer.error !== undefined || !('objectIds' in answer)) {
    return body;
  }

  if (answer.objectIds !== null && !Array.isArray(answer.objectIds)) {
    return body;
  }

  return { count: countObjectIds(answer.objectIds as unknown[] | null) };
}
