---
issue: 4175
title: The Quick Links block balances its two columns, with Fall Commencement eighth
testOnDev: |
  | Quick Links on All Maps ([#4175](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4175)) | [dev.aggiemap.tamu.edu/all-maps](https://dev.aggiemap.tamu.edu/all-maps) | The Quick Links block shows eight links, four in each column, with no half-empty last row. **Fall Commencement Ceremony** is last and opens the fall graduation map. The same block is at the foot of every All Maps category page |
---

### The Quick Links block balances its two columns, with Fall Commencement eighth

The Quick Links block renders in two columns that fill row by row. Since [#4167](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4167) put Micromobility first it held seven links, so the last row carried a single link against an empty space and the block looked unfinished.
([#4175](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4175))

**Fall Commencement Ceremony** is now eighth, so the columns are four and four.

| Order | | Order | |
| --- | --- | --- | --- |
| 1 | Micromobility | 5 | Timed Parking |
| 2 | Campus Main Parking | 6 | Night / Weekend |
| 3 | Visitor Parking | 7 | Break / Summer |
| 4 | Accessible Parking | **8** | **Fall Commencement Ceremony** |

`quickLinkOrder` is a field each map's own definition declares, so this is one data edit in one file.

**This entry is seasonal, and it is the only one that is.** Fall 2026 ceremonies are 11 and 12 December 2026, so from 13 December the block links prominently to an event that has happened. [#4176](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4176) is the dated reminder to move it to Spring, with the alternative of listing all three ceremonies instead and never having to do it again. The date is written beside the field in the definition too, because nothing in the repository notices a commencement date passing - which is how [#2754](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2754) left the fall dates a year stale for eleven months.

The order check added by #4167 now also asserts that the number of quick links stays **even**, so a ninth entry added without a tenth fails the build instead of quietly unbalancing the block again.
