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

    // ---- Real-Time Live Support Chat ----
    var lcTab = document.getElementById('liveChatTab');
    var lcPanel = document.getElementById('liveChatPanel');
    var lcClose = document.getElementById('liveChatClose');
    var lcBody = document.getElementById('liveChatBody');
    var lcIntro = document.getElementById('liveChatIntro');
    var lcNameInput = document.getElementById('lcNameInput');
    var lcStartBtn = document.getElementById('lcStartBtn');
    var lcForm = document.getElementById('liveChatForm');
    var lcInput = document.getElementById('liveChatInput');
    var lcSendBtn = document.getElementById('liveChatSend');
    var lcStatus = document.getElementById('liveChatStatus');

    if (lcTab && lcPanel && lcBody && lcForm) {
      var LC_KEY = 'orar_lc_session_' + 'orar_GmWZv';
      var GREETING = 'Merhaba! Size nasıl yardımcı olabiliriz?';
      var baseRest = ('gen-lang-client-0791999094' && 'uSACRToTORbaPnZnY6tXZo1YkjA3' && 'orar_GmWZvhyluHV4BgURc2PJO2bx')
        ? 'https://firestore.googleapis.com/v1/projects/gen-lang-client-0791999094/databases/ai-studio-android-orarstud-ef0abb90-d9f0-402b-a22c-b21223c6595e/documents/users/uSACRToTORbaPnZnY6tXZo1YkjA3/sites/site_main/chats'
        : '';
      var session = null;
      try { session = JSON.parse(localStorage.getItem(LC_KEY) || 'null'); } catch (e) {}
      var pollTimer = null;
      var lastRenderedCount = 0;

      function randId(prefix) {
        var chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
        var out = prefix;
        for (var i = 0; i < 22; i++) {
          out += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return out;
      }

      function saveSession(s) {
        session = s;
        try { localStorage.setItem(LC_KEY, JSON.stringify(s)); } catch (e) {}
      }

      function setLcStatus(msg) {
        if (lcStatus) lcStatus.textContent = msg || '';
      }

      function fmtTime(iso) {
        if (!iso) return '';
        var d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      }

      function renderMessages(msgs) {
        var frag = document.createDocumentFragment();
        var greetEl = document.createElement('div');
        greetEl.className = 'lc-msg owner';
        greetEl.textContent = GREETING;
        frag.appendChild(greetEl);

        msgs.forEach(function(m) {
          var div = document.createElement('div');
          div.className = 'lc-msg ' + (m.sender === 'visitor' ? 'visitor' : 'owner');
          var t = document.createElement('div');
          t.textContent = m.text;
          div.appendChild(t);
          var tm = fmtTime(m.createdAt);
          if (tm) {
            var s = document.createElement('div');
            s.className = 'lc-msg-time';
            s.textContent = tm;
            div.appendChild(s);
          }
          frag.appendChild(div);
        });
        lcBody.innerHTML = '';
        lcBody.appendChild(frag);
        if (msgs.length !== lastRenderedCount) {
          lastRenderedCount = msgs.length;
          lcBody.scrollTop = lcBody.scrollHeight;
        }
      }

      function syncUI() {
        var ready = !!(session && session.chatId && session.visitorName);
        if (lcIntro) lcIntro.style.display = ready ? 'none' : 'flex';
        lcForm.style.display = ready ? 'flex' : 'none';
        if (ready && lastRenderedCount === 0) renderMessages([]);
      }

      function fetchMessages() {
        if (!baseRest || !session || !session.chatId) return;
        fetch(baseRest + '/' + encodeURIComponent(session.chatId) + '/messages?pageSize=100')
          .then(function(r) {
            if (!r.ok) return null;
            return r.json();
          })
          .then(function(data) {
            if (!data || !Array.isArray(data.documents)) return;
            var msgs = data.documents.map(function(doc) {
              var f = doc.fields || {};
              return {
                sender: (f.sender && f.sender.stringValue) || 'visitor',
                text: (f.text && f.text.stringValue) || '',
                createdAt: (f.createdAt && f.createdAt.timestampValue) || doc.createTime || ''
              };
            }).sort(function(a, b) {
              return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
            });
            renderMessages(msgs);
            setLcStatus('');
          })
          .catch(function() {});
      }

      function startPolling() {
        if (pollTimer) clearInterval(pollTimer);
        if (session && session.chatId) {
          fetchMessages();
          pollTimer = setInterval(fetchMessages, 3000);
        }
      }

      function stopPolling() {
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
      }

      lcTab.addEventListener('click', function() {
        lcPanel.classList.add('open');
        syncUI();
        startPolling();
      });
      if (lcClose) {
        lcClose.addEventListener('click', function() {
          lcPanel.classList.remove('open');
          stopPolling();
        });
      }

      if (lcStartBtn && lcNameInput) {
        lcStartBtn.addEventListener('click', function() {
          var vName = (lcNameInput.value || '').trim();
          if (!vName) { setLcStatus('Lütfen adınızı yazın.'); return; }
          var newSession = {
            chatId: randId('chat_'),
            visitorToken: randId('tok_'),
            visitorName: vName.slice(0, 80),
            created: false
          };
          saveSession(newSession);
          syncUI();
          if (lcInput) lcInput.focus();
          setLcStatus('İlk mesajınızı yazın, anında dönüş yapalım.');
        });
      }

      lcForm.addEventListener('submit', function(e) {
        e.preventDefault();
        if (!session || !session.chatId) return;
        var text = (lcInput.value || '').trim();
        if (!text) return;
        if (!baseRest) {
          setLcStatus('Canlı sohbet bağlantısı henüz hazır değil.');
          return;
        }
        lcSendBtn.disabled = true;
        var nowIso = new Date(Date.now() - 1000).toISOString();
        var ensureThread;

        if (!session.created) {
          ensureThread = fetch(baseRest + '?documentId=' + encodeURIComponent(session.chatId), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fields: {
                formKey: { stringValue: 'orar_GmWZvhyluHV4BgURc2PJO2bx' },
                visitorToken: { stringValue: session.visitorToken },
                visitorName: { stringValue: session.visitorName },
                lastMessage: { stringValue: text.slice(0, 1000) },
                lastSender: { stringValue: 'visitor' },
                status: { stringValue: 'open' },
                unreadForOwner: { integerValue: '1' },
                createdAt: { timestampValue: nowIso },
                updatedAt: { timestampValue: nowIso }
              }
            })
          }).then(function(r) {
            if (!r.ok) throw new Error('thread_create');
            session.created = true;
            saveSession(session);
          });
        } else {
          ensureThread = fetch(baseRest + '/' + encodeURIComponent(session.chatId) + '?updateMask.fieldPaths=lastMessage&updateMask.fieldPaths=lastSender&updateMask.fieldPaths=unreadForOwner&updateMask.fieldPaths=updatedAt', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fields: {
                lastMessage: { stringValue: text.slice(0, 1000) },
                lastSender: { stringValue: 'visitor' },
                unreadForOwner: { integerValue: '1' },
                updatedAt: { timestampValue: nowIso }
              }
            })
          }).then(function(r) {
            if (!r.ok) throw new Error('thread_update');
          });
        }

        ensureThread.then(function() {
          var msgId = randId('msg_');
          return fetch(baseRest + '/' + encodeURIComponent(session.chatId) + '/messages?documentId=' + encodeURIComponent(msgId), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fields: {
                formKey: { stringValue: 'orar_GmWZvhyluHV4BgURc2PJO2bx' },
                sender: { stringValue: 'visitor' },
                text: { stringValue: text.slice(0, 1000) },
                createdAt: { timestampValue: new Date(Date.now() - 800).toISOString() }
              }
            })
          });
        }).then(function(r) {
          if (!r.ok) throw new Error('msg_create');
          lcInput.value = '';
          setLcStatus('Gönderildi');
          fetchMessages();
          startPolling();
        }).catch(function() {
          setLcStatus('Gönderilemedi. Tekrar deneyin.');
        }).finally(function() {
          lcSendBtn.disabled = false;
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