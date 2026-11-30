# 운영 가이드

GitHub Pages: Settings → Pages → Deploy from a branch → main / (root).

정책 변경 시 calculators/transport/policy.json과 안내 문구를 함께 검토하고 `node tests/transport.test.mjs` 실행. 정책별로 다른 계산식은 logic.mjs에 반영. 비밀정보 및 개인정보는 커밋 금지. 실제 배포 및 모바일 확인 후 블로그에 연결.

## v1.1

공통 마스코트 이미지, 메타/OG, canonical, sitemap, 결과 복사 및 공유, 자동 테스트 추가. GitHub Pages 브랜치 배포와 테스트는 별도 작업이므로 실패 시 배포가 자동으로 차단되지는 않음. GA4 및 검색 등록은 별도 계정 인증 필요. 계산 입력값을 분석 서비스에 전송하지 않음.
