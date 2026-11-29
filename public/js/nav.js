// Mobile navigation toggle & one-tap copy for bilingual taxi/dietary cards
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.copy-btn').forEach(function (el) {
    el.addEventListener('click', function () {
      var txt = el.getAttribute('data-copy') || '';
      if (!txt || !navigator.clipboard) return;
      navigator.clipboard.writeText(txt).then(function () {
        var orig = el.textContent;
        el.textContent = 'Copied';
        setTimeout(function () { el.textContent = orig; }, 1400);
      });
    });
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
