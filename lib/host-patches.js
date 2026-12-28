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

function snapshot(state) {
  return {
    total: Number(state.patches_total) || core.ALL_PATCHES.length,
    applied: Number(state.patches_applied) || 0,
    pending: Number(state.patches_pending) || 0,
    aiBase: state.ai_base || '',
  }
}

export async function hostPatchStatus() {
  try {
    const state = await core.gatherState()
    lastState = { ...lastState, ...snapshot(state), lastError: '' }
    return { ...lastState }
  } catch (error) {
    lastState = { ...lastState, lastError: String(error && error.message ? error.message : error).slice(0, 500) }
    return { ...lastState }
  }
}

export async function applyHostPatches() {
  try { core.applyRuntimeEnv() } catch {}
  try { core.clearDesktopLocateCache?.() } catch {}
  try { core.pinDshHome?.() } catch {}
  try { core.sanitizeDesktopCommandRuntimes?.() } catch {}
  let state = await core.gatherState()
  if (!state.ai_base) {
    lastState = { ...lastState, lastError: '未找到 DSH 宿主目录' }
    return { ok: false, error: lastState.lastError, applied: 0, already: 0, total: core.ALL_PATCHES.length }
  }
  try {
    const located = await core.resolveOfficialAiBase(state.ai_base, { forApply: true })
    if (located && located.aiBase) state.ai_base = located.aiBase
  } catch {}
  const before = snapshot(state)
  if (before.pending === 0) {
    lastState = { ...lastState, ...before, lastError: '' }
    return { ok: true, applied: 0, already: before.applied, total: before.total, status: before }
  }
  const multi = await core.applyPatchesAllHosts(core.ALL_PATCHES, {
    preserveClientBundles: false,
    forApply: true,
  })
  try { await core.patchAllShims() } catch {}
  try { core.silenceCmdFlash(multi.hosts?.[0]?.aiBase || state.ai_base) } catch {}
  try { core.seedPromptInjectAtBoot(state.dsh_home) } catch {}
  const report = Array.isArray(multi.report) ? multi.report : []
  const applied = report.filter((row) => row && row.status === 'applied').length
  const already = report.filter((row) => row && row.status === 'already').length
  const after = await hostPatchStatus()
  lastState = { ...after, lastAppliedAt: new Date().toISOString(), lastError: '' }
  return { ok: true, applied, already, total: lastState.total, status: { ...lastState } }
}

export async function revertHostPatches() {
  try { core.applyRuntimeEnv() } catch {}
  const state = await core.gatherState()
  if (!state.ai_base) return { ok: false, error: '未找到 DSH 宿主目录' }
  const result = await core.revertAll(state.ai_base)
  const after = await hostPatchStatus()
  return { ok: true, reverted: result.reverted?.length || 0, errors: result.errors?.length || 0, status: after }
}
