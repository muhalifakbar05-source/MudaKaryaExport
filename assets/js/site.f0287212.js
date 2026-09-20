/* PT Muda Karya Export. Progressive enhancement only: every page works without this file. No dependencies. */
(function () {
  'use strict';
  var d = document;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  // footer year
  each(d.querySelectorAll('[data-year]'), function (el) { el.textContent = new Date().getFullYear(); });

  // mobile menu
  var header = d.querySelector('[data-header]');
  var toggle = d.querySelector('[data-nav-toggle]');
  var menu = d.getElementById('mobile-nav');
  if (header && toggle && menu) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.classList.toggle('is-open', open);
      header.classList.toggle('menu-open', open);
    };
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) { setMenu(false); } });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) { setMenu(false); } });
  }

  // print the datasheet (product pages)
  each(d.querySelectorAll('[data-print]'), function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });

  // quotation request form: builds a ready-to-send WhatsApp or email message (no server, nothing stored)
  var form = d.querySelector('[data-rfq]');
  if (form) {
    var i18n = {};
    try { i18n = JSON.parse(d.getElementById('rfq-i18n').textContent); } catch (err) { i18n = { msg: {}, products: {}, units: {} }; }
    var field = function (n) { return form.elements[n]; };
    var val = function (n) { var el = field(n); return el && el.value ? el.value.trim() : ''; };
    var errorBox = form.querySelector('[data-error]');

    var pre = null;
    try { pre = new URLSearchParams(window.location.search).get('product'); } catch (err2) { pre = null; }
    if (pre && field('product') && i18n.products && i18n.products[pre]) { field('product').value = pre; }

    var build = function () {
      var m = i18n.msg || {};
      var lines = [m.intro || '', ''];
      var add = function (label, v) { if (v) { lines.push(label + ': ' + v); } };
      var product = (i18n.products && i18n.products[val('product')]) || val('product');
      var unit = (i18n.units && i18n.units[val('unit')]) || val('unit');
      add(m.product, product);
      add(m.qty, val('qty') ? val('qty') + ' ' + unit : '');
      add(m.terms, val('terms'));
      add(m.port, val('port'));
      lines.push('');
      add(m.name, val('name'));
      add(m.company, val('company'));
      add(m.country, val('country'));
      add(m.email, val('email'));
      add(m.phone, val('phone'));
      if (val('message')) { lines.push(''); add(m.message, val('message')); }
      return lines.join('\n');
    };

    var validate = function () {
      var bad = [];
      var emailOnly = true;
      ['name', 'company', 'email', 'country', 'product'].forEach(function (n) {
        var el = field(n);
        var empty = !val(n);
        var badEmail = n === 'email' && !empty && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val(n));
        var invalid = empty || badEmail;
        if (invalid && !(n === 'email' && badEmail)) { emailOnly = false; }
        el.closest('.field').classList.toggle('has-error', invalid);
        el.setAttribute('aria-invalid', invalid ? 'true' : 'false');
        if (invalid) { bad.push(el); }
      });
      if (bad.length) {
        errorBox.textContent = emailOnly ? i18n.err_email : i18n.err_required;
        errorBox.hidden = false;
        bad[0].focus();
        return false;
      }
      errorBox.hidden = true;
      return true;
    };

    form.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('[data-send]');
      if (!a) { return; }
      ev.preventDefault();
      if (!validate()) { return; }
      var text = build();
      if (a.getAttribute('data-send') === 'wa') {
        window.open('https://wa.me/' + form.getAttribute('data-wa') + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      } else {
        var subject = ((i18n.msg && i18n.msg.subject) || '') + (val('company') ? ' - ' + val('company') : '');
        window.location.href = 'mailto:' + form.getAttribute('data-mail') + '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(text.replace(/\n/g, '\r\n'));
      }
    });
    form.addEventListener('input', function (ev) {
      var f = ev.target.closest && ev.target.closest('.field');
      if (f) { f.classList.remove('has-error'); }
    });
  }
})();
