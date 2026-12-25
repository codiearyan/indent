import { createHash } from 'crypto'
import { readdirSync, readFileSync } from 'fs'
import { join, relative, sep } from 'path'
import { gzipSync } from 'zlib'

// Runs in the site build too (scripts/build-packs.mjs), so it imports only Node built-ins.

const SYSTEM_FILES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini'])

/** Every file of a repo as a sorted forward-slash path, so a pack is the same on every machine. */
export function packFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !SYSTEM_FILES.has(entry.name))
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort()
}

/** A hash of a repo's files: a repo whose files did not change keeps its version. */
export function packVersion(dir: string): string {
  const hash = createHash('sha256')
  for (const file of packFiles(dir)) {
    const data = readFileSync(join(dir, file))
    hash.update(`${file}\0${data.length}\0`).update(data)
  }
  return hash.digest('hex').slice(0, 12)
}

const octal = (value: number, width: number): string =>
  `${value.toString(8).padStart(width - 1, '0')}\0`

/** A tar header holds 100 bytes of a path, and 155 more for the folders in front of it. */
function splitPath(path: string): { name: string; prefix: string } {
  if (Buffer.byteLength(path) <= 100) return { name: path, prefix: '' }
  for (let at = path.indexOf('/'); at > 0; at = path.indexOf('/', at + 1)) {
    const [prefix, name] = [path.slice(0, at), path.slice(at + 1)]
    if (Buffer.byteLength(name) <= 100 && Buffer.byteLength(prefix) <= 155) return { name, prefix }
  }
  throw new Error(`Path too long for a pack: ${path}`)
}

function tarHeader(path: string, size: number): Buffer {
  const { name, prefix } = splitPath(path)
  const header = Buffer.alloc(512)
  header.write(name, 0)
  header.write(prefix, 345)
  header.write(octal(0o644, 8), 100)
  header.write(octal(0, 8), 108)
  header.write(octal(0, 8), 116)
  header.write(octal(size, 12), 124)
  header.write(octal(0, 12), 136)
  header.write(' '.repeat(8), 148)
  header.write('0', 156)
  header.write('ustar\u000000', 257)
  const sum = header.reduce((total, byte) => total + byte, 0)
  header.write(`${sum.toString(8).padStart(6, '0')}\0 `, 148)
  return header
}

/** Files as a tar.gz with fixed modes and times. */
export function tarGz(entries: { name: string; data: Buffer }[]): Buffer {
  const parts: Buffer[] = []
  for (const { name, data } of entries) {
    parts.push(tarHeader(name, data.length), data, Buffer.alloc((512 - (data.length % 512)) % 512))
  }
  parts.push(Buffer.alloc(1024))
  return gzipSync(Buffer.concat(parts), { level: 9 })
}

/**
 * A repo as a tar.gz, so the same files always give the same bytes: an app holding an older
 * index still gets the archive whose checksum it expects.
 */
export function packArchive(dir: string): Buffer {
  return tarGz(packFiles(dir).map((name) => ({ name, data: readFileSync(join(dir, name)) })))
}
