import type React from 'react'

type HeadSlot = 'head-start' | 'head-end'

export function renderHeadCustomCode(
  _html: string | undefined,
  _slot: HeadSlot,
): React.ReactNode {
  return null
}

export function BodyCustomCode({ html: _html }: { html: string | undefined }) {
  return null
}
