// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import {
  GenerateBanEvent, GenerateChannelPointRedeem, GenerateDeleteMessageEvent, GenerateEvent, GenerateMessageEvent, GenerateRandomEvent, GenerateRandomMessage,
} from '@/utils/events'

const fields = (events: any[]) => events.map(({ event }) => event)

describe('test events', () => {
  it('makes random events without crashing', () => {
    for (let i = 0; i < 200; i++) {
      const [{ listener, event }] = GenerateRandomEvent() as any[]
      expect(listener).toMatch(/-latest$/)
      expect(event.name).toBeTruthy()
    }
  })

  it('names Twitch viewers by their login, and tippers as they typed it', () => {
    expect(fields(GenerateEvent('cheer-latest', { name: 'Ann', amount: 500 }))[0]).toMatchObject({ name: 'ann', displayName: 'Ann', amount: 500 })
    expect(fields(GenerateEvent('tip-latest', { name: 'Ann', amount: 2.5 }))[0]).toMatchObject({ name: 'Ann', amount: 2.5 })
  })

  it.each([undefined, 0, -5, '', NaN])('falls back to a sensible amount for %s', (amount) => {
    expect(fields(GenerateEvent('raid-latest', { amount: amount as number }))[0].amount).toBe(10)
  })

  it('sends a bulk gift, then one sub for each receiver', () => {
    const [gift, ...receivers] = fields(GenerateEvent('subscriber-latest', { name: 'Ann', amount: 3, tier: '2000', bulkGifted: true }))
    expect(gift).toMatchObject({ name: 'ann', sender: 'ann', amount: 3, bulkGifted: true, gifted: true, tier: '2000' })
    expect(receivers).toHaveLength(3)
    for (const receiver of receivers) {
      expect(receiver).toMatchObject({ sender: 'ann', amount: 1, gifted: true, isCommunityGift: true, tier: '2000' })
      expect(receiver.name).not.toBe('ann')
      expect(receiver).not.toHaveProperty('bulkGifted')
    }
  })

  it('sends a single gift to somebody else', () => {
    const events = fields(GenerateEvent('subscriber-latest', { name: 'Ann', gifted: true }))
    expect(events).toHaveLength(1)
    expect(events[0]).toMatchObject({ sender: 'ann', gifted: true, amount: 1 })
    expect(events[0].name).not.toBe('ann')
    expect(events[0]).not.toHaveProperty('isCommunityGift')
  })

  it('gives a resub its months, and a new sub one', () => {
    expect(fields(GenerateEvent('subscriber-latest', { months: 12, message: 'hi' }))[0]).toMatchObject({ amount: 12, message: 'hi', tier: '1000' })
    expect(fields(GenerateEvent('subscriber-latest', { tier: 'prime' }))[0]).toMatchObject({ amount: 1, tier: 'prime' })
  })

  it('uses the login for channel points', () => {
    expect(GenerateChannelPointRedeem({ redemption: 'Hydrate', amount: '50' as any, name: 'Ann', message: 'now' }).event.data)
      .toMatchObject({ username: 'ann', displayName: 'Ann', amount: 50, message: 'now' })
  })
})

describe('test messages', () => {
  it('keeps the message, its tags and its ids in step', () => {
    vi.useFakeTimers({ now: 5000 })
    const { data } = GenerateMessageEvent({ name: 'ann', renderedText: 'hi', displayColor: '#123456' }).event
    vi.useRealTimers()
    expect(data).toMatchObject({ nick: 'ann', displayName: 'Ann', text: 'hi', time: 5000, badges: [] })
    expect(data.tags).toMatchObject({ id: data.msgId, 'user-id': data.userId, color: '#123456', badges: '', mod: '0', 'tmi-sent-ts': '5000' })
  })

  it('marks somebody with a moderator badge as a moderator', () => {
    const { data } = GenerateRandomMessage().event
    expect(data.badges[0].type).toBe('moderator')
    expect(data.tags).toMatchObject({ badges: 'moderator/1', mod: '1' })
  })

  it('lists each emote once in the tag, and only those from Twitch', () => {
    const kappa = '<img src="https://static-cdn.jtvnw.net/emoticons/v2/25/default/dark/1.0" title="Kappa">'
    const { data } = GenerateMessageEvent({ renderedText: `${kappa} ${kappa} <img src="https://cdn.7tv.app/emote/01AB/1x.webp" title="EZ">` }).event
    expect(data.text).toBe('Kappa Kappa EZ')
    expect(data.tags.emotes).toBe('25:0-4,6-10')
    expect(data.emotes.map(({ type }) => type)).toEqual(['twitch', 'twitch', '7tv'])
  })

  it('puts a broadcaster in their own channel, even with a random name', () => {
    const { data } = GenerateMessageEvent({ renderedText: 'x', asBroadcaster: true }).event
    expect(data.channel).toBe(data.nick)
  })

  it('gives the same name the same user id', () => {
    const id = () => GenerateMessageEvent({ name: 'Bo', renderedText: 'x' }).event.data.userId
    expect(id()).toBe(id())
  })

  it('deletes each message once, then has nothing left to delete', () => {
    while (GenerateDeleteMessageEvent()) { /* clear the ones from other tests */ }
    const { msgId } = GenerateMessageEvent({ renderedText: 'x' }).event.data
    expect(GenerateDeleteMessageEvent()).toEqual({ listener: 'delete-message', event: { msgId } })
    expect(GenerateDeleteMessageEvent()).toBeUndefined()
    expect(GenerateBanEvent()?.listener).toBe('delete-messages')
  })
})
