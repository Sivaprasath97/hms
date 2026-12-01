/* Login and Register pages */
(function () {
  var EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showError(msg) {
    var box = document.getElementById('form-error');
    document.getElementById('form-error-text').textContent = msg;
    box.classList.remove('hidden');
    box.classList.add('flex');
  }
  function hideError() {
    var box = document.getElementById('form-error');
    box.classList.add('hidden');
    box.classList.remove('flex');
  }
  function setBusy(form, busy, label) {
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = busy;
    btn.classList.toggle('opacity-60', busy);
    btn.lastChild.textContent = busy ? ' Please wait…' : ' ' + label;
  }
  var val = function (id) { return document.getElementById(id).value.trim(); };

  // Already logged in? Skip the login page.
  if (HMS.Auth.token() && document.getElementById('login-form')) location.replace('admin-dashboard.html');

  var loginForm = document.getElementById('login-form');
  if (loginForm) {
    // Show a success note after registering
    if (new URLSearchParams(location.search).get('registered')) {
      HMS.toast('Account created. Please sign in.');
    }
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      hideError();
      var email = val('email');
      var password = document.getElementById('password').value;
      if (!email || !password) return showError('Please enter your email and password.');
      if (!EMAIL_RX.test(email)) return showError('Please enter a valid email address.');

      setBusy(loginForm, true, 'Sign in');
      try {
        var data = await HMS.api('/auth/login', { method: 'POST', body: { email: email, password: password } });
        HMS.Auth.save(data.token, data.user, document.getElementById('remember').checked);
        location.href = 'admin-dashboard.html';
      } catch (err) {
        showError(err.message);
        setBusy(loginForm, false, 'Sign in');
      }
    });
  }

  var regForm = document.getElementById('register-form');
  if (regForm) {
    regForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      hideError();
      if (!val('fullname') || !val('email') || !val('phone') || !val('role') || !val('password') || !val('confirm'))
        return showError('Please fill in all fields.');
      if (!EMAIL_RX.test(val('email'))) return showError('Please enter a valid email address.');
      if (val('password').length < 8) return showError('Password must be at least 8 characters.');
      if (val('password') !== val('confirm')) return showError('Passwords do not match.');
      if (!document.getElementById('terms').checked) return showError('Please accept the Terms of Service.');

      setBusy(regForm, true, 'Create account');
      try {
        await HMS.api('/auth/register', {
          method: 'POST',
          body: { fullName: val('fullname'), email: val('email'), phone: val('phone'), role: val('role'), password: val('password') },
        });
        location.href = 'login.html?registered=1';
      } catch (err) {
        showError(err.message);
        setBusy(regForm, false, 'Create account');
      }
    });
  }
})();
