import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { io } from 'socket.io-client'
import { describe, expect, it } from 'vitest'
import { parseFieldTypes } from '../plugins/custom-fields-types'
import { compileWidget } from '../plugins/custom-transformer'
import { attachSocket } from '../plugins/vite-socket-io'
import { fieldGroups, groupOf } from '@/utils/fields'
import { SOCKET_PATH } from '@/utils/socketPath'
import { applyFields } from '@/utils/template'

describe('widget code', () => {
  it('compiles TypeScript to a script that runs on its own', async () => {
    const js = await compileWidget('type A = string;\nconst a: A = "ok";\n(globalThis as any).result = a; // done\nexport {};', 'custom.ts')
    expect(js).not.toContain('export')
    new Function(js)()
    expect((globalThis as any).result).toBe('ok')
  })

  it('puts field values in as they are', () => {
    expect(applyFields('{{ price }} {price} {{other}}', { price: { value: "$& it's $1" } })).toBe("$& it's $1 $& it's $1 {{other}}")
    expect(applyFields('a{{size}}px', { size: { value: 0 } })).toBe('a0px')
  })

  it('types the fields it used to leave out', () => {
    const { parsedProps } = parseFieldTypes(JSON.stringify({
      sound: { type: 'sound-input', value: '' }, images: { type: 'image-input', multiple: true }, widgetDuration: { type: 'hidden', value: 15 },
    }))
    expect(parsedProps).toEqual(['sound: string;', 'images: string[];', 'widgetDuration: number;'])
  })

  it('has a group for fields without one', () => {
    const fields = { a: { group: 'Text' }, b: {}, c: { group: 'Text' } }
    expect(fieldGroups(fields)).toEqual(['Text', groupOf(fields.b)])
  })
})

describe('devkit socket', () => {
  it('shares the dev server and tells every open page', async () => {
    const server = createServer()
    const sockets = attachSocket(server)
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    const pages = [io(url, { path: SOCKET_PATH }), io(url, { path: SOCKET_PATH })]
    try {
      await Promise.all(pages.map(page => new Promise<void>(resolve => page.on('connect', () => resolve()))))
      const heard = Promise.all(pages.map(page => new Promise(resolve => page.on('kvstore:update', resolve))))
      pages[0].emit('kvstore:update', { key: 'a', value: { b: 1 } })
      expect(await heard).toEqual([{ key: 'a', value: { b: 1 } }, { key: 'a', value: { b: 1 } }])
    } finally {
      pages.forEach(page => page.disconnect())
      await sockets.close()
    }
  })
})
