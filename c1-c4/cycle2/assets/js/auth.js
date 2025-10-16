// c1-c4/cycle2/assets/js/auth.js
// Server-session auth (PHP in /src/api). Emits "auth:ready" with {detail: user|null}.

if (!window.__authBootstrapped) {
    window.__authBootstrapped = true;
  
    const API_BASE = '/src/api';
  
    async function fetchJSON(url, opts = {}) {
      const res = await fetch(url, { credentials: 'same-origin', ...opts });
      let data = null; try { data = await res.json(); } catch {}
      return { ok: res.ok && data?.ok !== false, status: res.status, data };
    }
  
    const pageName = () => location.pathname.toLowerCase().split('/').pop();
    const isProtected = () => ['dashboard.html', 'submit-art.html', 'admin.html'].includes(pageName());
    const isAdminPage = () => pageName() === 'admin.html';
    const softNav = (target) => {
      const here = location.pathname.toLowerCase();
      if (!here.endsWith('/' + target.toLowerCase())) location.href = target;
    };
  
    function setHeader(user) {
      const show = (sel, on) => { const el = document.querySelector(sel); if (el) el.style.display = on ? '' : 'none'; };
      if (user) {
        show('.nav-auth', false);
        show('.nav-user', true);
        document.querySelectorAll('.username').forEach(el => el.textContent = user.username || user.name || user.email || 'Account');
        if (user.is_admin) { const a = document.querySelector('.admin-link'); if (a) a.style.display = 'block'; }
      } else {
        show('.nav-auth', true);
        show('.nav-user', false);
        const a = document.querySelector('.admin-link'); if (a) a.style.display = 'none';
      }
    }
  
    async function bootstrap() {
      const { ok, data } = await fetchJSON(`${API_BASE}/me.php`);
      const user = ok && data?.user ? data.user : null;
  
      setHeader(user);
  
      // Redirect rules
      if (!user && isProtected()) {
        // Not logged in on a protected page → go to login
        setTimeout(() => softNav('login.html'), 0);
      } else if (user && (pageName() === 'login.html' || pageName() === 'register.html')) {
        // Already logged in on login/register → go to dashboard
        setTimeout(() => softNav('dashboard.html'), 0);
      } else if (user && isAdminPage() && !user.is_admin) {
        alert('Access denied. Admin privileges required.');
        setTimeout(() => softNav('login.html'), 0);
      }
  
      // Let pages know auth status is ready
      window.__authUser = user;
      document.dispatchEvent(new CustomEvent('auth:ready', { detail: user }));
    }
  
    function wireLogout() {
      const link = document.getElementById('logout-link');
      if (!link) return;
      link.addEventListener('click', async (e) => {
        e.preventDefault();
        await fetchJSON(`${API_BASE}/logout.php`, { method: 'POST' });
        softNav('login.html');
      });
    }
  
    document.addEventListener('DOMContentLoaded', () => {
      bootstrap();
      wireLogout();
    });
  
    // Back-compat helpers (optional)
    window.logout = () => fetchJSON(`${API_BASE}/logout.php`, { method: 'POST' }).then(() => softNav('login.html'));
  }
  