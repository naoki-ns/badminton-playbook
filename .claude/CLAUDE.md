# Badminton Playbook

バドミントンの練習記録(Good / Bad / Next Action)を日付ごとに残す**公開**リポジトリ。

## 構成

- `logs/<年>/<YYYY-MM-DD>.md` — 練習記録。書式は `templates/practice-log.md`
- `data/logs.json` — `logs/` を集約した JSON。`node scripts/build-index.mjs` で生成し、push 時は GitHub Actions も生成する。手で編集しない
- `.claude/skills/daily-log/` — 練習記録を対話で作るスキル(`/daily-log`)

## 注意事項

- `data/logs.json` は raw.githubusercontent.com 経由で saito-hub.com の「バドミントン」タブがそのまま読む。`## Good` / `## Bad` / `## Next Action` の見出しや箇条書きの書式を崩さない
- 公開リポジトリなので、他人の実名など公開したくない情報は書かない
- 言語は日本語を基本とする

## 表記メモ

- よく使う場所・用語の正しい表記。音声入力の誤変換はこれに直す
  - 妙高市「はねうまアリーナ」(ひらがな。「羽馬」「羽生」は誤り)
