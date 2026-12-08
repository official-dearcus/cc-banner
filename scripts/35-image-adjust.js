/* CC 배너 제너레이터 — 35-image-adjust
   미리보기에서 사진의 위치·크기를 손으로 고친다 (요청 2026-12-08)

   기본 배치는 그대로다 — 아무것도 안 건드리면 전과 똑같이 나온다.
   "제품이 한쪽으로 잘린다 · 컬러 칩이 제품을 가린다" 같은 불가피한 때만 쓴다.

   무엇을   칸은 그대로 두고, 칸 안에서 사진만 움직인다(피그마의 이미지 "자르기").
            cover · drawThumbCover 로 그리는 사진 전부:
            · 가격 카드 사진
            · 히어로 사진 (상세 메인 · 썸네일 · 피드 첫 장)
            · 이벤트 사진 (상세 이벤트 섹션의 경품 · 피드 이벤트 장 · 써볼래요)   ← 2026-12-08 추가
            · 03 갤러리 사진
   어떻게   사진을 누르면 선택된다(보라 테두리 + 작은 막대).
            · 끌기        위치 이동 (Shift 를 누른 채 끌면 가로나 세로 한 방향으로만)
            · [−] [+]     크기 50~300% (선택한 채로 사진 위에서 휠을 굴려도 된다)
                          100% 아래로 줄이면 칸에 빈 자리가 생긴다 — 칸의 바탕색이 보인다.
            · [원래대로]  기본 배치로
            · Esc · 바깥 누르기 · [✕]   선택 해제
   저장     state.imgAdj — "사진 주소 → {x, y, z}". 같은 사진은 어디에 나오든 같은 값을 쓴다
            (가격 카드에서 고친 제품 사진이 써볼래요 장에 또 나오면 거기도 같이 바뀐다).
            상세·썸네일·피드도 같은 값이다. 제품군을 옮기거나 시트를 다시 불러와도 남는다.
            값은 "칸과 사진의 길이 차이에 대한 비율"이라 칸 크기가 달라도 같은 자리가 나온다.
            시트·생성 이력에는 저장하지 않는다 — 새로고침하면 풀린다.
            예외: 상세 이벤트의 경품은 수량만큼 같은 사진을 여러 장 겹쳐 그린다 → 장마다 따로
            기억한다(주소 뒤에 "#g0"·"#g1"…). 한 장을 고쳐도 나머지는 그대로다.
            이 경품들은 칸에 묶이지 않고 경품 자리(정사각) 안에서 자유롭게 옮긴다 —
            100% 에서도 바로 끌린다. 경품 자리 밖으로 나간 부분은 잘린다.
   ⚠ 100% 에서는 사진이 칸을 한 방향으로만 넘친다(위아래 또는 좌우) → 그 방향으로만 움직인다.
     칸에 딱 맞는 사진(가격 카드)은 100% 에서 안 움직인다 → 키우거나 줄인 뒤 옮긴다.
   ⚠ 사진을 자르지 않고 통째로 놓는 자리(drawRatioFit — 사이즈 안내 · 컬러 안내 누끼,
     02 피드 첫 장)는 대상이 아니다.

   그리는 쪽(17-canvas-helpers 의 cover · drawThumbCover)이 imgAdjDraw 를 부른다.
   다운로드용 캔버스에도 같은 값으로 그려진다. 테두리·막대는 화면 위의 DOM 이라 파일에 안 들어간다. */

      const IMG_ADJ = { zMin: 0.5, zMax: 3, zStep: 0.1 };
      const IMG_HITS = new WeakMap(); // canvas → { task, list:[{key,x,y,w,h,ox,oy}] } (캔버스 픽셀 기준)
      let IMG_TASK = 0;
      let IMG_SEL = null; // { where:"detail"|"thumb"|"feed", idx, key, n } — n: 같은 사진이 한 캔버스에 여러 번일 때 몇 번째
      let IMG_DRAG = null;

      /* 사진의 열쇠 — 주소가 있으면 주소, 없으면(올린 사진을 캔버스로 들고 있는 경우 등) 번호 */
      let IMG_KEY_N = 0;
      function imgAdjKey(img) {
        if (!img) return "";
        return img.src || img.__adjKey || (img.__adjKey = "obj:" + ++IMG_KEY_N);
      }
      function imgAdjMap() {
        return state.imgAdj || (state.imgAdj = {});
      }
      function imgAdjOf(img, slot) {
        return imgAdjMap()[imgAdjKey(img) + (slot ? "#" + slot : "")] || null;
      }
      /* 기본 크기(dw,dh)로 칸(x,y,w,h)을 채우는 그림을 조정값대로 그린다.
         자르기(clip)는 부르는 쪽이 이미 해 둔 상태다. */
      function imgAdjDraw(ctx, img, x, y, w, h, dw, dh, slot, free) {
        const a = imgAdjOf(img, slot) || { x: 0, y: 0, z: 1 };
        const z = a.z || 1;
        const W2 = dw * z,
          H2 = dh * z;
        /* 칸과 사진의 길이 차이 — 사진이 크면 넘치는 만큼, 작으면 남는 만큼 움직일 수 있다 */
        const ox = Math.abs(W2 - w),
          oy = Math.abs(H2 - h);
        const key = imgAdjKey(img) + (slot ? "#" + slot : "");
        if (free) {
          /* 자유 이동 — 칸에 묶이지 않는다. 한쪽으로 칸 크기만큼(±w, ±h)까지.
             누르는 자리·테두리도 칸이 아니라 "지금 사진이 있는 자리"다. */
          /* 칸 모양(w×h)으로 잘린 사진 한 장을 통째로 옮기고 키운다 —
             가로로 긴 사진이 제 칸 밖으로 삐져나오지 않게(기본 배치에서 전과 같게). */
          const tw = w * z,
            th = h * z;
          const tx = x - (tw - w) / 2 + (a.x || 0) * w,
            ty = y - (th - h) / 2 + (a.y || 0) * h;
          ctx.save();
          ctx.beginPath();
          ctx.rect(tx, ty, tw, th);
          ctx.clip();
          ctx.drawImage(img, tx - (W2 - tw) / 2, ty - (H2 - th) / 2, W2, H2);
          ctx.restore();
          imgHitAdd(ctx, key, tx, ty, tw, th, 2 * w, 2 * h);
          return;
        }
        ctx.drawImage(
          img,
          x - (W2 - w) / 2 + ((a.x || 0) * ox) / 2,
          y - (H2 - h) / 2 + ((a.y || 0) * oy) / 2,
          W2,
          H2,
        );
        imgHitAdd(ctx, key, x, y, w, h, ox, oy);
      }
      /* 그려진 자리를 기억한다 — 한 번의 그리기(같은 작업) 안에서만 쌓고, 다음 그리기에 비운다 */
      function imgHitAdd(ctx, key, x, y, w, h, ox, oy) {
        const c = ctx.canvas;
        if (!c) return;
        /* 피드 장은 그린 뒤에 화면에 붙는다 → "화면에 붙어 있는가"로 거르면 안 된다.
           다운로드용 캔버스에도 쌓이지만 WeakMap 이라 캔버스와 함께 사라진다. */
        let rec = IMG_HITS.get(c);
        if (!rec || rec.task !== IMG_TASK) {
          rec = { task: IMG_TASK, list: [] };
          IMG_HITS.set(c, rec);
          Promise.resolve().then(() => IMG_TASK++);
        }
        const m = ctx.getTransform();
        rec.list.push({
          key,
          x: m.a * x + m.e, y: m.d * y + m.f,
          w: m.a * w, h: m.d * h,
          ox: m.a * ox, oy: m.d * oy,
        });
      }

      /* ── 화면 쪽 ── */
      function imgCanvasWhere(c) {
        if (!c) return null;
        if (c.id === "preview") return { where: "detail", idx: 0 };
        if (c.id === "thumbCanvas") return { where: "thumb", idx: 0 };
        const p = c.parentElement;
        if (p && p.id === "feedScroll")
          return { where: "feed", idx: [...p.children].indexOf(c) };
        return null;
      }
      function imgSelCanvas() {
        if (!IMG_SEL) return null;
        if (IMG_SEL.where === "detail") return document.getElementById("preview");
        if (IMG_SEL.where === "thumb") return document.getElementById("thumbCanvas");
        const p = document.getElementById("feedScroll");
        return (p && p.children[IMG_SEL.idx]) || null;
      }
      function imgHitAt(c, e) {
        const rec = IMG_HITS.get(c);
        if (!rec) return null;
        const r = c.getBoundingClientRect();
        if (!r.width) return null;
        const k = c.width / r.width;
        const px = (e.clientX - r.left) * k,
          py = (e.clientY - r.top) * k;
        /* 나중에 그린 것이 위에 있다 */
        for (let i = rec.list.length - 1; i >= 0; i--) {
          const b = rec.list[i];
          if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h)
            return { box: b, k, n: rec.list.filter((x) => x.key === b.key).indexOf(b) };
        }
        return null;
      }
      function imgSelBox() {
        const c = imgSelCanvas();
        if (!c || !c.offsetParent) return null;
        const rec = IMG_HITS.get(c);
        const same = rec ? rec.list.filter((x) => x.key === IMG_SEL.key) : [];
        const b = same[IMG_SEL.n] || same[0];
        return b ? { c, b } : null;
      }
      function imgSelTarget() {
        if (!IMG_SEL) return null;
        const k = IMG_SEL.key,
          m = imgAdjMap();
        return {
          get: () => m[k] || null,
          set: (a) => {
            if (a) m[k] = a;
            else delete m[k];
          },
        };
      }
      function imgSetAdj(patch) {
        const t = imgSelTarget();
        if (!t) return;
        const a = { x: 0, y: 0, z: 1, ...(t.get() || {}), ...patch };
        a.z = Math.round(Math.max(IMG_ADJ.zMin, Math.min(IMG_ADJ.zMax, a.z)) * 100) / 100;
        a.x = Math.max(-1, Math.min(1, a.x));
        a.y = Math.max(-1, Math.min(1, a.y));
        t.set(a.x || a.y || a.z !== 1 ? a : null);
        draw();
      }
      function imgDeselect() {
        IMG_SEL = null;
        IMG_DRAG = null;
        imgOverlaySync();
      }

      /* 선택 테두리 + 막대 (position: fixed, 프레임마다 자리를 맞춘다) */
      let IMG_UI = null;
      function imgOverlay() {
        if (IMG_UI) return IMG_UI;
        const box = document.createElement("div");
        box.id = "imgAdjBox";
        box.hidden = true;
        const bar = document.createElement("div");
        bar.id = "imgAdjBar";
        bar.hidden = true;
        bar.innerHTML =
          `<span class="t">사진</span>` +
          `<button type="button" data-a="out" title="작게" aria-label="작게">−</button>` +
          `<span class="v" id="imgAdjVal">100%</span>` +
          `<button type="button" data-a="in" title="크게" aria-label="크게">+</button>` +
          `<button type="button" data-a="reset" title="기본 배치로">원래대로</button>` +
          `<button type="button" data-a="close" title="선택 해제 (Esc)" aria-label="선택 해제">✕</button>` +
          `<span class="h" id="imgAdjHint"></span>`;
        document.body.append(box, bar);
        bar.addEventListener("pointerdown", (e) => e.stopPropagation());
        bar.addEventListener("click", (e) => {
          const a = e.target.dataset && e.target.dataset.a;
          if (!a) return;
          const t = imgSelTarget();
          const z = ((t && t.get()) || {}).z || 1;
          if (a === "in") imgSetAdj({ z: z + IMG_ADJ.zStep });
          else if (a === "out") imgSetAdj({ z: z - IMG_ADJ.zStep });
          else if (a === "reset") imgSetAdj({ x: 0, y: 0, z: 1 });
          else if (a === "close") imgDeselect();
        });
        return (IMG_UI = { box, bar });
      }
      function imgOverlaySync() {
        const { box, bar } = imgOverlay();
        const s = IMG_SEL && imgSelBox();
        if (!s) {
          box.hidden = bar.hidden = true;
          return;
        }
        const r = s.c.getBoundingClientRect();
        const k = r.width / s.c.width;
        /* 미리보기 칸(스크롤 영역) 밖으로 나간 부분은 가린다 */
        const st = s.c.closest(".stage") || s.c.parentElement;
        const sr = st.getBoundingClientRect();
        let x1 = r.left + s.b.x * k, y1 = r.top + s.b.y * k;
        let x2 = x1 + s.b.w * k, y2 = y1 + s.b.h * k;
        const cx1 = Math.max(x1, sr.left), cy1 = Math.max(y1, sr.top);
        const cx2 = Math.min(x2, sr.right), cy2 = Math.min(y2, sr.bottom);
        if (cx2 - cx1 < 8 || cy2 - cy1 < 8) {
          box.hidden = bar.hidden = true;
          return;
        }
        box.hidden = bar.hidden = false;
        box.style.cssText = `left:${cx1}px;top:${cy1}px;width:${cx2 - cx1}px;height:${cy2 - cy1}px`;
        const t = imgSelTarget();
        const a = (t && t.get()) || { z: 1 };
        document.getElementById("imgAdjVal").textContent = Math.round((a.z || 1) * 100) + "%";
        bar.querySelector('[data-a="out"]').disabled = (a.z || 1) <= IMG_ADJ.zMin;
        bar.querySelector('[data-a="in"]').disabled = (a.z || 1) >= IMG_ADJ.zMax;
        bar.querySelector('[data-a="reset"]').disabled = !(t && t.get());
        /* 칸에 딱 맞아 넘치는 데가 없으면 끌어도 안 움직인다 — 이유를 알려 준다 */
        const hint =
          s.b.ox < 1 && s.b.oy < 1
            ? "[+] [−] 로 크기를 바꾸면 옮길 수 있어요"
            : s.b.ox < 1
              ? "끌어서 위아래로 이동"
              : s.b.oy < 1
                ? "끌어서 좌우로 이동"
                : "끌어서 이동 · Shift 일자로";
        document.getElementById("imgAdjHint").textContent = hint;
        const bw = bar.offsetWidth || 220,
          bh = bar.offsetHeight || 34;
        let bx = Math.min(Math.max(cx1, 8), window.innerWidth - bw - 8);
        let by = cy1 - bh - 6;
        if (by < sr.top) by = Math.min(cy1 + 6, window.innerHeight - bh - 8); // 위에 자리가 없으면 안쪽 위
        bar.style.left = bx + "px";
        bar.style.top = by + "px";
      }

      (function initImgAdjust() {
        const start = () => {
          const center = document.querySelector("main.center");
          if (!center) return;
          const loop = () => {
            if (IMG_SEL) imgOverlaySync();
            requestAnimationFrame(loop);
          };
          requestAnimationFrame(loop);

          center.addEventListener("pointerdown", (e) => {
            if (e.button !== 0) return;
            const c = e.target.closest && e.target.closest("canvas");
            const w = imgCanvasWhere(c);
            const hit = w && imgHitAt(c, e);
            if (!hit) return imgDeselect();
            IMG_SEL = { where: w.where, idx: w.idx, key: hit.box.key, n: hit.n };
            const t = imgSelTarget();
            const a = (t && t.get()) || { x: 0, y: 0, z: 1 };
            IMG_DRAG = {
              sx: e.clientX, sy: e.clientY, k: hit.k,
              ax: a.x || 0, ay: a.y || 0, moved: false,
            };
            e.preventDefault();
            imgOverlaySync();
          });
          window.addEventListener("pointermove", (e) => {
            if (!IMG_DRAG) {
              /* 고칠 수 있는 사진 위에서는 손 모양 */
              const c = e.target.closest && e.target.closest("canvas");
              if (c && imgCanvasWhere(c))
                c.style.cursor = imgHitAt(c, e) ? "grab" : "";
              return;
            }
            let dx = (e.clientX - IMG_DRAG.sx) * IMG_DRAG.k,
              dy = (e.clientY - IMG_DRAG.sy) * IMG_DRAG.k;
            if (!IMG_DRAG.moved && Math.hypot(dx, dy) < 3) return;
            /* Shift — 가로나 세로 한 방향으로만 (요청 2026-12-08, 피그마와 같다).
               끌기 시작한 자리에서 더 많이 움직인 쪽을 따른다. 끄는 도중에 눌렀다 떼도 된다. */
            if (e.shiftKey) {
              if (Math.abs(dx) >= Math.abs(dy)) dy = 0;
              else dx = 0;
            }
            IMG_DRAG.moved = true;
            const s = imgSelBox();
            if (!s) return;
            /* 넘치는 길이의 절반이 한쪽 끝까지의 거리다 */
            imgSetAdj({
              x: s.b.ox > 0 ? IMG_DRAG.ax + (2 * dx) / s.b.ox : 0,
              y: s.b.oy > 0 ? IMG_DRAG.ay + (2 * dy) / s.b.oy : 0,
            });
          });
          window.addEventListener("pointerup", () => (IMG_DRAG = null));
          window.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && IMG_SEL) imgDeselect();
          });
          /* 선택한 사진 위에서 휠 = 크기. (Ctrl+휠은 32-zoom 의 미리보기 배율) */
          center.addEventListener(
            "wheel",
            (e) => {
              if (!IMG_SEL || e.ctrlKey || e.metaKey) return;
              const c = e.target.closest && e.target.closest("canvas");
              const hit = c && c === imgSelCanvas() && imgHitAt(c, e);
              if (!hit || hit.box.key !== IMG_SEL.key) return;
              e.preventDefault();
              const t = imgSelTarget();
              const z = ((t && t.get()) || {}).z || 1;
              imgSetAdj({ z: z + (e.deltaY < 0 ? IMG_ADJ.zStep : -IMG_ADJ.zStep) });
            },
            { passive: false },
          );
          /* 미리보기 밖(패널 등)을 누르면 선택 해제 */
          document.addEventListener("pointerdown", (e) => {
            if (!IMG_SEL) return;
            if (e.target.closest && (e.target.closest("main.center") || e.target.closest("#imgAdjBar"))) return;
            imgDeselect();
          });
        };
        if (document.readyState === "loading")
          document.addEventListener("DOMContentLoaded", start);
        else start();
      })();
