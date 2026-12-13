import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, ref, useTemplateRef } from 'vue'
import FloatingDock from './FloatingDock.vue'

beforeEach(() => {
  vi.stubGlobal('computed', computed)
  vi.stubGlobal('useTemplateRef', useTemplateRef)
  vi.stubGlobal('useDraggableDock', () => ({
    dragging: ref(false),
    dockStyle: ref({}),
    onKeydown: () => {},
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function mountDock(props: Record<string, unknown> = {}) {
  return mount(FloatingDock, {
    props: { storageKey: 'test:dock', label: 'Test', ...props },
    global: {
      stubs: { Teleport: true, UButton: true },
    },
  })
}

/** The fixed wrapper that covers the page: the first element in the (stubbed) teleport. */
function wrapperOf(wrapper: ReturnType<typeof mountDock>) {
  return wrapper.find('div.fixed').element as HTMLElement
}

describe('floatingDock stacking', () => {
  it('defaults to z-index 40 on the wrapper', () => {
    expect(wrapperOf(mountDock()).style.zIndex).toBe('40')
  })

  it('applies a numeric zIndex to the wrapper', () => {
    expect(wrapperOf(mountDock({ zIndex: 70 })).style.zIndex).toBe('70')
  })

  it('applies a CSS value for zIndex to the wrapper', () => {
    expect(wrapperOf(mountDock({ zIndex: 'var(--devtools-z-dock)' })).style.zIndex).toBe('var(--devtools-z-dock)')
  })

  it('no longer hard-codes a z class on the wrapper', () => {
    expect(wrapperOf(mountDock({ zIndex: 70 })).className).not.toMatch(/\bz-\d+\b/)
  })
})

describe('floatingDock controls slot', () => {
  const slots = { controls: '<span data-test="controls">site</span>', default: '<p data-test="panel">panel</p>' }

  it('is not rendered by default, even open', () => {
    const wrapper = mount(FloatingDock, {
      props: { storageKey: 'k', label: 'T', open: true },
      slots,
      global: {
        stubs: { Teleport: true, UButton: true },
      },
    })
    expect(wrapper.find('[data-test="controls"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="panel"]').exists()).toBe(true)
  })

  it('renders in the bar only while open with expand="left"', async () => {
    const wrapper = mount(FloatingDock, {
      props: {
        storageKey: 'k',
        label: 'T',
        expand: 'left',
        open: false,
      },
      slots,
      global: {
        stubs: { Teleport: true, UButton: true },
      },
    })
    expect(wrapper.find('[data-test="controls"]').exists()).toBe(false)
    await wrapper.setProps({ open: true })
    expect(wrapper.find('[data-test="controls"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="panel"]').exists()).toBe(true)
  })

  it('sizes to content and keeps the one minimum height with expand="left"', () => {
    const wrapper = mount(FloatingDock, {
      props: { storageKey: 'k', label: 'T', expand: 'left' },
      global: {
        stubs: { Teleport: true, UButton: true },
      },
    })
    expect(wrapper.html()).toContain('w-fit')
    expect(wrapper.html()).toContain('min-h-10')
    expect(wrapper.html()).not.toContain('w-56')
  })

  it('keeps the controls out of the bar, so opening cannot move or resize the bar', async () => {
    const wrapper = mount(FloatingDock, {
      props: {
        storageKey: 'k',
        label: 'T',
        expand: 'left',
        open: true,
      },
      slots,
      global: {
        stubs: { Teleport: true, UButton: true },
      },
    })
    const controls = wrapper.find('[data-test="controls"]').element.parentElement!
    expect(controls.className).toContain('absolute')
    expect(controls.className).toContain('min-h-10')
  })

  it('drops bottomClass for a free dock', () => {
    const wrapper = mount(FloatingDock, {
      props: {
        storageKey: 'k',
        label: 'T',
        drag: 'free',
        bottomClass: 'bottom-4',
      },
      global: {
        stubs: { Teleport: true, UButton: true },
      },
    })
    expect(wrapper.html()).not.toContain('bottom-4')
  })
})
