// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { GenerateEvent, type EventOptions } from '@/utils/events'
import { applyToSession, completeSession, freshSession } from '@/utils/session'

function after(type: Parameters<typeof GenerateEvent>[0], opts: EventOptions, session = freshSession()) {
  for (const event of GenerateEvent(type, opts)) applyToSession(session, event)
  return session
}

describe('session data', () => {
  it('adds what was actually given', () => {
    const session = after('cheer-latest', { name: 'Ann', amount: 500 })
    expect(session['cheer-goal'].amount).toBe(freshSession()['cheer-goal'].amount + 500)
    expect(session['cheer-latest']).toMatchObject({ name: 'ann', amount: 500 })
    expect(session['cheer-recent'][0]).toMatchObject({ name: 'ann', amount: 500, type: 'cheer' })
    expect(after('tip-latest', { amount: 2.5 })['tip-goal'].amount).toBe(freshSession()['tip-goal'].amount + 2.5)
  })

  it('counts every sub of a bulk gift once', () => {
    const session = after('subscriber-latest', { amount: 5, bulkGifted: true, tier: '2000' })
    expect(session['subscriber-goal'].amount).toBe(5)
    expect(session['subscriber-total'].count).toBe(5)
    expect(session['subscriber-gifted-session'].count).toBe(5)
    expect(session['subscriber-points'].amount).toBe(10)
  })

  it('tells new subs and resubs apart', () => {
    const session = after('subscriber-latest', { months: 6 }, after('subscriber-latest', {}))
    expect(session['subscriber-new-session'].count).toBe(1)
    expect(session['subscriber-resub-session'].count).toBe(1)
    expect(session['subscriber-resub-latest'].amount).toBe(6)
  })

  it('adds up what the leader gave', () => {
    // More than the leader in the sample data has.
    const session = after('cheer-latest', { name: 'Ann', amount: 100 }, after('cheer-latest', { name: 'Ann', amount: 1_000_000 }))
    expect(session['cheer-session-top-donator']).toEqual({ name: 'ann', amount: 1_000_100 })
    expect(session['cheer-session-top-donation']).toEqual({ name: 'ann', amount: 1_000_000 })
  })

  it('never changes the defaults, so a reset really resets', () => {
    after('follower-latest', {})
    expect(freshSession()['follower-goal'].amount).toBe(0)
  })

  it('fills in what an older saved session is missing', () => {
    const session = completeSession({ 'follower-goal': { amount: 7 } })
    expect(session['follower-goal'].amount).toBe(7)
    expect(session['raid-latest']).toBeDefined()
  })
})
