/*
 * ALfA teaching engine — overrides (runs after the prototype's own script).
 * Everything the prototype draws stays its own; this file only:
 *   - auth mode:    replaces the demo login with the real sign-in (mobile + password) and forgot-password by OTP,
 *                   drawn with the prototype's own login wall, Tina-Toto bubble and buttons
 *   - teacher mode: fills in the signed-in teacher, saves children to the API, adds "Sign out"
 *   - student mode: a family login on the parent's mobile — pick the child, then the same 5 tabs
 *   - all modes:    lays the content from the API (what the admin edits) over the built-in copy, and
 *                   records practice rounds, quizzes, lesson steps and "send home" as events
 * window.__ALFA (set by bridge.js) holds the functions the React app provides.
 */
;(function () {
  var B = window.__ALFA
  if (!B) return
  var EMODE = B.mode || 'teacher' // sign-in / teacher / student (the prototype's own MODE is the layout)
  var CHILD = null // student mode: the child practising now

  /* ================= CONTENT: the admin-edited copy from the API, laid over the built-in one =================
   * Only texts and lists are replaced in place (titles, page notes, activities, demo lines, game names,
   * games per level, quiz questions, ALfA House texts, spoken lines); page images and audio stay as built. */
  ;(function applyContent(c) {
    if (!c || c.empty) return
    var each = function (o, f) { if (o) Object.keys(o).forEach(function (k) { try { f(k, o[k]) } catch (e) { /* skip one bad entry */ } }) }
    var swap = function (arr, list) { if (Array.isArray(arr) && Array.isArray(list) && list.length) arr.splice.apply(arr, [0, arr.length].concat(list)) }
    each(c.ins, function (b, book) {
      if (!INS[b]) return
      book.levels.forEach(function (l, i) {
        var o = INS[b].levels[i]
        if (!o) return
        o.t = l.t
        if (l.more) o.more = l.more
        l.pages.forEach(function (p) { var op = o.pages.find(function (x) { return x.p === p.p }); if (op) op.items = p.items })
      })
    })
    each(c.en_titles, function (b, list) { if (EN_T[b]) list.forEach(function (t, i) { EN_T[b][i] = t }) })
    each(c.ex, function (b, list) { if (ASSETS.ex[b]) list.forEach(function (x, i) { if (x && x.length) ASSETS.ex[b][i] = x }) })
    each(c.books, function (b, bk) { if (BK[b]) { BK[b].book = bk.book; BK[b].unit = bk.unit } })
    ;(c.games || []).forEach(function (g) { var o = GAMES.find(function (x) { return x.id === g.id }); if (o) { o.hi = g.hi; o.en = g.en } })
    each(c.gmap, function (b, list) { if (GMAP[b]) list.forEach(function (l, i) { if (l && l.length) GMAP[b][i] = l }) })
    swap(QUIZ, c.level_quiz)
    swap(PQ, c.house_quiz)
    ;(c.galvaniser || []).forEach(function (g) {
      var o = GP.find(function (x) { return x.id === g.id })
      if (o && g.qs && g.qs.length) { o.hi = g.hi; o.en = g.en; o.th = g.th; o.te = g.te; o.pass_ = g.pass_; o.n = g.qs.length; swap(o.qs, g.qs) }
    })
    var H = ASSETS.house, h = c.house || {}
    if (h.ROOF && H.ROOF) Object.assign(H.ROOF, h.ROOF)
    if (h.FLOOR && H.FLOOR) Object.assign(H.FLOOR, h.FLOOR)
    ;(h.PIL || []).forEach(function (p) { var o = H.PIL.find(function (x) { return x.n === p.n }); if (o) Object.assign(o, p) })
    each(c.lines, function (k, v) { LINES[k] = v })
  })(B.content)

  var css = document.createElement('style')
  css.textContent =
    '.af7{display:grid;gap:10px}.af7 label{display:grid;gap:4px;font-weight:700;font-size:18.7px;color:var(--ink2,#3c4a41)}' +
    '.af7 input{height:54px;border-radius:14px;border:1.5px solid #e4d6c5;padding:0 14px;font-size:23px;background:#fff;width:100%;font-family:inherit}' +
    '.af7 input:focus{outline:none;border-color:#b8542b;box-shadow:0 0 0 3px rgba(184,84,43,.15)}' +
    '.af7 .er{color:#c62828;font-size:18.7px;font-weight:700}.af7 .ok{color:#2e8b57;font-size:18.7px;font-weight:700}' +
    '.af7 .dbg{background:#fff8e9;border:1.5px solid #ecd9a8;border-radius:12px;padding:6px 12px;font-size:18.7px}' +
    '.alink9{background:none;border:0;color:#b8542b;font-weight:800;font-size:19px;text-decoration:underline;padding:4px 0;justify-self:start;cursor:pointer;font-family:inherit}' +
    'html.alfa-mode-student #scr #sh,html.alfa-mode-student [data-home],html.alfa-mode-student [data-sendh],html.alfa-mode-student [data-send],html.alfa-mode-student .snd{display:none!important}' +
    '.kp7{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;margin-top:8px}' +
    '.kp7 button{display:grid;justify-items:center;gap:8px;padding:18px 10px;border-radius:20px;border:1.5px solid #ecdfca;background:rgba(255,255,255,.9);font:inherit;font-size:23px;font-weight:800;color:#2b2119;cursor:pointer;box-shadow:0 6px 18px rgba(120,70,30,.07)}' +
    '.kp7 button i{font-style:normal;width:70px;height:70px;border-radius:50%;display:grid;place-items:center;background:#fbe3a2;color:#8a3d1d;font-size:32px}' +
    '.kp7 button:hover{border-color:#b8542b}' +
    'body.mob .login.wall7 .ws{background:#faf5ee;border-radius:26px 26px 0 0;padding-top:16px;box-shadow:0 -10px 30px rgba(120,70,30,.10)}'
  document.head.appendChild(css)

  function esc2(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function digits(v, n) { return String(v || '').replace(/\D/g, '').slice(0, n) }

  /* ---------- layout follows the screen: phone = mobile layout, PC = desktop layout ---------- */
  // Opens in the layout that fits the screen; the prototype's own Mobile/Desktop buttons
  // (top right, as in the original) still switch it for this visit.
  var PICK = null
  var autoMode = function () { return innerWidth < 900 ? 'mob' : 'desk' }
  var _applyMode = applyMode
  applyMode = function () { MODE = PICK || autoMode(); _applyMode.apply(this, arguments) }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#ctl [data-mode]')
    if (b) PICK = b.dataset.mode
  }, true)
  MODE = autoMode()

  var _render = render
  render = function () {
    _render.apply(this, arguments)
    // the control bar stays exactly as in the original; Sign out lives at the end of the Me tab
    if (EMODE !== 'auth' && S.scr === 'me') {
      var host = document.querySelector('#scr .scr') || document.getElementById('scr')
      if (host && !host.querySelector('[data-out2]')) {
        var b2 = document.createElement('button')
        b2.className = 'big ghost'
        b2.dataset.out2 = '1'
        b2.style.margin = '18px 0 8px'
        b2.textContent = LANG === 'hi' ? 'साइन आउट' : 'Sign out'
        b2.onclick = function () { B.logout() }
        if (B.console) {
          var b3 = document.createElement('button')
          b3.className = 'big'
          b3.dataset.console = '1'
          b3.style.margin = '18px 0 0'
          b3.textContent = LANG === 'hi' ? '📊 रिपोर्ट और एडमिन' : '📊 Reports & admin'
          b3.onclick = function () { B.openConsole() }
          host.appendChild(b3)
          b2.style.margin = '10px 0 8px'
        }
        host.appendChild(b2)
      }
    }
    try { B.onLang && B.onLang(LANG) } catch (e) { /* ignore */ }
  }

  /* ================= AUTH: real sign-in on the prototype's login wall ================= */
  if (EMODE === 'auth') {
    var A = { step: 'login', mobile: B.mobile || '', otp: '', msg: '', err: '', busy: false, dbg: '', wait: 0 }
    var timer = null
    function tick() {
      clearInterval(timer)
      timer = setInterval(function () {
        A.wait = Math.max(0, A.wait - 1)
        var r = document.getElementById('a7re')
        if (r) { r.disabled = A.wait > 0; r.textContent = A.wait > 0 ? t('फिर भेजें (' + A.wait + ')', 'Send again (' + A.wait + ')') : t('OTP फिर भेजें', 'Send OTP again') }
        if (!A.wait) clearInterval(timer)
      }, 1000)
    }
    function form() {
      var err = A.err ? '<div class="er">' + esc2(A.err) + '</div>' : ''
      var ok = A.msg ? '<div class="ok">' + esc2(A.msg) + '</div>' : ''
      var mob = '<label>' + t('मोबाइल नंबर', 'Mobile number') + '<input id="a7m" inputmode="numeric" maxlength="10" autocomplete="username" placeholder="98XXXXXXXX" value="' + esc2(A.mobile) + '"></label>'
      if (A.step === 'login') return ok + mob +
        '<label>' + t('पासवर्ड', 'Password') + '<input id="a7p" type="password" autocomplete="current-password"></label>' + err +
        '<button class="big" id="a7go">' + t('साइन इन करें', 'Sign in') + ' ' + ic('next') + '</button>' +
        '<button class="alink9" id="a7fp">' + t('पासवर्ड भूल गए?', 'Forgot password?') + '</button>'
      if (A.step === 'forgot') return mob + err +
        '<button class="big" id="a7otp">' + t('OTP भेजें', 'Send OTP') + ' ' + ic('next') + '</button>' +
        '<button class="alink9" id="a7back">' + t('साइन इन पर वापस', 'Back to sign in') + '</button>'
      return ok + (A.dbg ? '<div class="dbg">' + t('टेस्ट मोड: OTP ', 'Test mode: OTP ') + esc2(A.dbg) + '</div>' : '') +
        '<label>OTP<input id="a7o" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label>' +
        '<label>' + t('नया पासवर्ड (कम से कम 6 अक्षर)', 'New password (at least 6 characters)') + '<input id="a7n" type="password" autocomplete="new-password"></label>' +
        '<label>' + t('नया पासवर्ड दोबारा', 'New password again') + '<input id="a7n2" type="password" autocomplete="new-password"></label>' + err +
        '<button class="big" id="a7rs">' + t('नया पासवर्ड सेव करें', 'Save new password') + ' ' + ic('next') + '</button>' +
        '<button class="alink9" id="a7re" disabled>' + t('OTP फिर भेजें', 'Send OTP again') + '</button>' +
        '<button class="alink9" id="a7back">' + t('साइन इन पर वापस', 'Back to sign in') + '</button>'
    }
    var bubble = function () {
      if (A.step === 'forgot') return ttSay('कोई बात नहीं! अपना मोबाइल नंबर लिखें, हम OTP भेजेंगे।', "No problem! Type your mobile number and we'll send an OTP.")
      if (A.step === 'reset') return ttSay('SMS में आया 6 अंकों का OTP लिखें और नया पासवर्ड बनाएँ।', 'Type the 6-digit OTP from the SMS and choose a new password.')
      return ttSay('नमस्ते! हम टीना-टोटो हैं। अपने मोबाइल नंबर और पासवर्ड से साइन इन करें।', 'Namaste! We are Tina and Toto. Sign in with your mobile number and password.')
    }
    SCR.login = function () {
      return '<div class="login wall7"><div class="wl">' + WALL.map(function (c, i) {
        return '<div class="wc' + (i === 1 ? ' dn' : '') + '">' + c.concat(c).map(function (k) { return IMG[k] ? '<img src="' + IMG[k] + '" alt="">' : '' }).join('') + '</div>'
      }).join('') + '</div><div class="wf"></div>' +
        '<div class="ws"><div class="wlogo"><span class="brand" style="display:flex">ALfA</span><div><b>ALfA FLN</b><small>' + t('हर बच्चा महत्वपूर्ण है', 'Every child matters') + '</small></div><span style="margin-left:auto">' + langBtn() + '</span></div>' +
        bubble() + '<div class="af7">' + form() + '</div>' +
        '<small class="wn">' + t('यूज़रनेम आपका 10 अंकों का मोबाइल नंबर है', 'Your username is your 10-digit mobile number') + '</small></div></div>'
    }
    AFTER.login = function () {
      var m = $('#a7m'); if (m) m.oninput = function () { m.value = digits(m.value, 10); A.mobile = m.value }
      var set = function (patch) { for (var k in patch) A[k] = patch[k]; render() }
      var fail = function (e) { set({ busy: false, err: (e && e.message) || String(e) }) }
      var go1 = $('#a7go')
      if (go1) {
        var submit = function () {
          if (A.busy) return
          var p = $('#a7p').value
          if (A.mobile.length !== 10 || !p) return set({ err: t('मोबाइल नंबर और पासवर्ड लिखें', 'Enter your mobile number and password'), msg: '' })
          A.busy = true; go1.disabled = true
          B.login(A.mobile, p).then(function () { A.busy = false }, fail)
        }
        go1.onclick = submit
        $('#a7p').onkeydown = function (e) { if (e.key === 'Enter') submit() }
        $('#a7fp').onclick = function () { set({ step: 'forgot', err: '', msg: '' }) }
      }
      var send = function () {
        if (A.mobile.length !== 10) return set({ err: t('10 अंकों का मोबाइल नंबर लिखें', 'Enter a 10-digit mobile number') })
        B.forgot(A.mobile).then(function (r) {
          set({ step: 'reset', err: '', dbg: (r && r.debug_otp) || '', wait: (r && r.resend_after) || 60, msg: t('OTP +91 ' + A.mobile + ' पर भेजा गया', 'OTP sent to +91 ' + A.mobile) }); tick()
        }, fail)
      }
      if ($('#a7otp')) $('#a7otp').onclick = send
      if ($('#a7re')) { $('#a7re').onclick = send; if (A.wait) tick() }
      if ($('#a7back')) $('#a7back').onclick = function () { set({ step: 'login', err: '', msg: '' }) }
      if ($('#a7rs')) $('#a7rs').onclick = function () {
        var o = digits($('#a7o').value, 6), n = $('#a7n').value, n2 = $('#a7n2').value
        if (o.length !== 6) return set({ err: t('6 अंकों का OTP लिखें', 'Enter the 6-digit OTP') })
        if (n.length < 6) return set({ err: t('पासवर्ड कम से कम 6 अक्षर का हो', 'Password must be at least 6 characters') })
        if (n !== n2) return set({ err: t('दोनों पासवर्ड एक जैसे नहीं हैं', 'The two passwords do not match') })
        B.reset(A.mobile, o, n).then(function () {
          set({ step: 'login', err: '', dbg: '', msg: t('पासवर्ड बदल गया। नए पासवर्ड से साइन इन करें।', 'Password changed. Sign in with the new password.') })
        }, fail)
      }
      $$('[data-tts]').forEach(function (b) { b.onclick = function () { try { speak(decodeURIComponent(b.dataset.tts)) } catch (e) { /* no voice */ } } })
      var first = $('#a7m'); if (first && !A.mobile) first.focus()
    }
    S.su = S.su || { step: 0 }
    S.su.step = 0
    go('login', { silent: true })
    return
  }

  /* ================= TEACHER: save children to the API ================= */
  function uid() { return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) }
  var _saveKids = saveKids
  saveKids = function () {
    KIDS.forEach(function (k) { if (!k.uid) k.uid = uid() })
    _saveKids()
    try { B.syncKids && B.syncKids(KIDS.map(function (k) { return { uid: k.uid, name: k.n[0], name_en: k.n[1], cls: k.cls, sec: k.sec || 'A', area: k.z, mobile: k.pm || '' } })) } catch (e) { /* ignore */ }
  }

  /* ================= STUDENT: pick the child, then the same 5 tabs as the original ================= */
  if (EMODE === 'student') {
    var kids = B.children || []
    var who = null
    SCR.kidpick = function () {
      var say = kids.length
        ? ttSay('नमस्ते! आज कौन अभ्यास करेगा? अपना नाम चुनो।', "Namaste! Who is practising today? Pick your name.")
        : ttSay('इस नंबर से अभी कोई बच्चा जुड़ा नहीं है। शिक्षक से अपने बच्चे को जोड़ने को कहें।', 'No child is linked to this number yet. Ask the teacher to add your child.')
      return '<div class="scr"><div style="max-width:860px;margin:0 auto;padding:16px;display:grid;gap:12px">' + say +
        '<div class="kp7">' + kids.map(function (k, i) { return '<button data-kid="' + i + '"><i>' + esc2((k.name || '?').charAt(0)) + '</i>' + esc2(k.name) + '</button>' }).join('') + '</div></div></div>'
    }
    AFTER.kidpick = function () {
      $$('[data-kid]').forEach(function (b) {
        b.onclick = function () { who = kids[+b.dataset.kid]; CHILD = who; try { toast(t('शाबाश ' + who.name + '! चलो अभ्यास करें', 'Well done ' + who.name + "! Let's practise")) } catch (e) { /* ignore */ } go('home') }
      })
    }
    TAB.kidpick = 'home'
    if (kids.length === 1) CHILD = kids[0]
    go(kids.length === 1 ? 'home' : 'kidpick', { silent: true })
  }

  /* ================= EVENTS: what happened, for the reports ================= */
  if (EMODE !== 'auth' && B.event) {
    var uid8 = function () { return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10) }
    var ev = function (e) { e.at = Date.now(); try { B.event(e) } catch (x) { /* queued on the React side */ } }
    var lvOf = function (b) {
      try { if (S.scr === 'reader' && S.pg && typeof lvIdx === 'function') { var i = lvIdx(b, S.pg); if (i >= 0) return i } } catch (e) { /* fall through */ }
      try { return curLv(b) } catch (e) { return 0 }
    }
    // the answer tapped in a quiz (the engine keeps only right/wrong)
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('[data-qo]')
      if (b && S.quiz && !S.quiz.lock) { (S.quiz._ch = S.quiz._ch || [])[S.quiz.i] = +b.dataset.qo }
    }, true)
    // send home: which book and game the sheet was opened for, then the "Send" tap (S.sent goes up)
    var lastSend = null
    var _sendHome = sendHome
    sendHome = function (b, gid) { lastSend = { b: b || S.subj, g: gid || null }; return _sendHome.apply(this, arguments) }
    var sentN = S.sent || 0
    Object.defineProperty(S, 'sent', {
      configurable: true,
      get: function () { return sentN },
      set: function (v) {
        if (v > sentN && EMODE !== 'student') {
          var b = (lastSend && lastSend.b) || (S.flow && S.flow.b) || S.subj
          ev({ type: 'send', uuid: uid8(), book: b, level: lvOf(b), game: lastSend && lastSend.g, parents: KIDS.length })
        }
        sentN = v
      },
    })
    var flowKey = '', lastFlow = null
    var _render2 = render
    render = function () {
      _render2.apply(this, arguments)
      try {
        // a practice round finished
        var G = S.game
        if (S.scr === 'done' && G && G.res && !G._logged) {
          G._logged = 1
          ev({ type: 'practice', uuid: uid8(), game: G.g.id, level: G.L || 1, res: G.res, child: CHILD && (CHILD.uuid || CHILD.uid) })
        }
        // a quiz finished
        var Q = S.quiz
        if (S.scr === 'quiz' && Q && Q.done && !Q._logged && EMODE !== 'student') {
          Q._logged = 1
          var set = S.qset === 'pil' ? 'house' : S.qset === 'gp' ? 'gp-' + GP[S.gpl].id : 'level'
          ev({ type: 'quiz', uuid: uid8(), set: set, book: S.subj, level: lvOf(S.subj), score: Q.score, total: (Q.res || []).length, answers: Q._ch || [] })
        }
        // today's class: page → 4 steps → practice → send home → register
        if (EMODE !== 'student') {
          if (S.flow) {
            if (!S.flow._u) S.flow._u = uid8()
            var k = S.flow._u + ':' + S.flow.i
            if (k !== flowKey) { flowKey = k; ev({ type: 'lesson', uuid: S.flow._u, book: S.flow.b, level: lvOf(S.flow.b), page: S.pg, stage: S.flow.i }) }
            lastFlow = S.flow
          } else if (lastFlow) {
            if (lastFlow.i >= 3) ev({ type: 'lesson', uuid: lastFlow._u, book: lastFlow.b, level: lvOf(lastFlow.b), page: S.pg, stage: 5, done: 1 })
            lastFlow = null
            flowKey = ''
          }
        }
      } catch (e) { /* never break the app for a report */ }
    }
  }

  render()
})()
