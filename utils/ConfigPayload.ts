interface ConfigBitfieldFlag {
    id?: string
    name: string
}

interface ConfigKeyDefinition {
    id?: string
    type?: string
    bitfield?: Record<string, ConfigBitfieldFlag>
}

/** Resolve one Config key/payload pair; leave missing or repeated keys to the generic byte view. */
export function readSingleConfigKey(types: number[], data: number[]): number | undefined {
    if (types.filter(type => type === 7).length !== 1 || types.filter(type => type === 9).length !== 1) return

    let key: number | undefined
    let offset = 0
    for (const type of types) {
        const prefix = type < 128 ? 1 : 2
        if (offset + prefix > data.length) return

        const length = data[offset] + (prefix === 2 ? data[offset + 1] * 256 : 0)
        offset += prefix
        if (offset + length > data.length) return

        if (type === 7) {
            if (length !== 1 && length !== 2) return
            key = data[offset] + (length === 2 ? data[offset + 1] * 256 : 0)
        }
        offset += length
    }
    return offset === data.length ? key : undefined
}

const flagLabels: Record<string, string> = {
    moveOnly: 'Wake on Move',
    alwaysActive: 'Always Active',
    gpsInStandby: 'GPS in Standby',
    keepConnection: 'Keep Modem On',
}

/** Field 9 is generic bytes; use the type and bit masks of the selected catalogue entry. */
export function formatConfigBitfield(data: number[], key?: ConfigKeyDefinition): string | undefined {
    if (key?.type !== 'uint8' || !key.bitfield || data.length !== 1) return

    const value = data[0]
    const hex = (byte: number) => '0x' + byte.toString(16).toUpperCase().padStart(2, '0')
    if (value === 0 && key.id === 'armingMode') return '0x00 · Default (active when armed)'

    const flags: string[] = []
    let knownBits = 0
    for (const [bit, flag] of Object.entries(key.bitfield)) {
        const mask = Number(bit)
        if (!Number.isInteger(mask) || mask < 1 || mask > 255 || (mask & (mask - 1)) !== 0) continue
        knownBits |= mask
        if ((value & mask) !== 0) flags.push(flagLabels[flag.id ?? ''] ?? flag.name)
    }
    const unknownBits = value & ~knownBits
    if (unknownBits) flags.push('Unknown bits: ' + hex(unknownBits))
    return flags.length ? hex(value) + ' · ' + flags.join(', ') : hex(value)
}
