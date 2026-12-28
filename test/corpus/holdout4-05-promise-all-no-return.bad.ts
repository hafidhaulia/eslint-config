// @path src/server/chat/archive-channels.ts
// @why The map callback has braces and no return, so Promise.all waits for undefined values and not for the archive calls.
interface Channel {
  id: string
  lastMessageAt: Date
}

interface ChannelApi {
  listChannels(workspaceId: string): Promise<Channel[]>
  archive(channelId: string): Promise<void>
}

const DAY_MS = 24 * 60 * 60 * 1000

export async function archiveInactiveChannels(
  api: ChannelApi,
  workspaceId: string,
  now: Date,
  maxIdleDays = 90,
) {
  const channels = await api.listChannels(workspaceId)
  const cutoff = now.getTime() - maxIdleDays * DAY_MS
  const inactive = channels.filter(channel => channel.lastMessageAt.getTime() < cutoff)

  await Promise.all(inactive.map((channel) => {
    api.archive(channel.id) // BAD
  }))

  return { archived: inactive.length }
}
