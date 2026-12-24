// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { messageFromSender } from '@/utils/chatSender'

const cache = (changes = {}) => ({ displayName: 'Ann', userId: '', displayColor: '#123456', ...changes }) as any
const send = (changes = {}, message = {}) => (messageFromSender(cache(changes), { renderedText: 'hi', ...message }) as any).event.data

describe('messages from the Chat tab', () => {
  it('sends a plain viewer when nothing is switched on', () => {
    const data = send({ firstBadge: { type: 'no-badge-selected' } })
    expect(data).toMatchObject({ nick: 'ann', channel: 'test_channel', badges: [] })
    expect(data.tags).toMatchObject({ mod: '0', subscriber: '0', 'first-msg': '0' })
    expect(data.tags).not.toHaveProperty('msg-id')
  })

  it('makes the broadcaster chat in their own channel', () => {
    const data = send({ sendMsgAsBroadcaster: true, displayName: '' })
    expect(data.channel).toBe(data.nick)
  })

  it('passes on roles, highlights and rewards', () => {
    const { tags } = send({ sendMsgAsModerator: true, sendAsFirstMessage: true }, { highlighted: true, rewardId: 'r1' })
    expect(tags).toMatchObject({ mod: '1', 'first-msg': '1', 'msg-id': 'highlighted-message', 'custom-reward-id': 'r1' })
  })
})
