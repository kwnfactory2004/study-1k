// 下から出て、少ししたら自動で消えるお知らせ（トースト）。
// 成功の知らせだけに使う。エラーは読み逃すと困るので、画面の中に残す。
const SHOW_MS = 3000;
const SHOW_WITH_ACTION_MS = 6000; // 「元に戻す」を押す時間をとる

// 読み上げソフトに伝わるように、入れ物は最初から置いておく（#app の外なので画面を描き直しても残る）
const region = document.createElement('div');
region.className = 'toast-region';
region.setAttribute('role', 'status');
document.body.appendChild(region);

let timer = 0;

export function hideToast() {
  region.replaceChildren(); // 消すときに focusout が起きることがあるので、時計は後で止める
  clearTimeout(timer);
}

// action は { label, run }。出せるのは1つだけで、新しいものが前のものと入れ替わる
export function showToast(text, action = null) {
  hideToast();
  const box = document.createElement('div');
  box.className = 'toast';
  const message = document.createElement('span');
  message.textContent = text;
  box.append(message);
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = action.label;
    button.onclick = () => { hideToast(); action.run(); };
    box.append(button);
  }
  const start = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      box.classList.add('leaving');
      timer = setTimeout(hideToast, 200);
    }, action ? SHOW_WITH_ACTION_MS : SHOW_MS);
  };
  const pause = () => { clearTimeout(timer); box.classList.remove('leaving'); };
  // マウスを乗せている間・キーボードで選んでいる間は消さない
  box.onpointerenter = (e) => { if (e.pointerType === 'mouse') pause(); };
  box.onpointerleave = (e) => { if (e.pointerType === 'mouse' && box.isConnected) start(); };
  box.addEventListener('focusin', pause);
  box.addEventListener('focusout', () => { if (box.isConnected) start(); });
  region.append(box);
  start();
}
