'use strict'
// Road Music CLI 없이 돌아가는 묶음 정적 검사(CI·릴리스 관문).
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')

const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const manifest = JSON.parse(read('manifest.json'))
const skillDirs = fs.readdirSync(path.join(root, 'skills')).filter(name => fs.statSync(path.join(root, 'skills', name)).isDirectory()).sort()

function frontmatter (text) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text)
  assert.ok(match, 'frontmatter 없음')
  return Object.fromEntries(match[1].split('\n').map(line => /^([a-z_-]+):\s*(.*)$/.exec(line)).filter(Boolean).map(m => [m[1], m[2]]))
}

test('manifest·VERSION·스킬 폴더가 일치한다', () => {
  assert.equal(manifest.version, read('VERSION').trim())
  assert.deepEqual(manifest.skills.map(s => s.id).sort(), skillDirs)
  for (const skill of manifest.skills) assert.equal(skill.path, `skills/${skill.id}`)
  assert.ok(fs.existsSync(path.join(root, manifest.releaseNotes)), 'releaseNotes 파일 없음')
})

test('각 스킬의 frontmatter와 Codex 메타데이터가 유효하다', () => {
  for (const name of skillDirs) {
    const fm = frontmatter(read(`skills/${name}/SKILL.md`))
    assert.equal(fm.name, name, `${name}: name 불일치`)
    assert.ok(/^[a-z0-9-]{1,64}$/.test(fm.name), `${name}: name 형식`)
    assert.ok(fm.description && fm.description.length >= 50 && fm.description.length <= 1024, `${name}: description 길이 ${fm.description && fm.description.length}`)
    assert.ok(!/:\s/.test(fm.description), `${name}: description에 ': '가 있으면 YAML 평문 스칼라가 깨진다`)
    const yaml = read(`skills/${name}/agents/openai.yaml`)
    for (const key of ['display_name', 'short_description', 'default_prompt']) assert.match(yaml, new RegExp(`${key}: ".+"`), `${name}: openai.yaml ${key}`)
    assert.match(yaml, new RegExp(`\\$${name}\\b`), `${name}: default_prompt는 $${name}으로 시작`)
  }
})

test('마크다운 상대 링크가 모두 열린다', () => {
  const files = []
  const walk = dir => { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name); if (entry.isDirectory()) { if (!['node_modules', '.git', 'yue-music-workspace', 'dist'].includes(entry.name)) walk(full) } else if (entry.name.endsWith('.md')) files.push(full) } }
  walk(root)
  const broken = []
  for (const file of files) {
    for (const [, target] of fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '').matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
      if (/^[a-z]+:/i.test(target)) continue
      if (!fs.existsSync(path.resolve(path.dirname(file), target))) broken.push(`${path.relative(root, file)} → ${target}`)
    }
  }
  assert.deepEqual(broken, [])
})

test('zsh에서 깨지는 $RM 호출 패턴을 쓰지 않는다', () => {
  for (const name of skillDirs) {
    for (const file of fs.readdirSync(path.join(root, 'skills', name), { recursive: true }).filter(f => String(f).endsWith('.md'))) {
      const text = read(`skills/${name}/${file}`)
      assert.ok(!/\$RM\s|RM="node/.test(text), `${name}/${file}: roadmusic() 함수를 쓴다`)
    }
  }
})

test('예시 요청에 YuE2에 없는 필드가 없고 기대값이 짝을 이룬다', () => {
  const expectations = JSON.parse(read('examples/expectations.json'))
  const files = fs.readdirSync(path.join(root, 'examples')).filter(f => f.endsWith('.json') && f !== 'expectations.json').sort()
  assert.deepEqual(Object.keys(expectations).sort(), files)
  const forbidden = /"(negative_prompt|negativePrompt|phonemes|reference_audio|referenceAudio|variety|weirdness|maxMode|excludeStyles)"/
  for (const file of files) {
    const text = read(`examples/${file}`)
    assert.ok(!forbidden.test(text), `${file}: 금지 필드`)
    const body = JSON.parse(text)
    assert.ok(['yue', 'yue-mlx', 'yue-ftw'].includes(body.engine), `${file}: engine 명시`)
    if (body.engine === 'yue-ftw') assert.ok(!(body.runtime && body.runtime.loraPath), `${file}: YuE2-3B용 LoRA는 yue-ftw에서 엉뚱한 층에 적용된다`)
  }
})

test('업데이트 확인 스크립트가 오프라인에서도 설치 버전을 JSON으로 보고한다', () => {
  const os = require('node:os')
  const { spawnSync } = require('node:child_process')
  const cache = fs.mkdtempSync(path.join(os.tmpdir(), 'yue-update-cache-'))
  try {
    const r = spawnSync('node', [path.join(root, 'skills', 'yue-skills-update', 'scripts', 'check-update.mjs'), '--offline'], { encoding: 'utf8', env: { ...process.env, XDG_CACHE_HOME: cache } })
    assert.equal(r.status, 0, r.stderr)
    const out = JSON.parse(r.stdout.trim())
    assert.equal(out.current, read('VERSION').trim())
    assert.equal(out.status, 'check-failed')
    assert.equal(out.available, false)
  } finally { fs.rmSync(cache, { recursive: true, force: true }) }
})

test('복사본 설치도 버전을 알고 같은 번호의 다른 내용을 찾아낸다', () => {
  const os = require('node:os')
  const crypto = require('node:crypto')
  const { spawnSync } = require('node:child_process')
  const script = read('skills/yue-skills-update/scripts/check-update.mjs')
  assert.equal(/BUNDLE_VERSION = '([^']+)'/.exec(script)[1], read('VERSION').trim(), 'BUNDLE_VERSION과 VERSION 불일치')
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yue-copy-'))
  try {
    fs.cpSync(path.join(root, 'skills'), path.join(tmp, 'skills'), { recursive: true })
    const blobs = {}
    for (const file of fs.readdirSync(path.join(root, 'skills'), { recursive: true }).map(String)) {
      const full = path.join(root, 'skills', file)
      if (!fs.statSync(full).isFile() || file.endsWith('.DS_Store')) continue
      const data = fs.readFileSync(full)
      blobs[`skills/${file}`] = crypto.createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex')
    }
    const cache = path.join(tmp, 'cache', 'music-road-music-skills')
    fs.mkdirSync(cache, { recursive: true })
    const check = (latest, skillBlobs) => {
      fs.writeFileSync(path.join(cache, 'update-check.json'), JSON.stringify({ checkedAt: Date.now(), remote: { latest, tag: `v${latest}`, skillBlobs } }))
      const r = spawnSync('node', [path.join(tmp, 'skills/yue-skills-update/scripts/check-update.mjs')], { encoding: 'utf8', env: { ...process.env, XDG_CACHE_HOME: path.join(tmp, 'cache') } })
      return JSON.parse(r.stdout)
    }
    const version = read('VERSION').trim()
    const same = check(version, blobs)
    assert.equal(same.installMode, 'copy')
    assert.equal(same.status, 'up-to-date')
    assert.equal(check('99.0.0', blobs).status, 'update-available')
    fs.appendFileSync(path.join(tmp, 'skills/yue-music/SKILL.md'), '\n수정')
    const changed = check(version, blobs)
    assert.equal(changed.status, 'same-version-different-content')
    assert.deepEqual(changed.changedSkills, ['yue-music'])
    assert.equal(check(version, undefined).status, 'up-to-date', '이전 형식 캐시도 읽는다')
  } finally { fs.rmSync(tmp, { recursive: true, force: true }) }
})
