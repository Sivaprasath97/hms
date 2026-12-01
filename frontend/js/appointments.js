/* Appointment Scheduling page */
(function () {
  if (!HMS.Auth.require()) return;
  HMS.initHeader();

  var esc = HMS.escapeHtml;
  var $ = function (id) { return document.getElementById(id); };

  // Physicians and their clinic (no doctor table in the backend yet)
  var DOCTORS = [
    { name: 'Dr. Marcus Sterling', department: 'Cardiology' },
    { name: 'Dr. Priya Nair', department: 'Orthopedics' },
    { name: 'Dr. Naomi Patel', department: 'Pediatrics' },
    { name: 'Dr. Alan Grant', department: 'Neurology' },
    { name: 'Dr. Omar Farooq', department: 'General Surgery' },
  ];
  // Clinic hours: 09:00–17:00, 30-minute slots
  var SLOTS = [];
  for (var h = 9; h < 17; h++) SLOTS.push(pad(h) + ':00', pad(h) + ':30');
  function pad(n) { return String(n).padStart(2, '0'); }

  // Next step in the visit workflow for each status
  var NEXT = {
    'Scheduled': { label: 'Check In', to: 'Checked-In', primary: false },
    'Checked-In': { label: 'Start Visit', to: 'In Consult', primary: true },
    'In Consult': { label: 'Complete', to: 'Completed', primary: true },
  };

  var items = [];

  function selectedDate() { return $('schedule-date').value || HMS.todayISO(); }
  function hhmm(d) { d = new Date(d); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function to12h(t) {
    var p = t.split(':'), h = Number(p[0]);
    return pad(((h + 11) % 12) + 1) + ':' + p[1] + ' ' + (h < 12 ? 'AM' : 'PM');
  }

  // ---------- Load ----------
  async function load() {
    var date = selectedDate();
    var d = new Date(date + 'T00:00:00');
    $('page-subtitle').textContent = 'Manage OPD consultations, follow-ups, and physician slot availability for ' +
      d.toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' });
    try {
      var data = await HMS.api('/appointments?date=' + date);
      items = data.items;
    } catch (err) {
      items = [];
      $('appt-tbody').innerHTML = messageRow(err.message);
      return;
    }
    renderMetrics();
    renderTable();
    renderSlots();
  }

  function renderMetrics() {
    var count = function (s) { return items.filter(function (a) { return a.status === s; }).length; };
    var active = items.filter(function (a) { return a.status !== 'Cancelled'; });
    var doctors = new Set(active.map(function (a) { return a.doctor; })).size;
    var done = count('Completed');
    $('kpi-total').textContent = active.length;
    $('kpi-total-badge').textContent = doctors + (doctors === 1 ? ' physician' : ' physicians');
    $('kpi-checked').textContent = count('Checked-In');
    $('kpi-consult').textContent = count('In Consult');
    $('kpi-done').textContent = done;
    $('kpi-done-badge').textContent = (active.length ? Math.round((done / active.length) * 100) : 0) + '% done';
  }

  // ---------- Table ----------
  function messageRow(text) {
    return '<tr><td colspan="5" class="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant">' + esc(text) + '</td></tr>';
  }

  function actionHtml(a) {
    var id = esc(a._id);
    var next = NEXT[a.status];
    var html = '';
    if (next) {
      html += '<button type="button" data-id="' + id + '" data-to="' + esc(next.to) + '" class="px-3 py-1 rounded font-label text-label-sm ' +
        (next.primary ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low') +
        '">' + esc(next.label) + '</button>';
    }
    if (a.status === 'Scheduled' || a.status === 'Checked-In') {
      html += '<button type="button" data-id="' + id + '" data-to="Cancelled" aria-label="Cancel appointment" title="Cancel appointment" class="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-error hover:bg-light-error-container"><span class="material-symbols-outlined text-[16px]">close</span></button>';
    }
    return html || '<span class="font-body text-body-sm text-light-on-surface-variant">—</span>';
  }

  function renderTable() {
    var q = $('appt-search').value.trim().toLowerCase();
    var status = $('appt-status').value;
    var rows = items.filter(function (a) {
      var p = a.patient || {};
      var text = [p.fullName, p.mrn, a.doctor, a.department].join(' ').toLowerCase();
      return (!q || text.indexOf(q) !== -1) && (status === 'all' || a.status === status);
    });

    $('appt-tbody').innerHTML = rows.length ? rows.map(function (a) {
      var p = a.patient || { fullName: '(deleted patient)', mrn: '' };
      return '<tr class="hover:bg-light-surface-container-low transition-colors duration-state-change">' +
        '<td class="hidden sm:table-cell px-gutter-md py-3 whitespace-nowrap"><span class="font-mono text-mono-md text-light-on-surface tabular-nums">' + esc(to12h(hhmm(a.date))) + '</span></td>' +
        '<td class="px-3 sm:px-gutter-md py-3"><div class="flex flex-col gap-0.5">' +
          // phones: time on top
          '<span class="sm:hidden font-mono text-mono-md text-light-on-surface tabular-nums">' + esc(to12h(hhmm(a.date))) + '</span>' +
          '<span class="font-label text-label-lg text-light-on-surface">' + esc(p.fullName) + '</span>' +
          '<span class="font-mono text-mono-md text-light-primary tabular-nums">' + esc(p.mrn) + '</span>' +
          // phones/tablets: physician column shown under the patient
          '<span class="md:hidden font-body text-body-sm text-light-on-surface-variant">' + esc(a.doctor) + ' • ' + esc(a.department) + '</span>' +
          '<span class="sm:hidden mt-1">' + HMS.badge(a.status) + '</span></div></td>' +
        '<td class="hidden md:table-cell px-gutter-md py-3 whitespace-nowrap"><div class="flex flex-col">' +
          '<span class="font-body text-body-md text-light-on-surface">' + esc(a.doctor) + '</span>' +
          '<span class="font-body text-body-sm text-light-on-surface-variant">' + esc(a.department) + ' • ' + esc(a.type) + '</span></div></td>' +
        '<td class="hidden sm:table-cell px-gutter-md py-3 whitespace-nowrap">' + HMS.badge(a.status) + '</td>' +
        '<td class="px-3 sm:px-gutter-md py-3 whitespace-nowrap text-right"><div class="inline-flex gap-1">' + actionHtml(a) + '</div></td>' +
        '</tr>';
    }).join('') : messageRow(items.length ? 'No appointments match the filters.' : 'No appointments for this date.');

    $('appt-count').textContent = 'Showing ' + rows.length + ' of ' + items.length + ' appointments';
  }
  window.filterAppts = renderTable;

  $('appt-tbody').addEventListener('click', async function (e) {
    var btn = e.target.closest('[data-to]');
    if (!btn) return;
    if (btn.dataset.to === 'Cancelled' && !confirm('Cancel this appointment?')) return;
    btn.disabled = true;
    try {
      await HMS.api('/appointments/' + btn.dataset.id + '/status', { method: 'PATCH', body: { status: btn.dataset.to } });
      HMS.toast('Status updated: ' + btn.dataset.to);
      load();
    } catch (err) {
      HMS.toast(err.message, 'error');
      btn.disabled = false;
    }
  });

  // ---------- Open slots panel ----------
  function openSlots(doctor) {
    var booked = new Set(items
      .filter(function (a) { return a.doctor === doctor && a.status !== 'Cancelled'; })
      .map(function (a) { return hhmm(a.date); }));
    var isToday = selectedDate() === HMS.todayISO();
    var now = hhmm(new Date());
    return SLOTS.filter(function (s) { return !booked.has(s) && (!isToday || s > now); });
  }

  function renderSlots() {
    $('slots-panel').innerHTML = DOCTORS.map(function (d, i) {
      var free = openSlots(d.name);
      var buttons = free.slice(0, 6).map(function (s) {
        return '<button type="button" data-doctor="' + esc(d.name) + '" data-slot="' + s + '" class="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-mono-md text-light-primary hover:bg-info-container tabular-nums">' + to12h(s) + '</button>';
      }).join('');
      return '<div class="' + (i ? 'pt-gutter-md ' : '') + 'flex flex-col gap-2">' +
        '<div class="flex items-center justify-between">' +
          '<span class="font-label text-label-lg text-light-on-surface">' + esc(d.name) + '</span>' +
          '<span class="font-body text-body-sm text-light-on-surface-variant">' + esc(d.department) + '</span></div>' +
        '<div class="flex flex-wrap gap-2">' + (buttons || '<span class="font-body text-body-sm text-light-on-surface-variant">No open slots</span>') +
        (free.length > 6 ? '<span class="font-body text-body-sm text-light-on-surface-variant self-center">+' + (free.length - 6) + ' more</span>' : '') +
        '</div></div>';
    }).join('');
  }

  $('slots-panel').addEventListener('click', function (e) {
    var b = e.target.closest('[data-slot]');
    if (b) window.openBookingModal(b.dataset.doctor, b.dataset.slot);
  });

  // ---------- Booking modal ----------
  $('booking-doctor').innerHTML = DOCTORS.map(function (d) {
    return '<option value="' + esc(d.name) + '">' + esc(d.name) + ' — ' + esc(d.department) + '</option>';
  }).join('');

  async function loadPatientOptions() {
    var sel = $('booking-patient');
    sel.innerHTML = '<option value="">Loading patients…</option>';
    try {
      var data = await HMS.api('/patients?limit=100');
      sel.innerHTML = '<option value="">Select a patient</option>' + data.items.map(function (p) {
        return '<option value="' + esc(p._id) + '">' + esc(p.fullName) + ' (' + esc(p.mrn) + ')</option>';
      }).join('');
      if (!data.items.length) sel.innerHTML = '<option value="">No patients yet — register one first</option>';
    } catch (err) {
      sel.innerHTML = '<option value="">' + esc(err.message) + '</option>';
    }
  }

  window.openBookingModal = function (doctor, slot) {
    $('booking-form').reset();
    $('booking-date').value = selectedDate();
    $('booking-date').min = HMS.todayISO();
    if (doctor) $('booking-doctor').value = doctor;
    $('booking-time').value = slot || openSlots($('booking-doctor').value)[0] || '09:00';
    loadPatientOptions();
    HMS.openModal('booking-modal');
  };
  window.closeBookingModal = function () { HMS.closeModal('booking-modal'); };

  window.submitBooking = async function (e) {
    e.preventDefault();
    var doctor = DOCTORS.find(function (d) { return d.name === $('booking-doctor').value; });
    var date = $('booking-date').value;
    var time = $('booking-time').value;
    if (!$('booking-patient').value) return HMS.toast('Please select a patient', 'error');
    if (!date || !time) return HMS.toast('Please choose a date and time', 'error');

    var btn = $('booking-submit');
    btn.disabled = true;
    try {
      await HMS.api('/appointments', {
        method: 'POST',
        body: {
          patient: $('booking-patient').value,
          doctor: doctor.name,
          department: doctor.department,
          date: new Date(date + 'T' + time).toISOString(),
          type: $('booking-type').value,
          notes: $('booking-notes').value.trim(),
        },
      });
      HMS.toast('Appointment booked for ' + to12h(time));
      window.closeBookingModal();
      $('schedule-date').value = date;
      load();
    } catch (err) {
      HMS.toast(err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  };

  $('schedule-date').value = HMS.todayISO();
  $('schedule-date').addEventListener('change', load);
  load();
})();
