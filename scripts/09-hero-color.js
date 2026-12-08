/* CC 배너 제너레이터 — 09-hero-color
   원본 index.html 에서 기능별로 분리. 로드 순서가 곧 실행 순서다. */
      /* ---- 히어로 이미지 라이브러리 (HeroMaster) ---- */
      /* ───────── 색상 선택 ─────────
         line 은 시트 자유값. 같은 값끼리 한 줄로 묶이고, 등장 순서대로 표시된다.
         line 을 비워두면 전부 한 줄로 나온다. */
      /* 컬러 줄 이름. ColorMaster.lineLabel 이 있으면 그게 이기고, 없으면 여기서 찾는다.
         여기에도 없으면 라벨 없이 색 이름만 나온다(2026-08-14 처마 신고 원인).
         새 제품군을 넣을 때 시트에 lineLabel 을 채우면 코드를 안 고쳐도 된다. */
      const LINE_LABEL_DEFAULT = {
        kids: "키즈", adult: "성인",
        grande: "그란데", standard: "스탠다드",
      };
      function allColors() {
        const g = G()[state.group];
        return (g && g.colors) || [];
      }
      /* 컬러 줄 키를 맞추는 기준.
         ⚠ ProductMaster.colorLine 과 ColorMaster.line 을 글자 그대로 비교해서,
           "Grande" vs "grande" 처럼 대소문자만 달라도 옵션 카드의 Color 줄이
           통째로 사라졌다(2026-08-14 처마 신고). 앞뒤 공백·대소문자를 무시한다. */
      function lineKey(s) { return String(s || "").trim().toLowerCase(); }
      /* 시트 등장 순서대로 고유 줄 목록 */
      function colorLines() {
        const out = [];
        for (const c of allColors()) {
          const k = lineKey(c.line);
          if (out.some((l) => l.key === k)) continue;
          out.push({
            key: k,
            label: c.lineLabel || LINE_LABEL_DEFAULT[k] || "",
          });
        }
        return out;
      }
      function colorsOf(line) {
        const k = lineKey(line);
        return allColors().filter((c) => lineKey(c.line) === k);
      }
      function hasColors() {
        return allColors().length > 0;
      }
      function pickedColors(line) {
        const sel = state.colorPick[lineKey(line)] || [];
        return colorsOf(line).filter((c) => sel.includes(c.colorKey));
      }
      /* 제품군 전환 시 기본 선택.
         전체 선택이던 것을 실제 운영에서 쓰는 색만 켜지도록 바꿨다(2026-07 요청).
         키즈  → 블랙 · 딥그린 · 핑크 · 화이트
         성인  → 위 + 그레이 (그레이는 성인 줄에만 존재)
         버터 · 아이스그레이 · 메론그린 은 꺼진 채로 시작하고 필요할 때 켠다.
         라벨 완전일치로 비교한다("아이스그레이"가 "그레이"에 걸리지 않도록).
         이 목록에 걸리는 색이 하나도 없으면(다른 제품군) 예전처럼 전체 선택. */
      /* ⚠ 이 목록은 누볼라 전용이었는데 전 제품군에 적용돼 있었다.
           처마는 베이지·딥그레이가 목록에 없어서 기본 선택에서 빠졌다
           (2026-08-14 신고). 제품군별로 나눈다 — 여기 없는 제품군은 전체 선택. */
      const COLOR_DEFAULT_BY_GROUP = {
        nuvolafamily: ["블랙", "딥그린", "핑크", "화이트", "그레이"],
      };
      function resetColorPick() {
        state.colorPick = {};
        const preset = COLOR_DEFAULT_BY_GROUP[state.group];
        colorLines().forEach((l) => {
          const all = colorsOf(l.key);
          /* ① 시트 ColorMaster.defaultOn 이 있으면 그게 최우선 */
          const marked = all.filter((c) => c.defaultOn === true);
          if (marked.length) {
            state.colorPick[lineKey(l.key)] = marked.map((c) => c.colorKey);
            return;
          }
          /* ② 제품군 기본 목록 (없으면 전체) */
          const on = preset
            ? all.filter((c) => preset.includes(String(c.label || "").trim()))
            : [];
          state.colorPick[lineKey(l.key)] = (on.length ? on : all).map((c) => c.colorKey);
        });
      }
      /* 옵션 카드에 표시할 속성 목록.
         colorLine 이 지정된 행은 Color 줄을 "현재 선택한 색상"으로 자동 생성한다.
         (시트 optionInfo 에 Color 줄이 남아 있어도 중복되지 않게 걸러낸다) */
      const COLOR_LABEL_RE = /^(color|colour|컬러|색상)$/i;
      /* 옵션 값의 구분 표기 — 시트에는 쉼표로 적고 배너에는 " · " 로 찍는다
         (요청 2026-11-23).   "화이트, 베이지" → "화이트 · 베이지"
         ⚠ 숫자 사이의 쉼표는 천 단위라 건드리지 않는다: "1개당 3,300원" 그대로.
           쉼표 뒤에 공백이 있거나, 쉼표 뒤가 숫자가 아니면 구분 쉼표로 본다.
         시트·편집기의 값은 쉼표 그대로다 — 그릴 때만 바꾼다. */
      function dotSep(s) {
        return String(s ?? "")
          .replace(/\s*[,、](?:\s+|(?!\d))\s*/g, " · ")
          .replace(/\s*·\s*$/, ""); // 끝에 남은 쉼표는 버린다
      }
      /* 배너 카드에 그릴 옵션 줄 (상세·피드 공통). 값은 " · " 표기로 바뀐 것. */
      function cardAttrs(r) {
        return cardAttrsRaw(r).map((a) => ({ ...a, value: dotSep(a.value) }));
      }
      function cardAttrsRaw(r) {
        const base = rowAttrs(r);
        const line = (r.colorLine || "").trim();
        if (!line) return base;
        const picked = pickedColors(line);
        if (!picked.length) return base;
        const rest = base.filter((a) => !COLOR_LABEL_RE.test((a.label || "").trim()));
        const keep = base.find((a) => COLOR_LABEL_RE.test((a.label || "").trim()));
        return [
          { label: keep ? keep.label : "Color", value: picked.map((c) => c.label).join(", ") },
          ...rest,
        ];
      }

      /* 사이즈 안내 이미지 URL: 템플릿별 → 그룹 공통 */
      function nvSizeInfoUrl() {
        const g = G()[state.group];
        if (!g) return "";
        return (g.sizeInfoByTpl && g.sizeInfoByTpl[state.tpl]) || g.sizeInfoUrl || "";
      }
      const SIZE_IMG = {}; // url → Image 캐시
      const GRID_IMG = {}; // 03 상단 4컷 이미지 캐시
      /* [시트 불러오기] 를 직접 눌렀을 때 — 받아둔 사진을 전부 버린다.
         주소가 그대로라 "이미 있으니 건너뛴다"로 걸러져 옛 사진이 남았다
         (요청 2026-10-22). 다음 그리기에서 새로 받아온다. */
      function dropImgCaches() {
        for (const k of Object.keys(SIZE_IMG)) delete SIZE_IMG[k];
        for (const k of Object.keys(GRID_IMG)) delete GRID_IMG[k];
        (state.rows || []).forEach((r) => { r.thumb = null; });
        for (const c of allColors()) c.img = null;
        if (!state.heroUpload) state.hero = null;
      }
      function nvGridUrls() {
        const g = G()[state.group];
        if (!g) return [];
        return (g.gridByTpl && g.gridByTpl[state.tpl]) || [];
      }
      /* 칸마다: 직접 올린 사진(36-grid-upload · state.gridUp) → 시트 사진 */
      function nvGridImgs() {
        const base = nvGridUrls().map((u) => GRID_IMG[u] || null);
        const up = state.gridUp || [];
        return [0, 1, 2, 3].map((i) => up[i] || base[i] || null);
      }
      function nvSizeInfoImg() {
        const u = nvSizeInfoUrl();
        return u ? SIZE_IMG[u] : null;
      }
      /* 사이즈 안내 이미지의 "가로 w 에 맞췄을 때" 세로 (요청 2026-10-12).
         예전엔 높이를 시트와 무관하게 고정해 두고 cover 로 꽉 채워서,
         비율이 다른 사진은 위아래가 잘렸다. 이제 가로만 고정하고
         세로는 사진 비율을 따라간다.
         아직 안 불러온 사진은 비율을 모르므로 fallback(옛 고정값)을 쓴다. */
      function sizeInfoNatH(img, w, fallback) {
        const iw = img && (img.naturalWidth || img.width);
        const ih = img && (img.naturalHeight || img.height);
        if (!iw || !ih) return fallback;
        return Math.round((w * ih) / iw);
      }

      /* 누볼라 전용 편집 블록: 안내 문구 + 사이즈 안내 + 컬러 선택 */
      function renderNvBlocks() {
        const wrap = $("#nvBlocks");
        if (!wrap) return;
        /* 안내 문구는 가격 카드 "아래"에 둔다 (요청 2026-11-23) — 배너에서도
           옵션 카드 밑에 붙는 띠라 편집 순서를 맞췄다. 가격 카드 블록은
           index.html 에 고정돼 있어서, 그 뒤에 둔 두 번째 자리(#nvBlocksAfter)에 그린다.
           ⚠ 자리가 둘이 됐다 — 탭 숨김(30-nav)·접기(24-panel-collapse)도 둘 다 본다. */
        const after = $("#nvBlocksAfter");
        if (!nvIsOn()) {
          wrap.innerHTML = "";
          if (after) after.innerHTML = "";
          renumberBlocks();
          return;
        }
        let html = "";
        // 안내 문구 (비우면 배너에서 제거됨)
        const noticeHtml =
          `<div class="block"><label class="h"><span class="num"></span> 안내 문구</label>` +
          `<input type="text" id="nvNotice" maxlength="60" value="${(state.notice || "").replace(/"/g, "&quot;")}" />` +
          `<div class="hint">옵션 카드 아래 띠. <b>비우면 배너에서 빠집니다.</b></div></div>`;
        if (after) after.innerHTML = noticeHtml;
        else html += noticeHtml;
        // 사이즈 안내 이미지 on/off
        if (nvSizeInfoUrl()) {
          html +=
            `<div class="block"><label class="h"><span class="num"></span> 사이즈 안내</label>` +
            `<div class="seg"><button id="nvSizeOn" class="${state.sizeInfoOn ? "on" : ""}">넣기</button>` +
            `<button id="nvSizeOff" class="${state.sizeInfoOn ? "" : "on"}">빼기</button></div>` +
            `<div class="hint">템플릿에 등록된 사이즈 안내 이미지</div></div>`;
        }
        // 컬러 선택 (줄 단위)
        if (hasColors()) {
          for (const l of colorLines()) {
            const list = colorsOf(l.key);
            const sel = state.colorPick[lineKey(l.key)] || [];
            const title = l.label ? `${l.label} 컬러` : "컬러 선택";
            html +=
              `<div class="block"><label class="h"><span class="num"></span> ${title} ` +
              `<span class="cnt">${sel.length}/${list.length}</span></label>` +
              `<div class="colorpick" data-line="${l.key}">` +
              list
                .map(
                  (c) =>
                    `<button class="cchip ${sel.includes(c.colorKey) ? "on" : ""}" data-k="${c.colorKey}">${c.label}</button>`,
                )
                .join("") +
              `</div><div class="hint">이미지에 넣을 색상을 고르세요. 최소 1개.</div></div>`;
          }
        }
        wrap.innerHTML = html;
        const ni = $("#nvNotice");
        if (ni)
          ni.oninput = (e) => {
            state.notice = e.target.value;
            draw();
          };
        const on = $("#nvSizeOn"), off = $("#nvSizeOff");
        if (on) on.onclick = () => { state.sizeInfoOn = true; renderNvBlocks(); draw(); };
        if (off) off.onclick = () => { state.sizeInfoOn = false; renderNvBlocks(); draw(); };
        wrap.querySelectorAll(".colorpick").forEach((box) => {
          const line = box.dataset.line;
          box.querySelectorAll(".cchip").forEach(
            (b) => (b.onclick = () => toggleColor(line, b.dataset.k)),
          );
        });
        renumberBlocks();
      }
      /* 편집 패널 블록 번호를 화면 순서대로 다시 매긴다.
         (누볼라 컬러 블록이 중간에 끼거나 숨은 블록이 있어도 번호가 이어진다) */
      function renumberBlocks() {
        const panel = document.querySelector(".col.left");
        if (!panel) return;
        let n = 1;
        panel.querySelectorAll(".block").forEach((b) => {
          /* navoff = 지금 탭에 안 속한 블록 (30-nav). offsetParent 로도 걸리지만
             레이아웃 계산 전에는 못 믿으므로 클래스를 직접 본다. */
          if (
            b.hidden ||
            (b.closest && b.closest(".navoff")) ||
            b.offsetParent === null
          ) {
            const s0 = b.querySelector("label.h > .num");
            /* 정말 숨은 게 아니라 레이아웃이 아직 안 잡힌 경우(초기 렌더·테스트)
               까지 건너뛰면 번호가 전부 1 이 된다 → 그때는 세어 준다. */
            /* 조상이 숨겨져 있어도 안 보인다 (#nvBlocks 안의 블록) */
            const reallyHidden =
              b.hidden || (b.closest && b.closest(".navoff") !== null);
            if (!reallyHidden) {
              if (s0) s0.textContent = n++;
              return;
            }
            return;
          }
          const sp = b.querySelector("label.h > .num");
          if (sp) sp.textContent = n++;
        });
      }
      function toggleColor(line, key) {
        const k = lineKey(line);
        const sel = state.colorPick[k] || (state.colorPick[k] = []);
        const i = sel.indexOf(key);
        if (i >= 0) {
          if (sel.length <= 1) {
            status("최소 한 가지 색상은 선택해야 합니다.", 1);
            return;
          }
          sel.splice(i, 1);
        } else sel.push(key);
        renderNvBlocks();
        draw();
      }
      function heroesForTpl() {
        const g = G()[state.group];
        if (!g || !g.heroes || !state.tpl) return [];
        const tplId = `${state.group}_${state.tpl}`;
        const hit = g.heroes.filter((h) => {
          if (!h.templateId) return true; // 공용
          if (h.templateId === tplId) return true;
          // 이 제품군 전용 템플릿이 아직 등록 전이면 suffix 로 매칭(임시 대여).
          return (
            h.templateId.endsWith("_" + state.tpl) && !KNOWN_TPL.includes(tplId)
          );
        });
        // 이 템플릿용으로 지정된 게 하나도 없으면 같은 제품군 히어로를 모두 쓴다.
        // (HeroMaster 에 templateId 를 01 로만 채워둔 경우에도 02·03 에서 이미지가 뜬다)
        return hit.length ? hit : g.heroes;
      }
      /* 이 히어로가 어느 테마에 묶여 있는지 썸네일 위에 표시한다.
         HeroMaster 의 theme 열이 제대로 채워졌는지 화면에서 바로 확인할 수 있다.
         (열이 비어 있으면 아무 것도 안 붙는다 = 수동 선택용) */
      function heroThemeTag(h) {
        const k = String(h.theme || "").trim().toLowerCase();
        if (!k) return "";
        const tbl = themesFor(state.tpl) || {};
        const th = tbl[k];
        if (!th) return `<i class="herotag bad" title="이 템플릿에 없는 테마 키">${esc(k)}?</i>`;
        return `<i class="herotag" style="background:${th.accent}" title="${esc(th.label)} 테마 전용"></i>`;
      }
      function renderHeroList() {
        const box = $("#heroList"),
          list = heroesForTpl();
        if (!list.length) {
          box.innerHTML = `<div class="tplempty">등록된 히어로 이미지가 없습니다. 시트 <b>HeroMaster</b> 탭에 추가하거나 직접 업로드하세요.</div>`;
          return;
        }
        box.innerHTML =
          `<div class="herogrid">` +
          list
            .map(
              (h, i) => `
    <div class="hero ${state.heroUrl === h.url ? "on" : ""}" data-h="${i}" title="${esc(h.label || h.url)}">
      <img src="${esc(bustImg(h.url))}" loading="lazy" onerror="this.classList.add('bad')"/>
      ${heroThemeTag(h)}
      <span>${esc(h.label || "이미지 " + (i + 1))}</span>
    </div>`,
            )
            .join("") +
          `</div>`;
        box.querySelectorAll(".hero").forEach(
          (el) =>
            (el.onclick = () => {
              const h = heroesForTpl()[+el.dataset.h];
              pickHero(h.url);
            }),
        );
      }
      /* 테마에 묶인 히어로 자동 선택.
         HeroMaster 의 theme 열에 테마 키를 적으면 그 테마를 고를 때 자동 적용된다.
         theme 열이 비어 있으면 아무 일도 하지 않는다(수동 선택 유지). */
      function heroForTheme() {
        const list = heroesForTpl() || [];
        const k = String(state.theme || "").toLowerCase();
        if (!k) return null;
        return (
          list.find((h) => String(h.theme || "").toLowerCase() === k) || null
        );
      }
      function applyThemeHero() {
        if (state.heroUpload) return; // 직접 업로드한 이미지는 건드리지 않는다
        const h = heroForTheme();
        if (!h || h.url === state.heroUrl) return;
        pickHero(h.url);
      }

      async function pickHero(url) {
        /* ⚠ 예전에는 로드와 화면갱신이 한 try 안에 있어서,
           그리기 중 난 오류까지 "이미지 로드 실패"로 표시됐다.
           로드 실패만 잡고, 그리기 오류는 따로 드러나게 분리했다. */
        let r;
        try {
          r = await loadImgSmart(url);
        } catch (e) {
          state.hero = null;
          state.heroUrl = "";
          state.heroTainted = false;
          status("이미지 로드 실패 — URL이 잘못됐거나 만료됐습니다.", 1);
          renderHeroList();
          draw();
          return;
        }
        try {
          state.hero = r.img;
          state.heroTainted = r.tainted;
          state.heroUrl = url;
          state.heroUpload = false;
          renderHeroList();
          draw();
          status(
            r.tainted
              ? "적용됨 — 단 이 이미지는 CORS 미허용이라 PNG 저장이 막힙니다."
              : r.viaProxy
                ? "히어로 이미지를 적용했습니다 (프록시 경유)."
                : "히어로 이미지를 적용했습니다.",
            r.tainted ? 1 : 0,
          );
        } catch (e) {
          /* 이미지는 멀쩡하다. 그리기에서 난 오류다 — 원인을 그대로 보여준다. */
          console.error("히어로 적용 후 렌더 오류", e);
          status(`이미지는 불러왔으나 그리기에서 오류: ${e.message || e}`, 1);
        }
      }
