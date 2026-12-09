/*
 * ALfA teaching engine — bridge (runs in <head>, before the prototype's own script).
 *
 * The React app opens /proto/engine.html in a full-screen frame and puts a boot object on
 * window.__ALFA_BOOT before it does. This file reads it and gives the prototype:
 *   window.__ALFA_LS     its storage (instead of the browser's): values come from the API for the
 *                        signed-in user, and every change is sent back to the API by the React side
 *   window.__ALFA_START  the first screen to show
 * Opened on its own (no React parent), it falls back to the browser's storage so the prototype
 * still runs for design checks.
 */
(function () {
  var B = null
  try { B = window.parent !== window ? window.parent.__ALFA_BOOT || null : null } catch (e) { B = null }
  window.__ALFA = B

  if (!B) {
    try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); window.__ALFA_LS = localStorage }
    catch (e) {
      var m0 = {}
      window.__ALFA_LS = { getItem: function (k) { return k in m0 ? m0[k] : null }, setItem: function (k, v) { m0[k] = String(v) }, removeItem: function (k) { delete m0[k] } }
    }
    return
  }

  // device-only settings that must not follow the user to another device
  var LOCAL_ONLY = { alfa2_mode: 1 }
  var mem = {}
  var st = B.state || {}
  for (var k in st) if (Object.prototype.hasOwnProperty.call(st, k) && st[k] != null && !LOCAL_ONLY[k]) mem[k] = String(st[k])

  window.__ALFA_LS = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null },
    setItem: function (k, v) {
      v = String(v)
      if (mem[k] === v) return
      mem[k] = v
      if (LOCAL_ONLY[k]) return
      try { B.save(k, v) } catch (e) { /* the React side queues and retries */ }
    },
    removeItem: function (k) {
      if (!Object.prototype.hasOwnProperty.call(mem, k)) return
      delete mem[k]
      try { B.save(k, null) } catch (e) { /* ignore */ }
    },
  }
  window.__ALFA_START = B.start || 'home'
  document.documentElement.classList.add('alfa-mode-' + (B.mode || 'teacher'))
})()
