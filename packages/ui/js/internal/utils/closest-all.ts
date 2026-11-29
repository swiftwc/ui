export default function <T extends Element>(selector: string, element?: Element) {
  const matches: T[] = []

  let current = element?.closest<T>(selector) ?? undefined

  while (current) {
    matches.push(current)

    current = current.parentElement?.closest<T>(selector) ?? undefined
  }

  return matches
}
