/* CC 배너 제너레이터 — 36-grid-upload
   템플릿 03 그리드 사진 4컷을 칸마다 바꾼다 (요청 2026-12-08)

   기본은 시트(TemplateMaster 의 grid 주소 4개)다. 바꾸고 싶은 칸만 바꾼다.
     · 템플릿 탭 "그리드 사진 (4컷)" — 템플릿 03 일 때만 보인다.
     · 칸을 누르면 그 아래에 고르는 자리가 열린다:
         [직접 업로드]                     내 컴퓨터의 파일
         시트에 등록된 사진에서 선택        제품군을 고르면 그 제품군의 그리드 사진 · 히어로 사진이 뜬다.
                                           지금 제품군이 먼저 열려 있고, 다른 제품군도 고를 수 있다.
     · 바꾼 칸에는 "올림"/"선택" 표시와 [기본으로] 버튼이 생긴다. [전부 기본으로] 는 네 칸 모두.
     · 바꾼 사진도 미리보기에서 위치·크기를 고칠 수 있다(35-image-adjust).
   저장  state.gridUp[0..3] — 제품군마다 따로(SLOT_FIELDS). 상세·썸네일·피드가 같이 쓴다.
         새로고침하면 사라진다. 시트·생성 이력에는 저장하지 않는다.
         [시트 불러오기] 를 눌러도 바꾼 사진은 남는다.
   그리는 쪽은 09-hero-color 의 nvGridImgs() 가 바꾼 것을 먼저 돌려준다.
   ⚠ 칸 순서: 0 왼쪽 위 · 1 오른쪽 위 · 2 왼쪽 아래 · 3 오른쪽 아래. */

      let GRID_UP_N = 0;
      let GRID_PICK_I = -1; // 지금 고르는 중인 칸 (-1 = 닫힘)
      let GRID_PICK_G = ""; // 고르는 자리에서 펼쳐 둔 제품군
      let GRID_BUSY = "";

      /* 제품군 하나에 시트로 등록된 사진 — 그리드(템플릿 전부) + 히어로. 주소 중복은 뺀다. */
      function gridSheetPhotos(k) {
        const g = ((typeof G === "function" && G()) || {})[k] || {};
        const seen = new Set(),
          out = [];
        const add = (url, label) => {
          if (!url || seen.has(url)) return;
          seen.add(url);
          out.push({ url, label });
        };
        Object.keys(g.gridByTpl || {}).forEach((tk) =>
          (g.gridByTpl[tk] || []).forEach((u, i) => add(u, `그리드 ${tk}-${i + 1}`)),
        );
        (g.heroes || []).forEach((h, i) => add(h.url, h.label || `히어로 ${i + 1}`));
        return out;
      }
      /* 고를 사진이 있는 제품군 — 지금 제품군이 맨 앞 */
      function gridPhotoGroups() {
        const all = (typeof G === "function" && G()) || {};
        return Object.keys(all)
          .filter((k) => gridSheetPhotos(k).length)
          .sort((a, b) => (a === state.group ? -1 : b === state.group ? 1 : 0))
          .map((k) => ({ key: k, label: all[k].label || k }));
      }

      function gridUp() {
        return state.gridUp || (state.gridUp = [null, null, null, null]);
      }
      /* 칸마다 "up"(직접 올림) | "pick"(시트 사진에서 고름) */
      function gridUpSrc() {
        return state.gridUpSrc || (state.gridUpSrc = [null, null, null, null]);
      }
      function renderGridPick() {
        const blk = document.getElementById("gridBlock");
        const host = document.getElementById("gridPick");
        if (!blk || !host) return;
        const on = state.tpl === "03";
        if (blk.hidden === on) {
          blk.hidden = !on;
          if (typeof renumberBlocks === "function") renumberBlocks();
        }
        if (!on) return;
        const up = gridUp();
        const imgs = nvGridImgs();
        const names = ["왼쪽 위", "오른쪽 위", "왼쪽 아래", "오른쪽 아래"];
        host.innerHTML =
          `<div class="gridpick">` +
          [0, 1, 2, 3]
            .map(
              (i) =>
                `<div class="gcell${up[i] ? " up" : ""}${GRID_PICK_I === i ? " picking" : ""}">` +
                `<button type="button" class="gthumb" data-i="${i}" title="${names[i]} — 눌러서 사진 바꾸기"><canvas width="138" height="104"></canvas>` +
                `<span class="gname">${names[i]}${up[i] ? (gridUpSrc()[i] === "pick" ? " · 선택" : " · 올림") : ""}</span></button>` +
                (up[i] ? `<button type="button" class="gback" data-i="${i}">기본으로</button>` : "") +
                `</div>`,
            )
            .join("") +
          `</div>` +
          gridChooserHTML(names) +
          `<div class="imgpick"><button type="button" id="gridResetAll"${up.some(Boolean) ? "" : " disabled"}>전부 기본으로</button></div>` +
          `<div class="hint">칸을 누르면 그 칸에 넣을 사진을 고릅니다 — 직접 올리거나, 시트에 등록된 다른 제품군의 사진에서 고릅니다.</div>`;
        /* 작은 미리보기 — 배너와 같은 방식(칸을 꽉 채움)으로 그린다. 조정값은 반영하지 않는다. */
        host.querySelectorAll(".gthumb canvas").forEach((c, i) => {
          const im = imgs[i],
            x = c.getContext("2d");
          x.fillStyle = "#f2f2f2";
          x.fillRect(0, 0, c.width, c.height);
          if (!im || !im.width) return;
          const k = Math.max(c.width / im.width, c.height / im.height);
          const w = im.width * k,
            h = im.height * k;
          try {
            x.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h);
          } catch (e) {}
        });
        host.querySelectorAll(".gthumb").forEach((b) => {
          b.onclick = () => {
            const i = +b.dataset.i;
            GRID_PICK_I = GRID_PICK_I === i ? -1 : i; // 다시 누르면 닫힌다
            GRID_BUSY = "";
            renderGridPick();
          };
        });
        const upBtn = document.getElementById("gridUpBtn");
        if (upBtn) upBtn.onclick = () => document.getElementById("gridFile").click();
        const cl = document.getElementById("gridChClose");
        if (cl)
          cl.onclick = () => {
            GRID_PICK_I = -1;
            renderGridPick();
          };
        host.querySelectorAll(".gchip").forEach((b) => {
          b.onclick = () => {
            GRID_PICK_G = b.dataset.g;
            renderGridPick();
          };
        });
        host.querySelectorAll(".gphoto").forEach((b) => {
          b.onclick = () => gridPickUrl(b.dataset.u);
        });
        host.querySelectorAll(".gback").forEach((b) => {
          b.onclick = () => {
            gridUp()[+b.dataset.i] = null;
            gridUpSrc()[+b.dataset.i] = null;
            renderGridPick();
            draw();
          };
        });
        const all = document.getElementById("gridResetAll");
        if (all)
          all.onclick = () => {
            state.gridUp = [null, null, null, null];
            state.gridUpSrc = [null, null, null, null];
            renderGridPick();
            draw();
          };
      }

      /* 칸 아래에 열리는 고르는 자리 */
      function gridChooserHTML(names) {
        const i = GRID_PICK_I;
        if (i < 0) return "";
        const groups = gridPhotoGroups();
        if (!groups.some((g) => g.key === GRID_PICK_G))
          GRID_PICK_G = groups.length ? groups[0].key : "";
        const photos = GRID_PICK_G ? gridSheetPhotos(GRID_PICK_G) : [];
        return (
          `<div class="gchooser">` +
          `<div class="gchead"><b>${names[i]}</b> 칸에 넣을 사진<button type="button" id="gridChClose" aria-label="닫기">✕</button></div>` +
          `<button type="button" class="btn" id="gridUpBtn">직접 업로드</button>` +
          (groups.length
            ? `<div class="gcsub">시트에 등록된 사진에서 선택</div>` +
              `<div class="gchips">` +
              groups
                .map(
                  (g) =>
                    `<button type="button" class="gchip${g.key === GRID_PICK_G ? " on" : ""}" data-g="${esc(g.key)}">${esc(g.label)}${g.key === state.group ? " (지금)" : ""}</button>`,
                )
                .join("") +
              `</div>` +
              `<div class="gphotos">` +
              photos
                .map(
                  (p) =>
                    `<button type="button" class="gphoto" data-u="${esc(p.url)}" title="${esc(p.label)}"><img src="${esc(typeof bustImg === "function" ? bustImg(p.url) : p.url)}" loading="lazy" onerror="this.classList.add('bad')" /><span>${esc(p.label)}</span></button>`,
                )
                .join("") +
              `</div>`
            : `<div class="hint">시트에 등록된 그리드·히어로 사진이 없습니다.</div>`) +
          (GRID_BUSY ? `<div class="hint">${esc(GRID_BUSY)}</div>` : "") +
          `</div>`
        );
      }
      /* 시트 사진을 지금 고르는 칸에 넣는다 */
      async function gridPickUrl(url) {
        const i = GRID_PICK_I;
        if (i < 0 || !url) return;
        GRID_BUSY = "사진을 불러오는 중…";
        renderGridPick();
        try {
          const r = await loadImgSmart(url);
          /* 받아 둔 사진은 다른 곳과 같은 물건을 나눠 쓴다(IMG_CACHE) → 사진에 표시를 달지 않고
             "어디서 왔는지"는 옆에 따로 적는다. 같은 사진을 두 칸에 넣어도 사진 조정은
             칸마다 따로다(그리는 쪽이 칸 이름 c0~c3 을 붙인다). */
          gridUp()[i] = r.img;
          gridUpSrc()[i] = "pick";
          GRID_PICK_I = -1;
          GRID_BUSY = "";
          renderGridPick();
          draw();
        } catch (e) {
          GRID_BUSY = "사진을 불러오지 못했습니다. 다른 사진을 골라 보세요.";
          renderGridPick();
        }
      }

      (function initGridUpload() {
        const start = () => {
          const file = document.getElementById("gridFile");
          if (!file) return;
          file.onchange = (e) => {
            const f = e.target.files[0];
            const i = GRID_PICK_I;
            e.target.value = ""; // 같은 파일을 다시 골라도 change 가 나게
            if (!f || i < 0) return;
            const r = new FileReader();
            r.onload = async () => {
              try {
                const im = await loadImg(r.result, true);
                im.__adjKey = "grid-up:" + ++GRID_UP_N; // 사진 조정의 열쇠(data: 주소는 너무 길다)
                gridUp()[i] = im;
                gridUpSrc()[i] = "up";
                GRID_PICK_I = -1;
                renderGridPick();
                draw();
              } catch (x) {
                if (typeof status === "function") status("이미지 로드 실패", 1);
              }
            };
            r.readAsDataURL(f);
          };
          /* 템플릿·제품군이 바뀌거나 시트 사진이 도착하면 다시 그린다 */
          const tag = document.getElementById("tplTag");
          if (tag && typeof MutationObserver !== "undefined")
            new MutationObserver(() => renderGridPick()).observe(tag, {
              childList: true, characterData: true, subtree: true,
            });
          const go0 = gotoGroup;
          gotoGroup = function (key) {
            /* 처음 여는 제품군은 저장된 것이 없어 앞 제품군의 값이 그대로 남는다 → 비운다.
               (다녀온 적 있는 제품군은 slotApply 가 제 값을 되돌려 준다) */
            const before = state.group;
            const had =
              typeof SESSION !== "undefined" && SESSION.slots && SESSION.slots[key];
            const r = go0.apply(this, arguments);
            if (!had && state.group !== before) {
              state.gridUp = [null, null, null, null];
              state.gridUpSrc = [null, null, null, null];
            }
            if (state.group !== before) GRID_PICK_I = -1;
            renderGridPick();
            return r;
          };
          /* 시트 사진은 뒤늦게 온다 — 템플릿 탭을 열 때도 한 번 */
          const rail = document.getElementById("rail");
          if (rail) rail.addEventListener("click", () => setTimeout(renderGridPick, 0));
          renderGridPick();
        };
        if (document.readyState === "loading")
          document.addEventListener("DOMContentLoaded", start);
        else start();
      })();
