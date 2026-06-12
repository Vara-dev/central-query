import { MeetingsOptions } from "../endpoint-options.types.js"

export const validateTemporalParams = (
  queryParams: Partial<MeetingsOptions>,
  rawLimit?: string,
) => {
  if (queryParams.scheduled === false) {
    return {
      validatedStart: undefined,
      validatedHours: undefined,
      limit: rawLimit ? parseInt(rawLimit, 10) : 1000,
    }
  }

  const hasOtherParams =
    !!rawLimit ||
    queryParams.type !== undefined ||
    queryParams.formats !== undefined ||
    queryParams.features !== undefined ||
    queryParams.communities !== undefined ||
    queryParams.languages !== undefined ||
    queryParams.nameQuery !== undefined

  const startProvided = queryParams.start !== undefined
  const hoursProvided =
    typeof queryParams.hours === "number" && !isNaN(queryParams.hours)

  let validatedStart: string | undefined
  let validatedHours: number | undefined

  if (!startProvided && !hoursProvided && !hasOtherParams) {
    // Case 1 — empty query: apply both defaults
    validatedStart = new Date().toISOString()
    validatedHours = 1
  } else if (hoursProvided && !startProvided) {
    // Case 2 — hours only: auto-add start=now
    validatedStart = new Date().toISOString()
    validatedHours = queryParams.hours
  } else if (startProvided && !hasOtherParams) {
    // Case 3 — start (±hours), no other params: default hours=1 if absent
    validatedStart = queryParams.start
    validatedHours = hoursProvided ? queryParams.hours : 1
  } else {
    // Case 4 — other params present: only use what's explicit
    validatedStart = queryParams.start
    validatedHours = hoursProvided ? queryParams.hours : undefined
  }

  const limit = rawLimit
    ? parseInt(rawLimit, 10)
    : [validatedStart, validatedHours].every((param) => param === undefined)
    ? 300
    : 1000

  return { validatedStart, validatedHours, limit }
}
