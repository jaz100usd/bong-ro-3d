// ============================================================================
// THƯ VIỆN KHÁN GIẢ 3D — nhân vật tham số kiểu Đảo Đèn Lồng (PolyFork)
// - 16 mẫu sẵn: nam/nữ × già/trẻ/thanh niên/thiếu niên/trẻ em (MAU_KHAN_GIA)
//   (4 mẫu cuối phỏng theo ảnh nhân vật thầy gửi 29/11/2026 — xem mau-tham-khao/)
// - Tư thế NGỒI sẵn trên ghế khán đài; 3 trạng thái diễn:
//     idle  = ngồi xem, thở nhẹ, ngó quanh
//     chat  = quay sang TRÒ CHUYỆN với khán giả bên cạnh (gật đầu, tay ra hiệu)
//     cheer = CỔ VŨ: hai tay giơ cao vẫy, người nhún nhảy (bùng nổ khi ghi điểm)
// - Tay KHÔNG cầm đèn (flashlight: false) — đúng yêu cầu: tay để cổ vũ/trò chuyện.
// Dùng cho game bóng rổ KV1 và để dành cho các game sau. Xem HUONG-DAN.md.
// ============================================================================
import * as THREE from 'three';
import { createKidAsset } from './kid-factory.mjs';

/* 16 mẫu khán giả — đổi figure/age/build/màu là ra người khác hẳn */
export const MAU_KHAN_GIA = [
  { ten: 'ong-gia',        figure: 'masculine', age: 'old',   build: 1.04, coat: '#5a4a3a', denim: '#3c4148', skin: '#d9a877', hair: '#d9d9d9', cap: '#6b4a2f' },
  { ten: 'ba-gia',         figure: 'feminine',  age: 'old',   build: 1.00, coat: '#7a4a5e', denim: '#4a3a44', skin: '#d9a06f', hair: '#e8e8e8', cap: '#8c5a6e' },
  { ten: 'chu-trung-nien', figure: 'masculine', age: 'adult', build: 1.16, coat: '#31517d', denim: '#2e3a4a', skin: '#c98d64', hair: '#2b2118', cap: '#27405f' },
  { ten: 'co-trung-nien',  figure: 'feminine',  age: 'adult', build: 1.05, coat: '#a03a4a', denim: '#503a4a', skin: '#dda06f', hair: '#3a2317', cap: '#7d2e3c' },
  { ten: 'anh-thanh-nien', figure: 'masculine', age: 'adult', build: 0.98, coat: '#c23b2e', denim: '#31435f', skin: '#e0ac82', hair: '#191410', cap: '#a02c20' },
  { ten: 'chi-thanh-nien', figure: 'feminine',  age: 'adult', build: 0.94, coat: '#e0a51c', denim: '#5f3143', skin: '#e3aa7c', hair: '#241407', cap: '#b57f14' },
  { ten: 'thieu-nien-nam', figure: 'masculine', age: 'teen',  build: 0.92, coat: '#3f9e58', denim: '#31435f', skin: '#dda06f', hair: '#191410', cap: '#2e7d46' },
  { ten: 'thieu-nien-nu',  figure: 'feminine',  age: 'teen',  build: 0.90, coat: '#2aa7a0', denim: '#43355f', skin: '#e3aa7c', hair: '#2b1a10', cap: '#1f7d78' },
  { ten: 'be-trai',        figure: 'masculine', age: 'kid',   build: 0.95, coat: '#2e5fc2', denim: '#ae9e78', skin: '#e8b184', hair: '#3a2317', cap: '#274fa0' },
  { ten: 'be-gai',         figure: 'feminine',  age: 'kid',   build: 0.95, coat: '#d4699e', denim: '#8c5a7d', skin: '#eeb98d', hair: '#4a2c14', cap: '#b03a78' },
  { ten: 'anh-hai',        figure: 'masculine', age: 'teen',  build: 1.00, coat: '#e6e1d8', denim: '#31435f', skin: '#c98d64', hair: '#0f0d0b', cap: '#c9c2b4' },
  { ten: 'chi-hai',        figure: 'feminine',  age: 'adult', build: 1.00, coat: '#7a4a9e', denim: '#31435f', skin: '#e0ac82', hair: '#191410', cap: '#5e357d' },
  // 4 mẫu phỏng theo ảnh thầy gửi 29/11/2026 (mau-tham-khao/): giữ MÀU tóc +
  // trang phục của ảnh mẫu, mặt trẻ kiểu thanh niên, phong cách hoạt hình
  // của nhà — trang phục đời thường kín đáo, cổ vũ bình thường.
  { ten: 'anh-toc-dai',    figure: 'masculine', age: 'adult', build: 1.00, coat: '#2e4a68', denim: '#1d1f24', skin: '#e0ac82', hair: '#101216', cap: '#2e4a68' },
  { ten: 'chi-polo-trang', figure: 'feminine',  age: 'teen',  build: 0.92, coat: '#eef0f2', denim: '#3a5f9e', skin: '#eeb98d', hair: '#5a3a22', cap: '#31517d' },
  { ten: 'chi-toc-bob',    figure: 'feminine',  age: 'teen',  build: 0.92, coat: '#17181c', denim: '#27364e', skin: '#e3aa7c', hair: '#0d0d10', cap: '#17181c' },
  { ten: 'anh-so-mi',      figure: 'masculine', age: 'adult', build: 1.02, coat: '#eef0f2', denim: '#1d1f24', skin: '#dda06f', hair: '#101216', cap: '#eef0f2' },
];

const AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
const _q = new THREE.Quaternion();

/* Xoay một xương theo trục, tính từ tư thế gốc (bind). Trong cùng một khung
   hình, lần xoay đầu tiên của một xương sẽ đặt lại từ bind, các lần sau
   cộng dồn — nhờ vậy gộp được nhiều trục cho một xương. */
function swing(sp, name, axis, ang) {
  const e = sp.B[name];
  if (!e) return;
  if (!sp._touched.has(name)) {
    e.bone.quaternion.copy(e.bind);
    sp._touched.add(name);
  }
  _q.setFromAxisAngle(AX[axis], ang);
  e.bone.quaternion.multiply(_q);
}

/* Tạo một khán giả từ mẫu (hoặc tự pha màu bằng cách truyền preset riêng) */
export function createSpectator(preset) {
  const grp = createKidAsset({
    flashlight: false,                       // tay không cầm đèn
    figure: preset.figure, age: preset.age, build: preset.build,
    coat: preset.coat, denim: preset.denim, skin: preset.skin,
    hair: preset.hair, cap: preset.cap,
    season: 'summer', wear: 0.35,
  });
  const B = {};
  grp.traverse(o => {
    if (o.isMesh) o.frustumCulled = false;
    if (o.isBone) B[o.name] = { bone: o, bind: o.quaternion.clone() };
  });
  return {
    grp, B, preset,
    phase: Math.random() * Math.PI * 2,
    speed: 1.7 + Math.random() * 1.5,
    mode: 'idle', modeT: 2 + Math.random() * 5,
    chatSide: Math.random() < 0.5 ? -1 : 1,
    baseY: 0, _touched: new Set(),
  };
}

/* Áp tư thế cho một khán giả trong khung hình này */
function applyPose(sp, dt, t, energy) {
  sp._touched.clear();
  const ph = sp.phase, E = energy;
  // --- Tư thế NGỒI nền (mọi trạng thái đều ngồi) ---
  swing(sp, 'LeftUpLeg', 'x', -1.30);
  swing(sp, 'RightUpLeg', 'x', -1.30);
  swing(sp, 'LeftLeg', 'x', 1.25);
  swing(sp, 'RightLeg', 'x', 1.25);
  swing(sp, 'Spine', 'x', 0.10 + Math.sin(t * 1.4 + ph) * 0.018);   // thở nhẹ
  swing(sp, 'Spine1', 'x', 0.05);

  // LƯU Ý XƯƠNG: tư thế gốc của nhân vật là chữ T (hai tay dang ngang).
  // Tay buông xuống tự nhiên = vai xoay z: trái -1.22 / phải +1.22 (đã đo
  // kiểm chứng bằng test). Gập cẳng tay ra trước (tay đặt lên đùi) = xoay
  // quanh trục y: trái -0.82 / phải +0.82. Giơ tay cổ vũ = z: trái +2.3.
  if (sp.mode === 'cheer') {
    // CỔ VŨ: hai tay giơ cao vẫy so le, đầu ngẩng, người nhún theo năng lượng
    const w = Math.sin(t * sp.speed * 2.4 + ph);
    swing(sp, 'LeftArm', 'z', 2.30 + w * 0.35);
    swing(sp, 'RightArm', 'z', -2.30 + w * 0.35);
    swing(sp, 'LeftForeArm', 'y', -0.30 + w * 0.22);
    swing(sp, 'RightForeArm', 'y', 0.30 - w * 0.22);
    swing(sp, 'Head', 'x', -0.06);
    swing(sp, 'Spine', 'x', -0.05);
    sp.grp.position.y = sp.baseY + Math.abs(Math.sin(t * sp.speed * 1.7 + ph)) * 0.055 * (0.4 + E);
  } else if (sp.mode === 'chat') {
    // TRÒ CHUYỆN: tay buông tự nhiên, quay đầu + nghiêng người về phía bạn
    // bên cạnh, cẳng tay phía đó ra hiệu qua lại
    const s = sp.chatSide;
    swing(sp, 'Head', 'y', s * (0.48 + Math.sin(t * 0.9 + ph) * 0.07));
    swing(sp, 'Head', 'x', 0.06 + Math.sin(t * 2.3 + ph) * 0.055);  // gật gật khi nói
    swing(sp, 'Hips', 'y', s * 0.13);
    swing(sp, 'LeftArm', 'z', -1.22);
    swing(sp, 'RightArm', 'z', 1.22);
    swing(sp, 'LeftForeArm', 'y', -0.82);
    swing(sp, 'RightForeArm', 'y', 0.82);
    if (s > 0) swing(sp, 'RightForeArm', 'y', 0.82 + Math.sin(t * 3.1 + ph) * 0.30);
    else swing(sp, 'LeftForeArm', 'y', -0.82 - Math.sin(t * 3.1 + ph) * 0.30);
    sp.grp.position.y = sp.baseY;
  } else {
    // NGỒI XEM: hai tay BUÔNG XUỐNG tự nhiên, cẳng tay đặt lên đùi,
    // đầu hơi cúi nhìn xuống sân, thỉnh thoảng ngó quanh
    swing(sp, 'LeftArm', 'z', -1.22 + Math.sin(t * 0.9 + ph) * 0.03);
    swing(sp, 'RightArm', 'z', 1.22 - Math.sin(t * 0.9 + ph) * 0.03);
    swing(sp, 'LeftForeArm', 'y', -0.82 + Math.sin(t * 0.7 + ph) * 0.05);
    swing(sp, 'RightForeArm', 'y', 0.82 - Math.sin(t * 0.7 + ph) * 0.05);
    swing(sp, 'Head', 'y', Math.sin(t * 0.23 + ph) * 0.20);
    swing(sp, 'Head', 'x', 0.10 + Math.sin(t * 0.5 + ph) * 0.03);
    sp.grp.position.y = sp.baseY;
  }
}

/* Dựng cả khán đài: seats = [{x, y, z, ry}] (y = mặt ghế/bậc ngồi).
   Trả về { group, energy, update(dt, t) } — ghi điểm thì đặt energy = 1. */
export function createCrowd(seats) {
  const group = new THREE.Group();
  const list = seats.map((s, i) => {
    const sp = createSpectator(MAU_KHAN_GIA[i % MAU_KHAN_GIA.length]);
    sp.grp.position.set(s.x, 0, s.z);
    sp.grp.rotation.y = s.ry;
    group.add(sp.grp);
    // Đặt tư thế ngồi rồi đo chiều cao xương hông để hạ người xuống đúng mặt bậc
    applyPose(sp, 0, 0, 0.25);
    sp.grp.updateMatrixWorld(true);
    const hips = sp.B.Hips && sp.B.Hips.bone;
    if (hips) {
      const wp = new THREE.Vector3();
      hips.getWorldPosition(wp);
      sp.grp.position.y += (s.y + 0.03) - wp.y;
    } else {
      sp.grp.position.y = s.y;
    }
    sp.baseY = sp.grp.position.y;
    return sp;
  });
  const crowd = {
    group, list, energy: 0.25,
    update(dt, t) {
      crowd.energy = Math.max(0.25, crowd.energy - dt * 0.35);
      const hot = crowd.energy > 0.62;
      for (const sp of list) {
        sp.modeT -= dt;
        if (sp.modeT <= 0) {
          const r = Math.random();
          sp.mode = r < 0.5 ? 'idle' : (r < 0.8 ? 'chat' : 'cheer');
          sp.modeT = 3 + Math.random() * 5;
          sp.chatSide = Math.random() < 0.5 ? -1 : 1;
        }
        if (hot && sp.mode !== 'cheer') { sp.mode = 'cheer'; sp.modeT = Math.max(sp.modeT, 1.6); }
        applyPose(sp, dt, t, crowd.energy);
      }
      group.updateMatrixWorld(true);
    },
  };
  return crowd;
}
