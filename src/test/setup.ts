import "@testing-library/jest-dom/vitest"

import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

Object.assign(globalThis, { __UI_SDK_STRICT__: true })

// jsdom doesn't lay out popovers or scroll highlighted menu items into view.
Element.prototype.scrollIntoView ??= () => {}
Element.prototype.checkVisibility ??= function () {
  return !this.closest("[hidden]")
}
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
const popoverStyles = document.createElement("style")
popoverStyles.textContent = "[popover][data-open] { display: block !important }"
document.head.append(popoverStyles)

afterEach(() => {
  cleanup()
})
