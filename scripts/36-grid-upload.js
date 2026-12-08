/* CC 배너 제너레이터 — 36-grid-upload
   템플릿 03 그리드 사진 4컷을 직접 올려서 바꾼다 (요청 2026-12-08)

   기본은 시트(TemplateMaster 의 grid 주소 4개)다. 바꾸고 싶은 칸만 올린다.
     · 템플릿 탭 "그리드 사진 (4컷)" — 템플릿 03 일 때만 보인다.
     · 칸을 누르면 파일을 고른다. 올린 칸에는 "올림" 표시와 [시트로] 버튼이 생긴다.
     · [전부 시트로] 는 네 칸을 모두 되돌린다.
     · 올린 사진도 미리보기에서 위치·크기를 고칠 수 있다(35-image-adjust).
   저장  state.gridUp[0..3] — 제품군마다 따로(SLOT_FIELDS). 상세·썸네일·피드가 같이 쓴다.
         새로고침하면 사라진다. 시트·생성 이력에는 저장하지 않는다.
         [시트 불러오기] 를 눌러도 올린 사진은 남는다.
   그리는 쪽은 09-hero-color 의 nvGridImgs() 가 올린 것을 먼저 돌려준다.
   ⚠ 칸 순서: 0 왼쪽 위 · 1 오른쪽 위 · 2 왼쪽 아래 · 3 오른쪽 아래. */

      let GRID_UP_N = 0;
      let GRID_PICK_I = -1;

      function gridUp() {
        return state.gridUp || (state.gridUp = [null, null, null, null]);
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
                `<div class="gcell${up[i] ? " up" : ""}">` +
                `<button type="button" class="gthumb" data-i="${i}" title="${names[i]} — 눌러서 사진 올리기"><canvas width="138" height="104"></canvas>` +
                `<span class="gname">${names[i]}${up[i] ? " · 올림" : ""}</span></button>` +
                (up[i] ? `<button type="button" class="gback" data-i="${i}">시트로</button>` : "") +
                `</div>`,
            )
            .join("") +
          `</div>` +
          `<div class="imgpick"><button type="button" id="gridResetAll"${up.some(Boolean) ? "" : " disabled"}>전부 시트로</button></div>` +
          `<div class="hint">칸을 눌러 사진을 올리면 그 칸만 바뀝니다. 올린 사진도 미리보기에서 눌러 위치·크기를 고칠 수 있습니다.</div>`;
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
            GRID_PICK_I = +b.dataset.i;
            document.getElementById("gridFile").click();
          };
        });
        host.querySelectorAll(".gback").forEach((b) => {
          b.onclick = () => {
            gridUp()[+b.dataset.i] = null;
            renderGridPick();
            draw();
          };
        });
        const all = document.getElementById("gridResetAll");
        if (all)
          all.onclick = () => {
            state.gridUp = [null, null, null, null];
            renderGridPick();
            draw();
          };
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
            if (!had && state.group !== before) state.gridUp = [null, null, null, null];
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
