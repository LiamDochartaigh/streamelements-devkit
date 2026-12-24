// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { cleanHtml, readMessage } from '@/utils/messageText'

const url = (id: string, size: string) => `https://static-cdn.jtvnw.net/emoticons/v2/${id}/default/light/${size}`
const img = (id: string, name: string) => `<img class="emote" srcset="${url(id, '1.0')} 1.0x,${url(id, '2.0')} 2.0x, ${url(id, '3.0')} 3.0x" src="${url(id, '1.0')}" alt="${name}" />`
const places = (html: string) => readMessage(html).emotes.map(({ start, end }) => [start, end])

describe('reading a message', () => {
  it('writes emotes by name and reads escaped characters', () => {
    expect(readMessage(`!cmd a &amp; b &lt;3&nbsp;${img('25', 'Kappa')}&nbsp;`).text).toBe('!cmd a & b <3 Kappa')
    expect(readMessage('<br>').text).toBe('')
  })

  it('finds where each emote is, as in the StreamElements docs', () => {
    expect(readMessage(`Test ${img('25', 'Kappa')} test`)).toEqual({
      text: 'Test Kappa test',
      emotes: [{ type: 'twitch', name: 'Kappa', id: '25', gif: false, start: 5, end: 9, urls: { 1: url('25', '1.0'), 2: url('25', '2.0'), 4: url('25', '3.0') } }],
    })
  })

  it('is not fooled by the same word typed out', () => {
    expect(places(`KappaPride is not ${img('25', 'Kappa')}`)).toEqual([[18, 22]])
    expect(places(`${img('25', 'Kappa')} ${img('25', 'Kappa')}<img src="x">`)).toEqual([[0, 4], [6, 10]])
  })

  it('cleans up what the message box leaves behind', () => {
    expect(cleanHtml('<br>a&nbsp;b&nbsp;')).toBe('a b')
  })
})
