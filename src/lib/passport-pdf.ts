import { spawn } from "child_process"
import { access, mkdtemp, readFile, rm, writeFile } from "fs/promises"
import os from "os"
import path from "path"
import { pathToFileURL } from "url"
import { renderPassportHtml } from "@/lib/passport-html"
import type { PassportEstimate } from "@/lib/passport-types"

const BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
].filter((value): value is string => Boolean(value))

function onServerless(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME)
}

async function browserPath(): Promise<string> {
  for (const candidate of BROWSER_CANDIDATES) {
    try {
      await access(candidate)
      return candidate
    } catch {
      continue
    }
  }
  throw new Error("Для PDF паспорта потрібен Chrome або Edge. Ключі ШІ не потрібні.")
}

function runBrowser(bin: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { windowsHide: true })
    let stderr = ""
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error("Друк паспорта зайняв занадто багато часу."))
    }, 30000)
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk)
    })
    child.on("error", (error) => {
      clearTimeout(timer)
      reject(error)
    })
    child.on("close", (code) => {
      clearTimeout(timer)
      if (code === 0) resolve()
      else reject(new Error(stderr.trim() || `Друк паспорта завершився з кодом ${code}.`))
    })
  })
}

async function printWithLocalBrowser(html: string): Promise<Buffer> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "passport-"))
  const htmlPath = path.join(dir, "passport.html")
  const pdfPath = path.join(dir, "passport.pdf")
  try {
    await writeFile(htmlPath, html, "utf8")
    const bin = await browserPath()
    await runBrowser(bin, [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--allow-file-access-from-files",
      "--no-pdf-header-footer",
      `--print-to-pdf=${pdfPath}`,
      pathToFileURL(htmlPath).href,
    ])
    return await readFile(pdfPath)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

async function printWithServerlessChromium(html: string): Promise<Buffer> {
  const chromium = (await import("@sparticuz/chromium")).default
  const puppeteer = await import("puppeteer-core")
  const browser = await puppeteer.launch({
    args: await puppeteer.defaultArgs({ args: chromium.args, headless: "shell" }),
    defaultViewport: { width: 794, height: 1123 },
    executablePath: await chromium.executablePath(),
    headless: "shell",
  })
  try {
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: "load" })
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    })
    return Buffer.from(pdf)
  } finally {
    await browser.close()
  }
}

export async function renderPassportPdf(id: string, estimate: PassportEstimate): Promise<Buffer> {
  const html = renderPassportHtml(id, estimate)
  if (onServerless()) return printWithServerlessChromium(html)
  return printWithLocalBrowser(html)
}
