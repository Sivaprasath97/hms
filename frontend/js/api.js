/* Shared helpers for all MedCore HMS pages: API calls, auth session, header, toasts. */
(function () {
  // When served by the backend use the same origin; when opened as a file, use the local server.
  var API_BASE = location.protocol === 'file:' ? 'http://localhost:5000/api' : '/api';
  var TOKEN_KEY = 'medcore_token';
  var USER_KEY = 'medcore_user';

  function store() {
    // "Remember me" uses localStorage; otherwise the session ends when the browser closes.
    return localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
  }

  var Auth = {
    save: function (token, user, remember) {
      Auth.clear();
      var s = remember ? localStorage : sessionStorage;
      s.setItem(TOKEN_KEY, token);
      s.setItem(USER_KEY, JSON.stringify(user));
    },
    token: function () {
      return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    },
    user: function () {
      try { return JSON.parse(store().getItem(USER_KEY)); } catch (e) { return null; }
    },
    clear: function () {
      [localStorage, sessionStorage].forEach(function (s) { s.removeItem(TOKEN_KEY); s.removeItem(USER_KEY); });
    },
    logout: function () {
      Auth.clear();
      location.href = 'login.html';
    },
    // Call at the top of every protected page
    require: function () {
      if (!Auth.token()) { location.replace('login.html'); return false; }
      return true;
    },
  };

  async function api(path, options) {
    options = options || {};
    var headers = { 'Content-Type': 'application/json' };
    var token = Auth.token();
    if (token) headers.Authorization = 'Bearer ' + token;

    var res;
    try {
      res = await fetch(API_BASE + path, {
        method: options.method || 'GET',
        headers: headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
    } catch (e) {
      throw new Error('Cannot reach the server. Is the backend running on port 5000?');
    }

    var data = null;
    try { data = await res.json(); } catch (e) { /* empty body */ }

    if (res.status === 401 && token) {
      // token expired or invalid -> back to login
      Auth.clear();
      location.replace('login.html');
      throw new Error('Session expired');
    }
    if (!res.ok) throw new Error((data && data.message) || 'Request failed (' + res.status + ')');
    return data;
  }

  function escapeHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toast(message, type) {
    var colors = type === 'error'
      ? 'bg-light-error-container text-light-on-error-container border-light-error'
      : 'bg-success-container text-on-success-container border-success';
    var el = document.createElement('div');
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.className = 'fixed bottom-4 right-4 z-[60] max-w-sm px-4 py-3 rounded border shadow-lg font-body text-body-md flex items-center gap-2 ' + colors;
    el.innerHTML = '<span class="material-symbols-outlined text-[18px]">' + (type === 'error' ? 'error' : 'check_circle') +
      '</span><span>' + escapeHtml(message) + '</span>';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 3500);
  }

  function initials(name) {
    return String(name || '?').replace(/^Dr\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (p) { return p[0].toUpperCase(); }).join('');
  }

  function formatTime(d) {
    return new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function todayISO(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // Badge colours shared by patient and appointment statuses
  var BADGE = {
    'OPD': 'bg-light-secondary-container text-light-on-secondary-container',
    'Admitted': 'bg-info-container text-on-info-container',
    'Critical': 'bg-light-error-container text-light-on-error-container',
    'Discharged': 'bg-success-container text-on-success-container',
    'Scheduled': 'bg-info-container text-on-info-container',
    'Checked-In': 'bg-warning-container text-on-warning-container',
    'In Consult': 'bg-light-secondary-container text-light-on-secondary-container',
    'Completed': 'bg-success-container text-on-success-container',
    'Cancelled': 'bg-light-surface-container-high text-light-on-surface-variant',
  };
  function badge(status) {
    return '<span role="status" class="inline-flex items-center px-2.5 py-0.5 rounded-full whitespace-nowrap ' +
      (BADGE[status] || BADGE.Cancelled) + '"><span class="font-label text-label-sm">' + escapeHtml(status) + '</span></span>';
  }

  function openModal(id) {
    var m = document.getElementById(id);
    m.classList.remove('hidden');
    m.classList.add('flex');
  }
  function closeModal(id) {
    var m = document.getElementById(id);
    m.classList.add('hidden');
    m.classList.remove('flex');
  }

  // Header: logged-in user chip + global search (Enter -> patient directory)
  function initHeader() {
    var user = Auth.user();
    if (user) {
      var n = document.getElementById('user-name');
      var r = document.getElementById('active-role-label');
      var i = document.getElementById('user-initials');
      if (n) n.textContent = user.fullName;
      if (r) r.textContent = user.role;
      if (i) i.textContent = initials(user.fullName);
    }
    var search = document.getElementById('global-search');
    if (search) {
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && search.value.trim()) {
          location.href = 'patient-management.html?search=' + encodeURIComponent(search.value.trim());
        }
      });
    }
    document.querySelectorAll('[data-logout]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); Auth.logout(); });
    });
  }

  window.toggleSidebar = function () {
    document.getElementById('app-sidebar').classList.toggle('-translate-x-full');
    document.getElementById('sidebar-backdrop').classList.toggle('hidden');
  };

  window.HMS = {
    api: api, Auth: Auth, escapeHtml: escapeHtml, toast: toast, badge: badge, initials: initials,
    formatTime: formatTime, todayISO: todayISO, openModal: openModal, closeModal: closeModal, initHeader: initHeader,
  };
})();
