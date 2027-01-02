# dsh-soe-decision-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 오프라인 읽기 전용 로컬 플러그인

## 개요

`dsh-soe-decision-check`는 국유기업·공공기관 사무국 및 감사 담당자를 위한 DeepSeek Harness 「삼중일대(三重一大)」 의사결정 대장 점검 플러그인입니다. JSON 또는 YAML 의사결정 대장을 읽어 기본 8개 규칙(`SD-001`–`SD-008`)으로 안건 내용과 근거, 사전 검토일과 회의 심의일의 선후 관계, 결의 및 표결 기록, 헤더 기관 정보, 안건 번호 고유성을 점검해 행·열 단위 차이 목록과 구조화 JSON을 출력합니다.

![dsh-soe-decision-check 도구 결과 카드](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **문서 성격 및 점검 경계 안내**: 본 규칙은 중판발〔2010〕17호(법률·행정법규가 아닌 당내 정책 문서)에 근거한 원칙 도출(`derived-from-principle`)이며 모든 8개 규칙의 심각도 상한은 `warn`/`info`(`error` 없음)입니다. 금액 기준이나 대상 목록을 하드코딩하지 않으며(`SD-006`은 기본 빈 값으로 `skipped` 처리), 대장 기록 존재 여부만 점검합니다.

## 빠른 시작

1. 플러그인을 설치합니다.

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

2. 프로파일에서 활성화합니다(기본 규칙 `rules/soe-decision-check.yaml` 사용).

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
```

3. 설치를 확인하고 기본 샘플을 실행합니다.

```sh
dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

샘플(`samples/quickstart/input/SD-001-unsafe.json`)은 `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` 및 `skipped: 1`(미설정 `SD-006`)을 반환합니다.

![dsh-soe-decision-check 빠른 시작 결과](docs/assets/quickstart.png)

제거 명령: `dsh plugin --profile <name> remove dsh-soe-decision-check`.

## 핵심 기능

- **3단계 절차 기록 점검**: 회의 전(안건/근거 `SD-001`, 사전 검토일 `SD-002`), 심의 순서(`consultedAt <= meetingAt` `SD-003`), 결의 기록(결의 결론 `SD-004`, 표결 결과 `SD-005`)을 점검합니다.
- **헤더·분류·번호 정합성**: 헤더 기관 및 의사결정 기구(`SD-007`), `matterNo` 고유성(`SD-008`), 기관별 분류 목록(`SD-006`, 기본 `skipped`)을 검사합니다.
- **Fail-closed 및 명시적 건너뜀**: 입력 누락·파싱 실패·잘못된 규칙 경로 시 즉시 오류를 반환하며, 미설정/누락 열 규칙은 사유와 함께 `skipped`에 기록합니다.
- **규칙과 코드 분리**: 8개 규칙은 `rules/soe-decision-check.yaml`에, 인용 검증 기록은 `rules/evidence/`에 보관됩니다.

## 동작 방식

![dsh-soe-decision-check 흐름도](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check`는 원본 파일과 열 이름을 유지한 채 메모리에서 대장을 정규화하고 인용 및 심각도 상한을 검증하여 Markdown 보고서와 `reportJson`을 출력합니다.

## 명령어, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구 1개만 등록합니다(슬래시 명령·CLI 하위 명령·Web 라우트 없음):

| 도구명 | 매개변수 | 설명 |
|---|---|---|
| `soe_decision_check` | `file` / `material`(택1), `rulesFile`(선택), `only`(선택) | 「삼중일대」 의사결정 대장 절차 기록 점검 및 차이 목록/JSON 반환 |

## 구성

`cordis.yml`에서 5개 구성 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)를 재정의할 수 있습니다.

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: 기관 시행세칙 제12조 기준
```

전체 옵션과 규칙별 매개변수(`conditionValues`, `values`, `fields`) 및 8개 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한사항

- **완전 오프라인·읽기 전용**: `network: false`, `writes: []`, `external: []`로 외부 통신이나 파일 쓰기를 하지 않습니다.
- **금액 기준·범위 미하드코딩**: 기업 시행세칙에 따라 `SD-006`의 `values`로 직접 설정합니다.
- **정족수·찬성 비율 미계산**: `SD-005`는 표결 결과 기재 여부만 확인합니다.
- **월클락 날짜 비교**: 시간대 변환 없이 입력 날짜 문자열을 직접 비교합니다.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 패키지 관리자 | `pnpm@11.28.5` |
| 런타임 | 크로스플랫폼 순수 ESM, `native` 및 `ptc` 모드 지원 |

## 확장 및 고급 사용법

- **기관별 분류 목록 활성화**: `rules/soe-decision-check.yaml`을 복사해 `SD-006`의 `values`를 채우고 `rulesFile`로 지정하세요.
- **사전 검토 표기어 맞춤 설정**: 대장의 사용자 지정 표기어를 `SD-002`의 `conditionValues`에 추가하세요.

## FAQ

**샘플 실행 시 `SD-006`이 `skipped`로 나오는 이유는 무엇인가요?**
분류 기준은 기관마다 다르므로 `SD-006`의 `values`가 기본 비어 있으며 미설정 시 명시적으로 `skipped`에 기록됩니다.

**같은 안건이 여러 회의에 상정되면 `SD-008` 중복 경고가 나나요?**
동일 번호를 재사용하면 중복으로 감지됩니다. 회의 회차를 포함해 단일 대장 내 `matterNo`가 고유하도록 구성하세요.

**사전 검토일과 회의일이 같은 날이면 `SD-003`에 걸리나요?**
아니요. 검토일이 회의일보다 늦은 경우에만 트리거됩니다.

## 생태계 및 상호운용성

`dsh-soe-decision-check`는 `tools` 서비스만 주입해 `soe_decision_check` 단일 도구를 등록합니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
pnpm run build
```

[Apache License 2.0](LICENSE) 라이선스로 배포됩니다.
