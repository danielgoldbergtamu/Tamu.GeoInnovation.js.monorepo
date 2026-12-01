/**
 * A mailroom answer, refused when it says the mail did not go (#4034).
 *
 * Mailroom answers a failed send with an error status. Until #4034 it answered with a success and the reason in
 * `exception`, and a mailroom not yet updated still does, so a caller checks this as well as the status: whichever of
 * the two is deployed first, a visitor is not told that a mail that failed was sent.
 */
export function mailroomAccepted<T>(answer: T): T {
  if ((answer as { exception?: unknown } | null | undefined)?.exception) {
    // Without the reason, which can name who the mail was to; mailroom keeps it in its own rejects.
    throw new Error('Mailroom answered that it did not send the mail');
  }

  return answer;
}
