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
    var lcBadge = document.getElementById('liveChatBadge');
    var lcPanel = document.getElementById('liveChatPanel');
    var lcClose = document.getElementById('liveChatClose');
    var lcReset = document.getElementById('liveChatReset');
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
      var hasConfig = !!(('gen-lang-client-0791999094') && ('uSACRToTORbaPnZnY6tXZo1YkjA3') && ('orar_GmWZvhyluHV4BgURc2PJO2bx'));
      var docRoot = hasConfig
        ? 'projects/gen-lang-client-0791999094/databases/ai-studio-android-orarstud-ef0abb90-d9f0-402b-a22c-b21223c6595e/documents/users/uSACRToTORbaPnZnY6tXZo1YkjA3/sites/site_main/chats'
        : '';
      var baseRest = hasConfig
        ? 'https://firestore.googleapis.com/v1/' + docRoot
        : '';
      var commitUrl = hasConfig
        ? 'https://firestore.googleapis.com/v1/projects/gen-lang-client-0791999094/databases/ai-studio-android-orarstud-ef0abb90-d9f0-402b-a22c-b21223c6595e/documents:commit'
        : '';

      var session = null;
      try { session = JSON.parse(localStorage.getItem(LC_KEY) || 'null'); } catch (e) {}
      var pollTimer = null;
      var lastRenderedSig = '';
      var cachedMsgs = [];
      var pendingMsgs = [];
      var fetchInFlight = false;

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
        try {
          if (s) localStorage.setItem(LC_KEY, JSON.stringify(s));
          else localStorage.removeItem(LC_KEY);
        } catch (e) {}
      }

      function setLcStatus(msg, isErr) {
        if (!lcStatus) return;
        lcStatus.textContent = msg || '';
        lcStatus.className = isErr ? 'livechat-status err' : 'livechat-status';
      }

      function updateBadge(unreadCount) {
        if (!lcBadge) return;
        if (unreadCount > 0 && !lcPanel.classList.contains('open')) {
          lcBadge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
          lcBadge.style.display = 'inline-flex';
        } else {
          lcBadge.style.display = 'none';
        }
      }

      function parseIsoMs(iso) {
        if (!iso) return 0;
        var norm = String(iso).replace(/(\.\d{3})\d+Z$/, '$1Z');
        var t = new Date(norm).getTime();
        return isNaN(t) ? 0 : t;
      }

      function fmtTime(iso) {
        var ms = parseIsoMs(iso);
        if (!ms) return '';
        return new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      }

      function renderMessages(msgs, forceScroll) {
        var combined = msgs.slice();
        pendingMsgs.forEach(function(pm) {
          combined.push({ id: pm.id, sender: 'visitor', text: pm.text, createdAt: pm.createdAt, pending: true });
        });
        var sig = combined.map(function(m) { return (m.id || '') + ':' + m.sender + ':' + m.text + ':' + (m.pending ? '1' : '0'); }).join('|');
        if (!forceScroll && sig === lastRenderedSig) return;
        var wasNearBottom = (lcBody.scrollHeight - lcBody.scrollTop - lcBody.clientHeight) < 80;
        lastRenderedSig = sig;

        var frag = document.createDocumentFragment();
        var greetEl = document.createElement('div');
        greetEl.className = 'lc-msg owner';
        greetEl.textContent = GREETING;
        frag.appendChild(greetEl);

        combined.forEach(function(m) {
          var div = document.createElement('div');
          div.className = 'lc-msg ' + (m.sender === 'visitor' ? 'visitor' : 'owner') + (m.pending ? ' pending' : '');
          var t = document.createElement('div');
          t.textContent = m.text;
          div.appendChild(t);
          var tm = m.pending ? 'Gönderiliyor...' : fmtTime(m.createdAt);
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
        if (forceScroll || wasNearBottom || combined.length <= 1) {
          lcBody.scrollTop = lcBody.scrollHeight;
        }
      }

      function syncUI() {
        var ready = !!(session && session.chatId && session.visitorName);
        if (lcIntro) lcIntro.style.display = ready ? 'none' : 'flex';
        if (lcReset) lcReset.style.display = ready ? 'inline-flex' : 'none';
        lcForm.style.display = ready ? 'flex' : 'none';
        if (ready) {
          renderMessages(cachedMsgs, false);
        } else {
          lastRenderedSig = '';
          lcBody.innerHTML = '';
          var greetEl = document.createElement('div');
          greetEl.className = 'lc-msg owner';
          greetEl.textContent = GREETING;
          lcBody.appendChild(greetEl);
          if (lcIntro) lcBody.appendChild(lcIntro);
          updateBadge(0);
        }
      }

      function fetchPage(chatId, pageToken, acc) {
        var url = baseRest + '/' + encodeURIComponent(chatId) + '/messages?pageSize=200&_ts=' + Date.now();
        if (pageToken) url += '&pageToken=' + encodeURIComponent(pageToken);
        return fetch(url, {
          method: 'GET',
          cache: 'no-store',
          headers: { 'Accept': 'application/json' }
        }).then(function(r) {
          if (!r.ok) {
            var err = new Error('HTTP ' + r.status);
            err.status = r.status;
            throw err;
          }
          return r.json();
        }).then(function(data) {
          var docs = (data && Array.isArray(data.documents)) ? data.documents : [];
          for (var i = 0; i < docs.length; i++) acc.push(docs[i]);
          if (data && data.nextPageToken && acc.length < 600) {
            return fetchPage(chatId, data.nextPageToken, acc);
          }
          return acc;
        });
      }

      function fetchMessages() {
        if (!baseRest || !session || !session.chatId || !session.created || fetchInFlight) return;
        fetchInFlight = true;
        var activeId = session.chatId;
        fetchPage(activeId, '', [])
          .then(function(docs) {
            if (!session || session.chatId !== activeId) return;
            var msgs = docs.map(function(doc) {
              var f = doc.fields || {};
              var parts = String(doc.name || '').split('/');
              return {
                id: parts[parts.length - 1] || '',
                sender: (f.sender && f.sender.stringValue) || 'visitor',
                text: (f.text && f.text.stringValue) || '',
                createdAt: (f.createdAt && f.createdAt.timestampValue) || doc.createTime || ''
              };
            }).sort(function(a, b) {
              var diff = parseIsoMs(a.createdAt) - parseIsoMs(b.createdAt);
              return diff !== 0 ? diff : a.id.localeCompare(b.id);
            });

            var ownerCount = 0;
            for (var i = 0; i < msgs.length; i++) {
              if (msgs[i].sender === 'owner') ownerCount++;
            }
            var seenOwner = Number(session.seenOwnerCount || 0);
            var isOpen = lcPanel.classList.contains('open');
            var gotNewReply = ownerCount > seenOwner;

            if (isOpen) {
              session.seenOwnerCount = ownerCount;
              saveSession(session);
              updateBadge(0);
            } else {
              updateBadge(Math.max(0, ownerCount - seenOwner));
            }

            cachedMsgs = msgs;
            if (isOpen) {
              renderMessages(msgs, gotNewReply);
            }
            if (gotNewReply && isOpen) {
              setLcStatus('Yeni yanıt geldi', false);
            } else if (msgs.length > 0 && pendingMsgs.length === 0) {
              setLcStatus('', false);
            }
          })
          .catch(function(err) {
            if (lcPanel.classList.contains('open')) {
              var code = err && err.status ? (' (HTTP ' + err.status + ')') : '';
              setLcStatus('Mesajlar yenilenemedi' + code, true);
            }
          })
          .finally(function() {
            fetchInFlight = false;
          });
      }

      function schedulePolling() {
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
        if (!session || !session.chatId || !session.created) return;
        var intervalMs = lcPanel.classList.contains('open') ? 2500 : 5000;
        pollTimer = setInterval(fetchMessages, intervalMs);
      }

      function commitWrites(writes) {
        return fetch(commitUrl, {
          method: 'POST',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ writes: writes })
        }).then(function(r) {
          if (!r.ok) {
            return r.text().then(function(txt) {
              var err = new Error('HTTP ' + r.status + ': ' + txt.slice(0, 120));
              err.status = r.status;
              err.body = txt;
              throw err;
            });
          }
          return r.json();
        });
      }

      function buildCreateAndMsgWrites(chatId, visitorToken, visitorName, msgId, text) {
        return [
          {
            update: {
              name: docRoot + '/' + chatId,
              fields: {
                formKey: { stringValue: 'orar_GmWZvhyluHV4BgURc2PJO2bx' },
                visitorToken: { stringValue: visitorToken },
                visitorName: { stringValue: visitorName },
                lastMessage: { stringValue: text },
                lastSender: { stringValue: 'visitor' },
                status: { stringValue: 'open' },
                unreadForOwner: { integerValue: '1' }
              }
            },
            currentDocument: { exists: false },
            updateTransforms: [
              { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
              { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }
            ]
          },
          {
            update: {
              name: docRoot + '/' + chatId + '/messages/' + msgId,
              fields: {
                formKey: { stringValue: 'orar_GmWZvhyluHV4BgURc2PJO2bx' },
                sender: { stringValue: 'visitor' },
                text: { stringValue: text }
              }
            },
            currentDocument: { exists: false },
            updateTransforms: [
              { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }
            ]
          }
        ];
      }

      function buildUpdateAndMsgWrites(chatId, msgId, text) {
        return [
          {
            update: {
              name: docRoot + '/' + chatId,
              fields: {
                lastMessage: { stringValue: text },
                lastSender: { stringValue: 'visitor' },
                unreadForOwner: { integerValue: '1' }
              }
            },
            updateMask: { fieldPaths: ['lastMessage', 'lastSender', 'unreadForOwner'] },
            currentDocument: { exists: true },
            updateTransforms: [
              { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }
            ]
          },
          {
            update: {
              name: docRoot + '/' + chatId + '/messages/' + msgId,
              fields: {
                formKey: { stringValue: 'orar_GmWZvhyluHV4BgURc2PJO2bx' },
                sender: { stringValue: 'visitor' },
                text: { stringValue: text }
              }
            },
            currentDocument: { exists: false },
            updateTransforms: [
              { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }
            ]
          }
        ];
      }

      function sendChatText(text) {
        var clean = text.slice(0, 1000);
        var msgId = randId('msg_');
        pendingMsgs.push({ id: msgId, text: clean, createdAt: new Date().toISOString() });
        renderMessages(cachedMsgs, true);
        setLcStatus('Gönderiliyor...', false);

        var promise = session.created
          ? commitWrites(buildUpdateAndMsgWrites(session.chatId, msgId, clean))
              .catch(function(err) {
                var s = err && err.status;
                if (s === 404 || s === 400 || s === 403) {
                  // Thread may have been deleted by owner — start a fresh thread cleanly
                  session.chatId = randId('chat_');
                  session.visitorToken = randId('tok_');
                  session.created = false;
                  session.seenOwnerCount = 0;
                  cachedMsgs = [];
                  saveSession(session);
                  return commitWrites(buildCreateAndMsgWrites(session.chatId, session.visitorToken, session.visitorName, msgId, clean));
                }
                throw err;
              })
          : commitWrites(buildCreateAndMsgWrites(session.chatId, session.visitorToken, session.visitorName, msgId, clean));

        return promise.then(function() {
          session.created = true;
          saveSession(session);
          pendingMsgs = pendingMsgs.filter(function(p) { return p.id !== msgId; });
          setLcStatus('Gönderildi • Yanıt bekleniyor', false);
          fetchMessages();
          schedulePolling();
        }).catch(function(err) {
          pendingMsgs = pendingMsgs.filter(function(p) { return p.id !== msgId; });
          renderMessages(cachedMsgs, true);
          var code = err && err.status ? (' (HTTP ' + err.status + ')') : '';
          setLcStatus('Gönderilemedi' + code + '. Tekrar deneyin.', true);
        });
      }

      function startChat() {
        var vName = (lcNameInput.value || '').trim();
        if (!vName) { setLcStatus('Lütfen adınızı yazın.', true); return; }
        var newSession = {
          chatId: randId('chat_'),
          visitorToken: randId('tok_'),
          visitorName: vName.slice(0, 80),
          created: false,
          seenOwnerCount: 0
        };
        cachedMsgs = [];
        pendingMsgs = [];
        saveSession(newSession);
        syncUI();
        if (lcInput) lcInput.focus();
        setLcStatus('İlk mesajınızı yazın, anında dönüş yapalım.', false);
      }

      lcTab.addEventListener('click', function() {
        lcPanel.classList.add('open');
        updateBadge(0);
        syncUI();
        if (session && session.created) {
          var ownerCount = cachedMsgs.filter(function(m) { return m.sender === 'owner'; }).length;
          session.seenOwnerCount = ownerCount;
          saveSession(session);
          renderMessages(cachedMsgs, true);
          fetchMessages();
          schedulePolling();
        }
      });

      if (lcClose) {
        lcClose.addEventListener('click', function() {
          lcPanel.classList.remove('open');
          schedulePolling();
        });
      }

      if (lcReset) {
        lcReset.addEventListener('click', function() {
          if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
          cachedMsgs = [];
          pendingMsgs = [];
          saveSession(null);
          if (lcNameInput) lcNameInput.value = '';
          setLcStatus('', false);
          syncUI();
        });
      }

      if (lcStartBtn && lcNameInput) {
        lcStartBtn.addEventListener('click', startChat);
        lcNameInput.addEventListener('keydown', function(e) {
          if (e.key === 'Enter') { e.preventDefault(); startChat(); }
        });
      }

      lcForm.addEventListener('submit', function(e) {
        e.preventDefault();
        if (!session || !session.chatId) return;
        var text = (lcInput.value || '').trim();
        if (!text) return;
        if (!hasConfig) {
          setLcStatus('Canlı sohbet bağlantısı henüz hazır değil.', true);
          return;
        }
        lcInput.value = '';
        lcSendBtn.disabled = true;
        sendChatText(text).finally(function() {
          lcSendBtn.disabled = false;
          if (lcInput) lcInput.focus();
        });
      });

      document.addEventListener('visibilitychange', function() {
        if (!document.hidden && session && session.created) {
          fetchMessages();
          schedulePolling();
        }
      });
      window.addEventListener('pageshow', function() {
        if (session && session.created) {
          fetchMessages();
          schedulePolling();
        }
      });

      // Automatically resume background polling if visitor already has an active chat
      if (session && session.chatId && session.created) {
        fetchMessages();
        schedulePolling();
      }
    }
  });

  function showStatus(el, kind, text) {
    if (!el) return;
    el.className = 'form-status ' + kind;
    el.textContent = text;
  }
})();