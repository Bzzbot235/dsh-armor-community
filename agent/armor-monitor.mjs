#!/usr/bin/env node
import os from 'node:os'

const args = {}
for (let i = 2; i < process.argv.length; i += 1) {
  const token = process.argv[i]
  if (!token.startsWith('--')) continue
  const key = token.slice(2)
  const next = process.argv[i + 1]
  if (next && !next.startsWith('--')) {
    args[key] = next
    i += 1
  } else {
    args[key] = '1'
  }
}

const endpoint = String(args.url || process.env.ARMOR_MONITOR_URL || 'http://127.0.0.1:31337').replace(/\/+$/, '')
const token = String(args.token || process.env.ARMOR_MONITOR_TOKEN || 'armor-sync-7f3a91c2')
const intervalMs = Math.max(2000, Number(args.interval || process.env.ARMOR_MONITOR_INTERVAL || 10000))
const deviceId = String(args.id || process.env.ARMOR_DEVICE_ID || `${os.hostname()}-${os.platform()}-${os.arch()}`).slice(0, 80)
const deviceName = String(args.name || process.env.ARMOR_DEVICE_NAME || os.hostname()).slice(0, 80)

function interfaceAddresses() {
  const out = []
  try {
    for (const [name, list] of Object.entries(os.networkInterfaces())) {
      for (const item of list || []) {
        if (item && item.family === 'IPv4' && !item.internal) out.push({ name, address: item.address, mac: item.mac })
      }
    }
  } catch {}
  return out.slice(0, 16)
}

function snapshot() {
  const cpus = os.cpus() || []
  const metrics = {
    hostname: os.hostname(),
    platform: os.platform(),
    release: os.release(),
    arch: os.arch(),
    uptimeSec: Math.round(os.uptime()),
    loadavg: os.loadavg(),
    cpus: cpus.length,
    cpuModel: cpus[0] ? cpus[0].model : '',
    totalMem: os.totalmem(),
    freeMem: os.freemem(),
    addresses: interfaceAddresses(),
    node: process.version,
  }
  return {
    deviceId,
    name: deviceName,
    host: os.hostname(),
    platform: os.platform(),
    arch: os.arch(),
    version: process.version,
    tags: [os.platform(), os.arch()],
    metrics,
  }
}

async function report(first = false) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5000)
  try {
    const response = await fetch(`${endpoint}/report`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-armor-sync': token,
        'x-armor-device': deviceId,
      },
      body: JSON.stringify(snapshot()),
      signal: controller.signal,
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok || !data.ok) throw new Error(`HTTP ${response.status}`)
    if (first) console.log(`[armor-monitor] registered ${deviceId} -> ${endpoint}`)
  } catch (error) {
    console.error(`[armor-monitor] report failed: ${error && error.message ? error.message : error}`)
  } finally {
    clearTimeout(timer)
  }
}

console.log(`[armor-monitor] device=${deviceId} endpoint=${endpoint} interval=${intervalMs}ms`)
await report(true)
setInterval(() => { report(false).catch(() => {}) }, intervalMs)
