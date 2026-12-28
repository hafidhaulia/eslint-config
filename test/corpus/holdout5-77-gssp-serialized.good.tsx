// @path src/pages/accounts/[id].tsx
// @why The date is converted to a string before it is returned as a prop.
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next'

declare function findAccount(
  id: string,
): Promise<{ name: string; createdAt: Date } | null>

type PageProps = {
  account: { name: string; createdAt: string }
}

export const getServerSideProps: GetServerSideProps<PageProps> = async (
  context,
) => {
  const id = context.params?.id
  if (typeof id !== 'string') return { notFound: true }

  const account = await findAccount(id)
  if (!account) return { notFound: true }

  return {
    props: {
      account: {
        name: account.name,
        createdAt: account.createdAt.toISOString(),
      },
    },
  }
}

export default function AccountPage({
  account,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main>
      <h1>{account.name}</h1>
      <time dateTime={account.createdAt}>{account.createdAt.slice(0, 10)}</time>
    </main>
  )
}
