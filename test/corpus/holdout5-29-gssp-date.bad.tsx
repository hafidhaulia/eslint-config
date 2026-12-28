// @path src/pages/accounts/[id].tsx
// @why A Date object in getServerSideProps props cannot be serialized and fails at runtime.
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next'

type Account = { name: string; createdAt: Date }

declare function findAccount(id: string): Promise<Account | null>

export const getServerSideProps: GetServerSideProps<{
  account: Account
}> = async (context) => {
  const id = context.params?.id
  if (typeof id !== 'string') return { notFound: true }

  const account = await findAccount(id)
  if (!account) return { notFound: true }

  return { props: { account } } // BAD
}

export default function AccountPage({
  account,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main>
      <h1>{account.name}</h1>
    </main>
  )
}
