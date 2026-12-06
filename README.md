# 비밀번호 스튜디오 · Password Studio

사이트마다 다른 비밀번호 규칙에 맞춰 비밀번호를 만들어 주는 **100% 클라이언트 사이드** 웹 도구입니다.

- 사이트: **https://ydnhayla.github.io/pw-studio/**
- 영어: https://ydnhayla.github.io/pw-studio/en/

## 무엇을 하나요

| 기능 | 내용 |
| --- | --- |
| 무작위 비밀번호 | 길이 8~64자, 대문자·소문자·숫자·특수문자 선택, 각 유형 최소 1자 보장 |
| 특수문자 제한 | 전체 32종 / 은행·공공기관형 `!@#$%^&*` / 자주 쓰는 16종 / 직접 입력 |
| 혼동 문자 제외 | `0 O o 1 I l \|` 제거 |
| 프리셋 | 은행·공공기관, 영문+숫자만, 16자 제한, 혼동 문자 제외, 관리자용 20자 |
| 패스프레이즈 | 짧은 단어 3~8개, 구분자·대문자·숫자·기호 옵션 |
| 발음형 암호 | 자음+모음 음절 3~8개, 전화로 불러 주기 쉬운 형태 |
| 강도 표시 | 엔트로피(비트)와 오프라인 공격 기준 예상 해독 시간 |
| 조건 확인 | 선택한 규칙을 실제 생성 결과가 충족하는지 항목별 표시 |
| 복사 | 결과별 원클릭 복사, 5개 일괄 복사 |

가이드 3편(안전한 비밀번호 기준 / 사이트별 특수문자 오류 해결법 / 패스키·비밀번호 관리자 활용 팁)과
FAQ 9문항, 한국어·영어 페이지를 포함합니다.

## 보안·개인정보 원칙

- 모든 난수는 브라우저 내장 `crypto.getRandomValues()`로만 생성합니다. `Math.random()`은 쓰지 않습니다.
- 거부 샘플링으로 모듈로 편향을 제거하고, 필수 문자를 먼저 배치한 뒤 암호학적 난수로 섞습니다.
- 비밀번호와 설정은 **서버로 전송·저장되지 않습니다.** 이 사이트에는 입력을 받는 API가 없습니다.
- 쿠키·localStorage·분석 도구를 사용하지 않습니다. 새로 고치면 결과가 사라집니다.
- 회원가입·로그인·문의 폼·결제·제휴 링크가 없습니다.

자세한 내용은 [개인정보처리방침](https://ydnhayla.github.io/pw-studio/privacy.html)을 참고하세요.

## 구성

```
index.html, en/index.html          생성기 (한국어 / 영어)
guide/*.html, en/guide/*.html      보안 가이드 3편 + 목록
about.html, privacy.html           소개 / 개인정보처리방침 (양언어)
404.html                           404 페이지
assets/css/style.css               스타일 (직접 작성)
assets/js/app.js                   생성 엔진 (직접 작성)
assets/img/                        파비콘·OG 이미지 (직접 제작)
sitemap.xml, robots.txt            검색엔진용
```

빌드 도구 없이 정적 파일만으로 동작합니다. 생성 원본은 워크스페이스 `work/pw-src/`에 있습니다
(`python3 build.py`로 재생성, `python3 test_site.py`로 headless 검증).

## 저작권

모든 문구, 표, FAQ, SVG 아이콘, 로고, OG 이미지는 이 사이트를 위해 직접 작성·제작했습니다.
외부 글·이미지·스크린샷·오픈소스 코드를 복사하지 않았습니다.
사실 관계는 NIST SP 800-63B 등 공개 표준과 각 서비스의 공개 안내를 참고했으며, 문장은 새로 썼습니다.

## English

A password generator that matches each site's rules: 8–64 characters, selectable character classes,
restricted symbol sets for Korean banking and government sites, ambiguous-character exclusion,
word passphrases and pronounceable passwords, entropy-based strength, and one-click copy.
Everything is generated in the browser with `crypto.getRandomValues()`; nothing is sent to a server,
and the site uses no cookies, localStorage or analytics.
