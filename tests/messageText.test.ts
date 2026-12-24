// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { emotesIn, toPlainText } from '@/utils/messageText'

const url = (id: string, size: string) => `https://static-cdn.jtvnw.net/emoticons/v2/${id}/default/light/${size}`
const img = (id: string, name: string) => `<img class="emote" srcset="${url(id, '1.0')} 1.0x,${url(id, '2.0')} 2.0x, ${url(id, '3.0')} 3.0x" src="${url(id, '1.0')}" alt="${name}" />`

describe('message text', () => {
  it('writes emotes by name and reads escaped characters', () => {
    expect(toPlainText(`!cmd a &amp; b &lt;3&nbsp;${img('25', 'Kappa')}&nbsp;`)).toBe('!cmd a & b <3 Kappa')
    expect(toPlainText('<br>')).toBe('')
  })

  it('finds where each emote is, as in the StreamElements docs', () => {
    expect(emotesIn('Test Kappa test', `Test ${img('25', 'Kappa')} test`)).toEqual([
      { type: 'twitch', name: 'Kappa', id: '25', gif: false, start: 5, end: 9, urls: { 1: url('25', '1.0'), 2: url('25', '2.0'), 4: url('25', '3.0') } },
    ])
  })

  it('tells two of the same emote apart, and skips images without a name', () => {
    expect(emotesIn('Kappa Kappa', `${img('25', 'Kappa')} ${img('25', 'Kappa')}<img src="x">`).map(({ start, end }) => [start, end])).toEqual([[0, 4], [6, 10]])
  })
})
