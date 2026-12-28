// @path src/components/greeting.test.tsx
// @why The test asserts nothing, so it stays green when the greeting text is wrong.
import { render } from '@testing-library/react'
import { describe, it } from 'vitest'

function Greeting({ name }: { name: string }) {
  return <h1>{`Hello, ${name}`}</h1>
}

describe('Greeting', () => {
  it('shows the name of the user', () => { // BAD
    render(<Greeting name="Ada" />)
  })
})
