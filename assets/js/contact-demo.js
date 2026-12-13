(() => {
  'use strict';

  const draft = document.getElementById('draft');
  const copy = document.getElementById('copy-message');
  const status = document.querySelector('.copy-status');
  const back = document.getElementById('demo-back');
  const demos = new Map([
    ['equipment', '澄川設備'],
    ['real-estate', '間と庭不動産'],
    ['legal', '紙と道 行政書士事務所'],
    ['tax', '数と言 税理士事務所']
  ]);
  const demo = new URLSearchParams(location.search).get('demo');
  if (demos.has(demo)) {
    draft.value = '「' + demos.get(demo) + '」のデモを見ました。\nこのデモを参考に、ホームページ制作について相談したいです。\n\n業種：\n今の状況：\n相談したいこと：';
    back.href = 'demos/' + demo + '/index.html';
    back.hidden = false;
  }
  if (draft.value !== draft.defaultValue) {
    document.getElementById('draft-title').textContent = 'ご希望に合わせた相談文';
    document.querySelector('.contact-grid').classList.add('has-request');
    draft.rows = draft.value.split('\n').length + 2;
  }

  copy.hidden = false;
  draft.addEventListener('input', () => {
    status.textContent = '';
    copy.disabled = !draft.value.trim();
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = 'コピーしました。LINEまたはフォームに貼り付けてお送りください。';
    } catch {
      draft.focus();
      draft.select();
      status.textContent = '相談文を選択しました。端末のコピー操作をお使いください。';
    }
  });
})();
