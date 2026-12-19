(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const menu = header.querySelector('.menu-toggle');
  const nav = header.querySelector('.main-nav');
  const desktop = matchMedia('(min-width: 1021px)');

  // 404の基準URLがサイトのルートでも、同一ページのリンクは表示中のURLを使う。
  if (document.querySelector('base')) {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.href = new URL(link.hash, location.href).href;
    });
  }

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  }

  menu.hidden = false;
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  desktop.addEventListener('change', () => setMenu(false));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });

  const sections = Array.from(nav.querySelectorAll('a[href^="#"]'), link => ({
    link, target: document.querySelector(link.hash)
  }));
  let scheduled = false;
  let active;
  function markLocation() {
    scheduled = false;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
    const threshold = header.offsetHeight + 70;
    const current = sections.find(({ target }) => {
      const rect = target.getBoundingClientRect();
      return rect.top <= threshold && rect.bottom > threshold;
    });
    if (active !== current) {
      active?.link.removeAttribute('aria-current');
      current?.link.setAttribute('aria-current', 'location');
      active = current;
    }
  }
  function onScroll() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(markLocation);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('pageshow', onScroll);

  // 表示したプランとオプションだけを相談ページに渡す。個人情報や金額はURLに入れない。
  const estimate = document.getElementById('estimate');
  const draft = document.getElementById('draft');
  if (!estimate && !draft) return;

  const plans = new Map([
    ['one', ['1ページ', 55000]],
    ['three', ['3ページ', 88000]],
    ['five', ['5ページ', 165000]]
  ]);
  const options = [
    ['cases', '施工事例整理', 11000, '件'],
    ['writing', '原稿代筆', 16500, 'ページ'],
    ['photos', '画像選定', 5500, '', true],
    ['line', 'LINE連携設定', 5500, '', true],
    ['recruit', '採用ページ追加', 44000, '']
  ];

  // URLから渡された場合も、許可した項目と整数だけを使って再計算する。
  function calculate(data) {
    const plan = data.get('plan');
    if (!plans.has(plan)) return null;
    const [name, price] = plans.get(plan);
    const query = new URLSearchParams({ plan });
    const selected = [];
    let total = price;
    let minimum = false;
    for (const [id, label, unitPrice, unit, from] of options) {
      const count = unit ? Number(data.get(id)) : Number(data.get(id) === 'on');
      if (!Number.isSafeInteger(count) || count < 0) return null;
      if (!count) continue;
      total += count * unitPrice;
      if (!Number.isSafeInteger(total)) return null;
      if (from) minimum = true;
      query.set(id, unit ? String(count) : 'on');
      selected.push(unit ? label + ' ' + count + unit : label);
    }
    const amount = total.toLocaleString('ja-JP') + '円' + (minimum ? '〜' : '');
    return { name, selected, amount, query };
  }

  if (estimate) {
    // 業種別ページの「ほかの条件で制作費を試算する」から直接開けるようにする。
    function showOptions() {
      if (location.hash === '#options') estimate.closest('details').open = true;
    }
    showOptions();
    window.addEventListener('hashchange', showOptions);
    const total = document.getElementById('estimate-total');
    const link = document.getElementById('estimate-link');
    estimate.querySelectorAll('[type=number]').forEach(field => { field.required = true; });
    document.querySelectorAll('.interactive').forEach(item => { item.hidden = false; });
    function update() {
      const result = calculate(new FormData(estimate));
      const valid = result && estimate.matches(':valid');
      link.hidden = !valid;
      total.classList.toggle('invalid', !valid);
      if (!valid) {
        total.textContent = '数量は0以上の整数で入力してください。';
        return;
      }
      total.textContent = result.amount;
      link.href = 'contact.html?' + result.query;
    }
    estimate.addEventListener('input', update);
    estimate.addEventListener('submit', event => event.preventDefault());
    estimate.addEventListener('reset', () => requestAnimationFrame(update));
    window.addEventListener('pageshow', update);
    update();
  }

  if (draft) {
    const query = new URLSearchParams(location.search);
    const result = calculate(query);
    if (result) {
      const lines = ['ホームページ制作（' + result.name + '）について相談したいです。'];
      if (result.selected.length) {
        lines.push('希望するオプション：' + result.selected.join('、'));
        lines.push('サイトでの試算：' + result.amount + '（税込）');
      }
      draft.value = lines.join('\n') + '\n\n業種：\n今の状況：\n相談したいこと：';
    } else {
      const requests = new Map([
        ['construction', '建設業のホームページ制作について相談したいです。\n\n主な工事と対応地域：\nサイトを見てほしい人：\n掲載したい施工事例：'],
        ['professional', '士業のホームページ制作について相談したいです。\n\n事務所の業種：\n主な相談内容：\n相談前によく聞かれること：'],
        ['support', '受付スッキリ設計パックについて相談したいです。\n\n業種：\nよく届く質問：\n見直したい案内：'],
        ['update', 'スポット保守について相談したいです。\n\n公開ページのURL：\n修正したい内容：'],
        ['diagnosis', 'HP・受付窓口の診断を希望します。\n\n公開ページのURL：\n気になっていること：']
      ]);
      const request = requests.get(query.get('plan'));
      if (request) draft.value = request;
    }
  }
})();
