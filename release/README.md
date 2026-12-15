# 릴리스 노트

각 GitHub Release는 `release/YYYY-MM-DD-title.md` 노트와 같은 버전을 사용합니다. 최신 묶음 버전은 루트의 `VERSION`과 `manifest.json`, 그리고 [GitHub Releases](https://github.com/roadkwonai/music-road-music-skills/releases)에서 확인합니다. 스킬을 쓸 때 `yue-skills-update`가 최신 Release를 확인해 알려 줍니다.

| 버전 | 날짜 | 노트 |
| --- | --- | --- |
| 0.1.1 | 2026-12-16 | [FTW v2 안내와 검수 보완](2026-12-16-yue-ftw-v2-0-1-1.md) |
| 0.1.0 | 2026-11-12 | [YuE2 음악 스킬 묶음 0.1.0](2026-11-12-yue2-music-skills-0-1-0.md) |

**버전 정책:** 0.1.1부터 정식 릴리스입니다(2026-12-16 사용자 결정). 새 버전·새 태그·새 노트만 쓰고, 공개한 태그와 Release는 덮어쓰거나 다시 게시하지 않습니다.

2026-11-12에 철회한 옛 v0.1.1·v0.1.2 노트는 지금의 같은 번호와 다른 배포이며, [보관 기록](../docs/release-history/)에서 볼 수 있습니다.

## 새 릴리스 만드는 법

1. `VERSION`, `manifest.json`의 `version`, `check-update.mjs`의 `BUNDLE_VERSION`을 한 단계 올린다.
2. `release/YYYY-MM-DD-title.md` 노트를 새로 하나 쓰고 frontmatter(`version`·`date`·`title`)를 새 버전에 맞춘 뒤 `manifest.json`의 `releaseNotes`가 가리키게 한다.
3. `node --test tests/*.test.cjs`, Road Music이 있으면 `node scripts/verify-examples.mjs --write verification/RESULTS.md`.
4. 커밋 후 태그 `vX.Y.Z`를 push하면 `.github/workflows/release.yml`이 검사·ZIP·SHA256SUMS를 만들고 Latest Release로 게시한다.
