/**
 * NebulaStudy — Authentication Script
 * Handles login, registration, tabs switching, guest login, and local session.
 */

document.addEventListener('DOMContentLoaded', () => {
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const indicator = document.getElementById('tab-indicator');
  const formLogin = document.getElementById('form-login');
  const formRegister = document.getElementById('form-register');
  const authSuccess = document.getElementById('auth-success');

  // Set initial indicator position
  function updateIndicator(target) {
    if (!indicator || !target) return;
    indicator.style.width = `${target.offsetWidth}px`;
    indicator.style.transform = `translateX(${target.offsetLeft - 4}px)`;
  }
  setTimeout(() => updateIndicator(tabLogin), 100);

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    formLogin.classList.remove('auth-form-hidden');
    formRegister.classList.add('auth-form-hidden');
    updateIndicator(tabLogin);
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    formRegister.classList.remove('auth-form-hidden');
    formLogin.classList.add('auth-form-hidden');
    updateIndicator(tabRegister);
  });

  // Toggle Password Visibility
  document.querySelectorAll('.input-toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (input.type === 'password') {
        input.type = 'text';
      } else {
        input.type = 'password';
      }
    });
  });

  // Password strength meter
  const regPassword = document.getElementById('reg-password');
  const pwBar1 = document.getElementById('pw-bar-1');
  const pwBar2 = document.getElementById('pw-bar-2');
  const pwBar3 = document.getElementById('pw-bar-3');
  const pwLabel = document.getElementById('pw-label');

  if (regPassword) {
    regPassword.addEventListener('input', () => {
      const val = regPassword.value;
      pwBar1.className = 'pw-bar';
      pwBar2.className = 'pw-bar';
      pwBar3.className = 'pw-bar';

      if (val.length === 0) {
        pwLabel.textContent = 'Kekuatan Sandi';
      } else if (val.length < 6) {
        pwBar1.classList.add('weak');
        pwLabel.textContent = 'Terlalu pendek (minimal 6 karakter)';
      } else if (val.length < 9) {
        pwBar1.classList.add('medium');
        pwBar2.classList.add('medium');
        pwLabel.textContent = 'Cukup kuat (tambahkan angka/simbol)';
      } else {
        pwBar1.classList.add('strong');
        pwBar2.classList.add('strong');
        pwBar3.classList.add('strong');
        pwLabel.textContent = 'Sangat kuat! 🛡️';
      }
    });
  }

  function showSuccessAndRedirect(name, email) {
    const userData = {
      name: name || 'Pejuang UTBK',
      email: email || 'user@nebulastudy.com',
      loginTime: new Date().toISOString()
    };
    localStorage.setItem('nebulastudy_user', JSON.stringify(userData));

    formLogin.style.display = 'none';
    formRegister.style.display = 'none';
    document.querySelector('.auth-tabs').style.display = 'none';
    authSuccess.classList.add('visible');
    document.getElementById('success-title').textContent = `Halo, ${userData.name}!`;

    setTimeout(() => {
      window.location.href = 'notebook.html';
    }, 1200);
  }

  // Handle Login Submit
  formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const btn = document.getElementById('btn-login-submit');
    btn.classList.add('loading');
    btn.disabled = true;

    setTimeout(() => {
      const storedUsers = JSON.parse(localStorage.getItem('nebulastudy_registered_users') || '[]');
      const found = storedUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      const userName = found ? found.name : email.split('@')[0];
      showSuccessAndRedirect(userName, email);
    }, 800);
  });

  // Handle Register Submit
  formRegister.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const btn = document.getElementById('btn-reg-submit');

    btn.classList.add('loading');
    btn.disabled = true;

    const storedUsers = JSON.parse(localStorage.getItem('nebulastudy_registered_users') || '[]');
    storedUsers.push({ name, email, password });
    localStorage.setItem('nebulastudy_registered_users', JSON.stringify(storedUsers));

    setTimeout(() => {
      showSuccessAndRedirect(name, email);
    }, 900);
  });

  // Handle Guest Login
  const guestBtn = document.getElementById('btn-guest-login');
  if (guestBtn) {
    guestBtn.addEventListener('click', () => {
      showSuccessAndRedirect('Pejuang UTBK (Tamu)', 'guest@nebulastudy.com');
    });
  }

  // Handle Forgot Password
  const forgotBtn = document.getElementById('forgot-pw-btn');
  if (forgotBtn) {
    forgotBtn.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Fitur reset kata sandi demo: Silakan gunakan fitur Masuk Langsung Sebagai Tamu atau daftar akun baru!');
    });
  }
});
