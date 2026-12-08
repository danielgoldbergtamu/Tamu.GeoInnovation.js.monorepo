import { countObjectIds, featureCountAnswer, featureCountParams } from './feature-count';

describe('featureCountParams (#4147)', () => {
  it('asks for ids, never for a count', () => {
    expect(featureCountParams("LotType = 'Garage'")).toEqual({
      where: "LotType = 'Garage'",
      returnIdsOnly: 'true',
      f: 'json'
    });
    expect(featureCountParams()).toEqual({ where: '1=1', returnIdsOnly: 'true', f: 'json' });
    expect(featureCountParams()).not.toHaveProperty('returnCountOnly');
  });
});

describe('countObjectIds (#4147)', () => {
  it('counts the ids, and reads no ids as none', () => {
    expect(countObjectIds([3, 5, 8])).toBe(3);
    expect(countObjectIds([])).toBe(0);
    expect(countObjectIds(null)).toBe(0);
    expect(countObjectIds(undefined)).toBe(0);
  });
});

describe('featureCountAnswer (#4147)', () => {
  it("reads an ids answer as a count answer, so a caller's `.count` is the true number", () => {
    // TS_Events/VendorParking/MapServer/0 on production, 8 December 2026: 62 ids every time.
    const ids = Array.from({ length: 62 }, (_, i) => i + 1);

    expect(featureCountAnswer({ objectIdFieldName: 'GIS.TS.ParkingLots.OBJECTID', objectIds: ids })).toEqual({ count: 62 });
  });

  it('reads `"objectIds": null`, which is how a service says nothing matched, as 0', () => {
    expect(featureCountAnswer({ objectIdFieldName: 'OBJECTID', objectIds: null })).toEqual({ count: 0 });
  });

  it('passes an error, and anything that is not an ids answer, through as it is', () => {
    const refusal = { error: { code: 400, message: 'Unable to complete operation.' } };

    expect(featureCountAnswer(refusal)).toBe(refusal);
    expect(featureCountAnswer(null)).toBeNull();
    expect(featureCountAnswer({ count: 7 })).toEqual({ count: 7 });
    expect(featureCountAnswer({ objectIds: 'not a list' })).toEqual({ objectIds: 'not a list' });
  });
});
