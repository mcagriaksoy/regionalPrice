/* Contact form: simple arithmetic check + success banner after Formspree redirect. */
(function () {
  'use strict';

  function init() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var a = Math.floor(Math.random() * 9) + 1;
    var b = Math.floor(Math.random() * 9) + 1;
    var question = document.getElementById('captcha-question');
    var input = document.getElementById('contact-captcha');
    var error = document.getElementById('captcha-error');
    var popup = document.getElementById('contact-success-popup');
    var close = document.getElementById('contact-success-close');

    if (question) question.textContent = 'What is ' + a + ' + ' + b + '?';

    form.addEventListener('submit', function (event) {
      if (input && Number(input.value) !== a + b) {
        event.preventDefault();
        if (error) error.style.display = 'block';
        input.focus();
      } else if (error) {
        error.style.display = 'none';
      }
    });

    if (/[?&]contact=success/.test(window.location.search) && popup) {
      popup.style.display = 'flex';
      try {
        var clean = window.location.href.replace(/([?&])contact=success&?/, '$1').replace(/[?&]$/, '');
        window.history.replaceState({}, document.title, clean);
      } catch (e) { /* ignore */ }
    }

    if (close && popup) {
      close.addEventListener('click', function () { popup.style.display = 'none'; });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
