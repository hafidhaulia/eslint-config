// @path src/pages/reports/[id].tsx
// @why The date is changed to an ISO string before it goes to the page. Looks like the Date serialization error.
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next'
import Head from 'next/head'

interface Report {
  id: string
  title: string
  createdAt: Date
}

declare function findReport(id: string, sessionCookie: string): Promise<Report | null>

interface ReportProps {
  report: { id: string, title: string, createdAt: string }
}

export const getServerSideProps = (async ({ params, req }) => {
  const sessionCookie = req.cookies.session
  if (sessionCookie === undefined) {
    return { redirect: { destination: '/login', permanent: false } }
  }

  const id = params?.id
  const report = typeof id === 'string' ? await findReport(id, sessionCookie) : null
  if (!report) {
    return { notFound: true }
  }

  return {
    props: {
      report: { id: report.id, title: report.title, createdAt: report.createdAt.toISOString() },
    },
  }
}) satisfies GetServerSideProps<ReportProps>

export default function ReportPage({ report }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main>
      <Head>
        <title>{report.title}</title>
      </Head>
      <h1>{report.title}</h1>
      <time dateTime={report.createdAt}>{report.createdAt.slice(0, 10)}</time>
    </main>
  )
}
