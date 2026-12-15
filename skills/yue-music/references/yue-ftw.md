# FTW v2 (`yue-ftw`) — 커뮤니티 확장 모델

사용자가 FTW v2나 `yue-ftw`를 골랐을 때만 읽는다. 여기 없는 것은 모두 `yue-mlx`와 같다. [공통 규칙](common-rules.md)과 단계 스킬을 엔진 이름만 바꿔 그대로 쓴다.

확인 시점은 2026-12-16이다. Road Music 쪽 정본은 `docs/yue-mlx.md#ftw`이며, 내용이 다르면 그 문서와 실행 버전의 `yue:capabilities`가 우선한다.

## 무엇인가

- Ruach Studio가 공식 YuE2-3B를 28층에서 38층으로 키워 추가 학습한 [YuE2-RS-FTW-4.6B v2](https://huggingface.co/goldhub/YuE2-RS-FTW-4.6B_v2)다. **공식 m-a-p 모델이 아니다.** "공식 YuE2 모델", "YuE2 새 버전"이라고 소개하지 않는다.
- 프롬프트 형식·토크나이저·구간 태그·ABC 방언은 YuE2와 같다(제작사 `INTEGRATION.md`). 그래서 YuE2 공식 입력 규칙과 `officialGuide` 점검을 그대로 적용한다.
- 보고서의 "공식 근거" 열에서 아래 내용은 `FTW 제작사 권장(…)`이라고 쓴다. YuE2 "공식"이 아니다.

## 쓸 수 있는지 확인

CLI 버전 번호로 판단하지 않는다. `roadmusic yue:capabilities --json '{"engine":"yue-ftw"}'`(로컬)로 확인한다.

| 결과 | 처리 |
| --- | --- |
| `ok:true`, `platformMatches:true` | 이 CLI가 지원한다. 설치 여부는 생성 준비 단계의 `engines:list`로 따로 본다 |
| `ok:false`(엔진 값 거부) | 이 CLI는 아직 지원하지 않는다. 아래 **미지원일 때**를 따른다 |

**미지원일 때:**

1. 지원하지 않는다는 사실을 모드 줄 바로 다음에 알린다.
2. `cli:update:check`를 실행한다. 새 CLI가 있으면 안내하고, 이미 최신이면 "공개된 최신 CLI에도 아직 없다"고 말한다. 조회에 실패했으면 확인하지 못했다고 적는다.
3. 가사와 style 초안은 엔진과 무관하므로 요청받은 만큼 준다. 요청 JSON은 `yue-ftw` 그대로 두고 `song:prepare` 점검은 `미실행(CLI 미지원)`으로 적는다. 가사 정리만 보려고 `engine`을 `yue-mlx`로 바꾼 참고 사본을 점검해도 되지만, `yue-ftw` 점검이 아니라고 밝힌다.
4. 마지막에 "생성할까요?" 대신 **지원하는 CLI를 기다릴지, `yue-mlx`로 만들지**를 묻는다. 말없이 바꾸지 않는다.

- 설치하려면 `yue-mlx`가 먼저 있어야 하고 내려받는 양이 크다. 설치는 사용자가 요청했을 때만 Road Music `docs/yue-mlx.md#ftw` 절차로 한다.
- 같은 길이라도 `yue-mlx`보다 느리고 메모리를 더 쓴다. 측정값은 Road Music 문서를 인용하고, 한 곡의 측정이라고 밝힌다.
- 어느 쪽 음질이 더 낫다고 쓰지 않는다. 비교를 원하면 같은 가사·style·seed로 엔진만 바꿔 각각 만들고 직접 듣게 한다.

## 한국어 주의 (보고에 반드시 적는다)

제작사의 지원 언어 목록(영어·러시아어·우크라이나어·중국어·일본어·프랑스어·이탈리아어·그리스어·포르투갈어)에 **한국어가 없다.** 공개된 학습 어휘에서도 `Korean`은 109,250곡 중 63곡이다(`dictionary/FTW-VOCABULARY.md`). 바탕인 YuE2-3B의 한국어 능력이 얼마나 남았는지는 확인된 자료가 없다.

- 한국어 곡을 `yue-ftw`로 요청받으면 이 사실을 검토안에 한 줄로 알리고, 요청한 엔진은 그대로 유지한다.
- 완성 뒤 전곡 무유도 전사를 하고, 발음은 청취로 확인해야 한다고 적는다. 듣지 않았으면 `미청취`다.

## style 작성 (제작사 권장)

기본 배열과 긍정형 원칙은 [`yue-style-engineer`](../../yue-style-engineer/SKILL.md)와 같다. 아래를 더한다.

- **짧게 쓴다:** 공백을 뺀 200자 안팎을 목표로 하고 400자를 넘기지 않는다. 긴 style은 편곡을 흐린다고 제작사는 설명한다.
- **흔한 단어를 쓴다:** 꾸민 표현보다 학습에 많이 나온 말이 잘 통한다. `electric guitar`(2,814곡)·`strings`(990)·`female voice`(411)는 있고, `felt piano`·`gayageum`·`synth pad`는 사전에 없다. 사전에 없다는 것은 FTW 추가 학습에서 보지 못했다는 뜻이며, 바탕 모델이 모른다는 증거는 아니다. 사용자가 원한 악기를 이 이유로 빼지 않는다.
- **감정 단어 2~4개와 조:** `melancholic, yearning, A minor`처럼 악기 뒤, BPM 앞에 둔다. 조는 사용자가 정했거나 AI가 정할 범위일 때만 쓰고, ABC를 함께 주면 `K:`와 같게 한다.
- **연주곡:** style 맨 앞에 `Instrumental`을 쓰고 `instrumental:true`를 켠다. CLI가 뒤에 붙이는 `no vocals…` 목록은 Road Music이 넣는 것이라고 밝힌다. `parts.strict`는 긴 부정문 목록을 더 붙여 제작사가 권하는 길이를 넘기므로 기본으로 켜지 않는다. "드럼은 절대 없이"라고 해도 원하는 악기만 긍정형으로 쓰고, strict는 선택지로 알린다.
- **부정 문구:** 제작사 블라인드 청취에서 `avoid`(11건)·`without`(10건) 문구는 원치 않는 소리를 한 번도 막지 못했고, `no`는 10건 중 4건만 깨끗했다(문구 없는 style은 10건 중 2건). 긍정형으로 쓰는 이유로 인용할 수 있다.

예: `Korean, emotional ballad, female vocal, piano, cello, strings, melancholic, yearning, A minor, 72 BPM`

## 샘플링: 기본값 유지, 제작사 값은 실험

Road Music의 `yue-ftw` 기본값은 공식 YuE2 기본값과 같다. 제작사는 다른 값을 권하지만 **Road Music에서 그대로 재현되지 않으므로** 기본으로 쓰지 않는다. 사용자가 실험을 원할 때만 아래 묶음을 쓰고 `실험(FTW 제작사 권장값 일부)`이라고 적는다.

```json
"advanced": { "cfgScale": 1.6, "abcTemperature": 0.98, "abcTopP": 0.95, "abcTopK": 50, "abcMinTokens": 200, "abcMaxTokens": 6144, "temperature": 0.92, "repetitionPenalty": 1.3, "penaltyWindow": 100, "minTokens": 750, "maxTokens": 12000 }
```

- **30초보다 짧은 곡에는 `minTokens`를 뺀다.** 750은 30초 전에 끝나지 못하게 하는 값이다.
- **"제작사 추천 설정으로 해줘"라는 요청:** 실험을 요청한 것으로 보고 이 묶음을 넣는다. 그대로 재현할 수 없으므로, 넣은 값과 아래의 재현되지 않는 세 가지를 보고 첫머리에 나눠 적는다.
- **재현되지 않는 것:** ① 음악 2.4·가사 1.6으로 나눈 CFG, ② 소리 단계의 솔버와 스텝(문서는 multistep 48, 2026-12-15의 Ruach Studio 2.2.0부터는 Heun 64가 기본), ③ 전용 디코더(256 chain, RS x3). `cfgScale` 1.6은 제작사 엔진이 값을 생략했을 때 쓰는 단일 CFG 값이다.
- **`odeSteps`는 기본값 32로 둔다:** Road Music의 MLX 실행은 솔버가 midpoint로 고정돼 있다. 솔버가 다르면 스텝 수의 뜻도 달라지므로 제작사의 48이나 64만 옮기지 않는다.
- **비용:** CFG를 켜면 계산 갈래가 둘로 늘어 시간과 메모리를 더 쓴다. 메모리 초과로 멈추면 설정을 조용히 낮추지 말고 보고한다.
- 한 묶음을 시험하는 것이므로 "한 번에 한 요소만" 규칙의 예외다. 비교할 때는 같은 seed의 기본값 곡을 함께 둔다. 좋아졌다는 판단은 청취로만 한다.

## LoRA를 섞지 않는다

YuE2-3B로 학습한 LoRA는 층 번호로 붙는다. `yue-ftw`는 중간에 새 층이 끼어 번호가 밀렸기 때문에 **엉뚱한 층에 적용되는데도 오류가 나지 않는다**(제작사 `INTEGRATION.md`, 설치된 MLX 코드로 확인). `yue-ftw` 요청에 `runtime.loraPath`를 넣지 않는다. 사용자가 LoRA를 지정했으면 이 문제를 알리고 초안은 LoRA 없이 만든다. 그다음 무엇으로 학습했는지 확인하고, YuE2-3B용이면 LoRA 없이 `yue-ftw`로 갈지, LoRA를 쓸 수 있는 `yue-mlx`로 갈지 묻는다. `yue-mlx`를 고르면 `runtime.precision`을 `bf16`으로 함께 바꿔야 한다([CLI 연결](road-music-cli.md)의 `runtime` 행).

## 라이선스

- 가중치는 **CC BY-NC-SA 4.0**이다. YuE2-3B의 CC BY-NC 4.0과 다르다.
- 제작사 모델 카드는 **개인** 음악가·창작자가 만든 곡의 공개·판매·라이선스를 허용한다. **회사·단체**의 상업 이용에는 제작사와 m-a-p 양쪽의 허락이 필요하다(v1 카드 Commercial use 절). LoRA로 만든 곡에는 이 개인 허락도 적용되지 않으므로, 개인이라도 공개·판매 전에 따로 허락을 받아야 한다.
- 공개·수익화 점검은 [`yue-release`](../../yue-release/SKILL.md)에서 하고, 실행일의 모델 카드를 다시 확인하게 한다.

## 출처

- 제작사: [모델 카드 v2](https://huggingface.co/goldhub/YuE2-RS-FTW-4.6B_v2), 같은 저장소의 `INFERENCE.md`·`INTEGRATION.md`·`dictionary/FTW-VOCABULARY.md`, [v1 카드](https://huggingface.co/goldhub/YuE2-RS-FTW-4.6B), [Ruach Studio 가이드](https://github.com/igrbible/Ruach_Studio/blob/main/docs/GUIDE.md)
- Road Music: `docs/yue-mlx.md#ftw`, `docs/yue-prompt-guide.md`
