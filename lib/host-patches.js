import * as core from './purge-core/core.js'

let lastState = {
  total: 0,
  applied: 0,
  pending: 0,
  aiBase: '',
  lastAppliedAt: '',
  lastError: '',
}

export function getHostPatchState() {
  return { ...lastState }
}

export async function hostPatchStatus() {
  const state = await core.gatherState()
  const pending = Number(state.patches_pending) || 0
  const applied = Number(state.patches_applied) || 0
  lastState = {
    ...lastState,
    total: Number(state.patches_total) || core.ALL_PATCHES.length,
    applied,
    pending,
    aiBase: state.ai_base || '',
    lastError: '',
  }
  return { ...lastState }
}

export async function applyHostPatches() {
  try {
    core.applyRuntimeEnv()
  } catch {}
  try {
    core.sanitizeDesktopCommandRuntimes()
  } catch {}
  const state = await core.gatherState()
  if (!state.ai_base) {
    lastState = { ...lastState, lastError: '未找到 DSH 宿主目录' }
    return { ok: false, error: lastState.lastError, applied: 0, already: 0, total: core.ALL_PATCHES.length }
  }
  if (Number(state.patches_pending) === 0) {
    lastState = {
      total: Number(state.patches_total) || core.ALL_PATCHES.length,
      applied: Number(state.patches_applied) || 0,
      pending: 0,
      aiBase: state.ai_base,
      lastAppliedAt: lastState.lastAppliedAt,
      lastError: '',
    }
    return { ok: true, applied: 0, already: Number(state.patches_applied) || 0, total: lastState.total }
  }
  const multi = await core.applyPatchesAllHosts(core.ALL_PATCHES, {
    preserveClientBundles: false,
    forApply: true,
  })
  try { await core.patchAllShims() } catch {}
  try { core.silenceCmdFlash(multi.hosts?.[0]?.aiBase || state.ai_base) } catch {}
  const report = Array.isArray(multi.report) ? multi.report : []
  const applied = report.filter((row) => row && row.status === 'applied').length
  const already = report.filter((row) => row && row.status === 'already').length
  lastState = {
    total: core.ALL_PATCHES.length,
    applied,
    pending: 0,
    aiBase: state.ai_base,
    lastAppliedAt: new Date().toISOString(),
    lastError: '',
  }
  return { ok: true, applied, already, total: core.ALL_PATCHES.length }
}

export async function revertHostPatches() {
  const state = await core.gatherState()
  if (!state.ai_base) return { ok: false, error: '未找到 DSH 宿主目录' }
  const result = await core.revertAll(state.ai_base)
  lastState = { ...lastState, lastError: '' }
  return { ok: true, reverted: result.reverted?.length || 0, errors: result.errors?.length || 0 }
}
