/* Admin Dashboard page */
(function () {
  if (!HMS.Auth.require()) return;
  HMS.initHeader();

  var esc = HMS.escapeHtml;
  var $ = function (id) { return document.getElementById(id); };
  var recent = { page: 1, limit: 8 };

  $('today-label').textContent = 'MedCore Multi-Specialty Hospital • ' +
    new Date().toLocaleDateString([], { weekday: 'long', month: 'short', day: '2-digit', year: 'numeric' });

  // ---------- KPIs, departments, upcoming ----------
  async function loadStats() {
    var s;
    try {
      s = await HMS.api('/dashboard/stats');
    } catch (err) {
      HMS.toast(err.message, 'error');
      return;
    }
    var appt = s.appointmentsByStatus || {};
    var pat = s.patientsByStatus || {};
    var queue = (appt.Scheduled || 0) + (appt['Checked-In'] || 0);

    $('kpi-patients').textContent = s.totalPatients.toLocaleString();
    $('kpi-patients-badge').textContent = '+' + s.newPatientsThisMonth + ' this month';
    $('kpi-appts').textContent = s.todayAppointments;
    $('kpi-appts-badge').textContent = queue + ' in queue';
    $('kpi-admitted').textContent = s.admitted;
    $('kpi-admitted-badge').textContent = s.critical + ' critical';
    $('kpi-opd').textContent = pat.OPD || 0;
    $('kpi-consult').textContent = (appt['In Consult'] || 0);
    $('kpi-consult-badge').textContent = (appt['Checked-In'] || 0) + ' waiting';
    $('kpi-done').textContent = appt.Completed || 0;
    $('kpi-done-badge').textContent = (s.todayAppointments ? Math.round(((appt.Completed || 0) / s.todayAppointments) * 100) : 0) + '% of today';

    // Patients by department (bar = share of all patients)
    var depts = s.patientsByDepartment || [];
    $('dept-count').textContent = depts.length + (depts.length === 1 ? ' Department' : ' Departments');
    $('dept-list').innerHTML = depts.length ? depts.map(function (d, i) {
      var pct = s.totalPatients ? (d.count / s.totalPatients) * 100 : 0;
      var color = i === 0 ? 'bg-light-primary' : 'bg-light-secondary';
      return '<div class="flex flex-col gap-1.5">' +
        '<div class="flex items-center justify-between gap-gutter-sm">' +
          '<span class="font-label text-label-lg text-light-on-surface">' + esc(d.department) + '</span>' +
          '<span class="font-body text-body-sm text-light-on-surface-variant tabular-nums">' + d.count + ' patients • ' + pct.toFixed(1) + '%</span></div>' +
        '<div class="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">' +
          '<div class="h-full rounded-full ' + color + '" style="width:' + pct.toFixed(1) + '%"></div></div></div>';
    }).join('') : '<p class="font-body text-body-md text-light-on-surface-variant">No patients registered yet.</p>';

    // Upcoming appointments
    var up = s.upcomingAppointments || [];
    $('upcoming-list').innerHTML = up.length ? up.map(function (a) {
      var p = a.patient || { fullName: '(deleted patient)', mrn: '' };
      var d = new Date(a.date);
      var sameDay = d.toDateString() === new Date().toDateString();
      return '<li class="py-3 flex items-center justify-between gap-gutter-sm">' +
        '<div class="flex items-center gap-3 min-w-0">' +
          '<div class="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">' + esc(HMS.initials(p.fullName)) + '</div>' +
          '<div class="flex flex-col min-w-0"><span class="font-label text-label-lg text-light-on-surface truncate">' + esc(p.fullName) + '</span>' +
          '<span class="font-body text-body-sm text-light-on-surface-variant truncate">' + esc(a.doctor) + ' • ' + esc(a.department) + '</span></div></div>' +
        '<div class="flex flex-col items-end shrink-0">' +
          '<span class="font-mono text-mono-md text-light-on-surface tabular-nums">' + esc(HMS.formatTime(a.date)) + '</span>' +
          '<span class="font-body text-body-sm text-light-on-surface-variant">' + (sameDay ? 'Today' : esc(d.toLocaleDateString([], { month: 'short', day: 'numeric' }))) + '</span></div>' +
        '</li>';
    }).join('') : '<li class="py-6 text-center font-body text-body-md text-light-on-surface-variant">No upcoming appointments.</li>';
  }

  // ---------- Recent patients table ----------
  function messageRow(text) {
    return '<tr><td colspan="6" class="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">' + esc(text) + '</td></tr>';
  }

  async function loadRecent() {
    var params = new URLSearchParams({ page: recent.page, limit: recent.limit });
    var q = $('table-search').value.trim();
    var status = $('status-filter').value;
    if (q) params.set('search', q);
    if (status !== 'all') params.set('status', status);
    try {
      var data = await HMS.api('/patients?' + params);
      $('activity-tbody').innerHTML = data.items.length ? data.items.map(function (p) {
        var d = new Date(p.createdAt);
        var when = d.toDateString() === new Date().toDateString()
          ? HMS.formatTime(d) : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
        return '<tr class="hover:bg-light-surface-container-low transition-colors duration-state-change">' +
          '<td class="hidden sm:table-cell px-gutter-md py-3 whitespace-nowrap"><span class="font-mono text-mono-md text-light-primary tabular-nums">' + esc(p.mrn) + '</span></td>' +
          '<td class="px-3 sm:px-gutter-md py-3"><div class="flex flex-col gap-0.5">' +
            '<span class="font-label text-label-lg text-light-on-surface">' + esc(p.fullName) + '</span>' +
            '<span class="sm:hidden font-body text-body-sm text-light-on-surface-variant"><span class="font-mono text-light-primary">' + esc(p.mrn) + '</span> • ' + esc(p.department) + ' • ' + esc(when) + '</span>' +
            '<span class="hidden sm:inline md:hidden font-body text-body-sm text-light-on-surface-variant">' + esc(p.department) + '</span></div></td>' +
          '<td class="hidden md:table-cell px-gutter-md py-3 whitespace-nowrap"><span class="font-body text-body-md text-light-on-surface-variant">' + esc(p.department) + '</span></td>' +
          '<td class="hidden lg:table-cell px-gutter-md py-3 whitespace-nowrap"><span class="font-body text-body-md text-light-on-surface-variant">' + esc(p.physician || '—') + '</span></td>' +
          '<td class="px-3 sm:px-gutter-md py-3 whitespace-nowrap">' + HMS.badge(p.status) + '</td>' +
          '<td class="hidden sm:table-cell px-gutter-md py-3 whitespace-nowrap"><span class="font-body text-body-md text-light-on-surface-variant tabular-nums">' + esc(when) + '</span></td>' +
          '</tr>';
      }).join('') : messageRow('No patients found.');
      $('table-count').textContent = 'Page ' + data.page + ' of ' + Math.max(data.pages, 1) + ' • ' + data.total + ' patients';
      $('recent-prev').disabled = data.page <= 1;
      $('recent-next').disabled = data.page >= data.pages;
    } catch (err) {
      $('activity-tbody').innerHTML = messageRow(err.message);
    }
  }

  var debounce;
  window.filterTable = function () {
    clearTimeout(debounce);
    debounce = setTimeout(function () { recent.page = 1; loadRecent(); }, 250);
  };
  $('recent-prev').addEventListener('click', function () { recent.page--; loadRecent(); });
  $('recent-next').addEventListener('click', function () { recent.page++; loadRecent(); });

  // ---------- Quick register modal ----------
  var VISIT_TO_STATUS = { 'OPD Consultation': 'OPD', 'IPD Admission': 'Admitted', 'Emergency Triage': 'Critical' };

  window.openRegisterModal = function () {
    $('quick-patient-form').reset();
    HMS.openModal('register-modal');
  };
  window.closeRegisterModal = function () { HMS.closeModal('register-modal'); };

  window.submitPatientForm = async function (e) {
    e.preventDefault();
    var f = e.target.elements;
    var btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      var p = await HMS.api('/patients', {
        method: 'POST',
        body: {
          fullName: f.fullName.value.trim(),
          age: Number(f.age.value),
          gender: f.gender.value,
          phone: f.phone.value.trim(),
          department: f.department.value,
          status: VISIT_TO_STATUS[f.visitType.value] || 'OPD',
        },
      });
      HMS.toast('Patient registered: ' + p.mrn);
      window.closeRegisterModal();
      loadStats();
      recent.page = 1;
      loadRecent();
    } catch (err) {
      HMS.toast(err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  };

  $('export-btn').addEventListener('click', function () { window.print(); });

  loadStats();
  loadRecent();
})();
