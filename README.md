# 🏸 badminton-playbook

バドミントンの練習で良かったこと・悪かったこと・次にやることを日付ごとに残していくリポジトリ。

記録は [saito-hub.com](https://saito-hub.com/#badminton) の「バドミントン」タブから、日付ごと・Good 集・Bad 集・Next Action 集として見られる。

## ディレクトリ構成

```
badminton-playbook/
├── logs/                # 練習記録 (logs/<年>/<YYYY-MM-DD>.md)
├── templates/           # 練習記録のテンプレート
├── .claude/skills/      # /daily-log スキル
├── data/logs.json       # logs/ を集約した JSON (GitHub Actions が自動生成。手で編集しない)
└── scripts/build-index.mjs  # logs.json を作るスクリプト
```

## 使い方

### Claude Code で書く(おすすめ)

このリポジトリで `/daily-log`(日付省略で今日、`/daily-log 2026-12-01 ○○体育館でゲーム練…` のように内容を添えても OK)を実行すると、前回の Next Action の振り返りと今日の Good / Bad / Next Action を聞き取って記録を作り、確認後に push まで行う。

### 手で書く

1. `templates/practice-log.md` をコピーして `logs/2026/2026-12-01.md` のように保存する
2. `## Good` / `## Bad` / `## Next Action` の下に箇条書きで書く(空のセクションは消してもよい)
3. `main` に push すると GitHub Actions が `data/logs.json` を作り直してコミットする
   - Actions のコミットが入るので、次に書く前に `git pull` しておく

### 書き方のルール

- 日付はファイル名(`YYYY-MM-DD.md`)から取る
- 見出しは `## Good` / `## Bad` / `## Next Action`(`## NA` でも可)。それ以外の見出し(`## メモ` など)はサイトには出ない
- 1 つの `-` が 1 項目。その下にインデントした `-` は項目の補足として一緒に表示される
- 冒頭の `- **場所**:` / `- **相手**:` / `- **調子**:` は任意(書けばサイトに出る)
- 「特に効いた」ものには ⭐ をつけておくと見返しやすい

## logs.json の形式

```json
{
  "generated_at": "2026-12-01T12:00:00.000Z",
  "logs": [
    {
      "date": "2026-12-01",
      "path": "logs/2026/2026-12-01.md",
      "title": "練習記録 2026-12-01",
      "place": "…", "partner": "…", "condition": "🙂",
      "good":        [{ "text": "…", "sub": ["…"] }],
      "bad":         [{ "text": "…", "sub": [] }],
      "next_action": [{ "text": "…", "sub": [] }]
    }
  ]
}
```

`logs` は日付の新しい順。ローカルで作り直すときは `node scripts/build-index.mjs`。
