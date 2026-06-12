import { validateTemporalParams } from "./utils/validateTemporalParams.js"

const NOW = "2026-01-01T00:00:00.000Z"
const EXPLICIT_START = "2026-06-01T08:00:00.000Z"

beforeEach(() => {
  jest.setSystemTime(new Date(NOW))
})

// Scenario 1: empty query — apply both defaults
test("(empty) → start=now, hours=1, limit=1000", () => {
  const result = validateTemporalParams({})
  expect(result.validatedStart).toBe(NOW)
  expect(result.validatedHours).toBe(1)
  expect(result.limit).toBe(1000)
})

// Scenario 2: ?start=X — default hours=1, no other params
test("?start=X → start=X, hours=1, limit=1000", () => {
  const result = validateTemporalParams({ start: EXPLICIT_START })
  expect(result.validatedStart).toBe(EXPLICIT_START)
  expect(result.validatedHours).toBe(1)
  expect(result.limit).toBe(1000)
})

// Scenario 3: ?hours=24 — auto-add start=now
test("?hours=24 → start=now, hours=24, limit=1000", () => {
  const result = validateTemporalParams({ hours: 24 })
  expect(result.validatedStart).toBe(NOW)
  expect(result.validatedHours).toBe(24)
  expect(result.limit).toBe(1000)
})

// Scenario 4: ?start=X&hours=24 — both explicit
test("?start=X&hours=24 → start=X, hours=24, limit=1000", () => {
  const result = validateTemporalParams({ start: EXPLICIT_START, hours: 24 })
  expect(result.validatedStart).toBe(EXPLICIT_START)
  expect(result.validatedHours).toBe(24)
  expect(result.limit).toBe(1000)
})

// Scenario 5: ?limit=25 — no time filter
test("?limit=25 → start=undefined, hours=undefined, limit=25", () => {
  const result = validateTemporalParams({}, "25")
  expect(result.validatedStart).toBeUndefined()
  expect(result.validatedHours).toBeUndefined()
  expect(result.limit).toBe(25)
})

// Scenario 6: ?start=X&limit=25 — start explicit, no hour limit
test("?start=X&limit=25 → start=X, hours=undefined, limit=25", () => {
  const result = validateTemporalParams({ start: EXPLICIT_START }, "25")
  expect(result.validatedStart).toBe(EXPLICIT_START)
  expect(result.validatedHours).toBeUndefined()
  expect(result.limit).toBe(25)
})

// Scenario 7: ?formats=["D"] — filter only, no time
test('?formats=["D"] → start=undefined, hours=undefined, limit=300', () => {
  const result = validateTemporalParams({ formats: ["D"] })
  expect(result.validatedStart).toBeUndefined()
  expect(result.validatedHours).toBeUndefined()
  expect(result.limit).toBe(300)
})

// Scenario 8: ?start=X&formats=["D"] — start + filter, no hour limit
test('?start=X&formats=["D"] → start=X, hours=undefined, limit=1000', () => {
  const result = validateTemporalParams({ start: EXPLICIT_START, formats: ["D"] })
  expect(result.validatedStart).toBe(EXPLICIT_START)
  expect(result.validatedHours).toBeUndefined()
  expect(result.limit).toBe(1000)
})

// Scenario 9: ?start=X&hours=24&limit=25 — all explicit
test("?start=X&hours=24&limit=25 → start=X, hours=24, limit=25", () => {
  const result = validateTemporalParams({ start: EXPLICIT_START, hours: 24 }, "25")
  expect(result.validatedStart).toBe(EXPLICIT_START)
  expect(result.validatedHours).toBe(24)
  expect(result.limit).toBe(25)
})

// Early-return: scheduled=false bypasses all temporal logic
test("scheduled=false → start=undefined, hours=undefined, limit=1000", () => {
  const result = validateTemporalParams({ scheduled: false })
  expect(result.validatedStart).toBeUndefined()
  expect(result.validatedHours).toBeUndefined()
  expect(result.limit).toBe(1000)
})

// Early-return: scheduled=false with explicit limit
test("scheduled=false&limit=50 → start=undefined, hours=undefined, limit=50", () => {
  const result = validateTemporalParams({ scheduled: false }, "50")
  expect(result.validatedStart).toBeUndefined()
  expect(result.validatedHours).toBeUndefined()
  expect(result.limit).toBe(50)
})
