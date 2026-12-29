import { mkdir, readFile, writeFile } from "fs/promises"
import os from "os"
import path from "path"
import type { PassportEstimate, PassportLead } from "@/lib/passport-types"

const ROOT =
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? path.join(os.tmpdir(), "vsiudy-passports")
    : path.join(process.cwd(), ".data", "passports")

export interface StoredPassport {
  id: string
  createdAt: string
  lead: PassportLead
  estimate: PassportEstimate
  files: string[]
}

function dirOf(id: string): string {
  return path.join(ROOT, id)
}

export function newPassportId(): string {
  const now = new Date()
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
    "-",
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0"),
    String(now.getSeconds()).padStart(2, "0"),
  ].join("")
  return `PR-${stamp}`
}

export async function savePassport(record: StoredPassport, pdf: Buffer, uploads: Array<{ name: string; bytes: Buffer }>) {
  const dir = dirOf(record.id)
  await mkdir(path.join(dir, "files"), { recursive: true })
  await writeFile(path.join(dir, "passport.json"), JSON.stringify(record, null, 2), "utf8")
  await writeFile(path.join(dir, "passport.pdf"), pdf)
  for (const file of uploads) {
    const safe = file.name.replace(/[^\w.\-а-яА-ЯіїєґІЇЄҐ]+/g, "_").slice(0, 80) || "file"
    await writeFile(path.join(dir, "files", safe), file.bytes)
  }
}

export async function readPassport(id: string): Promise<StoredPassport | null> {
  if (!/^PR-\d{8}-\d{6}$/.test(id)) return null
  try {
    const raw = await readFile(path.join(dirOf(id), "passport.json"), "utf8")
    return JSON.parse(raw) as StoredPassport
  } catch {
    return null
  }
}

export async function readPassportPdf(id: string): Promise<Buffer | null> {
  if (!/^PR-\d{8}-\d{6}$/.test(id)) return null
  try {
    return await readFile(path.join(dirOf(id), "passport.pdf"))
  } catch {
    return null
  }
}
