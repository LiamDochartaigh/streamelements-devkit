import { beforeEach, describe, expect, it, vi } from 'vitest'
import { answerRequest, type ApiHost, type ApiRequest } from '@/utils/seApi'

let saved: Record<string, string>
let host: ApiHost
beforeEach(() => {
  saved = {}
  host = {
    storage: { getItem: key => saved[key] ?? null, setItem: (key, value) => { saved[key] = value } },
    isEditorMode: true, onStoreSet: vi.fn(), onSetField: vi.fn(),
  }
})
const ask = (request: string, data: ApiRequest = {}) => answerRequest({ request, ...data }, host)

describe('SE_API answers', () => {
  it('gives back a stored object as it is, and wraps anything else', () => {
    for (const [value, result] of [[{ a: 1 }, { a: 1 }], [5, { value: 5 }], ['{"a":1}', { value: '{"a":1}' }], [[1], { value: [1] }]] as const) {
      ask('store_set', { key: 'k', value })
      expect(ask('store_get', { key: 'k' }).result).toEqual(result)
      expect(host.onStoreSet).toHaveBeenLastCalledWith('k', value)
    }
  })

  it('answers for a key that was never set', () => {
    expect(ask('store_get', { key: 'nope' })).toEqual({ handled: true, result: { value: null } })
  })

  it('still finds what older versions of the kit saved, but not the kit\'s own settings', () => {
    saved = { score: '12', 'devkit-cache': '{}' }
    expect(ask('store_get', { key: 'score' }).result).toEqual({ value: '12' })
    expect(ask('store_get', { key: 'devkit-cache' }).result).toEqual({ value: null })
    ask('store_set', { key: 'devkit-cache', value: 'x' })
    expect(saved['devkit-cache']).toBe('{}')
  })

  it('answers every other call, so no widget waits forever', () => {
    expect(ask('counter_get', { key: 'deaths' }).result).toEqual({ id: 'deaths', count: 0 })
    expect(ask('overlay_status').result).toEqual({ isEditorMode: true, muted: false })
    expect(ask('sanitize', { message: 'hi' }).result).toEqual({ skip: false, result: { message: 'hi' } })
    expect(ask('sanitize', { message: { message: 'hi' } }).result).toEqual({ skip: false, result: { message: 'hi' } })
    expect(ask('resume_queue').handled).toBe(true)
  })

  it('takes cheers out of a message, as in the StreamElements docs', () => {
    expect(ask('cheer_filter', { message: 'shamrock100 This is a cheer message cheer100 cheer100 cheerwhal100' }).result).toBe('This is a cheer message')
    expect(ask('cheer_filter', { message: 'my ps5 broke, user123 cheer100' }).result).toBe('my ps5 broke, user123')
  })

  it('reloads after setField unless told not to', () => {
    ask('set_field', { key: 'color', value: 'red' })
    expect(host.onSetField).toHaveBeenLastCalledWith('color', 'red', true)
    ask('set_field', { key: 'color', value: 'red', reload: false })
    expect(host.onSetField).toHaveBeenLastCalledWith('color', 'red', false)
  })

  it('leaves messages that are not requests alone', () => {
    expect(answerRequest({}, host).handled).toBe(false)
  })
})
