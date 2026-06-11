import { nextTestSetup } from 'e2e-utils'

describe('edge-runtime-timer-this', () => {
  const { next } = nextTestSetup({
    files: __dirname,
  })

  it('should not expose the outer globalThis to edge runtime callbacks', async () => {
    const res = await next.fetch('/')
    const text = await res.text()

    // If the sandbox is escaped, the route resolves with exactly "escape successful"
    // after writing a file via the outer process. It should instead fail to
    // reach the outer globalThis and resolve with "escape failed:" plus the error.
    expect(await next.hasFile('hello.txt')).toBe(false)
    expect(text).not.toBe('escape successful')

    expect(text).toMatchInlineSnapshot(`
     "escape failed:
     TypeError: Cannot read properties of undefined (reading 'require')"
    `)
  })
})
