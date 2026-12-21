export function normalizedAdminEmail(value: unknown): string | undefined {
  if (typeof value !== 'string') return
  const email = value.trim().toLowerCase()
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email) ? email : undefined
}

export const ownerEmail = 'sovanbarik07@gmail.com'

export function isOwnerIdentity(
  account: { provider?: string; providerAccountId?: string } | null | undefined,
  profile: { sub?: unknown; email?: unknown; email_verified?: unknown } | undefined,
): boolean {
  return account?.provider === 'google' && typeof profile?.sub === 'string' &&
    profile.sub.length > 0 && profile.sub === account.providerAccountId &&
    profile.email_verified === true && normalizedAdminEmail(profile.email) === ownerEmail
}
