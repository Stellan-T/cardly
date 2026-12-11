import { afterEach, describe, expect, it, vi } from 'vitest'

describe('tts voices', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('reading the voice list does not notify listeners (no render loop without voices)', async () => {
    vi.stubGlobal('speechSynthesis', { getVoices: () => [], addEventListener: () => {} })
    const tts = await import('./tts')
    const listener = vi.fn()
    tts.onVoicesChanged(listener)
    tts.getVoices()
    tts.voicesFor('en')
    expect(listener).not.toHaveBeenCalled()
  })
})
