# 운영 가이드

GitHub Pages: Settings → Pages → Deploy from a branch → main / (root).

정책 변경 시 calculators/transport/policy.json과 안내 문구를 함께 검토하고 `node tests/transport.test.mjs` 실행. 정책별로 다른 계산식은 logic.mjs에 반영. 비밀정보 및 개인정보는 커밋 금지. 실제 배포 및 모바일 확인 후 블로그에 연결.

## v1.1

공통 마스코트 이미지, 메타/OG, canonical, sitemap, 결과 복사 및 공유, 자동 테스트 추가. GitHub Pages 브랜치 배포와 테스트는 별도 작업이므로 실패 시 배포가 자동으로 차단되지는 않음. GA4 및 검색 등록은 별도 계정 인증 필요. 계산 입력값을 분석 서비스에 전송하지 않음.

## v1.2 GA4

측정 ID G-329TV8DKJS. 분석 허용 후에만 Google 태그 로드. 자동 page_view 대신 canonical URL 및 referrer origin 기반 수동 page_view. 계산기 이벤트에는 calculator_id만 포함하며 blog_click에는 link_target만 포함. 입력값이나 결과는 전달하지 않는다. GA4 관리 화면에서 향상된 측정 기능 끄기(중복/추가 수집 방지), Google Signals 및 광고 개인 최적화 해제, 데이터 보관 기간(권장 2개월) 확인, Google 데이터 공유 옵션 점검. 개인정보 및 분석 안내는 실제 운영자 정보, 국외 이전 조건, 보유 기간 및 권리행사 방법에 맞춰 운영자가 검토·보완해야 한다. 실제 GA4 실시간 보고서 및 동의/철회 동작은 배포 후 브라우저에서 확인. 자동 테스트는 개인정보 파라미터 제한 및 계산 로직을 검사하며 네트워크 전송 자체는 검증하지 않는다.

## v1.2.1

교통비 계산기 자녀 수를 숫자 직접 입력(1~99명)으로 변경. 잘못된 입력은 결과 및 공유를 비활성화. GA4 태그 전역 gtag와 Arguments 기반 큐로 수정, 명시적인 ?ga_debug=1 접속에서만 debug_mode 활성화 및 태그 로드 상태 표시. 태그 로드 성공은 실제 이벤트 수신 성공을 보장하지 않음. 분석 동의가 있어야만 태그 로드. 실시간 보고서 또는 DebugView에서 검증.

## v1.3

기존 Blogger 건티슈 계산기(https://sw0627.blogspot.com/p/blog-page_25.html)의 2026-11-25 리뷰 가격과 사용량을 presets.json에 보존. 원본 Blogger 수정 없음. 새 도구 URL https://parrot83.github.io/eojjeoda-tools/calculators/baby/dry-tissue/. 공통 계산 모듈 assets/js/unit-price.mjs: 구매수량과 사용량의 단위를 맞춰 장당/개당/g당 및 기간 소비비용 계산. 월은 30일, 연은 360일 가정. 배송비 포함, 묶음 구매액 별도. 입력값 1~99명, 제품 최대 10개. 새로운 도구는 GA 허용 목록과 sitemap 및 홈페이지 카테고리에 등록. GA4 사용자 정의 측정기준 calculator_id를 이벤트 범위로 설정할 수 있음. 직접 입력값은 전송하지 않음. 정책 도구는 별도 유지. 테스트: node tests/unit-price.test.mjs. 브랜치 배포는 테스트와 병렬 실행이므로 테스트 실패 시 운영자가 즉시 수정하거나 되돌려야 함.

## v1.4 기저귀

https://parrot83.github.io/eojjeoda-tools/calculators/baby/diaper/ 신규. 공통 unit-price.mjs를 재사용하는 낮·밤 분리/통합 A·B 비교. 네이버 실구매 6팩×48매 150,880원, 카카오 4팩 105,000원(48매/팩 가정 명시). 낮 7장 밤 1장은 하루 8장 분배 예시. 배송비 기본 0원, 할인 후 상품가격 입력. 월 30일 연 360일. 계산기 ID diaper. GitHub Pages는 비상업 정보 제공 목적이며 구매 링크는 블로그에서 관리. 테스트 node tests/diaper.test.mjs. 기존 Blogger 및 계산기 로직은 수정하지 않음.

## v1.5 육아휴직 급여

https://parrot83.github.io/eojjeoda-tools/calculators/welfare/parental-leave/ 신규. 2026-11-30 확인 고용보험법 시행령 제95조 및 제95조의3 기준의 2027 예상값. policy.json과 화면 안내 및 테스트를 법령 변경 시 함께 업데이트. 동일 자녀, 완전한 월 기준, 특례 공통 기간 상한 6개월 및 더 짧은 부모 기간 적용. 13~18개월 연장 자격 별도 확인. 순차 사용은 월차 기준 표시(입금 달력 아님). 실제 신청 및 자격, 일할·단기·감액은 미지원. GA4 parental_leave, 입력 금액 미전송.

## v1.6 월세 세액공제

https://parrot83.github.io/eojjeoda-tools/calculators/finance/rent-tax-credit/ 신규. 2026-11-30 상임위 수정안 비교용이며 미확정. 현행 1000만원 / 정부안 1200만원 / 수정안 1400만원. 2027-01-01 이후 지급분 적용 예정, 청년 17% 우대 ~2029. 일반 근로자 1인용; 주소 다른 배우자 합산, 사업자, 일할, 지방소득세 미반영. 본회의·공포 후 policy.json, 본문 상태·조건 및 테스트 갱신. GA4 rent_tax_credit; 입력값 미전송. 테스트 node tests/rent-tax-credit.test.mjs.

## v1.7 GA4 / SEO

Root and project use analytics.mjs?v=1.7 and common.css?v=1.7, one measurement ID, shared prior consent key and new host-only analytics cookie prefix eojjeoda_v17 at path /. Existing analytics identity may reset once. Consent is required; equal choices, no tag before permission, allowlisted events, retry, cross-tab consent updates. Debug shows queued-to-tag count, not server acceptance. GA4 custom event dimensions: calculator_id, page_id, entry_source, link_target. entry_source describes each page's referring context, not unique user or session acquisition; direct_or_unknown includes missing referrers. Optional fixed blog campaign: ?utm_source=naver&utm_medium=blog&utm_campaign=eojjeoda_tools. Never send raw UTM values or calculation inputs. GA4 enhanced measurement should remain off, check live filters and DebugView. Root sitemap index references the project sitemap; no duplicate manual URL list. After adding/removing a calculator run node scripts/sitemap.mjs --write before committing (CI checks exact match). Branch Pages deployment remains parallel to CI. Existing ownership files must remain. Root navigation and shared asset version must be updated if adding calculators or changing common version. 

## v1.8 salary

https://parrot83.github.io/eojjeoda-tools/calculators/finance/salary/ 신규. 확인 2026-12-01. 2026/2027 12개월 동일 지급 비교, 연금 상하한 반기 구분, 2027 하반기 및 건강보험 상하한 가정, 고용보험 0.9%/1% 미확정 시나리오. 소득세는 2026 현행 연간 간이 모델(공식 간이세액표 조회가 아님) 또는 월 소득세 직접 입력. 정책 업데이트 시 policy.json, logic, 설명 및 테스트 함께 검토. GA4 salary, 쿠키 접두사 및 동의 상태 기존 유지. 전체 공통 자산 v1.8, sitemap CI 검증. 인증 파일 변경 없음.

### v1.8.1 salary correction

Separate eligible child counts for annual simplified tax model. Statutory transition: 2026 age 9+, 2027 age 10+, not the 2026 monthly withholding table's 8–20 years. User verifies eligibility. No shared asset or root changes.

## v1.9 scholarship

New https://parrot83.github.io/eojjeoda-tools/calculators/welfare/scholarship/; 2026/2027 equivalent brackets, announced 2027 semester caps, independent group selection, same tuition and eligibility across years, separate semester tuition/other grants. No income eligibility assessment; 2027 won thresholds pending, second semester same-conditions assumption. Regional national university additional grant and type II not calculated. GA4 scholarship, same consent/cookies, no input data transmitted. Update policy and tests after official changes. Shared asset version 1.9, root index references project sitemap.

## v1.10 우리아이자립펀드

2026-12-02 정부안 및 상임위 의결안 기준 미확정 시뮬레이터. policy.json에 출생 기준과 구간별 매칭, 자료 링크 저장. 2027년 하반기 출시 목표, 첫해 소급 미반영; 연초/연말 납입, 고정수익률, 최대 연수는 출생연도+19-시작연도, 18세 가입 경계는 보수적으로 제외. 정부지원 없는 임의가입 가정은 가입 확정 아님. GA4 child_fund, 입력값 미전송. 신규 페이지 사이트맵 검증 및 root 링크 갱신. 

## v1.11 아동수당 비교

2026-12-02 기준 2025~2027년 출생월 모델. 현행(단가 유지 가정), 9월 정부안(2027-07 출생), 소위 보도 시나리오(2027-01 출생, 금액은 정부안 가정) 분리. 수정안 전문/최종 공포 미확인. 2027 정기급여 권리액 및 생애 출생지원금·24개월·156개월 합계; 현금/바우처 합계, 소급 정산/입금시기/어린이집 보육료 별도 비용 제외. 기존 출생아 종전 유지. GA4 child_allowance, 개인 입력값 미전송. 정책 확정 후 policy.json·logic·안내·tests 갱신. 

## v1.12 어린이집 보육료

https://parrot83.github.io/eojjeoda-tools/calculators/welfare/childcare-fee/ 신규. 2026-12-03 예산 통과 보도 기준 6% 예상, 2026 부모보육료 584000/515000/426000. 실제 월령과 반 분리, 동일 조건 자녀 수 및 기간 환산, 부모급여 현금 차액 max(0, 기준액-보육료), 보육료와 현금 합계 중복 방지. 2027 단가·부모급여 제도 미확정 부분은 가정, 3~5세 급식비 및 일할 제외. policy.json/logic/화면/테스트 동시 갱신. GA4 childcare_fee 입력값 미전송, 공통 자산 v1.12, 기존 CI SEO 단계에서 신규 계산 테스트 및 구문 검사 실행. 블로그 작성 시 실제 외부 계산기가 필요한지 확인하고 기존 저장소/가이드/테스트/Pages 배포를 확인한 후 실제 링크를 본문에 제공. 채팅 내 위젯은 웹 계산기 배포를 대신하지 않음.

## v1.13 양도소득세 비교

https://parrot83.github.io/eojjeoda-tools/calculators/finance/capital-gains-tax/ 신규. 2026-12-03 의안 2223414 대안 주요 내용 및 본회의 통과 보도, 정부 제출안 적용일(2027-01-01) 기준 시뮬레이션. 최종 의결문 부칙 및 공포 전문 미확인; 확정 신고용 아님. 거주 개인 단독명의 일반 1세대 1주택 비과세 요건 충족 및 정상거래, 보유/거주 2년 이상, 해당 연도 다른 양도 없음으로 한정. 동일 거래조건 2026/2027 비교, 12억 비과세 안분, 3년 이상 장특공제 보유/거주 각 4% 최대 40%, 기본공제 250만/2500만(10년 거주 및 30억 이하), 기본세율 및 지방세. 2028~29, 다주택, 특례, 공동명의 제외. 최종 법률 공포 시 policy/logic/본문/tests 재검증. GA4 capital_gains_tax, 입력값 미전송, 공통 자산 v1.13, 기존 CI SEO 단계에 테스트/구문 검사 추가. 신규 도구 배포 후 블로그 사례표 직후 링크 삽입. 기존 도구 로직과 인증 파일 변경 없음.

## v1.14 우리 집 순자산

https://parrot83.github.io/eojjeoda-tools/calculators/finance/net-worth/ 신규. 2026-12-03 공표, 자산·부채 2026-03-31 기준. 공식 발표 요약 및 복수 발표 인용 보도, PDF/XLSX 직접 열람 미확인. 전국 평균 49799만원/중앙값 24260만원, 연령별 평균 총자산-평균 부채로 순자산 산술 계산. 3억 미만 56.4%, 10억 이상 12.7%, 중간 30.9%는 차감. 구간 비중만 표시, 임의 백분위/상위 1% 금액/연령별 순위 미산출. 가구 단위, 임차 보증금 자산/임대 보증금 부채, 음수 순자산 지원. data.json에 출처·검증 수준 보존, 원본 확보 또는 다음 공표 시 데이터/문구/테스트 갱신. GA4 net_worth, 입력값 미전송, 공통 자산 v1.14, CI SEO 단계에 신규 테스트 및 구문 검사, sitemap 갱신. 기존 계산기 로직·인증 파일 유지.

## v1.15 청년미래적금

https://parrot83.github.io/eojjeoda-tools/calculators/finance/youth-future-savings/ 신규. 2026-12-04 확인, 12.3 금융위 확정예산 원문 2027 일반 6% 소득요건 폐지, 우대 15%, 지방 중소기업 25%, 기존 가입자 소급 2027 1분기 추진. 세부 자격·재심사·비과세·소급 지급일 미확정. 2026 기여금 미지급/6/12 및 2027 6/15/25 비교, 36개월 동일 납입 1천~50만원, 본인 단리 36~1개월, 기여금 이자 기본 제외 또는 5%·1개월 후 입금 가정 35~0개월, 비과세/15.4% 가정. 누적 인정 납입액×양의 기여율 차이, 만기액 중복 합산 금지. 소급분 이자·개별 가입심사·중도해지 제외. policy.json/logic/UI/tests 함께 갱신. GA4 youth_future_savings, 입력값 미전송, 동의 상태 유지, 공통 자산 v1.15, SEO CI 테스트 추가. 기존 로직 및 인증 파일 유지.

## v1.16 주담대 갈아타기 계산기

https://parrot83.github.io/eojjeoda-tools/calculators/finance/mortgage-refinance/ 신규. 원리금균등/원금균등, 기존 잔액과 신규 만기, 실제 중도상환수수료·기타 본인 부담 비용 직접 입력, 동일 비교시점 잔액/누적 이자/순절감액과 최초·지속 비용 회수월. 0~20% 연 명목금리/1~600개월, 1~1,000,000만원 잔액, 0~100억원 각 비용, 선택적 단일 금리 변경 월/증감폭. 일할·거치·추가 상환·세금·기회비용·은행 심사 제외. GA4 mortgage_refinance, 입력/결과 미전송, 기존 동의/쿠키 유지. 공통 자산 v1.16 참조 갱신, 기존 숫자 입력 모듈 불변. SEO CI에서 신규 로직 테스트/구문 검사. 실제 검토 승인 및 GitHub Pages 확인 전 블로그에 링크 금지.

## v1.17 실손보험 유지 vs 전환 비교

https://parrot83.github.io/eojjeoda-tools/calculators/finance/insurance-compare/ 신규. 2026-12-13 기준 금융위 88173·86831 안내. 2013년 3월 이전 재가입 조건 없는 초기 계약 중 제도 요건 충족 전환자 3년 50% 할인, 대상기간 2026.11.23~2027.5.22. 할인 기본 해제, 할인 전 견적 입력, 선택 1~36개월. 첫 달 기존 가상 인상률 및 2년 차부터 12개월 간격 유지/전환 각각 갱신률(-50~100%, 소수 3자리), 갱신·할인 보험료 원 단위 반올림. 연 의료비 본인부담 직접 입력, 매년 동일 및 월 균등 배분(연 합계 보존), 1·3·5년 총부담 및 최초 동률 이하·엄격 절감·5년 말까지 지속 절감·역전월. 보험금 지급액, 가입·할인 자격, 실제 인상률 예측 없음. 실손 외 보험료, 시간가치, 환급·기타 비용 제외. GA4 insurance_compare, 입력값 미전송, 동의·쿠키 유지. 공통 자산 v1.17 참조 갱신, 기존 로직·공통 숫자 입력·연말정산 standalone·인증 파일 불변. 신규 SEO CI 로직 테스트·구문 검사. 독립 검수/별도 승인/Pages 검증 이후 블로그 연결.

## v1.18 자동차세·연납 할인 비교

https://parrot83.github.io/eojjeoda-tools/calculators/finance/auto-tax/ 신규. 2026-12-13 확인, 2026·2027 평년, 2027 현행 기준 유지 가정. 지방세법 제127·128·151조, 시행령 제122·125조, 자동차관리법 시행령 제3조. 전년부터 연중 계속 소유한 비영업용 일반 승용차, 표준세율 80/140/200원, 배기량 없는 전기·수소 본세 10만원, 지방교육세 30%. 법정 차령 기산연도·반기, 3년부터 반기별 5% 경감 최대 50%, 전기차 정액 경감 없음. 1/3월 연세액 334/365·275/365 ×5%, 6월 제2기분 ×5%, 9월 제2기분 ×92/184×5%, 법정 월말 기준. 연 본세 10만원 이하 6월 일괄 부과 가능 및 1월 추가 절약 비교. 각 본세·교육세 원 단위 반올림 후 합산, 고지서 절사·개별 조례·감면·취득/양도 일할·체납·카드 혜택 제외. 실제 공지·고지서 확인 안내. GA4 auto_tax 허용 ID만, 입력값 미전송. 공통 자산 v1.18 참조 갱신, 기존 로직/정책/숫자입력/CSS/연말정산/인증 파일 불변. SEO CI에 테스트·구문 검사 추가, sitemap 갱신. 독립 리뷰 및 별도 승인·Pages 검증 뒤 발행 링크 활성화.

## v1.19 근로장려금 반기 지급·정산 비교

2026-12-16 검토 후보. 경로 calculators/welfare/earned-income-credit/. 2026년 귀속 상반기분·2027년 6월 정산 참고 계산. Claude v0.3 독립 검수 통과 산식 logic.mjs 바이트 동결. 법률 산식 근사와 법정 별표11 산정표·홈택스 실제 결정액은 구분; 후자는 전수 대조 미완료. 35% 원 단위 반올림 가정, 15만원 경계 미확정 유지, 환수 예상 유보, 12월과 6월 가구 유형별 별도 상한, 자녀장려금/체납충당/실제 자격 및 환수 방식 제외. 공통 numeric-input.mjs v1, 정수·천단위 쉼표, 빈칸/비정상값 거절, 변경 시 이전 결과 및 복사·공유 무효화. GA4 earned_income_credit ID만 등록; 금액·가구유형·결과 미전송, 기존 동의·쿠키 설정 유지. CSS/analytics 참조 v1.19, 공통 CSS 및 숫자 입력 모듈 바이트 불변. 기존 연말정산 독립 HTML 및 인증 파일 불변. 기존 CI SEO 단계에서 신규 로직·통합 테스트 및 구문 검사 추가. 통합 독립 검수·사용자 별도 배포 승인·실제 Pages 검증 후 블로그 링크 활성화.

## v1.20 주택연금·안심신탁 이주비용 비교 (통합 후보)

2026-12-17 공식 공동발표 PDF 9쪽 확인, 2027-01-01 시행 예정. HF 실제/예상 연금 및 HUG 직접 수익 입력, 예치금 단순 산식, 이주 후 현금흐름과 기회비용 비교액 구분. 대출 이자와 자기자본 기회비용 분리, 세금·원금상환·일회성 비용·자격판정 제외. 4.35%/3.62%는 정부 예시만. 계산기 ID pension_trust_compare, 공유는 canonical 링크만, 결과 복사 명시 클릭, 입력 변경 시 무효화. 분석 동의·기존 쿠키 유지, 입력/결과 미전송. 공통 숫자 입력/CSS/기존 로직·연말정산 standalone·인증 파일 불변. 별도 사용자 배포 승인과 전체 회귀 및 실제 서비스 확인 전 공개 금지.

## v1.21 2027년 경계 문구 정리

2026-12-22 확인. 소득세법(법률 제22151호)과 조세특례제한법(법률 제22152호)이 같은 날 공포되어 2027-01-01 시행. 월세 세액공제(제95조의2, 한도 1,400만원, 청년 17%는 2027~2029년 지급분)와 장기거주 1주택 양도소득 기본공제 2,500만원(제103조제1항 단서, 부칙 제13조)을 확정 표기로 변경. 계산식과 수치는 바꾸지 않음. 우리아이자립펀드는 과세특례만 공포, 정부지원금은 계속 미확정 표기. 연봉은 고용보험 1% 인상안 미공포 유지, 기본공제 소득요건 확대는 안내만 추가. 자동차세와 연봉의 "내년", 주택연금·안심신탁의 "시행 예정"은 해가 바뀌어도 맞는 표현으로 변경. 연말정산은 2026년 지급 월세 1,000만원 한도 유지(부칙 제55조), 근로장려금은 2026년 귀속 유지(부칙 제61조), 국가장학금은 한국장학재단 2027년 경곗값 추가. 연봉 차액 문구의 비교 방향을 계산식(2027−2026)에 맞춤. 테스트 tests/new-year-2027.test.mjs.

공포·고시 후 갱신할 것: 고용보험료율 시행령, 새 간이세액표, 아동수당법, 2027년 보육료 단가, 월세 청년 연령 시행령, 지방세법 연말 개정.
