import { readFile, writeFile } from 'node:fs/promises'
import { compile } from 'tailwindcss'

// Compile only the prefixed utilities used by the Math Academy. No global reset.
const catalog = new URL('../src/catalog/', import.meta.url)
const files = await Promise.all(['MathAcademyHero.jsx', 'MathAcademyMap.jsx'].map((file) => readFile(new URL(file, catalog), 'utf8')))
const utilities = files.flatMap((file) => file.match(/ma:[^\s"']+/g) ?? [])
const compiler = await compile('@theme prefix(ma) {} @tailwind utilities;')
await writeFile(new URL('math-academy-utilities.css', catalog), compiler.build([...new Set(utilities)]))
