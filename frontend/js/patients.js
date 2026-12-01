/* Patient Directory page */
(function () {
  if (!HMS.Auth.require()) return;
  HMS.initHeader();

  var esc = HMS.escapeHtml;
  var state = { page: 1, limit: 20, items: [], editingId: null };
  var isAdmin = (HMS.Auth.user() || {}).role === 'Hospital Admin';
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Metrics ----------
  async function loadMetrics() {
    try {
      var s = await HMS.api('/dashboard/stats');
      var by = s.patientsByStatus || {};
      $('kpi-total').textContent = s.totalPatients.toLocaleString();
      $('kpi-total-badge').textContent = '+' + s.newPatientsThisMonth + ' this month';
      $('kpi-admitted').textContent = (by.Admitted || 0).toLocaleString();
      $('kpi-admitted-badge').textContent = (by.Critical || 0) + ' critical';
      $('kpi-opd').textContent = (by.OPD || 0).toLocaleString();
      $('kpi-opd-badge').textContent = s.todayAppointments + ' appts today';
      $('kpi-discharged').textContent = (by.Discharged || 0).toLocaleString();
    } catch (err) {
      HMS.toast(err.message, 'error');
    }
  }

  // ---------- Table ----------
  function rowHtml(p) {
    var id = esc(p._id);
    var sex = esc((p.gender || '?')[0]);
    return '<tr class="hover:bg-light-surface-container-low transition-colors duration-state-change">' +
      '<td class="hidden md:table-cell px-gutter-md py-3 whitespace-nowrap"><span class="font-mono text-mono-md text-light-primary tabular-nums">' + esc(p.mrn) + '</span></td>' +
      '<td class="px-3 sm:px-gutter-md py-3"><div class="flex flex-col gap-0.5">' +
        '<span class="font-label text-label-lg text-light-on-surface">' + esc(p.fullName) + '</span>' +
        '<span class="font-body text-body-sm text-light-on-surface-variant tabular-nums">' + esc(p.phone) + '</span>' +
        // phones/tablets: hidden columns shown under the name
        '<span class="md:hidden font-body text-body-sm text-light-on-surface-variant"><span class="font-mono text-light-primary">' + esc(p.mrn) + '</span> • ' +
          esc(p.age) + ' yrs • ' + sex + ' • ' + esc(p.department) + '</span>' +
        '<span class="sm:hidden mt-1">' + HMS.badge(p.status) + '</span></div></td>' +
      '<td class="hidden md:table-cell px-gutter-md py-3 whitespace-nowrap"><span class="font-body text-body-md text-light-on-surface tabular-nums">' +
        esc(p.age) + ' yrs • ' + sex + '</span></td>' +
      '<td class="hidden lg:table-cell px-gutter-md py-3 whitespace-nowrap"><span class="font-mono text-mono-md text-light-on-surface">' + esc(p.bloodGroup || '—') + '</span></td>' +
      '<td class="hidden md:table-cell px-gutter-md py-3 whitespace-nowrap"><span class="font-body text-body-md text-light-on-surface-variant">' +
        esc(p.department) + (p.physician ? ' • ' + esc(p.physician) : '') + '</span></td>' +
      '<td class="hidden sm:table-cell px-gutter-md py-3 whitespace-nowrap">' + HMS.badge(p.status) + '</td>' +
      '<td class="px-3 sm:px-gutter-md py-3 whitespace-nowrap text-right"><div class="inline-flex gap-1">' +
        '<button type="button" data-edit="' + id + '" aria-label="Edit patient" class="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-primary hover:bg-light-surface-container-low">' +
          '<span class="material-symbols-outlined text-[16px]">edit</span><span class="hidden sm:inline">Edit</span></button>' +
        (isAdmin ? '<button type="button" data-delete="' + id + '" aria-label="Delete patient" class="inline-flex items-center px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-error hover:bg-light-error-container">' +
          '<span class="material-symbols-outlined text-[16px]">delete</span></button>' : '') +
      '</div></td></tr>';
  }

  function messageRow(text) {
    return '<tr><td colspan="7" class="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">' + esc(text) + '</td></tr>';
  }

  async function loadPatients() {
    var params = new URLSearchParams({ page: state.page, limit: state.limit });
    var q = $('patient-search').value.trim();
    var dept = $('dept-filter').value;
    var status = $('care-filter').value;
    if (q) params.set('search', q);
    if (dept !== 'all') params.set('department', dept);
    if (status !== 'all') params.set('status', status);

    var tbody = $('patient-tbody');
    try {
      var data = await HMS.api('/patients?' + params);
      state.items = data.items;
      tbody.innerHTML = data.items.length ? data.items.map(rowHtml).join('') : messageRow('No patients found.');
      var from = data.total ? (data.page - 1) * state.limit + 1 : 0;
      $('patient-count').textContent = 'Showing ' + from + '–' + (from + data.items.length - (data.total ? 1 : 0)) + ' of ' + data.total + ' patients';
      $('page-prev').disabled = data.page <= 1;
      $('page-next').disabled = data.page >= data.pages;
    } catch (err) {
      tbody.innerHTML = messageRow(err.message);
    }
  }

  var debounce;
  window.filterPatients = function () {
    clearTimeout(debounce);
    debounce = setTimeout(function () { state.page = 1; loadPatients(); }, 250);
  };
  $('page-prev').addEventListener('click', function () { state.page--; loadPatients(); });
  $('page-next').addEventListener('click', function () { state.page++; loadPatients(); });

  $('patient-tbody').addEventListener('click', async function (e) {
    var edit = e.target.closest('[data-edit]');
    var del = e.target.closest('[data-delete]');
    if (edit) {
      var p = state.items.find(function (x) { return x._id === edit.dataset.edit; });
      if (p) window.openRegisterModal(p);
    } else if (del) {
      var target = state.items.find(function (x) { return x._id === del.dataset.delete; });
      if (!confirm('Delete ' + (target ? target.fullName : 'this patient') + ' and all their appointments? This cannot be undone.')) return;
      try {
        await HMS.api('/patients/' + del.dataset.delete, { method: 'DELETE' });
        HMS.toast('Patient deleted');
        loadPatients();
        loadMetrics();
      } catch (err) {
        HMS.toast(err.message, 'error');
      }
    }
  });

  // ---------- Add / edit modal ----------
  var FIELDS = ['fullName', 'age', 'gender', 'bloodGroup', 'phone', 'department', 'physician', 'status', 'insurance', 'notes'];

  window.openRegisterModal = function (patient) {
    var form = $('patient-form');
    form.reset();
    state.editingId = patient ? patient._id : null;
    $('modal-title').textContent = patient ? 'Edit Patient — ' + patient.mrn : 'Patient Registration';
    $('modal-subtitle').textContent = patient ? 'Update this patient\'s record' : 'Generates a new Medical Record Number (MRN) and EHR profile';
    $('patient-submit').textContent = patient ? 'Save Changes' : 'Create Patient Record';
    if (patient) FIELDS.forEach(function (f) { if (patient[f] != null) form.elements[f].value = patient[f]; });
    HMS.openModal('register-modal');
    form.elements.fullName.focus();
  };
  window.closeRegisterModal = function () { HMS.closeModal('register-modal'); };

  window.submitPatientForm = async function (e) {
    e.preventDefault();
    var form = e.target;
    var body = {};
    FIELDS.forEach(function (f) { body[f] = form.elements[f].value.trim(); });
    body.age = Number(body.age);

    var btn = $('patient-submit');
    btn.disabled = true;
    try {
      if (state.editingId) {
        await HMS.api('/patients/' + state.editingId, { method: 'PUT', body: body });
        HMS.toast('Patient updated');
      } else {
        var created = await HMS.api('/patients', { method: 'POST', body: body });
        HMS.toast('Patient registered: ' + created.mrn);
      }
      window.closeRegisterModal();
      loadPatients();
      loadMetrics();
    } catch (err) {
      HMS.toast(err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  };

  // ---------- Export current filter as CSV ----------
  $('export-btn').addEventListener('click', async function () {
    try {
      var params = new URLSearchParams({ limit: 100 });
      var q = $('patient-search').value.trim();
      if (q) params.set('search', q);
      if ($('dept-filter').value !== 'all') params.set('department', $('dept-filter').value);
      if ($('care-filter').value !== 'all') params.set('status', $('care-filter').value);
      var all = [];
      for (var page = 1; ; page++) {
        params.set('page', page);
        var data = await HMS.api('/patients?' + params);
        all = all.concat(data.items);
        if (page >= data.pages) break;
      }
      var cols = ['mrn'].concat(FIELDS);
      var csv = [cols.join(',')].concat(all.map(function (p) {
        return cols.map(function (c) { return '"' + String(p[c] == null ? '' : p[c]).replace(/"/g, '""') + '"'; }).join(',');
      })).join('\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = 'patients-' + HMS.todayISO() + '.csv';
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (err) {
      HMS.toast(err.message, 'error');
    }
  });

  // Open the add-patient modal directly when coming from the dashboard (?new=1), or prefill search (?search=)
  var qs = new URLSearchParams(location.search);
  if (qs.get('search')) $('patient-search').value = qs.get('search');
  if (qs.get('new')) window.openRegisterModal();

  loadMetrics();
  loadPatients();
})();
