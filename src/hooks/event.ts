export async function readEvent(stdin?: AsyncIterable<string | Buffer>): Promise<Record<string, unknown>> {
  const source = stdin ?? process.stdin
  let input = ''
  for await (const chunk of source) {
    input += chunk
  }
  try {
    return JSON.parse(input)
  } catch {
    return {}
  }
}

export function respond(message: string | null): void {
  if (!message) {
    console.log('{}')
    return
  }
  console.log(JSON.stringify({ systemMessage: message }))
}
