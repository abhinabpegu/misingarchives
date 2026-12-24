/**
 * Formats an article's cover art attribution ("Photo courtesy: ..." or "Artwork by: ...")
 * when a credit is provided. Returns null if not applicable.
 */
export function formatCoverCredit(article) {
  const credit = article?.coverCredit?.trim()
  if (!credit) return null
  const type = article?.coverCreditType?.trim()
  if (type) return `${type}: ${credit}`
  if (/^(photo courtesy|artwork by|illustration by|image credit)\s*:/i.test(credit)) {
    return credit
  }
  return `Photo courtesy: ${credit}`
}
