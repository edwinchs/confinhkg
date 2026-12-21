// Native ConfInfoHKG Feedback & Questionnaire handler with Firebase Firestore REST API & mailto fallback
(function () {
  var FALLBACK_FIREBASE = {
    projectId: 'confinhkg',
    apiKey: 'AIzaSyADPWM8IGaOEqgWGtBJP3XrLweCQhDfW28'
  };
  var MAINTAINER_EMAIL = 'edwinchow@ust.hk';
  var MAX_NOTES_LEN = 1400;
  var MAX_FIRESTORE_MSG_LEN = 2000;

  var form = document.getElementById('feedback-form');
  if (!form) return;

  var pills = Array.prototype.slice.call(document.querySelectorAll('.rating-pill'));
  var ratingInput = document.getElementById('fb-rating');
  var ratingHint = document.getElementById('fb-rating-hint');

  var stagePills = Array.prototype.slice.call(document.querySelectorAll('.choice-pill[data-stage]'));
  var stageInput = document.getElementById('fb-stage');
  var stageHint = document.getElementById('fb-stage-hint');

  var frictionChips = Array.prototype.slice.call(document.querySelectorAll('.choice-chip[data-friction]'));
  var frictionHint = document.getElementById('fb-friction-hint');

  var improveChips = Array.prototype.slice.call(document.querySelectorAll('.choice-chip[data-improve]'));
  var improveHint = document.getElementById('fb-improve-hint');

  var categoryEl = document.getElementById('fb-category');
  var topicEl = document.getElementById('fb-topic');
  var messageEl = document.getElementById('fb-message');
  var charCountEl = document.getElementById('fb-char-count');
  var nameEl = document.getElementById('fb-name');
  var emailEl = document.getElementById('fb-email');
  var sourceEl = document.getElementById('fb-source');
  var honeypotEl = document.getElementById('fb-website');
  var submitBtn = document.getElementById('fb-submit');
  var statusEl = document.getElementById('fb-status');

  var selectedRating = 0;
  var selectedStage = '';

  function setRating(val) {
    selectedRating = val;
    if (ratingInput) ratingInput.value = val > 0 ? String(val) : '';
    pills.forEach(function (btn) {
      var btnVal = parseInt(btn.getAttribute('data-rating') || '0', 10);
      var active = btnVal === val;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (ratingHint) {
      ratingHint.textContent = val > 0 ? 'Selected: ' + val + ' / 5' : 'Select 1 to 5';
    }
  }

  pills.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = parseInt(btn.getAttribute('data-rating') || '0', 10);
      if (val >= 1 && val <= 5) {
        setRating(val);
      }
    });
  });

  function setStage(val) {
    selectedStage = val || '';
    if (stageInput) stageInput.value = selectedStage;
    stagePills.forEach(function (btn) {
      var btnVal = btn.getAttribute('data-stage') || '';
      var active = selectedStage !== '' && btnVal === selectedStage;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (stageHint) {
      stageHint.textContent = selectedStage ? 'Selected: ' + selectedStage : 'Select one';
    }
  }

  stagePills.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = (btn.getAttribute('data-stage') || '').trim();
      if (val) {
        setStage(val);
      }
    });
  });

  function getSelectedChips(chips, attrName) {
    var selected = [];
    chips.forEach(function (btn) {
      if (btn.getAttribute('aria-pressed') === 'true') {
        var val = (btn.getAttribute(attrName) || '').trim();
        if (val) selected.push(val);
      }
    });
    return selected;
  }

  function updateChipHint(chips, attrName, hintEl) {
    if (!hintEl) return;
    var selected = getSelectedChips(chips, attrName);
    if (selected.length === 0) {
      hintEl.textContent = 'Optional — tap any that apply';
    } else if (selected.length === 1) {
      hintEl.textContent = '1 selected';
    } else {
      hintEl.textContent = selected.length + ' selected';
    }
  }

  function clearChips(chips, attrName, hintEl) {
    chips.forEach(function (btn) {
      btn.setAttribute('aria-pressed', 'false');
    });
    updateChipHint(chips, attrName, hintEl);
  }

  function bindChipGroup(chips, attrName, hintEl) {
    chips.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isPressed = btn.getAttribute('aria-pressed') === 'true';
        var isExclusive = btn.getAttribute('data-exclusive') === 'true';

        if (isExclusive) {
          if (!isPressed) {
            chips.forEach(function (other) {
              other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
            });
          } else {
            btn.setAttribute('aria-pressed', 'false');
          }
        } else {
          var nextPressed = !isPressed;
          btn.setAttribute('aria-pressed', nextPressed ? 'true' : 'false');
          if (nextPressed) {
            chips.forEach(function (other) {
              if (other.getAttribute('data-exclusive') === 'true') {
                other.setAttribute('aria-pressed', 'false');
              }
            });
          }
        }
        updateChipHint(chips, attrName, hintEl);
      });
    });
    updateChipHint(chips, attrName, hintEl);
  }

  bindChipGroup(frictionChips, 'data-friction', frictionHint);
  bindChipGroup(improveChips, 'data-improve', improveHint);

  function updateCharCount() {
    if (!messageEl || !charCountEl) return;
    var len = messageEl.value.length;
    charCountEl.textContent = len + ' / ' + MAX_NOTES_LEN + ' characters';
  }

  if (messageEl) {
    messageEl.addEventListener('input', updateCharCount);
    updateCharCount();
  }

  // Handle ?from= parameter to pre-select relevant topic & record referring section
  function applyFromParam() {
    try {
      var params = new URLSearchParams(window.location.search);
      var rawFrom = (params.get('from') || '').trim();
      if (!rawFrom) {
        if (sourceEl) sourceEl.value = '/feedback';
        return;
      }
      var normalized = rawFrom.replace(/^\/+|\/+$/g, '').toLowerCase();
      if (sourceEl) sourceEl.value = rawFrom.slice(0, 120);

      var topicMap = {
        'home': 'General / Home Page',
        'index': 'General / Home Page',
        'before-you-fly': 'Apps, Path Advisor & Prepare',
        'apps': 'Apps, Path Advisor & Prepare',
        'arrive': 'Airport Arrival & Taxi Cards',
        'get-around': 'Transit, Octopus & Minibuses',
        'currency': 'Currency & Payments',
        'around-venue': 'Campus Essentials & Path Advisor',
        'eat': 'Dining & Dietary Cards',
        'attractions': 'Explore & Sightseeing',
        'online': 'Wi-Fi, eSIM & eduroam',
        'practical': 'Practical, Adapters & Emergencies',
        'conference': 'Conference & Indico (FP 2027)'
      };
      var mapped = topicMap[normalized];
      if (mapped && topicEl) {
        for (var i = 0; i < topicEl.options.length; i++) {
          if (topicEl.options[i].value === mapped) {
            topicEl.selectedIndex = i;
            break;
          }
        }
      }
    } catch (err) {
      if (sourceEl) sourceEl.value = '/feedback';
    }
  }
  applyFromParam();

  function resetFormState() {
    form.reset();
    applyFromParam();
    setRating(0);
    setStage('');
    clearChips(frictionChips, 'data-friction', frictionHint);
    clearChips(improveChips, 'data-improve', improveHint);
    updateCharCount();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showStatus(kind, htmlContent) {
    if (!statusEl) return;
    statusEl.className = 'form-status is-visible ' + kind;
    statusEl.innerHTML = htmlContent;
  }

  function clearStatus() {
    if (!statusEl) return;
    statusEl.className = 'form-status';
    statusEl.innerHTML = '';
  }

  function formatFirestoreMessage(stage, frictionList, improveList, notes) {
    var lines = [
      '[Stage] ' + stage,
      '[Friction] ' + (frictionList.length ? frictionList.join(', ') : 'None selected'),
      '[Improvements] ' + (improveList.length ? improveList.join(', ') : 'None selected'),
      '[Notes] ' + (notes ? notes : '(none)')
    ];
    return lines.join('\n').slice(0, MAX_FIRESTORE_MSG_LEN);
  }

  function buildMailtoHref(payload) {
    var subject = '[ConfInfoHKG Feedback] ' + payload.category + ' — ' + payload.topic + ' (' + payload.rating + '/5)';
    var lines = [
      'ConfInfoHKG Visitor Feedback Submission',
      '-------------------------------------',
      'Rating: ' + payload.rating + ' / 5',
      'Stage: ' + payload.stage,
      'Friction: ' + (payload.friction.length ? payload.friction.join(', ') : 'None selected'),
      'Improvements: ' + (payload.improvements.length ? payload.improvements.join(', ') : 'None selected'),
      'Category: ' + payload.category,
      'Page / Topic: ' + payload.topic,
      'Source Page: ' + (payload.sourcePage || '/feedback'),
      'Name: ' + (payload.name || '(not provided)'),
      'Reply Email: ' + (payload.email || '(not provided)'),
      '',
      'Notes / Suggestions:',
      payload.notes || '(none)'
    ];
    return 'mailto:' + MAINTAINER_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n'));
  }

  function buildPlainSummary(payload) {
    return [
      'Rating: ' + payload.rating + '/5',
      'Stage: ' + payload.stage,
      'Friction: ' + (payload.friction.length ? payload.friction.join(', ') : 'None selected'),
      'Improvements: ' + (payload.improvements.length ? payload.improvements.join(', ') : 'None selected'),
      'Category: ' + payload.category,
      'Topic: ' + payload.topic,
      'Name: ' + (payload.name || '-'),
      'Email: ' + (payload.email || '-'),
      'Notes: ' + (payload.notes || '(none)')
    ].join('\n');
  }

  async function resolveFirebaseConfig() {
    try {
      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 2500) : null;
      var res = await fetch('/__/firebase/init.json', {
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);
      if (res && res.ok) {
        var data = await res.json();
        if (data && data.projectId && data.apiKey) {
          return { projectId: data.projectId, apiKey: data.apiKey };
        }
      }
    } catch (err) {
      // Expected on local static servers or offline; fall back to public project config
    }
    return FALLBACK_FIREBASE;
  }

  async function submitToFirestore(payload) {
    var cfg = await resolveFirebaseConfig();
    var endpoint = 'https://firestore.googleapis.com/v1/projects/' +
      encodeURIComponent(cfg.projectId) +
      '/databases/(default)/documents/feedback?key=' +
      encodeURIComponent(cfg.apiKey);

    var docBody = {
      fields: {
        rating: { integerValue: String(payload.rating) },
        category: { stringValue: payload.category },
        topic: { stringValue: payload.topic },
        message: { stringValue: payload.message },
        name: { stringValue: payload.name },
        email: { stringValue: payload.email },
        sourcePage: { stringValue: payload.sourcePage },
        submittedAt: { timestampValue: new Date().toISOString() },
        userAgent: { stringValue: (navigator.userAgent || 'unknown').slice(0, 300) }
      }
    };

    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 9000) : null;
    try {
      var res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docBody),
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) {
        var errText = '';
        try { errText = await res.text(); } catch (e) {}
        var httpErr = new Error('HTTP ' + res.status + (errText ? ': ' + errText.slice(0, 180) : ''));
        httpErr.status = res.status;
        throw httpErr;
      }
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearStatus();

    // Silent honeypot drop for automated spam bots
    if (honeypotEl && honeypotEl.value.trim() !== '') {
      showStatus('success', '<strong>Thank you!</strong> Your feedback has been recorded for volunteer review.');
      resetFormState();
      return;
    }

    var ratingVal = parseInt(ratingInput ? ratingInput.value : '0', 10) || 0;
    var stageVal = stageInput ? stageInput.value.trim() : selectedStage;
    var frictionList = getSelectedChips(frictionChips, 'data-friction');
    var improveList = getSelectedChips(improveChips, 'data-improve');
    var categoryVal = categoryEl ? categoryEl.value.trim() : 'General Feedback';
    var topicVal = topicEl ? topicEl.value.trim() : 'General / Home Page';
    var notesVal = messageEl ? messageEl.value.trim() : '';
    var nameVal = nameEl ? nameEl.value.trim().slice(0, 100) : '';
    var emailVal = emailEl ? emailEl.value.trim().slice(0, 160) : '';
    var sourceVal = sourceEl ? sourceEl.value.trim().slice(0, 120) : '/feedback';

    if (ratingVal < 1 || ratingVal > 5) {
      showStatus('error', '<strong>Please select a rating (1 to 5)</strong> before submitting.');
      if (pills[0]) pills[0].focus();
      return;
    }

    if (!stageVal) {
      showStatus('error', '<strong>Please select when you are using this guide</strong> (Question 2) before submitting.');
      if (stagePills[0]) stagePills[0].focus();
      return;
    }

    if (frictionList.length === 0 && improveList.length === 0 && notesVal.length < 3) {
      showStatus('error', '<strong>Please select at least one Friction or Improvement option above, or write a short note</strong> (at least 3 characters) so Edwin knows what to review or improve.');
      if (messageEl) messageEl.focus();
      return;
    }

    if (notesVal.length > MAX_NOTES_LEN) {
      showStatus('error', '<strong>Your details note is too long</strong> (maximum ' + MAX_NOTES_LEN + ' characters).');
      if (messageEl) messageEl.focus();
      return;
    }

    if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      showStatus('error', '<strong>Please check your email address format</strong> or leave it blank.');
      if (emailEl) emailEl.focus();
      return;
    }

    var formattedMessage = formatFirestoreMessage(stageVal, frictionList, improveList, notesVal);

    var payload = {
      rating: ratingVal,
      stage: stageVal,
      friction: frictionList,
      improvements: improveList,
      notes: notesVal,
      category: categoryVal.slice(0, 60),
      topic: topicVal.slice(0, 100),
      message: formattedMessage,
      name: nameVal,
      email: emailVal,
      sourcePage: sourceVal
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting…';
    }

    try {
      await submitToFirestore(payload);
      showStatus(
        'success',
        '<strong>Thank you — feedback saved!</strong> Your ' + escapeHtml(String(payload.rating)) +
        '/5 note on <em>' + escapeHtml(payload.topic) + '</em> has been recorded for volunteer maintainer <strong>Edwin Chow</strong>. ' +
        'For urgent corrections or time-sensitive replies, you can also email <a href="mailto:' + MAINTAINER_EMAIL + '">' + MAINTAINER_EMAIL + '</a>.'
      );
      resetFormState();
    } catch (err) {
      var mailtoHref = buildMailtoHref(payload);
      var plainCopy = buildPlainSummary(payload);
      showStatus(
        'warn',
        '<strong>Could not reach the online database from your network right now.</strong> ' +
        'No problem — your message is ready to send directly to volunteer maintainer <strong>Edwin Chow</strong>:<br>' +
        '<div class="actions" style="margin-top:.65rem;">' +
        '<a class="btn primary" href="' + mailtoHref + '">Send Pre-Filled Email to ' + MAINTAINER_EMAIL + ' &rarr;</a>' +
        '<button type="button" class="copy-btn" id="fb-copy-fallback">Copy Feedback Text</button>' +
        '</div>'
      );
      var copyFallbackBtn = document.getElementById('fb-copy-fallback');
      if (copyFallbackBtn) {
        copyFallbackBtn.addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(plainCopy).then(function () {
              copyFallbackBtn.textContent = 'Copied ✓';
            }).catch(function () {});
          }
        });
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Feedback';
      }
    }
  });
})();
