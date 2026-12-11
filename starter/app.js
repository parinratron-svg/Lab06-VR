const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const formTarget = document.querySelector('#form-target');
const catMotion = document.querySelector('#cat-motion');
const baseCatModel = document.querySelector('#base-cat-model');
const transformedCatModel = document.querySelector('#transformed-cat-model');
const powerRing = document.querySelector('#power-ring');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const formStatus = document.querySelector('#form-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');
const state = { catSeen: false, itemSeen: false, formSeen: false };
let powered = false;
let transformedModelRequested = false;
let transformedModelReady = false;
let transformedModelFailed = false;

function shouldPowerCat() {
  return state.catSeen && state.itemSeen;
}

function shouldTransformCat() {
  return state.catSeen && state.formSeen;
}

function render() {
  const nextPowered = demoMode ? state.catSeen && state.itemSeen : shouldPowerCat();
  const nextTransformed = demoMode
    ? state.catSeen && state.formSeen
    : shouldTransformCat();
  if (nextTransformed && !transformedModelRequested && !transformedModelFailed) {
    transformedModelRequested = true;
    transformedCatModel.setAttribute('src', 'assets/catgirl-transformed.glb');
  }
  const showTransformedModel = nextTransformed && transformedModelReady;
  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  formStatus.textContent = state.formSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  baseCatModel.setAttribute('visible', !showTransformedModel);
  transformedCatModel.setAttribute('visible', showTransformedModel);

  if (nextPowered !== powered) {
    powered = nextPowered;
    powerRing.setAttribute('visible', powered);
    message.classList.toggle('powered', powered);

    if (powered) {
      catMotion.setAttribute('animation__power', {
        property: 'position', from: '0 0 0', to: '0 0.12 0',
        dur: 420, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      catMotion.removeAttribute('animation__power');
      catMotion.setAttribute('position', '0 0 0');
    }
  }

  if (nextTransformed && transformedModelFailed) {
    message.textContent = 'โหลดโมเดลร่างแปลงไม่สำเร็จ · ตรวจไฟล์ catgirl-transformed.glb';
  } else if (nextTransformed && !transformedModelReady) {
    message.textContent = 'กำลังโหลดโมเดลร่างแปลง…';
  } else if (nextTransformed) {
    message.textContent = powered ? 'แมวได้พลังและแปลงร่างแล้ว!' : 'แมวแปลงร่างแล้ว!';
  } else if (powered) {
    message.textContent = 'แมวได้พลังแล้ว!';
  } else if (state.catSeen) {
    message.textContent = 'แมวรอไอเท็ม · ขยับการ์ดไอเท็มเข้ากล้อง';
  } else if (state.itemSeen) {
    message.textContent = 'พบไอเท็ม · ขยับการ์ดแมวเข้ากล้อง';
  } else if (state.formSeen) {
    message.textContent = 'พบการ์ดร่างแปลง · ขยับการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมว ไอเท็ม หรือร่างแปลง';
  }
}

transformedCatModel.addEventListener('model-loaded', () => {
  transformedModelReady = true;
  render();
});
transformedCatModel.addEventListener('model-error', () => {
  transformedModelFailed = true;
  render();
});

function watchTarget(target, key) {
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(formTarget, 'formSeen');
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
