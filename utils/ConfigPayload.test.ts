import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parse } from '@vue/compiler-sfc'
import ts from 'typescript'
import { calculateCRC16XMODEM } from '../src/protocol/base.gen'

const yaml = require('js-yaml')
const protocol = yaml.load(readFileSync(resolve(__dirname, '../public/files/protocol-v3.yaml'), 'utf8'))
const { descriptor } = parse(readFileSync(resolve(__dirname, '../components/Protocol/Message.vue'), 'utf8'))
const script = ts.transpileModule(descriptor.script!.content, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText
const component: any = {}
new Function('require', 'exports', script)((id: string) => {
    if (id === 'vitepress') return { withBase: (path: string) => path }
    if (id === './Bytes.vue') return {}
    if (id.startsWith('../../')) return require('../' + id.slice(6))
    return require(id)
}, component)

const reportedSample = [3, 21, 0, 14, 0, 1, 0, 5, 1, 1, 2, 0, 7, 9, 2, 50, 0, 1, 1, 72, 162]
function config(fields: [number, number[]][]) {
    const bytes = [3, 0, 0, 14, 0, 1, 0, 5, 1, 1, fields.length, 0, ...fields.map(([type]) => type)]
    for (const [, value] of fields) bytes.push(value.length, ...value)
    bytes[1] = bytes.length + 2
    const crc = calculateCRC16XMODEM(bytes)
    return [...bytes, crc & 255, crc >> 8]
}
function payload(bytes: number[]) {
    return component.default.setup({
        byteString: bytes.join(' '), yamlData: protocol, readOnly: true, showValidation: true,
    }).byteSections.value.find((s: { label: string }) => s.label === 'Payload')
}

it('labels the exact LB-258 frame without changing the displayed payload bytes', () => {
    expect(payload(reportedSample)).toMatchObject({ value: '0x01 · Wake on Move', rawBytes: [1] })
})

it.each([
    [0, '0x00 · Default (active when armed)'],
    [0x85, '0x85 · Wake on Move, GPS in Standby, Keep Modem On'],
    [0x09, '0x09 · Wake on Move, Unknown bits: 0x08'],
])('decodes arming-mode value %i, including unknown bits', (value, expected) => {
    expect(payload(config([[7, [50, 0]], [9, [value]]]))?.value).toBe(expected)
})

it('uses the config key even if it follows the payload', () => {
    expect(payload(config([[9, [1]], [7, [50]]]))?.value).toBe('0x01 · Wake on Move')
})

it.each<[string, [number, number[]][]]>([
    ['an unknown key', [[7, [255]], [9, [1]]]],
    ['a different known key', [[7, [35]], [9, [1]]]],
    ['an absent key', [[9, [1]]]],
    ['repeated keys', [[7, [50]], [7, [35]], [9, [1]]]],
    ['repeated payloads', [[7, [50]], [9, [1]], [9, [2]]]],
    ['a payload longer than uint8', [[7, [50]], [9, [1, 2]]]],
])('keeps the generic payload view for %s', (_, fields) => {
    const section = payload(config(fields))
    expect(section.value).not.toMatch(/0x01 ·|Wake on Move|Unknown bits/)
    expect(section.rawBytes).toEqual(fields.find(([type]) => type === 9)![1])
})
