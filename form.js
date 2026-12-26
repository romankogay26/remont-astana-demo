(function () {
  var $ = function (s) { return document.querySelector(s); }, form = $('#form'), done = $('#done'), thing = $('#thing'), job = $('#job');
  var JOBS = { 'куртка': ['заменить молнию', 'заменить бегунок', 'поставить кнопку', 'поставить люверс', 'подогнать по фигуре'], 'брюки': ['подшить', 'заменить молнию', 'поставить кнопку', 'подогнать по фигуре'], 'сумка': ['заменить молнию', 'заменить бегунок', 'поставить кнопку', 'поставить заклёпку', 'поставить люверс'], 'рюкзак': ['заменить молнию', 'заменить бегунок', 'поставить заклёпку', 'поставить люверс'], 'чемодан': ['заменить колёса', 'заменить молнию', 'заменить бегунок', 'поставить заклёпку'], 'палатка': ['заменить молнию', 'заменить бегунок', 'поставить люверс'], 'кошелёк': ['поставить кнопку', 'поставить заклёпку', 'заменить молнию'] };
  function fill(el, list, v) { el.textContent = ''; list.forEach(function (t) { el.append(new Option(t, t, false, t === v)); }); }
  function jobs(v) { fill(job, JOBS[thing.value].concat('чтобы мастер посмотрел'), v); }
  fill(thing, Object.keys(JOBS)); jobs(); thing.addEventListener('change', function () { jobs(job.value); });
  /* Safari без field-sizing: ширина списка по выбранному слову */
  function fit() { if (window.CSS && CSS.supports('field-sizing', 'content')) return; var c = document.createElement('canvas').getContext('2d'); [thing, job].forEach(function (s) { var f = getComputedStyle(s); c.font = f.fontWeight + ' ' + f.fontSize + ' ' + f.fontFamily; s.style.width = Math.ceil(c.measureText(s.value).width + parseFloat(f.fontSize) * 1.2) + 'px'; }); }
  form.addEventListener('change', fit); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);
  document.querySelectorAll('[data-job]').forEach(function (b) { b.addEventListener('click', function () { var j = b.dataset.job; if (JOBS[thing.value].indexOf(j) < 0) thing.value = Object.keys(JOBS).find(function (k) { return JOBS[k].indexOf(j) >= 0; }); jobs(j); fit(); document.querySelectorAll('[data-job]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); if (!done.hidden) back(); $('#ask').scrollIntoView(); }); });
  function bad(el, m) { el.setAttribute('aria-invalid', 'true'); $('#err').textContent = m; el.focus(); }
  ['#name', '#phone'].forEach(function (s) { $(s).addEventListener('input', function () { this.removeAttribute('aria-invalid'); $('#err').textContent = ''; }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var n = $('#name').value.trim(), p = $('#phone').value.trim(), d = p.replace(/\D/g, '').length;
    if (!n) return bad($('#name'), 'Напишите имя'); if (d < 10 || d > 15) return bad($('#phone'), 'Проверьте номер: нужно от 10 до 15 цифр');
    $('#msg').textContent = 'Здравствуйте! У меня ' + thing.value + ', нужно ' + job.value + '. Меня зовут ' + n + ', мой номер ' + p + '.'; form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
  });
  function back() { done.hidden = true; form.hidden = false; } $('#edit').addEventListener('click', function () { back(); $('#name').focus(); });
  new IntersectionObserver(function (e) { $('#sticky').classList.toggle('off', e[0].isIntersecting); }).observe($('#ask'));
})();
