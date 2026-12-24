(function() {
  var THEME_KEY = 'orar_clean_theme_' + 'orar_GmWZv';
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
  root.setAttribute('data-theme', saved || 'light');

  // Clear any legacy stale Service Workers so users always see fresh updates
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function(regs) {
      regs.forEach(function(r) { r.unregister(); });
    }).catch(function() {});
  }

  document.addEventListener('DOMContentLoaded', function() {
    var toggle = document.getElementById('themeToggle');
    if (toggle) {
      toggle.addEventListener('click', function() {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      });
    }

    var menuBtn = document.getElementById('menuToggle');
    var mobileNav = document.getElementById('mobileNav');
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener('click', function() {
        var isOpen = mobileNav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    var form = document.getElementById('contactForm');
    if (form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        var status = document.getElementById('formStatus');
        var btn = form.querySelector('button[type="submit"]');
        var name = (form.querySelector('[name="senderName"]').value || '').trim();
        var email = (form.querySelector('[name="senderEmail"]').value || '').trim();
        var phone = (form.querySelector('[name="senderPhone"]').value || '').trim();
        var subject = (form.querySelector('[name="subject"]').value || '').trim();
        var message = (form.querySelector('[name="message"]').value || '').trim();

        if (!name || !message) {
          showStatus(status, 'err', 'Lütfen adınızı ve mesajınızı girin.');
          return;
        }
        if ('gen-lang-client-0791999094' === '' || 'uSACRToTORbaPnZnY6tXZo1YkjA3' === '' || 'orar_GmWZvhyluHV4BgURc2PJO2bx' === '') {
          showStatus(status, 'err', 'Form bağlantısı henüz hazır değil.');
          return;
        }

        if (btn) btn.disabled = true;
        showStatus(status, 'ok', 'Mesajınız gönderiliyor...');

        var fields = {
          formKey: { stringValue: 'orar_GmWZvhyluHV4BgURc2PJO2bx' },
          senderName: { stringValue: name.slice(0, 100) },
          message: { stringValue: message.slice(0, 2000) },
          sourcePage: { stringValue: 'iletisim/' },
          status: { stringValue: 'new' },
          createdAt: { timestampValue: new Date(Date.now() - 1000).toISOString() }
        };
        if (email) fields.senderEmail = { stringValue: email.slice(0, 120) };
        if (phone) fields.senderPhone = { stringValue: phone.slice(0, 40) };
        if (subject) fields.subject = { stringValue: subject.slice(0, 120) };

        var docId = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
        var url = 'https://firestore.googleapis.com/v1/projects/gen-lang-client-0791999094/databases/ai-studio-android-orarstud-ef0abb90-d9f0-402b-a22c-b21223c6595e/documents/users/uSACRToTORbaPnZnY6tXZo1YkjA3/sites/site_main/submissions?documentId=' + encodeURIComponent(docId);

        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: fields })
        })
        .then(function(res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          form.reset();
          showStatus(status, 'ok', 'Teşekkürler! Mesajınız bize ulaştı.');
        })
        .catch(function() {
          showStatus(status, 'err', 'Mesaj gönderilemedi. Lütfen WhatsApp veya telefon ile ulaşın.');
        })
        .finally(function() {
          if (btn) btn.disabled = false;
        });
      });
    }
  });

  function showStatus(el, kind, text) {
    if (!el) return;
    el.className = 'form-status ' + kind;
    el.textContent = text;
  }
})();