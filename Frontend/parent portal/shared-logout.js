(function () {
  var OVERLAY_ID = 'ubLogoutOverlay';
  var STYLE_ID = 'ubLogoutStyles';
  var LOGIN_PAGE = '../portalselection.html';
  var SESSION_KEYS = ['ubuntufy_role'];
  var overlay, confirmBtn, cancelBtn, label, spinner;
  var lastFocused = null;
  var previousOverflow = '';
  var processing = false;

  function inject() {
    if (document.getElementById(OVERLAY_ID)) return true;
    if (!document.body) return false;

    if (!document.getElementById(STYLE_ID)) {
      var style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = [
        '#' + OVERLAY_ID + '{display:none;position:fixed;inset:0;background:rgba(2,36,72,.42);z-index:1000;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(2px)}',
        '#' + OVERLAY_ID + '.open{display:flex}',
        '#' + OVERLAY_ID + ' .sheet{width:420px;max-width:100%;max-height:90vh;overflow:auto;background:var(--white,#fff);border-radius:var(--r-lg,16px);box-shadow:var(--shadow-lg,0 10px 30px rgba(2,36,72,.14));padding:24px;animation:ubLogoutIn .18s ease-out}',
        '@keyframes ubLogoutIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}',
        '#' + OVERLAY_ID + ' .sheet-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding-bottom:14px}',
        '#' + OVERLAY_ID + ' .sheet-title{font-size:18px;font-weight:700;color:var(--navy,#022448);letter-spacing:-.01em}',
        '#' + OVERLAY_ID + ' .sheet-close{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border:none;border-radius:8px;background:var(--surface,#f4f3f7);color:var(--muted,#43474e);font-size:16px;cursor:pointer;flex-shrink:0}',
        '#' + OVERLAY_ID + ' .sheet-close:hover{background:var(--navy-pale,#e6f1fb);color:var(--navy,#022448)}',
        '#' + OVERLAY_ID + ' .sheet-bd{font-size:13px;line-height:1.6;color:var(--muted,#43474e);padding:0 0 20px}',
        '#' + OVERLAY_ID + ' .sheet-actions{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding-top:4px}',
        '#' + OVERLAY_ID + ' .btn-navy,#ubLogoutOverlay .btn-outline{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 16px;border-radius:var(--r-md,12px);font-size:13px;font-weight:600;cursor:pointer;transition:all .15s}',
        '#' + OVERLAY_ID + ' .btn-navy{background:var(--navy,#022448);color:#fff;border:none;box-shadow:0 2px 6px rgba(2,36,72,.18)}',
        '#' + OVERLAY_ID + ' .btn-navy:hover{background:var(--navy-mid,#1e3a5f)}',
        '#' + OVERLAY_ID + ' .btn-outline{background:var(--white,#fff);color:var(--navy,#022448);border:.5px solid var(--border,rgba(0,0,0,.09))}',
        '#' + OVERLAY_ID + ' .btn-outline:hover{background:var(--surface,#f4f3f7)}',
        '#' + OVERLAY_ID + ' .btn:disabled{opacity:.7;cursor:not-allowed}',
        '#' + OVERLAY_ID + ' .ub-logout-spinner{width:13px;height:13px;border:2px solid rgba(255,255,255,.5);border-top-color:#fff;border-radius:50%;animation:ubLogoutSpin .7s linear infinite}',
        '@keyframes ubLogoutSpin{to{transform:rotate(360deg)}}',
        '@media(max-width:480px){#' + OVERLAY_ID + '{padding:14px;align-items:flex-end}#' + OVERLAY_ID + ' .sheet{width:100%;border-radius:var(--r-lg,16px) var(--r-lg,16px) 0 0;padding:20px 18px 24px}#' + OVERLAY_ID + ' .sheet-actions .btn{flex:1;min-width:120px}}'
      ].join('\n');
      document.head.appendChild(style);
    }

    overlay = document.createElement('div');
    overlay.className = 'overlay ub-logout-overlay';
    overlay.id = OVERLAY_ID;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ubLogoutTitle');
    overlay.setAttribute('aria-describedby', 'ubLogoutMessage');
    overlay.innerHTML = [
      '<div class="sheet ub-logout-sheet">',
      '<div class="sheet-hd"><div class="sheet-title" id="ubLogoutTitle">Log out?</div><button class="sheet-close" type="button" data-ub-logout-close onclick="window.closeLogoutModal()" aria-label="Close"><i class="ti ti-x"></i></button></div>',
      '<div class="sheet-bd" id="ubLogoutMessage">Are you sure you want to log out of your Ubuntify account?</div>',
      '<div class="sheet-actions"><button class="btn btn-outline" type="button" data-ub-logout-close onclick="window.closeLogoutModal()">Cancel</button><button class="btn btn-navy" type="button" data-ub-logout-confirm onclick="window.confirmSharedLogout()"><span class="ub-logout-spinner" hidden></span><span class="ub-logout-label">Confirm Logout</span></button></div>',
      '</div>'
    ].join('');
    document.body.appendChild(overlay);

    cancelBtn = overlay.querySelector('[data-ub-logout-close]');
    confirmBtn = overlay.querySelector('[data-ub-logout-confirm]');
    label = overlay.querySelector('.ub-logout-label');
    spinner = overlay.querySelector('.ub-logout-spinner');

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
    });
    overlay.querySelectorAll('[data-ub-logout-close]').forEach(function (button) {
      button.addEventListener('click', close);
    });
    confirmBtn.addEventListener('click', confirmLogout);
    return true;
  }

  function isOpen() {
    return !!(overlay && overlay.classList.contains('open'));
  }

  function focusables() {
    return Array.prototype.slice.call(overlay.querySelectorAll('button:not([disabled]),a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')).filter(function (element) {
      return !element.hidden && element.getAttribute('aria-hidden') !== 'true';
    });
  }

  function open() {
    if (!inject() || isOpen() || processing) return;
    lastFocused = document.activeElement;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    processing = false;
    confirmBtn.disabled = false;
    confirmBtn.removeAttribute('aria-busy');
    label.textContent = 'Confirm Logout';
    spinner.hidden = true;
    overlay.classList.add('open');
    cancelBtn.focus();
  }

  function close() {
    if (!overlay || !isOpen() || processing) return;
    overlay.classList.remove('open');
    document.body.style.overflow = previousOverflow;
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    lastFocused = null;
  }

  function confirmLogout() {
    if (!isOpen() || processing) return;
    processing = true;
    confirmBtn.disabled = true;
    confirmBtn.setAttribute('aria-busy', 'true');
    label.textContent = 'Logging out…';
    spinner.hidden = false;
    try {
      if (typeof window.showToast === 'function') window.showToast('Logging out…', 'var(--navy)');
    } catch (error) {}
    setTimeout(function () {
      SESSION_KEYS.forEach(function (key) {
        try { localStorage.removeItem(key); } catch (error) {}
        try { sessionStorage.removeItem(key); } catch (error) {}
      });
      window.location.href = LOGIN_PAGE;
    }, 650);
  }

  var DIRECT_SELECTOR = '[data-nav="logout"],[data-view="logout"],[data-label="Logout"],[data-action="logout"],.pdrop-item.logout,.profile-dropdown button.logout,.logout-link,.logout-btn';
  var CLICKABLE_SELECTOR = 'button,a,[role="button"],div[onclick],li[onclick]';

  function isLogoutTrigger(element) {
    if (!element || !element.closest || element.closest('#' + OVERLAY_ID)) return false;
    var trigger = element.closest(CLICKABLE_SELECTOR);
    if (!trigger) return false;
    if (trigger.matches(DIRECT_SELECTOR)) return true;
    var text = (trigger.textContent || '').replace(/\s+/g, ' ').trim();
    return /^(log\s*out|logout|sign\s*out|signout)$/i.test(text);
  }

  document.addEventListener('click', function (event) {
    if (isLogoutTrigger(event.target)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      open();
    }
  }, true);

  document.addEventListener('keydown', function (event) {
    if (!isOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    var items = focusables();
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }, true);

  window.handleLogout = open;
  window.openLogoutModal = open;
  window.closeLogoutModal = close;
  window.confirmSharedLogout = confirmLogout;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject, { once: true });
  } else {
    inject();
  }
})();
