/* CC 배너 제너레이터 — 35-image-adjust
   미리보기에서 사진의 위치·크기를 손으로 고친다 (요청 2026-12-08)

   기본 배치는 그대로다 — 아무것도 안 건드리면 전과 똑같이 나온다.
   "제품이 한쪽으로 잘린다 · 컬러 칩이 제품을 가린다" 같은 불가피한 때만 쓴다.

   무엇을   칸은 그대로 두고, 칸 안에서 사진만 움직인다(피그마의 이미지 "자르기").
            · 가격 카드 사진 (drawThumbCover)
            · 히어로 사진 (cover — 상세 메인 · 썸네일 · 피드 첫 장 · 03 갤러리)
   어떻게   사진을 누르면 선택된다(보라 테두리 + 작은 막대).
            · 끌기        위치 이동
            · [−] [+]     크기 100~300% (선택한 채로 사진 위에서 휠을 굴려도 된다)
            · [원래대로]  기본 배치로
            · Esc · 바깥 누르기 · [✕]   선택 해제
   저장     가격 카드 → 그 카드(row.adj) · 히어로 → state.heroAdj. 제품군마다 따로 남는다.
            상세·썸네일·피드는 같은 값을 같이 쓴다(한 번 고치면 다 같이 움직인다).
            값은 "칸에서 넘치는 길이에 대한 비율"이라 칸 크기가 달라도 같은 자리가 나온다.
            시트에는 저장하지 않는다 — 시트를 다시 불러오면 가격 카드 조정은 풀린다.
            히어로 사진을 다른 것으로 바꾸면 히어로 조정도 풀린다.
   ⚠ 100% 에서는 사진이 칸을 한 방향으로만 넘친다(위아래 또는 좌우) → 그 방향으로만 움직인다.
     다른 방향으로도 옮기려면 먼저 키운다.
   ⚠ 02 피드 첫 장처럼 사진을 자르지 않고 통째로 놓는 자리(cover 를 안 쓰는 곳)는 대상이 아니다.

   그리는 쪽(17-canvas-helpers 의 cover · drawThumbCover)이 imgAdjOf · imgAdjDraw 를 부른다.
   다운로드용 캔버스에도 같은 값으로 그려진다. 테두리·막대는 화면 위의 DOM 이라 파일에 안 들어간다. */

      const IMG_ADJ = { zMin: 1, zMax: 3, zStep: 0.1 };
      const IMG_HITS = new WeakMap(); // canvas → { task, list:[{key,x,y,w,h,ox,oy}] } (캔버스 픽셀 기준)
      let IMG_TASK = 0;
      let IMG_SEL = null; // { where:"detail"|"thumb"|"feed", idx, key }
      let IMG_DRAG = null;

      /* 이 그림의 조정값과 열쇠. 없으면 null (= 기본 배치) */
      function imgAdjTarget(img) {
        if (!img) return null;
        if (img === state.hero)
          return {
            key: "hero",
            get: () =>
              state.heroAdj && state.heroAdj.img === img ? state.heroAdj : null,
            set: (a) => (state.heroAdj = a ? { ...a, img } : null),
          };
        const i = (state.rows || []).findIndex((r) => r.thumb === img);
        if (i < 0) return null;
        const r = state.rows[i];
        return {
          key: "row:" + i,
          get: () => r.adj || null,
          set: (a) => {
            if (a) r.adj = a;
            else delete r.adj;
          },
        };
      }
      function imgAdjOf(img) {
        const t = imgAdjTarget(img);
        return (t && t.get()) || null;
      }
      /* 기본 크기(dw,dh)로 칸(x,y,w,h)을 채우는 그림을 조정값대로 그린다.
         자르기(clip)는 부르는 쪽이 이미 해 둔 상태다. */
      function imgAdjDraw(ctx, img, x, y, w, h, dw, dh) {
        const t = imgAdjTarget(img);
        const a = (t && t.get()) || { x: 0, y: 0, z: 1 };
        const z = a.z || 1;
        const W2 = dw * z,
          H2 = dh * z;
        const ox = Math.max(0, W2 - w),
          oy = Math.max(0, H2 - h);
        ctx.drawImage(
          img,
          x - (W2 - w) / 2 + ((a.x || 0) * ox) / 2,
          y - (H2 - h) / 2 + ((a.y || 0) * oy) / 2,
          W2,
          H2,
        );
        if (t) imgHitAdd(ctx, t.key, x, y, w, h, ox, oy);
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
        rec.list = rec.list.filter((b) => b.key !== key);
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
            return { box: b, k };
        }
        return null;
      }
      function imgSelBox() {
        const c = imgSelCanvas();
        if (!c || !c.offsetParent) return null;
        const rec = IMG_HITS.get(c);
        const b = rec && rec.list.find((x) => x.key === IMG_SEL.key);
        return b ? { c, b } : null;
      }
      function imgSelTarget() {
        if (!IMG_SEL) return null;
        if (IMG_SEL.key === "hero") return imgAdjTarget(state.hero);
        const r = (state.rows || [])[+IMG_SEL.key.split(":")[1]];
        return r && r.thumb ? imgAdjTarget(r.thumb) : null;
      }
      function imgSetAdj(patch) {
        const t = imgSelTarget();
        if (!t) return;
        const a = { x: 0, y: 0, z: 1, ...(t.get() || {}), ...patch };
        a.z = Math.round(Math.max(IMG_ADJ.zMin, Math.min(IMG_ADJ.zMax, a.z)) * 100) / 100;
        a.x = Math.max(-1, Math.min(1, a.x));
        a.y = Math.max(-1, Math.min(1, a.y));
        delete a.img;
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
            ? "먼저 [+] 로 키우면 옮길 수 있어요"
            : s.b.ox < 1
              ? "끌어서 위아래로 이동"
              : s.b.oy < 1
                ? "끌어서 좌우로 이동"
                : "끌어서 이동";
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
            IMG_SEL = { where: w.where, idx: w.idx, key: hit.box.key };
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
            const dx = (e.clientX - IMG_DRAG.sx) * IMG_DRAG.k,
              dy = (e.clientY - IMG_DRAG.sy) * IMG_DRAG.k;
            if (!IMG_DRAG.moved && Math.hypot(dx, dy) < 3) return;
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
