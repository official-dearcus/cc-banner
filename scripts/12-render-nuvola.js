/* CC 배너 제너레이터 — 12-render-nuvola
   원본 index.html 에서 기능별로 분리. 로드 순서가 곧 실행 순서다. */
      /* ============================================================
   렌더러
   ============================================================ */
      /* 카드 높이는 제품명 줄 수에 따라 달라짐(피그마도 360/428 2종). 누적 계산. */
      function cardTops() {
        const out = [];
        let y = 0;
        for (const r of state.rows) {
          const h =
            cardMetrics(r, state.tpl === "01" ? 82 : 80).cardH -
            (state.tpl === "02" ? 6 : 0);
          out.push({ top: y, h });
          y += h + 20;
        }
        return { tops: out, total: y };
      }
      /* ══════════════ 누볼라 패밀리 렌더러 ══════════════
         .fig(CC자동화-배너_템플릿_nuvola) auto-layout 실측.
         뱀부 렌더러와 완전히 분리 — 서로 영향을 주지 않는다.
         구조: section-main(1080) + section-option(가변) + section-color(1080) */
      const NV = {
        MAIN_H: 1080,
        main: {
          tx: 55, ty: 101, tw: 751, gap: 8,
          subH: 63, subGap: 16, sellerSize: 44, xSize: 40, logoW: 116, logoH: 19,
          titleSize: 80, titleLineH: 100,
          barY: 1000, barH: 80, dateSize: 40,
        },
        opt: {
          padTop: 150, padBottom: 80, bodyX: 60, bodyW: 740,
          eyebrowSize: 36, eyebrowLineH: 40, headGap: 28, headingSize: 56,
          headToList: 80, listGap: 20,
          /* .fig 실측 (node 72:42 option_01) — 2026-07 재확인
             card 720×360 = [box-img 320] gap36 [text 342], pb 20
             text 열: py28, 위 name-wrap / 아래 price-wrap (justify-between) */
          /* .fig 실측: 카드 360 높이, 세로 간격 380(=360+20).
             예전엔 410 이라 카드가 50px 씩 부풀고 간격도 벌어져 있었다. */
          cardH: 360, imgX: 10, imgY: 10, imgW: 320, imgH: 340,
          optX: 356, optW: 342, optGap: 36,
          badgeH: 36, badgeW: 120, badgeSize: 20, nameGap: 16,
          /* 제품명은 342 전체 폭을 쓴다. 예전엔 250 으로 좁혀놓고 그 옆에
             할인율 원을 그려서, 이름이 두 줄로 접히고 배지와 겹쳤다. */
          nameSize: 32, nameLineH: 40, txtOptW: 342, txtOptGap: 24,
          vlLabelW: 53, vlColGap: 8, vlValW: 281, vlRowH: 30, vlRowGap: 8, vlSize: 22, vlLineH: 30,
          /* 할인율 — .fig 는 원이 아니라 80×80 정사각형.
             배경 = 테마 sectionBg(연한색), 글자 = 테마 accent(진한색), Gmarket Sans */
          discD: 80, discSize: 28,
          /* 가격줄 — .fig 에 "정상가/혜택가" 라벨은 없다.
             [할인율 80] gap20 [혜택가 Bold28] gap16 [정상가 Regular20 취소선] */
          priceH: 80, priceGapX: 20, priceNumGap: 16,
          priceRowH: 36, priceGap: 10,
          normalSize: 20, saleSize: 28,
          noticeH: 80, noticeSize: 24, sizeInfoH: 552,
        },
        color: {
          H: 1080, txtY: 120, txtGap: 28,
          eyebrowSize: 36, eyebrowLineH: 40, headingSize: 56,
          listLineH: 40, listGap: 4, listSize: 28, listLabelGap: 10,
          optY: 416, optW: 780, rowGap: 38, chipGap: 12,
          chipMaxW: 120, chipLabelH: 40, chipLabelGap: 4, chipLabelSize: 24,
          singleMaxW: 165, // 색 줄이 하나일 때의 칩 최대 폭 (2026-11-24)
        },
      };
      /* 템플릿별 헤딩 서체 (.fig 실측) — 01 검증 완료, 02·03 은 해당 템플릿 작업 시 확정 */
      const NV_TPL = {
        // main: photo(01) / grad(02) / grid(03)
        // optDark: 옵션 섹션이 진한 배경인가 · colorDark: 컬러 섹션이 진한 배경인가
        // colorBox: 컬러 칩을 흰 컨테이너로 감싸는가 · chipLabel: 칩 이름 색
        "01": { main: "photo", optDark: false, colorDark: true, colorBox: false,
                chipLabel: "#ffffff", noticeKey: "noticeBg",
                /* 컬러 섹션 글자(제목·키즈/성인·칩 이름)를 테마별 한 값으로 통일.
                   green/pink/yellow = accent 계열, blue/orange/mint = 흰색 (요청 2026-07-29) */
                colorInkKey: "t01ColorInk", chipLabelKey: "t01ColorInk",
                optEyebrow: 36, optEyebrowLH: 40, optHeading: 56, optHeadingLH: 56,
                colEyebrow: 36, colEyebrowLH: 40, colHeading: 56, colHeadingLH: 56,
                headToList: 80,
                /* .fig 58:570 — 01 은 Playfair + Pretendard SemiBold */
                eyeFont: "'Playfair Display'", headFont: "Pretendard", headWeight: 600 },
        "02": { main: "grad", optDark: true, colorDark: false, colorBox: false,
                chipLabel: "accent", noticeKey: "white",
                /* .fig 실측: eyebrow 박스 40 (53 아님), heading 박스 56 */
                optEyebrow: 48, optEyebrowLH: 40, optHeading: 56, optHeadingLH: 56,
                colEyebrow: 48, colEyebrowLH: 40, colHeading: 56, colHeadingLH: 56,
                headToList: 76,
                /* .fig 72:37 — 02 는 High Summit + Gmarket Sans Bold, 흰 글자에 그림자 */
                eyeFont: "'High Summit'", headFont: "GmarketSans, Pretendard",
                headWeight: 700, headShadow: true,
                /* .fig: 02 만 eyebrow 가 제목과 다른 색(#31522d)이다.
                   01·03 은 eyebrow 와 제목이 같은 색이라 이 키가 없다. */
                eyebrowInkKey: "eyebrowInk" },
        "03": { main: "grid", optDark: true, colorDark: false, colorBox: true,
                chipLabel: "#666666",
                /* 03 은 글자 크기만 크고(80/72) 박스 높이는 56 이다 */
                optEyebrow: 48, optEyebrowLH: 40, optHeading: 80, optHeadingLH: 56,
                colEyebrow: 48, colEyebrowLH: 40, colHeading: 72, colHeadingLH: 56,
                headToList: 76,
                /* .fig 79:553 — 03 은 Afacad Flux (index.html 에서 로드) */
                eyeFont: "'Afacad Flux', 'Playfair Display'",
                headFont: "'Afacad Flux', Pretendard", headWeight: 600,
                colorEyebrow: "color info.", colorBgKey: "t03Frame",
                optInkKey: "t03OptInk", colorInkKey: "t03Ink",
                noticeKey: "t03Frame", noticeInkKey: "t03ChipLabel", listInkKey: "t03ChipLabel" },  // 03 은 소문자 (02 는 "Color info.")
      };
      /* 섹션 배경 헬퍼 */
      function nvOptBg(th) {
        const C = nvCfg();
        return C.optDark ? th.colorBg : th.colorBgLight;
      }
      function nvColorBg(th) {
        /* .fig 03 은 컬러 섹션 배경도 t03Frame 이다 (테마별 무채/연한 톤) */
        const C = nvCfg();
        if (C.colorBgKey && th[C.colorBgKey]) return th[C.colorBgKey];
        return nvOnDark("color") ? th.colorBg : th.colorBgLight;
      }
      /* 02 제목은 .fig 에 text-shadow 0 0 6.6px rgba(0,0,0,.25) 가 걸려 있다 */
      function nvHeadShadow(ctx, on) {
        if (!on) return;
        ctx.shadowColor = "rgba(0,0,0,0.25)";
        ctx.shadowBlur = 6.6;
      }
      function nvClearShadow(ctx) {
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
      }
      /* 옵션 카드 레이아웃은 템플릿마다 다르다 (.fig 실측)
         01 (58:574) : 이름 250폭 + 할인 '원' 이름 옆 오른쪽 위,
                       가격은 [정상가 라벨 … 값] / [혜택가 라벨 … 값] 2줄
         02 (72:42)  : 이름 342 전체폭 + 할인 '사각형' 이 가격줄 왼쪽,
                       가격은 [45%] [혜택가] [정상가취소선] 1줄 (라벨 없음)
         03          : 02 와 같은 방식
         ⚠ 하나로 통일하면 안 된다. 2026-07 에 02 기준으로 덮었다가 01 이 깨졌다. */
      const NV_CARD = {
        /* 카드 기하는 .fig 절대좌표에서 뽑았다 (섹션 왼쪽 기준)
           01 카드 x=60 w=740 · img +10,+10 320×340 · 텍스트 +366
           02 카드 x=70 w=720 · img  +0, +0 320×340 · 텍스트 +356
           03 카드 x=70 w=720 · img +380,+20 320×320 · 텍스트  +20 */
        /* .fig 2026-07-29 실측
             option        카드 +(366, 29) 342×302
             txt_option    250 폭   (할인 원이 +262 에 있어 그 이상 넓히면 겹친다)
             value 값 열   194 폭
             price-wrap    카드 +(366,249) 342×82 → 249+82=331, 카드360 → 하단 29
           ⚠ 324 로 넓혔더니 이름이 할인 원(+262~342)을 덮어 되돌림 */
        /* (2026-11-23 요청) 할인율 원을 제품명 옆에서 떼어 이미지 칸(box-img) 위로 옮겼다.
             전  [txt_option 250] gap12 [discount 80]   ← 한 줄(flex)로 묶여 있었다
             후  discount 는 box-img 의 좌·상 16 에 얹힌다(position)
                 txt_option 은 option_price-wrap 과 같은 폭 342 를 다 쓴다
           값 열도 같이 넓어진다: 342 − 라벨 56 − 간격 8 = 278
           피드는 같은 배치를 피드 배율로: txt 448(= fOptW) · 값 380 · 여백 21(= 16 × 416/320) */
        "01": { style: "labels", txtOptW: 342, discGap: 12, priceH: 82,
                discOnImg: { dx: 16, dy: 16, fdx: 21, fdy: 21 },
                /* 01 의 할인율 원 크기 (요청 2026-11-23): 지름 80 → 96, 글자 28 → 38.
                   공용값(NV.opt.discD 80 · discSize 28)은 02·03 이 쓰므로 안 건드린다.
                   피드는 같은 배율(×1.3 = 416/320)로: 지름 125 · 글자 49 (전 108 · 36). */
                /* 글자 38 → 36 → 34 (같은 날 재요청). 피드 49 → 47 → 44 (= 34 × 1.3).
                   굵기는 700(Bold) — 500(Medium)으로 내려 봤다가 되돌렸다. */
                discD: 96, discSize: 34, fDiscD: 125, fDiscSize: 44,
                /* .fig 2026-08: value_list 22px · 라벨56 · 카드 hug */
                vlLabelW: 56, vlValW: 278, cardGap: 24, cardPadBot: 30, fTxtW: 448,
                /* 01 은 카드에 선이 없다 (.fig) */
                /* 이미지 상/좌/하 여백 10 고정 → 높이는 카드에서 계산한다 (imgH 는 .fig 참고값) */
                cardDX: 0, cardW: 740, imgDX: 10, imgDY: 10, imgH: 340, imgPadBot: 10, optDX: 366,
                textDY: 29, priceDY: 249,
                /* 제품명(product_name) 위 여백 — 01 만 (요청 2026-11-23).
                   옵션 줄이 있든 없든 똑같이 10 내려간다. 배지·할인원은 그대로다. */
                nameTop: 10,
                /* .fig feed(01): 카드 960×468, img card+10,+10 416×448, 텍스트 card+474 */
                fTextDY: 46, fPriceDY: 316, fImgDX: 10, fImgDY: 10,
                fImgW: 416, fImgH: 448, fOptDX: 474, fOptW: 448,
                /* .fig feed_02: txt_option 324 · 라벨 60 · 값 256 (68 부터) */
                fVlLabelW: 60, fVlColGap: 8, fVlValW: 380 },
        "02": { style: "inline", txtOptW: 342, priceH: 80,
                /* .fig 2026-08: value_list 22px · fr 1:4 (라벨67 값267) · 카드 hug */
                vlLabelW: 67, vlValW: 267, cardGap: 36, cardPadBot: 52, fTxtW: 456,
                discBgKey: "colorBgLight", discInk: null,
                saleInk: "#333333", normalInk: "#666666",
                /* .fig: 카드 아래 1px #d0dfb1 (badgeBorder). 마지막 카드 뒤에는 없다 */
                divKey: "badgeBorder", divW: 1, divFeedW: 1.33,
                /* 02 는 이미지 아래 여백 20 — 컨테이너 패딩(20)과 같아서
                   구분선이 이미지와 다음 이미지 사이 한가운데에 온다 */
                cardDX: 10, cardW: 720, imgDX: 0, imgDY: 0, imgH: 340, imgPadBot: 20, optDX: 356,
                textDY: 28, priceDY: 232,
                /* .fig feed_02: 카드 920×460, img card+0,+0 426×440, 텍스트 card+464 456 */
                fTextDY: 28, fPriceDY: 304, fImgDX: 0, fImgDY: 0,
                fImgW: 426, fImgH: 440, fOptDX: 464, fOptW: 456,
                /* .fig feed_02: txt_option 458 · 라벨 60 · 값 363 (95 부터) */
                fVlLabelW: 60, fVlColGap: 35, fVlValW: 363 },
        /* 03 은 02 와 구조는 같지만 색과 이미지 위치가 다르다 (.fig 2026-07-29)
           - box-img 가 오른쪽(@380), 텍스트가 왼쪽
           - 할인율 배경 accent(#65812d) + 흰 글자   (02 는 연한 배경 + 진한 글자)
           - 혜택가 titleColor(#448122) / 정상가 #999999 */
        /* 글자 열 왼쪽 여백 20 → 30 (요청 2026-11-26 "좌측 여백이 너무 좁다").
           OPTION 배지·제품명·옵션·가격줄이 같이 10 들어간다(피드는 ×1.3 = 13).
           상세는 오른쪽 사진(380)까지 간격을 지키려고 글자 폭도 342 → 332 로 줄였다
           (txtOptW · vlValW 274 → 264 · 가격줄 폭). 피드는 폭 437 그대로 — 줄이면
           5자리 가격(429)까지 두 줄이 된다. 사진까지 간격 34 → 21. */
        /* 글자 열 ↔ 사진 간격도 +10 (요청 2026-11-26, 같은 날 두 번째) — 글자 폭을 더 줄인다.
             상세  글자 30~352 (폭 322) · 사진 380 → 간격 28   (원래 20~362 · 간격 18)
             피드  글자 33~457 (폭 424) · 사진 491 → 간격 34   (원래 20~457 · 간격 34 → G 에서 21)
           ⚠ 피드 폭 424 에는 5자리 가격 한 줄(429)이 안 들어간다 → 그대로면 03 은 모든
             제품군이 두 줄이 된다. 03 피드만 가격줄 간격을 4 씩 좁혔다
             (fPriceGapX 24 → 20 · fPriceNumGap 20 → 16) → 421 로 한 줄에 들어간다. */
        "03": { style: "inline", txtOptW: 322, priceH: 100,
                /* I 에서 다시 좁힘: 20/16 으로는 숫자 폭이 넓은 5자리(44,800원 95,700원 = 427)가
                   424 를 2~3 넘어 도담·뱀부500·에어비움·풋케어·플로팅만 두 줄이 됐다.
                   상세도 316/318 로 2 밖에 안 남았다 → 상세·피드 모두 16/12.
                   지금 시트의 5자리 최대: 상세 308/318 · 피드 419/424. */
                priceGapX: 16, priceNumGap: 12,
                fPriceGapX: 16, fPriceNumGap: 12,
                /* .fig 2026-08: value_list 22px · fr 1:4 (라벨60 값274) · 행높이 28 · 카드 hug */
                /* cardPadBot 0 → 10 (요청 2026-11-26): 가격줄(할인율 배지)을 10 올린다.
                   배지 아래 여백 20 → 30 = 왼쪽 여백과 같다. 카드 높이·사진은 그대로
                   (사진 아래는 20 이라 배지와 10 어긋난다 — 알고 정한 것). */
                vlLabelW: 60, vlValW: 254, vlRowH: 28, vlLineH: 28, cardGap: 36, cardPadBot: 10, fTxtW: 423,
                /* .fig: 카드 사방 20px #f0f3dd 테두리 (선이 아니라 띠) */
                /* .fig 03: 테두리·선·컬러섹션은 t03Frame, 배지는 t03Badge (테마별) */
                frameKey: "t03Frame", frameW: 20,
                /* .fig: 배지 160×52 가 카드 맨 위(+0), 배지→텍스트 간격 24,
                   name-wrap 220 고정, 가격줄은 아래 고정(+260) = flex justify-between */
                badgeW: 160, badgeH: 52, badgeSize: 24, badgeBgKey: "t03Badge",
                badgeGap: 24, badgeText: (i) => `OPTION ${i + 1}.`,
                /* .fig: 03 의 discount_rate 는 반경 20 둥근 사각 (02 는 각짐) */
                discR: 20, fDiscR: 25.56,
                /* .fig: 할인율 배지는 OPTION 배지와 같은 t03Badge 색이다 (accent 아님) */
                imgRight: true, discBgKey: "t03Badge", discInk: "#ffffff",
                saleInk: "t03Ink", normalInk: "#999999",
                /* 03 은 이미지 위/아래 여백 20 고정 */
                cardDX: 10, cardW: 720, imgDX: 380, imgDY: 20, imgH: 320, imgPadBot: 20, optDX: 30,
                textDY: 0, priceDY: 260,
                /* .fig feed_02(03): 카드 920×460, 텍스트 card+20 437, img card+491,+26 409×409 */
                fTextDY: 0, fPriceDY: 321, fImgDX: 491, fImgDY: 26, fOptDX: 33,
                fImgW: 409, fImgH: 409, fOptW: 424,
                /* .fig feed_02: txt_option 436 · 라벨 60 · 값 349 (87 부터) */
                fVlLabelW: 60, fVlColGap: 27, fVlValW: 336,
                /* .fig feed: 카드 테두리 24 (상세는 20), 배지 200×60 · 글자 30px */
                fFrameW: 24, fBadgeW: 200, fBadgeH: 60, fBadgeSize: 30, fBadgeGap: 36,
                fDiscD: 102 },
      };
      function nvCard5() { return NV_CARD[state.tpl] || NV_CARD["02"]; }

      /* 옵션 리스트는 .fig 에서 "컨테이너 + 패딩 + 간격" 구조다.
         예전 코드는 카드마다 흰 사각형을 따로 그려서 02 처럼 컨테이너가 흰
         템플릿에서 카드 사이에 배경색이 비쳤다.
           01 : option-list 투명, 패딩 0  — 카드마다 흰 배경
           02 : option-list #ffffff, 패딩 20 — 카드가 한 덩어리로 보인다
           03 : option-list 투명, 패딩 20 — 순서가 카드·사이즈·알림(전폭)
         (.fig 2026-07-29 실측) */
      const NV_LIST = {
        "01": { bodyX: 60, bodyW: 740, listTop: 204, pad: 0, gap: 20,
                listBg: null, order: ["cards", "notice", "size"],
                sizeH: 552, noticeFull: false, noticeH: 80 },
        /* 02 만 카드묶음 → 안내문구 사이가 40 (.fig / 요청 2026-08-11).
           카드끼리는 그대로 20 이다 */
        "02": { bodyX: 50, bodyW: 760, listTop: 180, pad: 20, gap: 20, gapAfterCards: 40,
                listBg: "#ffffff", order: ["cards", "notice", "size"],
                sizeH: 538, noticeFull: false, noticeH: 80 },
        "03": { bodyX: 50, bodyW: 760, listTop: 180, pad: 20, gap: 20,
                listBg: null, order: ["cards", "size", "notice"],
                sizeH: 538, noticeFull: true, noticeH: 100 },
      };
      function nvList() { return NV_LIST[state.tpl] || NV_LIST["02"]; }
      /* i 번째 항목 뒤의 간격. 카드묶음이 끝나는 자리만 gapAfterCards 를 쓴다.
         nvListH(높이 합산)와 그리기 루프가 반드시 같은 값을 써야 어긋나지 않는다. */
      function nvGapAfter(items, i, L) {
        const a = items[i], b = items[i + 1];
        if (!b) return 0;
        if (a.kind === "card" && b.kind !== "card") return L.gapAfterCards ?? L.gap;
        return L.gap;
      }

      /* 리스트 안쪽 항목들의 높이 목록 (패딩 제외) */
      function nvListItems() {
        const L = nvList();
        const items = [];
        const sImg = state.sizeInfoOn ? nvSizeInfoImg() : null;
        for (const kind of L.order) {
          if (kind === "cards") state.rows.forEach((r, i) => items.push({ kind: "card", r, idx: i, h: nvMeasureCard(r).cardH }));
          else if (kind === "notice" && state.notice) items.push({ kind: "notice", h: L.noticeH });
          /* 가로는 리스트 폭 고정, 세로는 사진 비율 (요청 2026-10-12).
             L.sizeH 는 비율을 모를 때(아직 로딩 중)만 쓰는 예비값이 됐다. */
          else if (kind === "size" && sImg)
            items.push({
              kind: "size",
              img: sImg,
              h: sizeInfoNatH(sImg, L.bodyW - L.pad * 2, L.sizeH),
            });
        }
        return items;
      }
      function nvListH() {
        const L = nvList(), it = nvListItems();
        if (!it.length) return 0;
        let inner = it.reduce((a, b) => a + b.h, 0);
        for (let i = 0; i < it.length - 1; i++) inner += nvGapAfter(it, i, L);
        return inner + L.pad * 2;
      }
      function nvOnDark(which) {
        const C = nvCfg();
        return which === "color" ? C.colorDark : C.optDark;
      }
      function nvChipLabel(th) {
        const C = nvCfg();
        if (C.chipLabelKey && th[C.chipLabelKey]) return th[C.chipLabelKey];
        const c = C.chipLabel;
        return c === "accent" ? th.accent : c;
      }
      function nvNoticeBg(th) {
        const k = nvCfg().noticeKey;
        return k === "white" ? "#f4f4f4" : th[k] || "#eee";
      }
      /* 알림 바 글자색 — 03 은 테마별(.fig green #65812d / blue #888888 / pink #c57f80) */
      function nvNoticeInk(th) {
        const k = nvCfg().noticeInkKey;
        return (k && th[k]) || th.accent;
      }
      function nvCfg() { return NV_TPL[state.tpl] || NV_TPL["01"]; }
      /* 옵션 섹션 제목의 시트 값: TemplateMaster.optionTitle(템플릿별) →
         ProductMaster 의 optionTitleEn(02) / seriesTitle(01·03).
         편집 칸(#series)의 처음 값이자, 칸을 비웠을 때 돌아가는 값이다. */
      function sheetOptionTitle(g, tpl) {
        g = g || {};
        return (
          (g.optionTitleByTpl && g.optionTitleByTpl[tpl]) ||
          (tpl === "02" ? g.optionTitleEn : g.seriesTitle) ||
          g.series || g.seriesTitle || ""
        );
      }
      /* 섹션 제목.
         옵션: 편집 칸에 적은 값(state.series)이 먼저다 (신고 2026-12-01).
           예전에는 TemplateMaster.optionTitle 이 있으면 무조건 그 값이라, 데이터 탭에서
           제목을 고쳐도 배너가 안 바뀌었다. 칸의 처음 값은 ProductMaster 값이어서
           화면에 찍힌 제목과 칸에 보이는 글자가 서로 다르기도 했다.
           이제 칸은 "지금 배너에 찍힌 제목"으로 채워지고, 고치면 그대로 찍힌다.
           칸을 비우면 시트 값으로 돌아간다.
         컬러: 템플릿별(TemplateMaster) → 그룹 공통 → 폴백 (그대로) */
      function nvTitle(kind) {
        const g = nvG();
        if (kind === "option") {
          const typed = (state.series || "").trim();
          /* 예전 생성 이력·저장된 행사에는 칸의 옛 처음 값(ProductMaster 의 seriesTitle ·
             optionTitleEn)이 그대로 들어 있다. 그건 고친 값이 아니다 → 시트 순서대로 읽는다.
             (TemplateMaster 가 ProductMaster 보다 먼저라는 정한 순서는 그대로다) */
          const old = [g.seriesTitle, g.optionTitleEn, g.series].some(
            (v) => v && String(v).trim() === typed,
          );
          return (!old && typed) || sheetOptionTitle(g, state.tpl);
        }
        const byTpl = g.colorTitleByTpl;
        return (
          (byTpl && byTpl[state.tpl]) ||
          g.colorTitle ||
          `${g.label || ""} 컬러 안내`
        );
      }
      /* 신형(누볼라) 렌더러를 쓸 조건.
         03 은 구형 렌더러에 아예 없는 템플릿이라, 뱀부 제품군이 03 을 고르면
         여기서 신형으로 넘긴다 → 뱀부 03 = 누볼라 03 과 같은 화면.
         canvasH / drawDetailTo / drawThumb / drawFeedSlide 가 전부 이 함수로 갈린다. */
      function nvIsOn() { return curFam() === "nuvola" || state.tpl === "03"; }
      function nvG() { return G()[state.group] || {}; }

      /* ── 높이 계산 (auto-layout 합산) ── */
      function nvOptionListH() { return nvListH(); }
      function nvOptionH() {
        const O = NV.opt, C = nvCfg();
        /* .fig: option-body y=150, 그 안에서 option-list 는 listTop 아래 */
        return O.padTop + nvList().listTop + nvOptionListH() + O.padBottom;
      }
      /* 컬러 섹션 높이. 색이 하나도 없는 제품군(뱀부 화장지 등)은 0 —
         예전엔 무조건 K.H 를 더해서 빈 섹션이 통으로 붙었다.
         피드는 이미 hasColors() 로 걸렀는데 상세만 안 걸렀다. */
      function nvColorH() { return hasColors() ? nvColorMetrics().H : 0; }
      /* 이벤트 배너는 상세의 마지막 섹션이다 (23-render-event).
         이벤트가 하나도 없으면 0 — 예전 화면과 완전히 같다. */
      function nvEventH() {
        return typeof evSectionH === "function" ? evSectionH() : 0;
      }
      /* 향 섹션 — 옵션 바로 아래 (25-render-scent). 시트에 scentUrl 이 없으면 0 */
      function nvScentH() {
        return typeof scentH === "function" ? scentH() : 0;
      }
      function nvCanvasH() {
        /* nvDetail 과 같은 목록에서 합산한다 — 섹션이 늘어도 한 곳만 고치면 된다 */
        return Object.keys(NV_SECTIONS).reduce(
          (a, k) => a + (NV_SECTIONS[k].h() || 0),
          0,
        );
      }

      /* ── section-main : 01 사진형 / 02 그라데이션형 / 03 그리드형 ── */
      const NVM = {
        // 공통 타이틀 블록 위치
        tx: 55, ty: 100, tw: 751,
        // 02·03 공통 pill
        pill: { h: 48, r: 24, padL: 20, padR: 20, gap: 16,
                sellerSize: 28, xSize: 36, logoW: 114, logoH: 19 },
        blockGap: 40, titleGap: 8, dateSize: 34,
        t02: { size: 80, lineH: 80 },
        /* .fig 실측 — 전부 Afacad Flux, 자간 -2, 가운데 정렬 */
        t03: { font: "'Afacad Flux', Pretendard", track: -2,
               sellerY: 100, sellerSize: 60, lineH: 80, pickWord: "Pick!",
               titleY: 188, titleSize: 80,
               dateY: 308, dateH: 34, dateSize: 34 },
        bar: { y: 1000, h: 80, copySize: 32 },
        grid: { x: 65, y: 397, w: 740, h: 600, pad: 20, cw: 345, ch: 260, gx: 10, gy: 10, shadowBlur: 6.5 },
      };
      /* pill (셀러 × 로고) — 02·03 공용. 그린 배경 알약 */
      function nvPill(ctx, x, y, th) {
        const P = NVM.pill;
        const seller = state.seller || "seller";
        ctx.font = `400 ${P.sellerSize}px Pretendard`;
        const sw = ctx.measureText(seller).width;
        ctx.font = `400 ${P.xSize}px 'Playfair Display'`;
        const xw = ctx.measureText("×").width;
        const w = P.padL + sw + P.gap + xw + P.gap + P.logoW + P.padR;
        ctx.fillStyle = th.pillBg || th.accent;
        roundRect(ctx, x, y, w, P.h, P.h / 2);
        ctx.fill();
        ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillStyle = "#fff";
        let cx = x + P.padL, cy = y + P.h / 2;
        ctx.font = `400 ${P.sellerSize}px Pretendard`;
        ctx.fillText(seller, cx, cy); cx += sw + P.gap;
        ctx.font = `400 ${P.xSize}px 'Playfair Display'`;
        ctx.fillText("×", cx, cy); cx += xw + P.gap;
        drawLogo(ctx, cx, cy, P.logoW, P.logoH);
        ctx.textBaseline = "alphabetic";
        return P.h;
      }
      function nvMain(ctx, W, th) {
        const H = NV.MAIN_H, C = nvCfg();
        if (C.main === "photo") return nvMain01(ctx, W, H, th);
        if (C.main === "grad") return nvMain02(ctx, W, H, th);
        return nvMain03(ctx, W, H, th);
      }
      /* 01 — 배경 사진 + 중앙 흰 타이틀 + 날짜 바 */
      function nvMain01(ctx, W, H, th) {
        const M = NV.main;
        if (state.hero)
          clipRect(ctx, 0, 0, W, H, () => cover(ctx, state.hero, 0, 0, W, H));
        else { ctx.fillStyle = "#c9c9c9"; ctx.fillRect(0, 0, W, H); }
        const og = ctx.createLinearGradient(0, 0, 0, H);
        og.addColorStop(0, "rgba(0,0,0,.30)");
        og.addColorStop(0.5, "rgba(0,0,0,.06)");
        og.addColorStop(1, "rgba(0,0,0,.02)");
        ctx.fillStyle = og; ctx.fillRect(0, 0, W, H);

        const cx = M.tx + M.tw / 2;
        /* .fig: txt-title 블록에 DROP_SHADOW blur8 rgba(0,0,0,0.32).
           배경 사진에는 걸리지 않고 글자에만 걸린다. */
        ctx.shadowColor = "rgba(0,0,0,0.32)";
        ctx.shadowBlur = 8;
        ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
        const seller = state.seller || "seller";
        ctx.font = `400 ${M.sellerSize}px 'High Summit'`;
        const sw = ctx.measureText(seller).width;
        ctx.font = `400 ${M.xSize}px 'Playfair Display'`;
        const xw = ctx.measureText("×").width;
        const subW = sw + M.subGap + xw + M.subGap + M.logoW;
        let sx = cx - subW / 2;
        const scy = M.ty + M.subH / 2;
        ctx.textAlign = "left";
        ctx.font = `400 ${M.sellerSize}px 'High Summit'`;
        ctx.fillText(seller, sx, scy); sx += sw + M.subGap;
        ctx.font = `400 ${M.xSize}px 'Playfair Display'`;
        ctx.fillText("×", sx, scy); sx += xw + M.subGap;
        drawLogo(ctx, sx, scy, M.logoW, M.logoH);

        const ty = M.ty + M.subH + M.gap;
        ctx.textAlign = "center";
        ctx.font = `400 ${M.titleSize}px 'Playfair Display'`;
        [heroT1(), heroT2()].filter(Boolean).forEach((l, i) =>
          trk(ctx, l, cx, ty + M.titleLineH / 2 + i * M.titleLineH, -1.6, "center"),
        );
        ctx.fillStyle = th.accent;
        ctx.fillRect(0, M.barY, W, M.barH);
        ctx.fillStyle = "#fff"; ctx.textAlign = "center";
        ctx.font = `400 ${M.dateSize}px 'Playfair Display'`;
        trk(ctx, range01(state.d1, state.d2), W / 2, M.barY + M.barH / 2, -0.8, "center");
        ctx.textBaseline = "alphabetic";
        nvClearShadow(ctx);
      }
      /* 02 — 사진 + 그라데이션 타이틀 + 하단 카피 바 */
      function nvMain02(ctx, W, H, th) {
        const M = NVM;
        // .fig: main-img 는 그라데이션 + 사진. 사진이 없으면 그라데이션만 보인다.
        const a = (141.81 * Math.PI) / 180,
          len = Math.abs(W * Math.cos(a)) + Math.abs(H * Math.sin(a));
        const bg = ctx.createLinearGradient(
          W / 2 - (Math.cos(a) * len) / 2, H / 2 - (Math.sin(a) * len) / 2,
          W / 2 + (Math.cos(a) * len) / 2, H / 2 + (Math.sin(a) * len) / 2);
        bg.addColorStop(0, th.colorBgLight || "#f0f3dd");
        bg.addColorStop(1, th.mainBg || "#ffffff");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        if (state.hero)
          clipRect(ctx, 0, 0, W, H, () => cover(ctx, state.hero, 0, 0, W, H));
        let y = M.ty;
        y += nvPill(ctx, M.tx, y, th) + M.blockGap;
        // 타이틀: 1줄(Regular) + gap8 + 나머지(Bold), 그라데이션
        ctx.textAlign = "left"; ctx.textBaseline = "middle";
        const g = ctx.createLinearGradient(M.tx, 0, M.tx + M.tw, 0);
        g.addColorStop(0, th.titleColor || th.accent);
        g.addColorStop(1, th.accent);
        const L1 = String(heroT1() || "").split(/\r?\n/).filter(Boolean);
        const L2 = String(heroT2() || "").split(/\r?\n/).filter(Boolean);
        L1.forEach((l, i) => {
          ctx.fillStyle = g; ctx.font = `400 ${M.t02.size}px Pretendard`;
          trk(ctx, l, M.tx, y + M.t02.lineH / 2 + i * M.t02.lineH, -1.6, "left");
        });
        y += L1.length * M.t02.lineH + (L1.length ? M.titleGap : 0);
        L2.forEach((l, i) => {
          ctx.fillStyle = g; ctx.font = `700 ${M.t02.size}px Pretendard`;
          trk(ctx, l, M.tx, y + M.t02.lineH / 2 + i * M.t02.lineH, -1.6, "left");
        });
        y += L2.length * M.t02.lineH + M.blockGap;
        ctx.fillStyle = th.accent;
        ctx.font = `400 ${M.dateSize}px Pretendard`;
        trk(ctx, range02(state.d1, state.d2), M.tx, y + M.dateSize / 2, -0.68, "left");
        // 하단 카피 바
        ctx.fillStyle = th.accent;
        ctx.fillRect(0, M.bar.y, W, M.bar.h);
        ctx.fillStyle = "#fff"; ctx.textAlign = "center";
        ctx.font = `400 ${M.bar.copySize}px Pretendard`;
        /* 일반 문구와 볼드 문구 사이 한 칸 (copyGap · 05-state-utils) */
        const c1 = trkWidth(ctx, state.copy, -0.64) + copyGap(ctx);
        ctx.font = `700 ${M.bar.copySize}px Pretendard`;
        const c2 = trkWidth(ctx, state.copyBold, -0.64);
        let bx = (W - (c1 + c2)) / 2, bcy = M.bar.y + M.bar.h / 2;
        ctx.textAlign = "left";
        ctx.font = `400 ${M.bar.copySize}px Pretendard`;
        trk(ctx, state.copy, bx, bcy, -0.64, "left");
        ctx.font = `700 ${M.bar.copySize}px Pretendard`;
        trk(ctx, state.copyBold, bx + c1, bcy, -0.64, "left");
        ctx.textBaseline = "alphabetic";
      }
      /* 03 — 밝은 배경 + 타이틀 + 제품 이미지 4컷 그리드 */
      /* ── 03 히어로 (.fig nuvolafamily_03-detail / section-main) ──────────
         860×1080, 단색 배경(mainBg). 사진도, 셀러 알약도, 하단 카피 바도 없다.
           txt-title  rel(55,100) 751×242   — 전부 가운데 정렬, Afacad Flux, 자간 -2
             seller_wrap  y=100 h=80   "{셀러} Pick!"  Regular 60px  titleColor
             title        y=188 h=80   대제목            Bold    80px  titleColor
             date         y=308 h=34   "07.06 - 07.09"  Regular 34px  pillBg
           img_grid   rel(65,397) 740×600
             Rectangle 2  흰 판 + DROP_SHADOW blur6.5 (테마색 gridShadow)
             셀 345×260 을 (85,417)/(440,417)/(85,687)/(440,687)
         예전 코드는 02 구조(사진 배경 + 알약 + 좌측정렬 Pretendard)를 쓰고 있었다. */
      /* 템플릿 03 대제목 — 사진 상자 폭을 넘으면 "OPEN" 앞에서 줄을 바꾼다
         (요청 2026-11-23).   "DODAMDODAM OPEN!"  →  "DODAMDODAM" / "OPEN!"
         · 넘치지 않는 제목은 그대로 한 줄이다.
         · OPEN 으로 시작하는 낱말이 없으면 마지막 낱말 앞에서 나눈다.
         · 시트에서 이미 줄을 나눠 둔 제목은 그 줄마다 따로 본다.
         · 낱말이 하나뿐이면 나눌 데가 없어 그대로 둔다(넘칠 수 있다).
         호출 전에 ctx.font 를 제목 글꼴로 맞춰 둬야 한다. */
      function t03TitleLines(ctx, text, maxW, track) {
        const out = [];
        for (const raw of String(text || "").split(/\r?\n/)) {
          const line = raw.trim();
          if (!line) continue;
          const words = line.split(/\s+/);
          if (words.length < 2 || trkWidth(ctx, line, track) <= maxW) {
            out.push(line);
            continue;
          }
          let at = -1;
          for (let i = words.length - 1; i >= 1; i--)
            if (/^open/i.test(words[i])) { at = i; break; }
          if (at < 0) at = words.length - 1;
          out.push(words.slice(0, at).join(" "), words.slice(at).join(" "));
        }
        return out;
      }
      /* 제목이 n 줄이 되면 아래(날짜·사진 상자)를 그만큼 내린다.
         ⚠ 캔버스 높이는 고정이다(상세 히어로 1080 · 피드 1350 · 썸네일 1080).
           그래서 사진 상자는 "아래 끝을 그대로 두고 위만 내린다" — 상자 높이와
           사진 칸 높이가 줄어든다(사진은 cover 라 위아래가 조금 더 잘릴 뿐 안 찌그러진다).
           아래 섹션은 1px 도 안 움직인다.
         ⚠ 예전에는 시트에서 제목을 두 줄로 적어도 날짜·상자가 안 내려가 겹쳤다. */
      function t03Shift(lines, titleSize, lineH) {
        const step = Math.max(lineH, Math.round(titleSize)); // 줄 간격 (피드는 글자 120 · 줄상자 80)
        return { step, extra: Math.max(0, lines - 1) * step };
      }
      function t03Grid(G, extra) {
        if (!extra) return G;
        return { ...G, y: G.y + extra, h: G.h - extra, ch: G.ch - extra / 2 };
      }
      function nvMain03(ctx, W, H, th) {
        const M = NVM, G0 = NVM.grid, T = NVM.t03;
        /* 배경은 시트에서 고른 히어로 이미지를 그대로 화면 전체에 채운다.
           (패턴을 코드에 내장하지 않는다 — 히어로는 데이터다) */
        ctx.fillStyle = th.mainBg || "#f8fbe1";
        ctx.fillRect(0, 0, W, H);
        if (state.hero) clipRect(ctx, 0, 0, W, H, () => cover(ctx, state.hero, 0, 0, W, H));

        const cx = W / 2;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        /* 1줄 — "{셀러} Pick!" */
        ctx.fillStyle = th.t03Ink || th.titleColor || th.accent;
        ctx.font = `400 ${T.sellerSize}px ${T.font}`;
        trk(
          ctx,
          `${state.seller || "Seller_name"} ${T.pickWord}`,
          cx,
          T.sellerY + T.lineH / 2,
          T.track,
          "center",
        );

        /* 2줄 — 대제목 (시트 heroTitle 의 둘째 줄). 사진 상자 폭을 넘으면 OPEN 앞에서 나눈다 */
        ctx.font = `700 ${T.titleSize}px ${T.font}`;
        const big = t03TitleLines(ctx, heroT2() || heroT1() || "", G0.w, T.track);
        const SH = t03Shift(big.length, T.titleSize, T.lineH);
        const G = t03Grid(G0, SH.extra);
        big.forEach((l, i) =>
          trk(ctx, l, cx, T.titleY + T.lineH / 2 + i * SH.step, T.track, "center"),
        );

        /* 날짜 */
        ctx.fillStyle = th.t03Date || th.pillBg || th.accent;
        ctx.font = `400 ${T.dateSize}px ${T.font}`;
        trk(ctx, range03(state.d1, state.d2), cx, T.dateY + SH.extra + T.dateH / 2, T.track, "center");
        ctx.textBaseline = "alphabetic";

        /* 이미지 4컷 그리드 — 흰 판에 테마색 글로우 */
        ctx.save();
        ctx.shadowColor = th.gridShadow || th.badgeBorder || "#d0dfb1";
        ctx.shadowBlur = G.shadowBlur;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(G.x, G.y, G.w, G.h);
        ctx.restore();

        const imgs = nvGridImgs();
        const pos = [
          [G.x + G.pad, G.y + G.pad],
          [G.x + G.pad + G.cw + G.gx, G.y + G.pad],
          [G.x + G.pad, G.y + G.pad + G.ch + G.gy],
          [G.x + G.pad + G.cw + G.gx, G.y + G.pad + G.ch + G.gy],
        ];
        pos.forEach(([px, py], i) => {
          ctx.fillStyle = "#f2f2f2";
          ctx.fillRect(px, py, G.cw, G.ch);
          const im = imgs[i];
          if (im) clipRect(ctx, px, py, G.cw, G.ch, () => cover(ctx, im, px, py, G.cw, G.ch, "c" + i));
        });
      }

      /* 라벨 칸 처리 — 상세(nvCard)와 피드(nvfCard)가 같은 규칙을 쓴다.
         라벨을 비워 두면 값이 라벨 자리(왼쪽 끝)부터 시작하고, 폭도 라벨 칸까지
         합쳐서 쓴다. 구형 렌더러의 drawAttrs 가 하던 처리와 같다.
           라벨 있음  [Color____] gap [값 ..............]   ← 예전 그대로
           라벨 없음  [값 .............................]   ← 왼쪽 끝부터, 더 넓게
         라벨이 있는 줄은 이 함수가 예전과 완전히 같은 값을 돌려주므로
         지금 나와 있는 누볼라 카드는 1px 도 안 움직인다.
         측정(rowHs)과 그리기가 반드시 이 함수를 같이 써야 줄 수가 안 어긋난다. */
      function vlSlot(a, labelW, colGap, valW) {
        const has = String((a && a.label) ?? "").trim().length > 0;
        return has
          ? { dx: labelW + colGap, w: valW, label: true }
          : { dx: 0, w: labelW + colGap + valW, label: false };
      }

      /* 카드 높이 측정 — .fig auto-layout(hug)과 동일하게 내용에서 계산한다.
         nvListItems(높이 배분)와 nvCard(그리기)가 반드시 같은 값을 써야
         카드가 겹치거나 뜨지 않는다.
         cardH = 위여백(textDY) + name-wrap + gap(cardGap) + 가격(priceH) + 아래여백(cardPadBot) */
      function nvMeasureCard(r) {
        const O = NV.opt, CS0 = nvCard5();
        const badgeOn = CS0.badgeText ? true : !!badgeLabel(r);
        _mc.font = `600 ${O.nameSize}px Pretendard`;
        const lns = [];
        for (const para of String(rowName(r)).split(/\r?\n/)) {
          const t = para.trim();
          if (t) lns.push(...wrapText(_mc, t, CS0.txtOptW, -0.64));
        }
        const attrs = cardAttrs(r);
        const rowH = CS0.vlRowH ?? O.vlRowH;
        const lineH = CS0.vlLineH ?? O.vlLineH ?? rowH;
        const rowHs = attrs.map((a) => {
          _mc.font = `400 ${O.vlSize}px Pretendard`;
          const sl = vlSlot(a, CS0.vlLabelW, O.vlColGap, CS0.vlValW);
          const vl = wrapText(_mc, String(a.value || ""), sl.w, -0.36);
          return Math.max(rowH, vl.length * lineH);
        });
        const vlH = rowHs.length
          ? rowHs.reduce((a, b) => a + b, 0) + (rowHs.length - 1) * O.vlRowGap
          : 0;
        const txtOptH = lns.length * O.nameLineH + (vlH ? O.txtOptGap + vlH : 0);
        /* nameTop 은 "가운데 맞춘 뒤" 더한다. txtOptH 에 넣으면 제품명이 한 줄일 때
           할인원(80)과 가운데를 맞추느라 절반(5)만 내려간다. 높이에는 넣는다 —
           그래야 옵션 줄이 긴 카드에서 가격줄과 안 겹치고 카드가 10 늘어난다. */
        const nameTop = CS0.nameTop || 0;
        /* 할인원이 이미지 위로 간 템플릿(01)은 제품명 줄이 원 높이(80)에 안 묶인다 */
        const boxTopH = (CS0.discOnImg ? txtOptH : Math.max(txtOptH, O.discD)) + nameTop;
        const nameWrapH =
          (badgeOn ? (CS0.badgeH || O.badgeH) + (CS0.badgeGap ?? O.nameGap) : 0) +
          boxTopH;
        const textCardH =
          (CS0.textDY ?? 0) + nameWrapH + (CS0.cardGap ?? O.optGap) +
          CS0.priceH + (CS0.cardPadBot ?? 0);
        /* 이미지 높이도 여기서 정한다. 카드가 가변인데 이미지만 고정(340/320)이라
           옵션 줄이 늘면 카드 아래에 이미지가 못 따라와 빈 칸이 생기고,
           02 는 카드 아래 구분선이 이미지와 어긋났다.
             01  위10 / 아래10 고정   → cardH - 20
             02  네 변에 붙음         → cardH
             03  위20 / 아래20 고정   → cardH - 40
           박스가 바뀌면 drawThumbCover 가 cover 를 다시 계산하므로 잘림도 따라 맞는다. */
        const imgDY = CS0.imgDY ?? O.imgY;
        const imgPadBot = CS0.imgPadBot ?? 0;
        /* 카드 높이의 아래끝 — 썸네일이 세로로 안 잘리는 높이 (요청 2026-10-22).
           썸네일은 폭 320 에 규격 비율(960/1020)로 그려지므로 세로 340 이 필요하다.
           글자가 짧은 카드(옵션 줄이 비어 있는 제품군)는 사진칸이 그보다 낮아져
           위아래가 잘렸다 — 풋케어는 252 라 88px 이 날아갔다.
             01  340 + 10 + 10 = 360   (.fig 카드 높이와 같다)
             02  340 +  0 + 20 = 360
             03  340 + 20 + 20 = 380
           글자가 길어서 이미 더 높은 카드는 그대로다. */
        const minCardH = O.imgW / THUMB_RATIO + imgDY + imgPadBot;
        const cardH = Math.max(textCardH, minCardH);
        const imgH = Math.max(40, cardH - imgDY - imgPadBot);
        /* 최소 높이 때문에 남은 자리. 글자 단을 그만큼 내려 사진과 가운데를 맞춘다 —
           위에 붙여 두면 가격 밑이 뻥 뚫려 보인다. 내용이 긴 카드는 0 이라 그대로다. */
        const slack = Math.max(0, cardH - textCardH);
        return { lns, rowHs, attrs, rowH, lineH, txtOptH, boxTopH, nameWrapH, badgeOn, cardH, imgH, slack, nameTop };
      }

      /* ── 옵션 카드 (내용에 맞춰 높이 가변) ── */
      function nvCard(ctx, r, x, top, th, cardW, ownBg, idx) {
        const O = NV.opt;
        const CS0 = nvCard5();
        const cx0 = x;
        const cw0 = cardW || CS0.cardW || O.bodyW;
        const m = nvMeasureCard(r);
        const { lns, rowHs, attrs, txtOptH, boxTopH, nameWrapH, badgeOn } = m;
        const cardH = m.cardH, rowH0 = m.rowH, lineH0 = m.lineH;
        /* 컨테이너가 이미 흰색이면(02) 카드 배경을 또 칠하지 않는다 */
        if (ownBg !== false) { ctx.fillStyle = "#fff"; ctx.fillRect(cx0, top, cw0, cardH); }
        ctx.fillStyle = "#f8f8f8";
        const imgLeft = cx0 + (CS0.imgDX ?? O.imgX);
        const imgTop = top + (CS0.imgDY ?? O.imgY);
        const imgH0 = m.imgH; // 카드 높이에서 계산 (고정 CS0.imgH 는 .fig 참고값)
        ctx.fillRect(imgLeft, imgTop, O.imgW, imgH0);
        if (r.thumb)
          drawThumbCover(ctx, r.thumb, imgLeft, imgTop, O.imgW, imgH0);
        /* 컬러 칩 — 사진 칸 아래쪽 가운데 (34-color-chip) */
        if (typeof drawCardChips === "function")
          drawCardChips(ctx, r, imgLeft, imgTop, O.imgW, imgH0, 1);

        const ix = cx0 + (CS0.optDX ?? O.optX);
        /* .fig 는 카드 안에서 위(이름) / 아래(가격) 배치다(justify-between).
           배지·제품명은 항상 카드 맨 위에서 시작한다 — 글자 길이에 따라
           위 여백이 달라지면 제품군마다 배지 높이가 어긋난다
           (풋케어만 배지가 내려와 보인 원인, 2026-10-22). */
        const iy = top + (CS0.textDY ?? 0);

        ctx.textAlign = "left"; ctx.textBaseline = "middle";
        let ny = iy;
        if (badgeOn) {
          if (CS0.badgeText) {
            /* .fig 03: 160×52 각진 사각형, 테마색 배경 + 흰 글자
               "OPTION 1." 처럼 카드 순번이 들어간다 (리뉴얼/신상 배지가 아니다) */
            const bt = CS0.badgeText(idx || 0);
            ctx.fillStyle = th[CS0.badgeBgKey] || th.accent;
            ctx.fillRect(ix, ny, CS0.badgeW, CS0.badgeH);
            ctx.fillStyle = "#ffffff";
            ctx.font = `600 ${CS0.badgeSize}px 'Afacad Flux', Pretendard`;
            trk(ctx, bt, ix + CS0.badgeW / 2, ny + CS0.badgeH / 2, -2, "center");
            ny += CS0.badgeH + (CS0.badgeGap ?? O.nameGap);
          } else {
            const bt = badgeLabel(r);
            ctx.font = `600 ${O.badgeSize}px Pretendard`;
            const bw = Math.max(O.badgeW, trkWidth(ctx, bt, -0.4) + 36);
            ctx.strokeStyle = th.badgeBorder || th.accent;
            ctx.lineWidth = 2;
            roundRect(ctx, ix, ny, bw, O.badgeH, O.badgeH / 2);
            ctx.stroke();
            ctx.fillStyle = th.accent;
            trk(ctx, bt, ix + bw / 2, ny + O.badgeH / 2, -0.4, "center");
            ny += O.badgeH + O.nameGap;
          }
        }
        // box-top: [txt_option 250] gap12 [discount 80] — 둘 다 세로 중앙
        const btY = ny;
        /* 제품명 위 여백(m.nameTop, 01 만 10)은 가운데 맞춤과 별개로 그대로 더한다 */
        const nameTop = m.nameTop || 0;
        const tY = btY + (boxTopH - nameTop - txtOptH) / 2 + nameTop;
        ctx.fillStyle = "#333333";
        ctx.font = `600 ${O.nameSize}px Pretendard`;
        ctx.textAlign = "left";
        lns.forEach((l, i) =>
          trk(ctx, l, ix, tY + O.nameLineH / 2 + i * O.nameLineH, -0.64, "left"),
        );
        let vy = tY + lns.length * O.nameLineH + O.txtOptGap;
        attrs.forEach((a, i) => {
          // .fig 2026-08: 라벨/값 22px · 라벨 Bold #666666 / 값 Regular #888888
          const sl = vlSlot(a, CS0.vlLabelW, O.vlColGap, CS0.vlValW);
          if (sl.label) {
            ctx.font = `700 ${O.vlSize}px Pretendard`;
            ctx.fillStyle = "#666666";
            trk(ctx, a.label, ix, vy + rowH0 / 2, -0.36, "left");
          }
          ctx.fillStyle = "#888888";
          ctx.font = `400 ${O.vlSize}px Pretendard`; // 값은 Regular
          _mc.font = `400 ${O.vlSize}px Pretendard`;
          const vl = wrapText(_mc, String(a.value || ""), sl.w, -0.36);
          vl.forEach((t, k) =>
            trk(ctx, t, ix + sl.dx, vy + rowH0 / 2 + k * lineH0, -0.36, "left"),
          );
          vy += rowHs[i] + O.vlRowGap;
        });
        /* 가격줄 — .fig node 72:53 option_price-wrap 그대로
           [discount_rate 80×80 사각] gap20 [혜택가 Bold28 #333] gap16 [정상가 Regular20 #666 취소선]
           예전 코드는 할인율을 제품명 옆 원으로 그리고 정상가/혜택가 라벨을 붙였는데,
           .fig 에는 그런 라벨이 없고 할인율도 가격줄 왼쪽 사각형이다. */
        const d = disc(r.normal, r.sale);
        const flat = flatPrice(r); // 정상가 = 혜택가 → 한 줄만, 배지 없음
        const CS = nvCard5();
        /* 가격은 name-wrap 바로 아래로 흐른다 (.fig hug). priceDY(고정)는 더 안 쓴다.
           썸네일 최소 높이 때문에 카드가 늘어난 만큼(slack)은 가격줄만 내린다 —
           그러면 가격이 카드 아래쪽에 붙어 .fig 의 justify-between 과 같아지고,
           위쪽(배지·제품명)은 제품군과 무관하게 같은 자리에서 시작한다. */
        const py = iy + nameWrapH + (CS0.cardGap ?? O.optGap) + (m.slack || 0);
        const G0 = nvG();

        if (CS.style === "labels") {
          /* ── 01 (.fig 58:586 / 58:588) ── */
          /* 할인율: 이름 오른쪽 위, 원. 할인이 없으면 배지를 안 그린다 (2026-09-04) */
          if (!flat) {
            /* discOnImg 가 있으면 이미지 칸 좌·상 여백 위치에 얹는다.
               썸네일을 먼저 그렸으므로 원이 사진 위에 온다. */
            const DI = CS.discOnImg;
            const dD = CS.discD || O.discD; // 01 은 96
            const dx = DI ? imgLeft + DI.dx : ix + CS.txtOptW + CS.discGap;
            const dy = DI ? imgTop + DI.dy : btY;
            ctx.fillStyle = th.accent;
            ctx.beginPath();
            ctx.arc(dx + dD / 2, dy + dD / 2, dD / 2, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.font = `700 ${CS.discSize || O.discSize}px GmarketSans, Pretendard`;
            ctx.textAlign = "center";
            trk(ctx, d != null ? d + "%" : "—", dx + dD / 2, dy + dD / 2, -0.5, "center");
          }
          // 가격: 라벨 왼쪽 / 값 오른쪽 정렬, 2줄
          //  할인이 없으면 "정상가" 줄과 취소선을 지우고 값 한 줄만 남긴다
          const pcy = py + O.priceRowH / 2;
          ctx.textAlign = "left";
          if (!flat) {
            ctx.fillStyle = "#666666";
            ctx.font = `600 ${O.normalSize}px Pretendard`;
            trk(ctx, G0.normalLabel || "정상가", ix, pcy, -0.4, "left");
            ctx.font = `400 ${O.normalSize}px Pretendard`;
            const npTxt = won(r.normal);
            trk(ctx, npTxt, ix + O.optW, pcy, -0.4, "right");
            const npW = trkWidth(ctx, npTxt, -0.4);
            ctx.strokeStyle = "#666666";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(ix + O.optW - npW, pcy);
            ctx.lineTo(ix + O.optW, pcy);
            ctx.stroke();
          }
          const pcy2 = flat
            ? pcy
            : py + O.priceRowH + O.priceGap + O.priceRowH / 2;
          ctx.fillStyle = "#333333";
          ctx.font = `600 ${O.saleSize}px Pretendard`;
          if (!flat) trk(ctx, G0.saleLabel || "혜택가", ix, pcy2, -0.56, "left");
          ctx.font = `700 ${O.saleSize}px Pretendard`;
          trk(ctx, won(r.sale), ix + O.optW, pcy2, -0.56, "right");
        } else {
          /* ── 02 · 03 (.fig 72:53) ── */
          const pcy = py + O.discD / 2;
          /* 할인이 없으면 칩을 안 그리고 가격을 왼쪽 끝부터 쓴다 (2026-09-04) */
          if (!flat) {
            ctx.fillStyle = th[CS.discBgKey] || th.colorBgLight || "#f0f3dd";
            if (CS.discR) roundRect(ctx, ix, py, O.discD, O.discD, CS.discR), ctx.fill();
            else ctx.fillRect(ix, py, O.discD, O.discD);
            ctx.fillStyle = CS.discInk || th.discInk || th.accent;
            ctx.font = `700 ${O.discSize}px GmarketSans, Pretendard`;
            ctx.textAlign = "center";
            trk(ctx, d != null ? d + "%" : "—", ix + O.discD / 2, pcy, -0.56, "center");
          }
          /* 혜택가·정상가 — 한 줄 / 넘치면 두 줄 (nvInlinePrices) */
          nvInlinePrices(ctx, r, ix, py, flat, nvPriceSpec(false, CS.txtOptW || O.optW), {
            sale: th[CS.saleInk] || CS.saleInk || "#333333",
            normal: CS.normalInk || "#666666",
          });
        }
        ctx.textBaseline = "alphabetic";
      }

      /* ── 02 · 03 가격줄: [할인율] 혜택가 정상가 ──
         원래는 한 줄에 폭 제한 없이 이어 썼다. 가격이 6자리가 되면 글자 칸(상세 342 ·
         피드 437~456)을 넘어 02 는 카드 밖으로, 03 은 오른쪽 사진에 닿았다 (신고 2026-11-26).
           · 한 줄로 다 들어가면 전과 같다.
           · 한 카드라도 넘치면 그 제품군의 모든 카드를 두 줄로 — 정상가 위 · 혜택가 아래,
             할인율 칸 높이 안에서 세로 가운데. 카드 높이는 안 변한다.
             (카드마다 한 줄/두 줄이 섞이면 어색하다 → 제품군 단위로 맞춘다)
           · 두 줄로도 넘치는 줄은 그 줄만 글자를 줄인다(nvPriceTooWide 가 경고로 알린다).
         할인이 없는 카드(flat)는 원래 혜택가 한 줄뿐이라 그대로다. */
      function nvPriceSpec(feed, avail) {
        const O = feed ? NVF.opt : NV.opt;
        const CS = nvCard5();
        return {
          avail,
          disc: O.discD,
          /* 템플릿이 간격을 따로 정했으면 그 값(03) */
          gapX: (feed ? CS.fPriceGapX : CS.priceGapX) || O.priceGapX,
          numGap: (feed ? CS.fPriceNumGap : CS.priceNumGap) || O.priceNumGap,
          saleSize: O.saleSize, normalSize: O.normalSize,
          trS: feed ? -0.8 : -0.56, trN: feed ? -0.56 : -0.4,
          strike: feed ? 2 : 1.5,
        };
      }
      function nvPriceWidths(ctx, r, P) {
        const f0 = ctx.font;
        ctx.font = `700 ${P.saleSize}px Pretendard`;
        const s = trkWidth(ctx, won(r.sale), P.trS);
        ctx.font = `400 ${P.normalSize}px Pretendard`;
        const n = trkWidth(ctx, won(r.normal), P.trN);
        ctx.font = f0;
        return { s, n, one: P.disc + P.gapX + s + P.numGap + n };
      }
      /* 이 제품군에 한 줄로 안 들어가는 카드가 하나라도 있는가.
         · 상세와 피드를 둘 다 재서 어느 한쪽이라도 넘치면 양쪽 다 두 줄로 한다
           (같은 제품이 상세는 한 줄, 피드는 두 줄이면 안 된다 — 피드가 조금 더 빡빡하다).
         · 실제 서체(Pretendard)로 잰 값 — 글자 칸: 상세 342 · 피드 02 456 / 03 437
             5자리+5자리 (14,900원 26,900원)     상세 312 · 피드 429   → 한 줄 (전과 같다)
             6자리+6자리 (189,000원 369,000원)   상세 341 · 피드 471   → 두 줄
           6자리는 상세에서 341/342 로 "들어가긴" 한다. 하지만 03 은 사진까지 19 밖에 안 남아
           닿아 보였다 → 상세는 오른쪽에 NV_PRICE_ROOM(4) 이 비어야 한 줄로 둔다.
           (8 이었는데 03 글자 폭이 322 가 되면서 5자리 312 가 아슬아슬해져 4 로 낮췄다)
           ⚠ 이 여유를 키우면 5자리 제품군까지 두 줄이 된다(피드 03 이 429/437 로 8 남는다). */
      const NV_PRICE_ROOM = 4;
      function nvPriceStacked(ctx) {
        const specs = [
          [nvPriceSpec(false, nvCard5().txtOptW || NV.opt.optW), NV_PRICE_ROOM],
          [nvPriceSpec(true, nvCard5().fOptW || NVF.opt.listW - NVF.opt.optX - 38), 0],
        ];
        return (state.rows || []).some(
          (r) =>
            !flatPrice(r) &&
            specs.some(([P, room]) => nvPriceWidths(ctx, r, P).one > P.avail - room),
        );
      }
      function nvInlinePrices(ctx, r, ix, py, flat, P, ink) {
        const pcy = py + P.disc / 2;
        const saleTxt = won(r.sale),
          npTxt = won(r.normal);
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        /* 폭 w 안에 들어가게 글자 크기를 줄인 값 */
        const fitSize = (weight, size, text, tr, w) => {
          ctx.font = `${weight} ${size}px Pretendard`;
          const tw = trkWidth(ctx, text, tr);
          return tw > w ? Math.floor(((size * w) / tw) * 10) / 10 : size;
        };
        const strike = (x, y, text, tr) => {
          const w = trkWidth(ctx, text, tr);
          ctx.strokeStyle = ink.normal;
          ctx.lineWidth = P.strike;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + w, y);
          ctx.stroke();
        };
        if (flat) {
          const sz = fitSize(700, P.saleSize, saleTxt, P.trS, P.avail);
          ctx.fillStyle = ink.sale;
          ctx.font = `700 ${sz}px Pretendard`;
          trk(ctx, saleTxt, ix, pcy, P.trS, "left");
          return;
        }
        const x = ix + P.disc + P.gapX;
        if (!nvPriceStacked(ctx)) {
          ctx.fillStyle = ink.sale;
          ctx.font = `700 ${P.saleSize}px Pretendard`;
          trk(ctx, saleTxt, x, pcy, P.trS, "left");
          const x2 = x + trkWidth(ctx, saleTxt, P.trS) + P.numGap;
          ctx.fillStyle = ink.normal;
          ctx.font = `400 ${P.normalSize}px Pretendard`;
          trk(ctx, npTxt, x2, pcy, P.trN, "left");
          strike(x2, pcy, npTxt, P.trN);
          return;
        }
        /* 두 줄 — 정상가 위 · 혜택가 아래 */
        const room = P.avail - P.disc - P.gapX;
        const nSz = fitSize(400, P.normalSize, npTxt, P.trN, room);
        const sSz = fitSize(700, P.saleSize, saleTxt, P.trS, room);
        const lhN = P.normalSize * 1.2,
          lhS = P.saleSize * 1.2,
          gap = P.saleSize * 0.14;
        const top = py + (P.disc - (lhN + gap + lhS)) / 2;
        const yN = top + lhN / 2,
          yS = top + lhN + gap + lhS / 2;
        ctx.fillStyle = ink.normal;
        ctx.font = `400 ${nSz}px Pretendard`;
        trk(ctx, npTxt, x, yN, P.trN, "left");
        strike(x, yN, npTxt, P.trN);
        ctx.fillStyle = ink.sale;
        ctx.font = `700 ${sSz}px Pretendard`;
        trk(ctx, saleTxt, x, yS, P.trS, "left");
      }
      /* 두 줄로도 넘쳐서 글자를 줄인 카드 번호(1부터) — 18-validate 가 경고로 쓴다.
         상세 기준으로 잰다(피드도 비율이 거의 같다). 01 은 구조가 달라 해당 없다. */
      function nvPriceTooWide() {
        if (nvCard5().style !== "inline") return [];
        const ctx = (nvPriceTooWide._c ||
          (nvPriceTooWide._c = document.createElement("canvas"))).getContext("2d");
        const P = nvPriceSpec(false, nvCard5().txtOptW || NV.opt.optW);
        const room = P.avail - P.disc - P.gapX;
        const out = [];
        (state.rows || []).forEach((r, i) => {
          const w = nvPriceWidths(ctx, r, P);
          if (flatPrice(r) ? w.s > P.avail + 0.5 : w.s > room + 0.5 || w.n > room + 0.5)
            out.push(i + 1);
        });
        return out;
      }

      /* ── section-option ── */
      function nvOption(ctx, W, oy, th) {
        const O = NV.opt, g = nvG();
        // 배경: 01=연한 톤 / 02·03=진한 톤 (.fig 실측)
        ctx.fillStyle = nvOptBg(th) || "#f0f3dd";
        ctx.fillRect(0, oy, W, nvOptionH());
        const cx = W / 2;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const C = nvCfg();
        /* 03 은 테마마다 옵션 섹션 글자색이 다르다 (.fig pink 만 어둡다) */
        const optInk =
          (C.optInkKey && th[C.optInkKey]) ||
          (nvOnDark("option") ? "#ffffff" : th.accent);
        const eyeInk = (C.eyebrowInkKey && th[C.eyebrowInkKey]) || optInk;
        ctx.fillStyle = eyeInk;
        ctx.font = `400 ${C.optEyebrow}px ${C.eyeFont}`;
        ctx.fillText("option info.", cx, oy + O.padTop + C.optEyebrowLH / 2);
        ctx.fillStyle = optInk; // 제목은 eyebrow 와 색이 다를 수 있다
        ctx.font = `${C.headWeight || 600} ${C.optHeading}px ${C.headFont}`;
        nvHeadShadow(ctx, C.headShadow);
        ctx.fillText(
          nvTitle("option"),
          cx,
          oy + O.padTop + C.optEyebrowLH + O.headGap + (C.optHeadingLH || C.optHeading) / 2,
        );
        nvClearShadow(ctx);
        ctx.textBaseline = "alphabetic";
        /* ── 리스트: 컨테이너 → 패딩 → 항목 순서 (.fig option-list) ── */
        const L = nvList();
        const CSD = nvCard5();
        const listX = L.bodyX;
        const listY = oy + O.padTop + L.listTop;
        const listH = nvListH();
        if (L.listBg) {
          ctx.fillStyle = L.listBg;
          ctx.fillRect(listX, listY, L.bodyW, listH);
        }
        const itemX = listX + L.pad;
        const itemW = L.bodyW - L.pad * 2;
        let y = listY + L.pad;
        const items = nvListItems();
        const lastCard = items.map((v) => v.kind).lastIndexOf("card");
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.kind === "card") {
            /* 03: 카드 사방 20px 띠 (.fig strokeAlign OUTSIDE) */
            if (CSD.frameKey && th[CSD.frameKey]) {
              const fw = CSD.frameW;
              ctx.fillStyle = th[CSD.frameKey];
              ctx.fillRect(itemX - fw, y - fw, itemW + fw * 2, it.h + fw * 2);
            }
            nvCard(ctx, it.r, itemX, y, th, itemW, !L.listBg, it.idx);
            /* 02: 카드 아래 1px 구분선 — 마지막 카드 뒤에는 긋지 않는다 */
            if (CSD.divKey && th[CSD.divKey] && i !== lastCard) {
              ctx.fillStyle = th[CSD.divKey];
              ctx.fillRect(itemX, y + it.h, itemW, CSD.divW);
            }
          } else if (it.kind === "notice") {
            const nx = L.noticeFull ? listX : itemX;
            const nw = L.noticeFull ? L.bodyW : itemW;
            ctx.fillStyle = nvNoticeBg(th);
            ctx.fillRect(nx, y, nw, it.h);
            ctx.fillStyle = nvNoticeInk(th);
            ctx.font = `400 ${O.noticeSize}px Pretendard`;
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            trk(ctx, state.notice, nx + nw / 2, y + it.h / 2, -0.48, "center");
            ctx.textBaseline = "alphabetic";
          } else if (it.kind === "size") {
            /* .fig 03: size_info 에도 카드와 같은 20px 테두리 */
            if (CSD.frameKey && th[CSD.frameKey]) {
              const fw = CSD.frameW;
              ctx.fillStyle = th[CSD.frameKey];
              ctx.fillRect(itemX - fw, y - fw, itemW + fw * 2, it.h + fw * 2);
            }
            /* 칸 높이가 이미 사진 비율이라 그대로 채우면 안 잘린다.
               비율을 못 읽은 경우(예비값)만 안쪽에 맞춰 넣는다. */
            clipRect(ctx, itemX, y, itemW, it.h, () =>
              drawRatioFit(ctx, it.img, itemX, y, itemW, it.h,
                (it.img.naturalWidth || it.img.width) /
                  (it.img.naturalHeight || it.img.height)),
            );
          }
          y += it.h + nvGapAfter(items, i, L);
        }
      }

      /* ── section-color 치수 계산 (줄 수·색 개수에 따라 가변) ── */
      /* 제품군별 칩 비율 (가로/세로). 시트 colorRatio 가 있으면 그걸 쓴다.
         처마처럼 가로로 긴 제품은 1.5~2 → 칸이 커지고 한 줄에 덜 들어간다. */
      /* 칩 칸의 가로/세로 비율.
         ① 시트 colorRatio 가 있으면 그 값
         ② 없으면 실제 불러온 색상 사진에서 뽑는다
         ③ 사진이 아직 없으면 기본 240/440
         ⚠ ②가 없을 땐 가로로 긴 사진이 세로 칸(120×220)에 들어가면서
           위아래로 77px 씩 빈칸이 생겼다. rowGap 을 20 으로 줄여도
           사진 사이가 217px 로 벌어져 보인 원인이다(2026-08-15 신고). */
      function nvColorRatio() {
        const g = nvG();
        const r = g && Number(g.colorRatio);
        if (r > 0) return r;
        for (const c of allColors()) {
          const im = c.img;
          if (im && im.width && im.height) return im.width / im.height;
        }
        return COLOR_RATIO;
      }
      /* 칩 행 사이 간격. 기본은 .fig 누볼라 실측(상세 38 · 피드 48).
         가로형은 이미지가 낮고 넓어 38 이 떠 보인다 →
         시트 colorRowGap 으로 제품군마다 줄일 수 있다 (처마 20, 2026-08-15). */
      function nvColorRowGap(dflt) {
        const g = nvG();
        const v = g && Number(g.colorRowGap);
        return v > 0 ? v : dflt;
      }
      /* 공통(shared) 모드 치수 — cheoma_color.fig 실측 (2026-08-18).
           흰 박스   x50 w760 · 위아래 여백 52 · #ffffff
           칩       349 폭 · 좌우 12 · 행 20
           이름     28px lh40 · 사진 바로 아래(간격 0) · accent 색
         누볼라(lines 모드)는 예전 값 그대로다. */
      const NV_COLOR_SHARED = {
        boxX: 50, boxW: 760, boxPad: 52, boxFill: "#ffffff",
        cols: 2, chipW: 349, chipGap: 12, rowGap: 20,
        labelSize: 28, labelH: 40, labelGap: 0,
      };
      /* 피드(1080)용 — .fig 에 처마 피드가 없어 상세 값을 캔버스 폭 비율로 키웠다.
         1080/860 = 1.2558. 두 산출물의 비례가 같아진다.
         2열 438×2 + 15 = 891 로 본문 폭(938) 안에 들어간다. */
      const NVF_COLOR_SHARED = {
        boxX: 63, boxW: 954, boxPad: 65, boxFill: "#ffffff",
        cols: 2, chipW: 438, chipGap: 15, rowGap: 25,
        labelSize: 35, labelH: 50, labelGap: 0,
      };
      /* 칩 폭 계산. 한 줄(line)당 한 행이다 — 시트에 적힌 목록 그대로 간다.
         ⚠ 가로형에서 칸이 좁아 보인다고 줄을 접어봤는데, 시트의 컬러 목록을
           임의로 나누는 셈이라 되돌렸다(2026-08-14). 줄 구성은 시트가 정한다.
         가로형은 이미지 높이를 CHIP_WIDE_H 로 잡아 폭을 비율에서 뽑되,
         가장 색이 많은 줄이 가로에 들어가도록 필요한 만큼 줄인다. */
      const CHIP_WIDE_H = 176;
      function nvChipFit(K, ratio, most, availW) {
        const wide = ratio > COLOR_RATIO;
        const target = wide ? Math.min(availW, ratio * CHIP_WIDE_H) : K.chipMaxW;
        const chipW = Math.min(target, (availW - K.chipGap * (most - 1)) / most);
        return { chipW, imgH: chipW / ratio };
      }
      /* 칩 배치.
         제품군에 따라 두 가지다.
           줄별(기본)  누볼라처럼 키즈·성인이 서로 다른 사진을 쓰는 경우.
                       시트의 줄 하나 = 행 하나. 예전 그대로.
           공통(2열)   처마처럼 그란데·스탠다드가 같은 사진을 쓰는 경우.
                       같은 사진이 줄마다 반복되면 안 되므로 한 벌로 합치고
                       2열로 깐다. 홀수면 첫 줄에 1개(1-2-2), 짝수면 2-2-2.
         판별은 사진 주소로 한다 — 줄이 달라도 url 이 겹치면 "공통"이다.
         시트 ColorMaster.colorGrid 에 shared|lines 를 적으면 그 값이 이긴다. */
      function nvColorGridMode(src) {
        const g = nvG();
        const forced = String((g && g.colorGrid) || "").trim().toLowerCase();
        if (forced === "shared" || forced === "lines") return forced;
        /* ⚠ 판별은 "지금 고른 색"(src)이 아니라 시트에 등록된 전체 색으로 한다.
           고른 색으로 보면, 겹치는 색을 하나씩 끄다가 겹침이 사라지는 순간
           공통 → 줄별로 뒤집혀 흰 상자가 없어지고 배치가 통째로 바뀌었다
           (신고 2026-11-23, 처마 — 그란데는 화이트만·스탠다드는 그레이·딥그레이만 켰을 때).
           배치 방식은 제품군의 성질이지 그날 고른 색의 성질이 아니다. */
        const seen = new Set();
        let dup = 0, total = 0;
        for (const c of allColors()) {
          total++;
          const k = c.url || c.colorKey;
          if (seen.has(k)) dup++;
          else seen.add(k);
        }
        return dup > 0 && total > 0 ? "shared" : "lines";
      }
      /* 공통 모드의 칩 한 벌 — 사진 주소로 중복 제거.
         순서는 시트 행 순서(allColors)를 따른다. 줄 순서로 이으면
         스탠다드가 먼저 적혔다는 이유로 그레이가 맨 앞에 오는 식이 된다. */
      function nvChipUnion(src) {
        const on = new Set();
        for (const r of src) for (const c of r.list) on.add(c.url || c.colorKey);
        const seen = new Set(), out = [];
        for (const c of allColors()) {
          const k = c.url || c.colorKey;
          if (!on.has(k) || seen.has(k)) continue;
          seen.add(k);
          out.push(c);
        }
        return out;
      }
      /* 2열 배치 — 홀수면 첫 행에 1개 (1-2-2), 짝수면 2-2-2 */
      function nvTwoCol(list) {
        const out = [];
        let i = 0;
        if (list.length % 2 === 1) out.push([list[i++]]);
        for (; i < list.length; i += 2) out.push(list.slice(i, i + 2));
        return out;
      }
      function nvColorMetrics() {
        const K = NV.color;
        const ratio = nvColorRatio();
        const lines = colorLines();
        const src = lines
          .map((l) => ({ label: l.label, list: pickedColors(l.key) }))
          .filter((r) => r.list.length);
        const mode = nvColorGridMode(src);
        const S = NV_COLOR_SHARED;
        const shared = mode === "shared";
        /* 색 줄이 하나뿐이면 4개 이상은 두 줄로 접고 칩을 키운다 — 피드(nvfColor)와
           같은 규칙이다 (요청 2026-11-24, 피드만 고쳤다가 상세도 같이).
             4 → 2+2 · 5 → 3+2 · 6 → 3+3,  3개 이하는 한 줄
             칩 최대 폭 120 → singleMaxW 165
           ⚠ 컬러 섹션은 최소 높이가 1080(K.H)이라 한 줄 배치는 아래가 크게 비었다.
             두 줄로 접어도 그 1080 안에 들어가게 사진 높이를 한 번 더 누른다 →
             섹션 높이와 아래 섹션 위치는 전과 같다. */
        const single = !shared && src.length === 1;
        let singleGrid = null;
        if (single) {
          const list = src[0].list;
          const first = list.length >= 4 ? Math.ceil(list.length / 2) : list.length;
          singleGrid =
            first < list.length ? [list.slice(0, first), list.slice(first)] : [list];
        }
        const F = shared
          ? { chipW: S.chipW, imgH: S.chipW / ratio }
          : single
            ? nvChipFit(
                { ...K, chipMaxW: K.singleMaxW || K.chipMaxW },
                ratio,
                Math.max(1, ...singleGrid.map((r) => r.length)),
                K.optW,
              )
            : nvChipFit(K, ratio, Math.max(1, ...src.map((r) => r.list.length)), K.optW);
        let chipW = F.chipW, imgH = F.imgH;
        const labelGap = shared ? S.labelGap : K.chipLabelGap;
        const labelH = shared ? S.labelH : K.chipLabelH;
        const labelSize = shared ? S.labelSize : K.chipLabelSize;
        const chipGap = shared ? S.chipGap : K.chipGap;
        /* 그리기용 행 목록 */
        const grid = mode === "shared"
          ? nvTwoCol(nvChipUnion(src))
          : singleGrid || src.map((r) => r.list);
        const rows = src;
        const L = Math.max(1, src.length);
        const R = Math.max(1, grid.length);
        const C = nvCfg();
        const headH = C.colEyebrowLH + K.txtGap + (C.colHeadingLH || C.colHeading);
        const nameH = L * K.listLineH + (L - 1) * K.listGap;
        const txtEnd = K.txtY + headH + K.txtGap + nameH;
        const optY = txtEnd + 60; // .fig: txt-wrap 끝 → color_option 간격 60
        const rowGap = nvColorRowGap(shared ? S.rowGap : K.rowGap);
        if (single) {
          /* 1080 안에 들어가는 사진 높이 (아래 여백 98 은 H 계산과 같은 값) */
          const maxImgH =
            (K.H - 98 - optY - (R - 1) * rowGap - R * (labelGap + labelH)) / R;
          if (maxImgH > 20 && imgH > maxImgH) {
            imgH = maxImgH;
            chipW = imgH * ratio;
          }
        }
        const chipH = imgH + labelGap + labelH;
        const optH = R * chipH + (R - 1) * rowGap;
        /* 공통 모드는 칩 묶음을 흰 박스가 감싼다 (.fig color_option) */
        const boxPad = shared ? S.boxPad : 0;
        const boxH = shared ? optH + boxPad * 2 : 0;
        const H = Math.max(K.H, optY + (shared ? boxH : optH) + 98);
        return { rows, grid, L, R, mode, shared, ratio, chipW, imgH, chipH, rowGap,
                 labelGap, labelH, labelSize, chipGap, boxPad, boxH,
                 headH, nameH, txtEnd, optY, optH, H };
      }

      /* ── section-color (선택한 색만 출력) ── */
      function nvColor(ctx, W, top, th) {
        const K = NV.color, g = nvG(), M = nvColorMetrics();
        const onDark = nvOnDark("color");
        const ink =
          (nvCfg().colorInkKey && th[nvCfg().colorInkKey]) ||
          (onDark ? "#ffffff" : th.accent);
        ctx.fillStyle = nvColorBg(th) || "#ddd";
        ctx.fillRect(0, top, W, M.H);
        /* 흰 컨테이너 (.fig color_option #ffffff)
             공통 모드  cheoma_color.fig 실측 — x50 w760 · 위아래 여백 52.
                        제품 사진이 배경에 묻히지 않게 템플릿 3개 모두 깐다
                        (2026-08-18 요청).
             03        예전 값 유지 (누볼라 03 전용). */
        if (M.shared) {
          const S = NV_COLOR_SHARED;
          ctx.fillStyle = S.boxFill;
          ctx.fillRect(S.boxX, top + M.optY, S.boxW, M.boxH);
        } else if (nvCfg().colorBox) {
          const bw = 800, bx = (W - bw) / 2;
          const bh = M.optH + 100;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(bx, top + M.optY - 40, bw, bh);
        }
        const cx = W / 2;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = ink;
        const C = nvCfg();
        ctx.fillStyle = (C.eyebrowInkKey && th[C.eyebrowInkKey]) || ink;
        ctx.font = `400 ${C.colEyebrow}px ${C.eyeFont}`;
        ctx.fillText(C.colorEyebrow || "Color info.", cx, top + K.txtY + C.colEyebrowLH / 2);
        ctx.fillStyle = ink;
        ctx.font = `${C.headWeight || 600} ${C.colHeading}px ${C.headFont}`;
        /* .fig: 그림자는 상세의 "NUVOLA OPTION" 한 곳에만 있다.
           컬러 제목과 피드에는 없다. */
        ctx.fillText(
          nvTitle("color"),
          cx,
          top + K.txtY + C.colEyebrowLH + K.txtGap + (C.colHeadingLH || C.colHeading) / 2,
        );
        // 줄별 색상명
        let ly = top + K.txtY + M.headH + K.txtGap;
        for (const r of M.rows) {
          const names = r.list.map((c) => c.label).join(" · "); // 옵션 카드와 같은 표기 (2026-11-23)
          ctx.font = `700 ${K.listSize}px Pretendard`;
          const lw = r.label ? ctx.measureText(r.label).width : 0;
          ctx.font = `400 ${K.listSize}px Pretendard`;
          const nw = ctx.measureText(names).width;
          const gap = r.label ? K.listLabelGap : 0;
          let lx = cx - (lw + gap + nw) / 2;
          ctx.textAlign = "left";
          /* .fig 03: 키즈/성인 줄은 제목과 다른 색 (green #65812d / blue #888888 / pink #c57f80) */
          ctx.fillStyle = (C.listInkKey && th[C.listInkKey]) || ink;
          if (r.label) {
            ctx.font = `700 ${K.listSize}px Pretendard`;
            ctx.fillText(r.label, lx, ly + K.listLineH / 2);
          }
          ctx.font = `400 ${K.listSize}px Pretendard`;
          ctx.fillText(names, lx + lw + gap, ly + K.listLineH / 2);
          ly += K.listLineH + K.listGap;
        }
        // 칩 그리드 — 모든 줄의 칩 폭을 같이 맞춘다 (한 줄이 여러 행으로 접힐 수 있다)
        let ry = top + M.optY + M.boxPad;
        for (const r of M.grid) {
          const rowW = r.length * M.chipW + (r.length - 1) * M.chipGap;
          let rx = cx - rowW / 2;
          for (const c of r) {
            /* ⚠ 상자 비율로 그리면 원본과 다를 때 늘어난다. 원본 비율로 넣는다
               (2026-08-14 "비율은 절대 깨지면 안 됨"). */
            if (c.img)
              drawRatioFit(ctx, c.img, rx, ry, M.chipW, M.imgH,
                (c.img.width || 1) / (c.img.height || 1));
            ctx.fillStyle = nvChipLabel(th);
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.font = `400 ${M.labelSize}px Pretendard`;
            trk(ctx, c.label, rx + M.chipW / 2,
                ry + M.imgH + M.labelGap + M.labelH / 2, -0.48, "center");
            rx += M.chipW + M.chipGap;
          }
          ry += M.chipH + M.rowGap;
        }
        ctx.textBaseline = "alphabetic";
      }

      /* ══════ 누볼라 썸네일(1080²) · 인스타 피드(1080×1350) ══════
         .fig auto-layout 실측. 피드는 4장: 히어로 / 옵션 / 사이즈안내 / 컬러 */
      const NVF = {
        // 공통 타이틀 블록 (썸네일·피드 히어로 동일)
        title: { x: 77, y: 110, w: 926, gap: 10,
                 subH: 80, subGap: 20, sellerSize: 56, xSize: 48, logoW: 140, logoH: 23,
                 size: 96, lineH: 124 },
        thumbH: 1080,
        feedH: 1350,
        bar: { y: 1250, h: 100, dateSize: 44 },
        // 옵션 슬라이드
        /* .fig feed_02/03 실측 (2026-07-29)
           txt-section_title @(60,118) 960×152
             txt-sub  960×52 @(0,0)   High Summit 52px
             heading  960×72 @(0,80)  Gmarket Sans Bold 72px */
        opt: { headX: 60, headY: 118, headW: 960,
               eyebrow: 52, eyebrowLH: 52, headGap: 28, heading: 72, headingLH: 72,
               /* 03 은 소제목 규격이 다르다 (.fig feed_02)
                  "Option info." 대문자 O · Regular 60px · 박스48 / 제목 SemiBold 92px */
               head03: { headY: 100, eyebrow: 60, eyebrowLH: 48, headGap: 20,
                         heading: 92, headingLH: 72, eyebrowText: "Option info." },
               listX: 60, listY: 309, listW: 960, cardH: 468, listGap: 20,
               imgX: 10, imgY: 10, imgW: 416, imgH: 448,
               optX: 474, optW: 448, optGap: 47,
               badgeH: 49, badgeSize: 28, nameGap: 20, boxTopGap: 16,
               /* .fig node 80:886 — 제품명은 456 전체 폭. 324 로 좁혀놓고
                  그 옆에 할인 원을 그려서 배지가 이름을 덮고 있었다. */
               txtW: 456, txtGap: 12, nameSize: 40, nameLineH: 52,
               /* .fig value_list: 폭 458, 열 1fr:4fr, 열간격 4 → 91 / 4 / 363 */
               vlLabelW: 91, vlColGap: 4, vlValW: 363, vlSize: 24, vlRowH: 32, vlRowGap: 8,
               /* 할인율 — .fig 는 108×108 정사각형, Gmarket Sans 36 */
               discD: 108, discSize: 36, priceGapX: 24, priceNumGap: 20,
               priceRowH: 47, priceGap: 12, normalSize: 28, saleSize: 40 },
        /* 사이즈 안내 슬라이드 — .fig Frame6 @(60,330) 960×960 (흰 박스)
             size_info @(0,20)  960×717
             Frame 7   @(40,805) 880×115  bg #f4f4f4
           옵션 슬라이드와 박스 위치가 달라 두 장이 어긋나 보였다(309 vs 330). */
        size: { headY: 118, boxX: 60, boxY: 330, boxW: 960, boxH: 960,
                imgY: 20, imgH: 717, ntW: 880, ntH: 115, ntY: 805, ntSize: 32 },
        // 02·03 전용
        t02: { titleX: 88, titleY: 130, titleW: 900, blockGap: 48,
               pillH: 60, pillPadL: 24, pillGap: 20, sellerSize: 32, xSize: 44,
               logoW: 136, logoH: 23,
               size: 96, lineH: 104, titleGap: 8, dateSize: 40,
               barY: 1250, barH: 100, copySize: 44 },
        /* .fig feed_01 실측 */
        /* titleFit "wrap" · titleStep — 제목이 사진 상자보다 넓으면 OPEN 앞에서 나누고,
           둘째 줄은 104 아래(글자 120 의 대문자 높이 + 숨 쉴 틈)에 놓는다.
           사진 상자는 크기 그대로 104 내려간다: 아래 여백 136 → 32. */
        t03: { font: "'Afacad Flux', Pretendard", track: -2, lineH: 80,
               titleFit: "wrap", titleStep: 104,
               gradTop: "#d0dfb1", gradBottom: "#e0e4c4",
               sellerY: 140, sellerSize: 60,
               titleY2: 232, titleSize: 120,
               dateY: 360, dateH: 34, dateSize: 48,
               grid: { x: 60, y: 450, w: 960, h: 764, pad: 20, cw: 455, ch: 357, gx: 10, gy: 10, shadowBlur: 6.5 } },
        // 썸네일(1080²) 전용 좌표
        /* 02 썸네일만 히어로를 줄여 왼쪽에 붙인다 (요청 2026-08-12).
           1080 을 꽉 채우면 정사각형으로 잘리면서 제품이 확대돼 보였다.
             heroW   그릴 가로 폭. 비율을 지켜 세로도 같이 줄어든다.
             heroHA  남는 가로를 어디에 둘지 — "right" 면 오른쪽에 붙는다
             heroVA  남는 세로를 어디에 둘지 — "bottom" 이면 제품이 아래에 붙는다
           t02(피드)에는 안 넣었으므로 피드는 예전 그대로 꽉 찬다. */
        th02: { heroW: 880, heroHA: "right", heroVA: "bottom",
                titleX: 59, titleY: 87, titleW: 900, blockGap: 48,
                pillH: 60, pillPadL: 24, pillGap: 20, sellerSize: 32, xSize: 44,
                logoW: 136, logoH: 23,
                size: 96, lineH: 104, titleGap: 8, dateSize: 40,
                /* 첫 줄(t1)만 80% — 요청 2026-10-12. 둘째 줄은 96 그대로 */
                size1: Math.round(96 * T1_SCALE_02_THUMB),
                lineH1: Math.round(104 * T1_SCALE_02_THUMB),
                barY: 980, barH: 100, copySize: 44 },
        /* .fig thumb 실측 — 배경은 사진(그라데이션 없음)
           2026-08-11: 썸네일만 날짜를 뺐다 (dateOff). 상세·피드는 날짜 그대로다.
           비운 자리를 그리드가 그대로 먹는다 — 아래는 1000 에 그대로 두고 위만 올린다.
             y     430 → 340   (예전 날짜가 시작하던 자리. 대제목과의 간격 48 유지)
             h     570 → 660   (아래 끝 1000 · 하단 여백 80 그대로)
             ch    260 → 305   (305×2 + gy10 + pad40 = 660) */
        /* titleFit "shrink" — 썸네일은 한 줄을 지키고 글자를 상자 폭(960)에 맞게 줄인다 */
        th03: { font: "'Afacad Flux', Pretendard", track: -2, lineH: 80,
                titleFit: "shrink",
                sellerY: 120, sellerSize: 60,
                titleY2: 212, titleSize: 120,
                dateOff: true,
                grid: { x: 60, y: 340, w: 960, h: 660, pad: 20, cw: 455, ch: 305, gx: 10, gy: 10, shadowBlur: 6.5 } },
        // 02·03 옵션 슬라이드: 흰 컨테이너로 카드 감쌈
        /* .fig feed 옵션 슬라이드
             02 : option-list rel(60,330) 960×960 #ffffff, 카드 920×460 @+20,+20, 간격 20
             03 : option-list rel(80,320) 920×944  투명,    카드 920×460 @+0,+0,  간격 24 */
        optBox: { x: 60, y: 330, w: 960, h: 960, pad: 20, cardW: 920, cardH: 460, gap: 20 },
        optBox03: { x: 80, y: 320, w: 920, h: 944, pad: 0, cardW: 920, cardH: 460, gap: 24, bg: null },
        // 컬러 슬라이드
        color: { txtX: 40, txtY: 115, txtW: 1000, txtGap: 36,
                 eyebrow: 40, eyebrowLH: 53, headGap: 20, heading: 72, headingLH: 76,
                 listLineH: 48, listGap: 4, listSize: 36, listLabelGap: 12,
                 optY: 431, optPadTop: 75, optW: 1000, rowW: 938, rowGap: 48,
                 chipGap: 10, chipMaxW: 148, chipLabelH: 48, chipLabelSize: 30,
                 /* 색 줄이 하나뿐일 때의 칩 최대 폭 (2026-11-24) */
                 singleMaxW: 240,
                 /* 색 줄이 하나일 때 이름 줄 ↔ 칩 간격. 전에는 158 (506 − 348) */
                 singleGap: 80 },
      };

      /* 피드·썸네일용 pill (02·03) */
      function nvfPill(ctx, x, y, th, C) {
        const seller = state.seller || "seller";
        ctx.font = `400 ${C.sellerSize}px Pretendard`;
        const sw = ctx.measureText(seller).width;
        ctx.font = `400 ${C.xSize}px 'Playfair Display'`;
        const xw = ctx.measureText("×").width;
        const w = C.pillPadL * 2 + sw + C.pillGap + xw + C.pillGap + C.logoW;
        ctx.fillStyle = th.pillBg || th.accent;
        roundRect(ctx, x, y, w, C.pillH, C.pillH / 2);
        ctx.fill();
        ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillStyle = "#fff";
        let cx = x + C.pillPadL, cy = y + C.pillH / 2;
        ctx.font = `400 ${C.sellerSize}px Pretendard`;
        ctx.fillText(seller, cx, cy); cx += sw + C.pillGap;
        ctx.font = `400 ${C.xSize}px 'Playfair Display'`;
        ctx.fillText("×", cx, cy); cx += xw + C.pillGap;
        drawLogo(ctx, cx, cy, C.logoW, C.logoH);
        ctx.textBaseline = "alphabetic";
        return C.pillH;
      }
      /* 4컷 그리드 (03 썸네일·피드) */
      function nvfGrid(ctx, G, th) {
        /* .fig: 흰 판에 테마색 글로우 (DROP_SHADOW blur 6.5) */
        ctx.save();
        if (G.shadowBlur && th) {
          ctx.shadowColor = th.gridShadow || th.badgeBorder || "#d0dfb1";
          ctx.shadowBlur = G.shadowBlur;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(G.x, G.y, G.w, G.h);
        ctx.restore();
        const imgs = nvGridImgs();
        const pos = [
          [G.x + G.pad, G.y + G.pad],
          [G.x + G.pad + G.cw + G.gx, G.y + G.pad],
          [G.x + G.pad, G.y + G.pad + G.ch + G.gy],
          [G.x + G.pad + G.cw + G.gx, G.y + G.pad + G.ch + G.gy],
        ];
        pos.forEach(([px, py], i) => {
          ctx.fillStyle = "#f4f2ee";
          ctx.fillRect(px, py, G.cw, G.ch);
          const im = imgs[i];
          if (im) clipRect(ctx, px, py, G.cw, G.ch, () => cover(ctx, im, px, py, G.cw, G.ch, "c" + i));
        });
      }
      /* 히어로 + 타이틀 — 템플릿별 (01 사진 / 02 그라데이션 / 03 그리드) */
      function nvfHero(ctx, W, H, th, withBar, mode) {
        const kind = nvCfg().main;
        const isThumb = mode === "thumb";
        if (kind === "grad")
          return nvfHero02(ctx, W, H, th, withBar, isThumb ? NVF.th02 : NVF.t02);
        if (kind === "grid")
          return nvfHero03(ctx, W, H, th, isThumb ? NVF.th03 : NVF.t03);
        return nvfHero01(ctx, W, H, th, withBar);
      }
      function nvfHero01(ctx, W, H, th, withBar) {
        const T = NVF.title;
        if (state.hero)
          clipRect(ctx, 0, 0, W, H, () => cover(ctx, state.hero, 0, 0, W, H));
        else { ctx.fillStyle = "#c9c9c9"; ctx.fillRect(0, 0, W, H); }
        const og = ctx.createLinearGradient(0, 0, 0, H);
        og.addColorStop(0, "rgba(0,0,0,.30)");
        og.addColorStop(0.5, "rgba(0,0,0,.06)");
        og.addColorStop(1, "rgba(0,0,0,.02)");
        ctx.fillStyle = og; ctx.fillRect(0, 0, W, H);
        const cx = T.x + T.w / 2;
        ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
        const seller = state.seller || "seller";
        ctx.font = `400 ${T.sellerSize}px 'High Summit'`;
        const sw = ctx.measureText(seller).width;
        ctx.font = `400 ${T.xSize}px 'Playfair Display'`;
        const xw = ctx.measureText("×").width;
        const subW = sw + T.subGap + xw + T.subGap + T.logoW;
        let sx = cx - subW / 2;
        const scy = T.y + T.subH / 2;
        ctx.textAlign = "left";
        ctx.font = `400 ${T.sellerSize}px 'High Summit'`;
        ctx.fillText(seller, sx, scy); sx += sw + T.subGap;
        ctx.font = `400 ${T.xSize}px 'Playfair Display'`;
        ctx.fillText("×", sx, scy); sx += xw + T.subGap;
        drawLogo(ctx, sx, scy, T.logoW, T.logoH);
        const ty = T.y + T.subH + T.gap;
        ctx.textAlign = "center";
        ctx.font = `400 ${T.size}px 'Playfair Display'`;
        [heroT1(), heroT2()].filter(Boolean).forEach((l, i) =>
          trk(ctx, l, cx, ty + T.lineH / 2 + i * T.lineH, -1.9, "center"),
        );
        if (withBar) {
          const B = NVF.bar;
          ctx.fillStyle = th.accent;
          ctx.fillRect(0, B.y, W, B.h);
          ctx.fillStyle = "#fff"; ctx.textAlign = "center";
          ctx.font = `400 ${B.dateSize}px 'Playfair Display'`;
          trk(ctx, range01(state.d1, state.d2), W / 2, B.y + B.h / 2, -0.8, "center");
        }
        ctx.textBaseline = "alphabetic";
      }
      /* 02 — 그라데이션 배경 + 사진 + 알약 + 그라데이션 타이틀 + 카피 바 */
      function nvfHero02(ctx, W, H, th, withBar, CFG) {
        const C = CFG || NVF.t02;
        const a = (141.81 * Math.PI) / 180,
          len = Math.abs(W * Math.cos(a)) + Math.abs(H * Math.sin(a));
        const g = ctx.createLinearGradient(
          W / 2 - (Math.cos(a) * len) / 2, H / 2 - (Math.sin(a) * len) / 2,
          W / 2 + (Math.cos(a) * len) / 2, H / 2 + (Math.sin(a) * len) / 2);
        g.addColorStop(0, th.colorBgLight || "#f0f3dd");
        g.addColorStop(1, th.mainBg || "#ffffff");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        if (state.hero) {
          const hw = C.heroW || W;
          if (hw >= W) {
            clipRect(ctx, 0, 0, W, H, () => cover(ctx, state.hero, 0, 0, W, H));
          } else {
            /* 폭을 heroW 로 맞추고 비율대로 줄인다(잘라내지 않는다).
               남는 가로는 heroHA, 남는 세로는 heroVA 로 정한다. */
            const r = (state.hero.width || 1) / (state.hero.height || 1);
            const dw = hw, dh = hw / r;
            const dx =
              C.heroHA === "left" ? 0 : C.heroHA === "center" ? (W - dw) / 2 : W - dw;
            const dy =
              C.heroVA === "top" ? 0 : C.heroVA === "center" ? (H - dh) / 2 : H - dh;
            clipRect(ctx, 0, 0, W, H, () =>
              ctx.drawImage(state.hero, dx, dy, dw, dh));
          }
        }
        let y = C.titleY;
        y += nvfPill(ctx, C.titleX, y, th, C) + C.blockGap;
        ctx.textAlign = "left"; ctx.textBaseline = "middle";
        const tg = ctx.createLinearGradient(C.titleX, 0, C.titleX + C.titleW, 0);
        tg.addColorStop(0, th.titleColor || th.accent);
        tg.addColorStop(1, th.accent);
        const L1 = String(heroT1() || "").split(/\r?\n/).filter(Boolean);
        const L2 = String(heroT2() || "").split(/\r?\n/).filter(Boolean);
        /* 첫 줄은 size1/lineH1 이 있으면 그 값으로 (02 썸네일만 80%).
           없으면 둘째 줄과 같다 — 피드는 예전 그대로다. */
        const s1 = C.size1 || C.size, lh1 = C.lineH1 || C.lineH;
        L1.forEach((l, i) => {
          ctx.fillStyle = tg; ctx.font = `400 ${s1}px Pretendard`;
          trk(ctx, l, C.titleX, y + lh1 / 2 + i * lh1, -1.9, "left");
        });
        y += L1.length * lh1 + (L1.length ? C.titleGap : 0);
        L2.forEach((l, i) => {
          ctx.fillStyle = tg; ctx.font = `700 ${C.size}px Pretendard`;
          trk(ctx, l, C.titleX, y + C.lineH / 2 + i * C.lineH, -1.9, "left");
        });
        y += L2.length * C.lineH + C.blockGap;
        ctx.fillStyle = th.accent;
        ctx.font = `400 ${C.dateSize}px Pretendard`;
        trk(ctx, range02(state.d1, state.d2), C.titleX, y + C.dateSize / 2, -0.8, "left");
        if (withBar) {
          ctx.fillStyle = th.accent;
          ctx.fillRect(0, C.barY, W, C.barH);
          ctx.fillStyle = "#fff";
          ctx.textBaseline = "middle";
          ctx.font = `400 ${C.copySize}px Pretendard`;
          const c1 = trkWidth(ctx, state.copy, -0.88) + copyGap(ctx);
          ctx.font = `700 ${C.copySize}px Pretendard`;
          const c2 = trkWidth(ctx, state.copyBold, -0.88);
          let bx = (W - (c1 + c2)) / 2, bcy = C.barY + C.barH / 2;
          ctx.textAlign = "left";
          ctx.font = `400 ${C.copySize}px Pretendard`;
          trk(ctx, state.copy, bx, bcy, -0.88, "left");
          ctx.font = `700 ${C.copySize}px Pretendard`;
          trk(ctx, state.copyBold, bx + c1, bcy, -0.88, "left");
        }
        ctx.textBaseline = "alphabetic";
      }
      /* 03 — 사진 배경 + 알약 + 큰 타이틀 + 4컷 그리드 */
      /* ── 03 히어로 (썸네일·피드) ─────────────────────────────────
         .fig nuvolafamily_03-thumb / _03-feed_01
           피드   배경 GRADIENT(#d0dfb1 → #e0e4c4) + hero-img 사진
           썸네일 배경 사진
           글자는 상세와 같은 규칙: Afacad Flux · 가운데 정렬 · 자간 -2
             "{셀러} Pick!"  Regular 60px  titleColor
             대제목           Bold   120px  titleColor
             날짜             Regular 48px  pillBg
           img_grid 흰 판 + 테마색 글로우(blur 6.5)
         예전에는 상세와 똑같이 알약 + 좌측정렬 Pretendard 였다. */
      function nvfHero03(ctx, W, H, th, CFG) {
        const C = CFG || NVF.t03;
        if (C.gradTop) {
          const g0 = ctx.createLinearGradient(0, 0, 0, H);
          g0.addColorStop(0, th.gridShadow || C.gradTop);
          g0.addColorStop(1, C.gradBottom);
          ctx.fillStyle = g0;
        } else {
          ctx.fillStyle = th.mainBg || "#f8fbe1";
        }
        ctx.fillRect(0, 0, W, H);
        if (state.hero) clipRect(ctx, 0, 0, W, H, () => cover(ctx, state.hero, 0, 0, W, H));

        const cx = W / 2;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = th.t03Ink || th.titleColor || th.accent;
        ctx.font = `400 ${C.sellerSize}px ${C.font}`;
        trk(ctx, `${state.seller || "Seller_name"} Pick!`, cx, C.sellerY + C.lineH / 2, C.track, "center");

        /* 대제목이 사진 상자 폭을 넘을 때 — 결과물마다 방법이 다르다 (요청 2026-11-24)
             썸네일 (titleFit "shrink")  한 줄을 지키고 글자를 상자 폭에 맞게 줄인다.
                                         사진 상자는 크기도 위치도 그대로다.
             피드   (titleFit "wrap")    OPEN 앞에서 두 줄로 나누고, 사진 상자는
                                         크기를 그대로 둔 채 줄 간격만큼만 내린다.
           전날(AD)에는 둘 다 두 줄 + 상자 높이 축소였다 — 사진 칸이 60 씩 낮아졌다. */
        const rawTitle = heroT2() || heroT1() || "";
        let big, SH, titleSize = C.titleSize, titleTrack = C.track, gridKeep = false;
        ctx.font = `700 ${C.titleSize}px ${C.font}`;
        if (C.titleFit === "shrink") {
          big = String(rawTitle).split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
          const widest = Math.max(0, ...big.map((l) => trkWidth(ctx, l, C.track)));
          if (widest > C.grid.w) {
            /* 자간(track)도 같은 비율로 줄여야 폭이 정확히 맞는다 */
            const k = C.grid.w / widest;
            titleSize = Math.floor(C.titleSize * k);
            titleTrack = C.track * k;
            ctx.font = `700 ${titleSize}px ${C.font}`;
          }
          SH = t03Shift(big.length, C.titleSize, C.lineH); // 시트에서 두 줄로 적은 경우만 값이 생긴다
        } else {
          big = t03TitleLines(ctx, rawTitle, C.grid.w, C.track);
          SH = t03Shift(big.length, C.titleSize, C.lineH);
          if (C.titleStep) {
            SH = { step: C.titleStep, extra: Math.max(0, big.length - 1) * C.titleStep };
            gridKeep = true;
          }
        }
        big.forEach((l, i) =>
          trk(ctx, l, cx, C.titleY2 + C.lineH / 2 + i * SH.step, titleTrack, "center"),
        );

        /* 썸네일(th03)만 날짜를 안 그린다. 피드(t03)·상세(nvMain03)는 그대로 */
        if (!C.dateOff) {
          ctx.fillStyle = th.t03Date || th.pillBg || th.accent;
          ctx.font = `400 ${C.dateSize}px ${C.font}`;
          trk(ctx, range03(state.d1, state.d2), cx, C.dateY + SH.extra + C.dateH / 2, C.track, "center");
        }
        ctx.textBaseline = "alphabetic";
        /* 피드: 상자를 내리되, 다음 장(옵션면)의 카드 묶음 아래 끝보다 더 내려가지는
           않게 한다 (요청 2026-11-24). 넘겨 볼 때 두 장의 아래 여백이 같아야 한다.
             옵션면 아래 끝  optBox03: 320 + 944 + 테두리 24 = 1288
             사진 상자       554 + 764 = 1318  → 30 넘는다 → 높이를 30 줄인다(칸마다 15)
           한 줄일 때(450 + 764 = 1214)는 넘지 않으므로 안 건드린다. */
        let grid = gridKeep
          ? { ...C.grid, y: C.grid.y + SH.extra }
          : t03Grid(C.grid, SH.extra);
        if (gridKeep && SH.extra) {
          const over = grid.y + grid.h - nvfOptBottom(th);
          if (over > 0) grid = { ...grid, h: grid.h - over, ch: grid.ch - over / 2 };
        }
        nvfGrid(ctx, grid, th);
      }

      /* 섹션 헤딩 (option info. / color info.) */
      function nvfHead(ctx, W, y, kind, th, onDark) {
        const O0 = NVF.opt;
        const O = state.tpl === "03" ? { ...O0, ...O0.head03 } : O0;
        if (onDark === undefined) onDark = nvOnDark(kind);
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const C = nvCfg();
        /* 상세(nvOption/nvColor)와 같은 잉크 규칙을 쓴다.
           여기만 accent 로 고정돼 있어서 03 피드 제목이 t03Ink 를 안 따랐다. */
        const inkKey = kind === "color" ? C.colorInkKey : C.optInkKey;
        const headInk =
          (inkKey && th[inkKey]) || (onDark ? "#ffffff" : th.accent);
        ctx.fillStyle = (C.eyebrowInkKey && th[C.eyebrowInkKey]) || headInk;
        /* 상세와 같은 템플릿별 글꼴을 쓴다.
           여기만 Playfair 로 고정돼 있어서 02·03 피드가 01 글꼴로 나왔다. */
        ctx.font = `400 ${O.eyebrow}px ${C.eyeFont}`;
        const eyebrow =
          kind === "color"
            ? C.colorEyebrow || "Color info."
            : O.eyebrowText || "option info.";
        ctx.fillText(eyebrow, W / 2, y + O.eyebrowLH / 2);
        ctx.fillStyle = headInk;
        ctx.font = `${C.headWeight || 600} ${O.heading}px ${C.headFont}`;
        /* 피드에는 그림자가 없다 (.fig feed_02 / feed_04) */
        ctx.fillText(nvTitle(kind), W / 2, y + O.eyebrowLH + O.headGap + O.headingLH / 2);
        ctx.textBaseline = "alphabetic";
      }

      /* 피드 옵션 카드 (960×468) */
      function nvfCard(ctx, r, x, top, th, CW, CH, idx) {
        const O = NVF.opt;
        const CSF = nvCard5();
        CW = CW || O.listW; CH = CH || O.cardH;
        ctx.fillStyle = "#fff"; ctx.fillRect(x, top, CW, CH);
        /* 이미지·텍스트 위치는 템플릿마다 다르다 (.fig 실측).
           예전엔 NVF.opt 하나(01 기준)를 셋이 공유해서 02·03 이 어긋났다. */
        const fImgX = x + (CSF.fImgDX ?? O.imgX);
        const fImgY = top + (CSF.fImgDY ?? O.imgY);
        const fImgW = CSF.fImgW || O.imgW;
        const imgH2 = CSF.fImgH || CH - O.imgY * 2;
        ctx.fillStyle = "#f8f8f8";
        ctx.fillRect(fImgX, fImgY, fImgW, imgH2);
        if (r.thumb) drawThumbCover(ctx, r.thumb, fImgX, fImgY, fImgW, imgH2);
        if (typeof drawCardChips === "function")
          drawCardChips(ctx, r, fImgX, fImgY, fImgW, imgH2, 1.3);

        const ix = x + (CSF.fOptDX ?? O.optX);
        const IW = CSF.fOptW || CW - O.optX - 38;
        const badgeOn = CSF.badgeText ? true : !!badgeLabel(r);
        // 내용 측정
        _mc.font = `600 ${O.nameSize}px Pretendard`;
        const lns = [];
        for (const para of String(rowName(r)).split(/\r?\n/)) {
          const t = para.trim();
          if (t) lns.push(...wrapText(_mc, t, nvCard5().fTxtW, -0.8));
        }
        const attrs = cardAttrs(r);
        const fLabW = CSF.fVlLabelW || O.vlLabelW;
        const fColGap = CSF.fVlColGap ?? O.vlColGap;
        const fValW = CSF.fVlValW || O.vlValW;
        const rowHs = attrs.map((a) => {
          _mc.font = `400 ${O.vlSize}px Pretendard`;
          const vl = wrapText(_mc, String(a.value || ""), vlSlot(a, fLabW, fColGap, fValW).w, -0.48);
          return Math.max(O.vlRowH, vl.length * O.vlRowH);
        });
        const vlH = rowHs.length
          ? rowHs.reduce((a, b) => a + b, 0) + (rowHs.length - 1) * O.vlRowGap
          : 0;
        const txtH = lns.length * O.nameLineH + (vlH ? O.txtGap + vlH : 0);
        const boxTopH = CSF.discOnImg ? txtH : Math.max(txtH, O.discD);
        const nameWrapH = (badgeOn ? O.badgeH + O.nameGap : 0) + boxTopH;
        const priceH = O.priceRowH * 2 + O.priceGap;
        const infoH = nameWrapH + O.optGap + priceH;
        /* .fig 고정 배치 (예전엔 중앙정렬이라 가격줄이 글자 길이에 따라 떠다녔다) */
        const iy = top + (CSF.fTextDY ?? Math.max(8, (CH - infoH) / 2));

        ctx.textAlign = "left"; ctx.textBaseline = "middle";
        let ny = iy;
        if (badgeOn) {
          if (CSF.badgeText) {
            /* .fig 03 피드: 200×60 각진 사각 + 흰 Afacad Flux 30px */
            const bt = CSF.badgeText(idx || 0);
            ctx.fillStyle = th[CSF.badgeBgKey] || th.accent;
            ctx.fillRect(ix, ny, CSF.fBadgeW, CSF.fBadgeH);
            ctx.fillStyle = "#ffffff";
            ctx.font = `600 ${CSF.fBadgeSize}px 'Afacad Flux', Pretendard`;
            trk(ctx, bt, ix + CSF.fBadgeW / 2, ny + CSF.fBadgeH / 2, -2, "center");
            ny += CSF.fBadgeH + (CSF.fBadgeGap ?? O.nameGap);
          } else {
            const bt = badgeLabel(r);
            ctx.font = `600 ${O.badgeSize}px Pretendard`;
            const bw = Math.max(188, trkWidth(ctx, bt, -0.4) + 32);
            ctx.strokeStyle = th.badgeBorder || th.accent;
            ctx.lineWidth = 2;
            roundRect(ctx, ix, ny, bw, O.badgeH, O.badgeH / 2);
            ctx.stroke();
            ctx.fillStyle = th.accent;
            trk(ctx, bt, ix + bw / 2, ny + O.badgeH / 2, -0.4, "center");
            ny += O.badgeH + O.nameGap;
          }
        }
        // box-top: 좌 제품명블록 ┄ 우 할인원
        const btY = ny;
        const tY = btY + (boxTopH - txtH) / 2;
        ctx.fillStyle = "#333333";
        ctx.font = `600 ${O.nameSize}px Pretendard`;
        lns.forEach((l, i) =>
          trk(ctx, l, ix, tY + O.nameLineH / 2 + i * O.nameLineH, -0.8, "left"),
        );
        let vy = tY + lns.length * O.nameLineH + O.txtGap;
        attrs.forEach((a, i) => {
          const sl = vlSlot(a, fLabW, fColGap, fValW);
          if (sl.label) {
            ctx.font = `700 ${O.vlSize}px Pretendard`;
            ctx.fillStyle = "#666666";
            trk(ctx, a.label, ix, vy + O.vlRowH / 2, -0.48, "left");
          }
          ctx.fillStyle = "#888888";
          ctx.font = `400 ${O.vlSize}px Pretendard`;
          _mc.font = `400 ${O.vlSize}px Pretendard`;
          const vl = wrapText(_mc, String(a.value || ""), sl.w, -0.48);
          vl.forEach((t, k) =>
            trk(ctx, t, ix + sl.dx, vy + O.vlRowH / 2 + k * O.vlRowH, -0.48, "left"),
          );
          vy += rowHs[i] + O.vlRowGap;
        });
        /* 가격줄 — .fig node 80:897 option_price-wrap
           [할인율 108×108 사각] gap24 [혜택가 Bold40 #333] gap20 [정상가 Regular28 #666 취소선]
           상세 카드와 같은 구조다. 예전엔 여기만 옛 방식(원 + 정상가/혜택가 라벨)이 남아 있었다. */
        const d = disc(r.normal, r.sale);
        const flat = flatPrice(r); // 정상가 = 혜택가 → 한 줄만, 배지 없음
        const CS = nvCard5();
        const G0 = nvG();
        const py = top + (CSF.fPriceDY ?? (iy - top) + nameWrapH + O.optGap);

        if (CS.style === "labels") {
          /* ── 01 피드: 할인 원 오른쪽 위 + 정상가/혜택가 2줄 ── */
          if (!flat) {
            /* 상세와 같다 — discOnImg 면 이미지 칸 좌·상에 얹는다 (2026-11-23) */
            const DI = CS.discOnImg;
            const fD = (DI && CS.fDiscD) || O.discD; // 01 은 125
            const dcx = DI ? fImgX + DI.fdx + fD / 2 : ix + IW - fD / 2;
            const dcy = DI ? fImgY + DI.fdy + fD / 2 : btY + fD / 2;
            ctx.fillStyle = th.accent;
            ctx.beginPath(); ctx.arc(dcx, dcy, fD / 2, 0, 7); ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.font = `700 ${(DI && CS.fDiscSize) || O.discSize}px GmarketSans, Pretendard`;
            ctx.textAlign = "center";
            trk(ctx, d != null ? d + "%" : "—", dcx, dcy, -0.5, "center");
          }
          const pcy = py + O.priceRowH / 2;
          ctx.textAlign = "left";
          if (!flat) {
            ctx.fillStyle = "#666666";
            ctx.font = `600 ${O.normalSize}px Pretendard`;
            trk(ctx, G0.normalLabel || "정상가", ix, pcy, -0.56, "left");
            ctx.font = `400 ${O.normalSize}px Pretendard`;
            const npT = won(r.normal);
            trk(ctx, npT, ix + IW, pcy, -0.56, "right");
            const npW = trkWidth(ctx, npT, -0.56);
            ctx.strokeStyle = "#666666"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(ix + IW - npW, pcy); ctx.lineTo(ix + IW, pcy); ctx.stroke();
          }
          const pcy2 = flat ? pcy : py + O.priceRowH + O.priceGap + O.priceRowH / 2;
          ctx.fillStyle = "#333333";
          ctx.font = `600 ${O.saleSize}px Pretendard`;
          if (!flat) trk(ctx, G0.saleLabel || "혜택가", ix, pcy2, -0.8, "left");
          ctx.font = `700 ${O.saleSize}px Pretendard`;
          trk(ctx, won(r.sale), ix + IW, pcy2, -0.8, "right");
        } else {
          /* ── 02 · 03 피드 (.fig 80:897) ── */
          const pcy = py + O.discD / 2;
          if (!flat) {
            /* 상세(nvCard)와 같은 값을 읽는다 — 예전에는 02 모양(연한 사각 + 진한 글자)이
               박혀 있어서 03 피드도 02 처럼 나왔다 (신고 2026-11-26).
                 02  연한 배경 · 각진 사각 · accent 글자 · 혜택가 #333 · 정상가 #666
                 03  t03Badge 배경 · 둥근 사각(fDiscR) · 흰 글자 · 혜택가 t03Ink · 정상가 #999 */
            ctx.fillStyle = th[CS.discBgKey] || th.colorBgLight || th.sectionBg || "#f0f3dd";
            if (CS.fDiscR) roundRect(ctx, ix, py, O.discD, O.discD, CS.fDiscR), ctx.fill();
            else ctx.fillRect(ix, py, O.discD, O.discD);
            ctx.fillStyle = CS.discInk || th.discInk || th.accent;
            ctx.font = `700 ${O.discSize}px GmarketSans, Pretendard`;
            ctx.textAlign = "center";
            trk(ctx, d != null ? d + "%" : "—", ix + O.discD / 2, pcy, -0.72, "center");
          }
          /* 상세와 같은 규칙 — 한 줄 / 넘치면 두 줄 (nvInlinePrices) */
          nvInlinePrices(ctx, r, ix, py, flat, nvPriceSpec(true, IW), {
            sale: th[CS.saleInk] || CS.saleInk || "#333333",
            normal: CS.normalInk || "#666666",
          });
        }
        ctx.textBaseline = "alphabetic";
      }

      /* 피드 컬러 슬라이드 */
      function nvfColor(ctx, W, H, th) {
        const K = NVF.color;
        const onDark = nvOnDark("color");
        const ink =
          (nvCfg().colorInkKey && th[nvCfg().colorInkKey]) ||
          (onDark ? "#ffffff" : th.accent);
        ctx.fillStyle = nvColorBg(th) || "#b9ca7d";
        ctx.fillRect(0, 0, W, H);
        nvfHead(ctx, W, K.txtY, "color", th, onDark);
        // 줄별 색상명
        const rows = colorLines()
          .map((l) => ({ label: l.label, list: pickedColors(l.key) }))
          .filter((r) => r.list.length);
        let ly = K.txtY + K.eyebrowLH + K.headGap + K.headingLH + K.txtGap;
        ctx.textBaseline = "middle";
        for (const r of rows) {
          const names = r.list.map((c) => c.label).join(" · "); // 옵션 카드와 같은 표기 (2026-11-23)
          ctx.font = `700 ${K.listSize}px Pretendard`;
          const lw = r.label ? ctx.measureText(r.label).width : 0;
          ctx.font = `400 ${K.listSize}px Pretendard`;
          const nw = ctx.measureText(names).width;
          const gap = r.label ? K.listLabelGap : 0;
          let lx = W / 2 - (lw + gap + nw) / 2;
          ctx.textAlign = "left";
          /* 상세와 같은 규칙 — 키즈/성인 줄은 제목과 다른 색 (.fig t03ChipLabel) */
          ctx.fillStyle = (nvCfg().listInkKey && th[nvCfg().listInkKey]) || ink;
          if (r.label) {
            ctx.font = `700 ${K.listSize}px Pretendard`;
            ctx.fillText(r.label, lx, ly + K.listLineH / 2);
          }
          ctx.font = `400 ${K.listSize}px Pretendard`;
          ctx.fillText(names, lx + lw + gap, ly + K.listLineH / 2);
          ly += K.listLineH + K.listGap;
        }
        // 칩 — 상세와 같은 규칙
        const ratio = nvColorRatio();
        const mode = nvColorGridMode(rows);
        const shared = mode === "shared";
        const S = NVF_COLOR_SHARED;
        const labelH = shared ? S.labelH : K.chipLabelH;
        const labelGap = shared ? S.labelGap : 0;
        const labelSize = shared ? S.labelSize : K.chipLabelSize;
        const chipGap = shared ? S.chipGap : K.chipGap;
        const rowGap = nvColorRowGap(shared ? S.rowGap : K.rowGap);
        let grid = shared ? nvTwoCol(nvChipUnion(rows)) : rows.map((r) => r.list);
        /* 색 줄이 하나뿐인 제품군(누볼라 욕실화 성인 · 키즈 등)은 칩이 한 줄로만 놓여
           아래 절반이 비었다 (요청 2026-11-24).
             4개 이상이면 두 줄로 나눈다 — 4 → 2+2 · 5 → 3+2 · 6 → 3+3 (윗줄이 많다)
             3개 이하면 한 줄 그대로
             어느 쪽이든 칩 최대 폭을 148 → singleMaxW 로 키운다
           ⚠ 줄이 둘 이상인 제품군(누볼라 패밀리 키즈/성인)은 안 건드린다 — 줄 구성은
             시트가 정한다(2026-08-14 메모). 여기서 나누는 건 "한 줄을 보기 좋게 접는 것"뿐이다.
           ⚠ 피드만이다. 상세는 높이가 내용에 맞춰 줄어서 빈 자리가 없다.
           실제 크기는 아래 "남는 세로에 맞추기"에서 한 번 더 걸러진다(두 줄이면 보통 여기서 정해진다). */
        const single = !shared && rows.length === 1;
        let Kfit = K;
        if (single) {
          const list = rows[0].list;
          if (list.length >= 4) {
            const first = Math.ceil(list.length / 2);
            grid = [list.slice(0, first), list.slice(first)];
          }
          Kfit = { ...K, chipMaxW: K.singleMaxW || K.chipMaxW };
        }
        const R = Math.max(1, grid.length);
        let chipW = shared
          ? S.chipW
          : nvChipFit(Kfit, ratio, Math.max(1, ...grid.map((r) => r.length)), K.rowW).chipW;
        let imgH = chipW / ratio;
        /* ⚠ 피드는 1350 고정이라 상세 값을 그대로 키우면 넘친다
             (5색 3행 → 박스 끝 y 1491, 141px 초과 · 2026-08-18).
           남는 세로에 맞춰 사진 높이를 줄인다. 이름칸·행간격은 그대로 둔다. */
        const NVF_BOTTOM = 40;
        /* 색 줄이 하나일 때는 칩을 색 이름 줄 바로 아래(singleGap)에서 시작한다
           (요청 2026-11-24 — 이름 줄과 칩 사이가 158 이나 비어 있었다).
           원래 시작점 optY + optPadTop = 506 은 이름이 두 줄일 때에 맞춘 값이다.
           위로 당긴 만큼 세로 여유가 생겨 칩이 그만큼 더 커진다. */
        const chipTop = single
          ? ly + (K.singleGap ?? 80)
          : K.optY + K.optPadTop;
        const availH = shared
          ? H - K.optY - NVF_BOTTOM - S.boxPad * 2
          : H - chipTop - NVF_BOTTOM;
        const maxImgH = (availH - (R - 1) * rowGap - R * labelH) / R;
        if (maxImgH > 20 && imgH > maxImgH) {
          imgH = maxImgH;
          chipW = imgH * ratio;
        }
        const chipH = imgH + labelGap + labelH;
        const optH = R * chipH + (R - 1) * rowGap;
        /* 흰 컨테이너 — 상세와 같이 제품 사진이 배경에 묻히지 않게 (2026-08-18) */
        let ry = chipTop;
        if (shared) {
          ctx.fillStyle = S.boxFill;
          ctx.fillRect(S.boxX, K.optY, S.boxW, optH + S.boxPad * 2);
          ry = K.optY + S.boxPad;
        }
        for (const r of grid) {
          const rw = r.length * chipW + (r.length - 1) * chipGap;
          let rx = W / 2 - rw / 2;
          for (const c of r) {
            if (c.img)
              drawRatioFit(ctx, c.img, rx, ry, chipW, imgH,
                (c.img.width || 1) / (c.img.height || 1));
            ctx.fillStyle = nvChipLabel(th);
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.font = `400 ${labelSize}px Pretendard`;
            trk(ctx, c.label, rx + chipW / 2, ry + imgH + labelGap + labelH / 2, -0.6, "center");
            rx += chipW + chipGap;
          }
          ry += chipH + rowGap;
        }
        ctx.textBaseline = "alphabetic";
      }

      /* 누볼라 썸네일 */
      function nvThumb(ctx, th) {
        const W = 1080, H = NVF.thumbH;
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
        // 01 썸네일은 하단 바 없음 / 02 는 카피 바 있음 / 03 은 그리드
        nvfHero(ctx, W, H, th, nvCfg().main === "grad", "thumb");
      }

      /* 누볼라 피드 슬라이드 구성: [히어로, 옵션…, 사이즈?, 컬러?] */
      /* 피드 슬라이드도 상세와 같은 순서를 따른다 (2026-08-28 요청).
         한 섹션이 여러 장이 될 수 있어서(옵션·이벤트) 묶음 단위로 이어 붙인다.
         ⚠ 사이즈 안내는 상세에 없는 섹션이라 옵션 묶음 바로 뒤에 붙인다. */
      function nvFeedGroupsOf(key) {
        if (key === "main") return [{ t: "hero" }];
        if (key === "option") {
          const out = [];
          const per = 2;
          /* ⚠ base 를 안 실어 보내서 장마다 OPTION 1·2 로 돌아갔다
               (2026-09-04 신고). 전체 목록에서 몇 번째인지 같이 넘긴다. */
          for (let i = 0; i < state.rows.length; i += per)
            out.push({ t: "opt", rows: state.rows.slice(i, i + per), base: i });
          if (state.sizeInfoOn && nvSizeInfoImg()) out.push({ t: "size" });
          return out;
        }
        if (key === "scent")
          return typeof scentFeedCount === "function" && scentFeedCount()
            ? [{ t: "scent" }]
            : [];
        if (key === "color") return hasColors() ? [{ t: "color" }] : [];
        if (key === "event")
          return typeof evFeedGroups === "function" &&
            typeof evOn === "function" && evOn()
            ? evFeedGroups().map((g) => ({ t: "event", evs: g }))
            : [];
        if (key === "try")
          return typeof tryFeedGroups === "function" &&
            typeof tryOn === "function" && tryOn()
            ? tryFeedGroups().map((g) => ({ t: "try", evs: g }))
            : [];
        return [];
      }
      function nvFeedPlan() {
        const plan = [];
        for (const k of nvSecOrder()) plan.push(...nvFeedGroupsOf(k));
        return plan;
      }
      function nvFeedCount() { return nvFeedPlan().length; }

      /* 피드 옵션면에서 카드(또는 그 테두리·흰 상자)가 시작하는 y.
         사이즈 안내면이 같은 높이에서 시작하도록 여기서 한 번만 정한다.
           01  O.listY 309          카드가 바로 놓인다
           02  optBox.y 330         흰 컨테이너
           03  optBox03.y − 테두리  카드 둘레의 띠(fFrameW 24)까지 포함 → 296 */
      function nvfOptTop(th) {
        if (!nvCfg().optDark) return NVF.opt.listY;
        const B = state.tpl === "03" ? NVF.optBox03 : NVF.optBox;
        if (B.bg !== null) return B.y;
        const CS = nvCard5();
        const fw = CS.frameKey && th[CS.frameKey] ? CS.fFrameW || CS.frameW || 0 : 0;
        return B.y + B.pad - fw;
      }
      /* 피드 옵션면에서 카드 묶음(테두리·흰 상자 포함)이 끝나는 y — 카드 2장 기준.
           01  listY + 카드 468×2 + 간격 20           = 1265
           02  optBox.y + h                            = 1290
           03  optBox03.y + h + 테두리                 = 1288 */
      function nvfOptBottom(th) {
        const O = NVF.opt;
        if (!nvCfg().optDark) return O.listY + O.cardH * 2 + O.listGap;
        const B = state.tpl === "03" ? NVF.optBox03 : NVF.optBox;
        if (B.bg !== null) return B.y + B.h;
        const CS = nvCard5();
        const fw = CS.frameKey && th[CS.frameKey] ? CS.fFrameW || CS.frameW || 0 : 0;
        return B.y + B.pad + B.cardH * 2 + B.gap + fw;
      }
      /* 같은 이유로 좌우도 맞춘다. 01·02 는 60~1020 으로 원래 같았고,
         03 만 카드 둘레 띠가 56~1024 라 사이즈 상자(60~1020)보다 4 씩 넓었다. */
      function nvfOptSpan(th) {
        const S = NVF.size;
        if (!nvCfg().optDark) return { x: NVF.opt.listX, w: NVF.opt.listW };
        const B = state.tpl === "03" ? NVF.optBox03 : NVF.optBox;
        if (B.bg !== null) return { x: B.x, w: B.w };
        const CS = nvCard5();
        const fw = CS.frameKey && th[CS.frameKey] ? CS.fFrameW || CS.frameW || 0 : 0;
        return { x: B.x + B.pad - fw, w: B.cardW + fw * 2 };
      }
      function nvFeedSlide(ctx, idx, th) {
        const W = 1080, H = NVF.feedH;
        const p = nvFeedPlan()[idx];
        if (!p) return;
        if (p.t === "hero") { nvfHero(ctx, W, H, th, true); return; }
        if (p.t === "color") { nvfColor(ctx, W, H, th); return; }
        if (p.t === "event") { evFeedSlide(ctx, p.evs, th); return; }
        if (p.t === "scent") { scentFeedSlide(ctx, th); return; }
        if (p.t === "try") { tryFeedSlide(ctx, p.evs, th); return; }
        ctx.fillStyle = nvOptBg(th) || "#f0f3dd";
        ctx.fillRect(0, 0, W, H);
        const O = NVF.opt, S = NVF.size;
        if (p.t === "opt") {
          nvfHead(ctx, W, state.tpl === "03" ? O.head03.headY : O.headY, "option", th);
          if (nvCfg().optDark) {
            // 02·03: 진한 배경 위에 흰 컨테이너, 그 안에 카드
            const B = state.tpl === "03" ? NVF.optBox03 : NVF.optBox;
            /* 흰 컨테이너 높이는 카드 수를 따라간다 (요청 2026-10-12).
               .fig 값(960)은 카드 2장 기준이라, 마지막 장에 카드가 하나만
               남으면 아래쪽이 통째로 흰 여백으로 남았다.
               2장일 때는 pad20 + 460 + gap20 + 460 = 960 으로 전과 같다.
               03 은 컨테이너가 투명이라 칠하지 않는다. */
            const bh =
              B.pad + p.rows.length * B.cardH + (p.rows.length - 1) * B.gap;
            if (B.bg !== null) { ctx.fillStyle = "#ffffff"; ctx.fillRect(B.x, B.y, B.w, bh); }
            const CSD2 = nvCard5();
            let y = B.y + B.pad;
            p.rows.forEach((r, i) => {
              if (CSD2.frameKey && th[CSD2.frameKey]) {
                const fw = CSD2.fFrameW || CSD2.frameW;
                ctx.fillStyle = th[CSD2.frameKey];
                ctx.fillRect(B.x + B.pad - fw, y - fw, B.cardW + fw * 2, B.cardH + fw * 2);
              }
              nvfCard(ctx, r, B.x + B.pad, y, th, B.cardW, B.cardH, (p.base || 0) + i);
              if (CSD2.divKey && th[CSD2.divKey] && i < p.rows.length - 1) {
                ctx.fillStyle = th[CSD2.divKey];
                ctx.fillRect(B.x + B.pad, y + B.cardH, B.cardW, CSD2.divFeedW || CSD2.divW);
              }
              y += B.cardH + B.gap;
            });
          } else {
            let y = O.listY;
            p.rows.forEach((r, i) => {
              nvfCard(ctx, r, O.listX, y, th, undefined, undefined, (p.base || 0) + i);
              y += O.cardH + O.listGap;
            });
          }
          /* 카드가 한 장뿐인 옵션면은 아래가 반쯤 빈다 → 맨 아래에 로고를 넣는다
             (요청 2026-11-23). 구형(뱀부) 피드에만 있던 처리를 전 제품군으로 옮겼다.
               01      히어로의 날짜 바와 같은 accent 띠(0,1250,W×100) + 흰 로고
               02·03   진한 배경 위에 로고만 (y 1270). 03 핑크처럼 배경이 밝은
                       테마는 섹션 제목과 같은 잉크색을 쓴다.
             위치·크기는 구형 값 그대로다 (폭 200 · 높이 32). */
          if (p.rows.length === 1) {
            if (nvCfg().optDark) {
              const C = nvCfg();
              const ink = (C.optInkKey && th[C.optInkKey]) || "#ffffff";
              drawLogo(ctx, W / 2 - 100, 1270, 200, 32, ink);
            } else {
              ctx.fillStyle = th.accent;
              ctx.fillRect(0, 1250, W, 100);
              drawLogo(ctx, W / 2 - 100, 1300, 200, 32);
            }
          }
          return;
        }
        // 사이즈 안내
        /* 제목과 흰 상자의 시작 높이를 옵션면과 똑같이 맞춘다 (신고 2026-11-23).
           옵션면 다음 장이 사이즈 안내라 넘겨 볼 때 두 장이 어긋나 보였다.
                 제목 y          상자(카드) 위
             01  118 = 118       309 ≠ 330   ← 21 낮았다
             02  118 = 118       330 = 330
             03  100 ≠ 118       296 ≠ 330   ← 제목 18 · 상자 34 낮았다
           S.headY · boxY(.fig Frame6 @330)는 더 안 쓴다 — 옵션면 값에서 가져온다. */
        nvfHead(ctx, W, state.tpl === "03" ? O.head03.headY : O.headY, "option", th);
        /* 템플릿 03 — 흰 상자에 가격 카드와 같은 테두리 띠를 두른다 (요청 2026-11-24).
           색·굵기는 카드와 같은 값이다: th[frameKey] · fFrameW 24.
           ⚠ 상자 바깥 폭은 그대로다(56~1024, 옵션면 카드 묶음과 같다). 띠는 안쪽으로
             들어간다 → 흰 면과 사진이 좌우 24 씩 좁아진다(968 → 920, 옵션 카드 폭과 같다).
             세로는 띠만큼 위아래로 24 씩 늘어난다. 시작 높이는 옵션면과 같은 296 그대로.
           01·02 는 카드에 테두리가 없으므로 fw = 0 — 전과 완전히 같다. */
        const _CS = nvCard5();
        const fw =
          _CS.frameKey && th[_CS.frameKey] ? _CS.fFrameW || _CS.frameW || 0 : 0;
        const outY = nvfOptTop(th);
        const { x: outX, w: outW } = nvfOptSpan(th);
        const boxX = outX + fw, boxW = outW - fw * 2, boxY = outY + fw;
        const sImg = nvSizeInfoImg();
        /* 피드는 캔버스 높이가 1350 으로 고정이라 상세처럼 무한정 늘릴 수 없다.
           ① 사진이 S.imgH 보다 낮으면 → 그 높이만큼만 쓰고 흰 박스도 같이 줄인다
           ② 더 높으면 → 들어갈 수 있는 만큼 안에 맞춰 넣는다 (가로가 좁아질 뿐 안 잘린다)
           요청 2026-10-12. 예전엔 둘 다 cover 라서 위아래가 잘렸다. */
        const gapBelow = S.ntY - (S.imgY + S.imgH); // 사진 ↔ 알림 바
        const botPad = S.boxH - (S.ntY + S.ntH); // 알림 바 ↔ 박스 아래
        const imgH = Math.min(S.imgH, sizeInfoNatH(sImg, boxW, S.imgH));
        const ntY = state.notice ? S.imgY + imgH + gapBelow : 0;
        const boxH = state.notice
          ? ntY + S.ntH + botPad
          : S.imgY + imgH + S.imgY;
        if (fw) {
          ctx.fillStyle = th[_CS.frameKey];
          ctx.fillRect(outX, outY, outW, boxH + fw * 2);
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(boxX, boxY, boxW, boxH);
        if (sImg)
          clipRect(ctx, boxX, boxY + S.imgY, boxW, imgH, () =>
            drawRatioFit(ctx, sImg, boxX, boxY + S.imgY, boxW, imgH,
              (sImg.naturalWidth || sImg.width) /
                (sImg.naturalHeight || sImg.height)),
          );
        if (state.notice) {
          const nx = boxX + (boxW - S.ntW) / 2, ny = boxY + ntY;
          ctx.fillStyle = nvNoticeBg(th);
          ctx.fillRect(nx, ny, S.ntW, S.ntH);
          ctx.fillStyle = th.accent;
          ctx.font = `400 ${S.ntSize}px Pretendard`;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          trk(ctx, state.notice, W / 2, ny + S.ntH / 2, -0.64, "center");
          ctx.textBaseline = "alphabetic";
        }
      }

      /* ── 누볼라 상세페이지 전체 ── */
      /* 섹션 하나 = 높이 함수 + 그리기 함수.
         순서는 26-section-order 가 정한다(드래그로 바뀐다).
         높이 합계는 순서와 무관하므로 캔버스 길이는 안 변한다.
         ⚠ nvMain 은 y 인자가 없다(항상 0 에 그린다) → translate 로 옮긴다.
           나머지도 같은 방식으로 통일해서, 섹션이 어디로 가든 계산이 같다. */
      const NV_SECTIONS = {
        main: {
          h: () => NV.MAIN_H,
          draw: (ctx, W, th) => nvMain(ctx, W, th),
        },
        option: {
          h: () => nvOptionH(),
          draw: (ctx, W, th) => nvOption(ctx, W, 0, th),
        },
        scent: {
          h: () => nvScentH(),
          draw: (ctx, W, th) =>
            typeof scentSection === "function" && scentSection(ctx, W, 0, th),
        },
        color: {
          h: () => nvColorH(),
          draw: (ctx, W, th) => hasColors() && nvColor(ctx, W, 0, th),
        },
        event: {
          h: () => nvEventH(),
          draw: (ctx, W, th) =>
            typeof evSection === "function" && evSection(ctx, W, 0, th),
        },
        /* 써볼래요 이벤트 — 인스타 피드 전용이라 상세 높이는 늘 0 이다 */
        try: {
          h: () => 0,
          draw: () => {},
          feedOnly: true,
        },
      };
      function nvSecOrder() {
        const keys = Object.keys(NV_SECTIONS);
        const saved =
          typeof secOrder === "function" ? secOrder() : keys;
        const out = saved.filter((k) => keys.includes(k));
        for (const k of keys) if (!out.includes(k)) out.push(k);
        return out;
      }
      function nvDetail(ctx, W, th) {
        const H = nvCanvasH();
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = th.colorBgLight || "#ffffff";
        ctx.fillRect(0, 0, W, H);
        let y = 0;
        for (const k of nvSecOrder()) {
          const S = NV_SECTIONS[k];
          if (!S) continue;
          const sh = S.h() || 0;
          if (sh <= 0) continue;
          ctx.save();
          ctx.translate(0, y);
          S.draw(ctx, W, th);
          ctx.restore();
          y += sh;
        }
      }
