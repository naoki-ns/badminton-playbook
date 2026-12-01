---
name: daily-log
description: バドミントンの練習記録(Good / Bad / Next Action)を対話形式で作成し、push してポートフォリオに反映する。「今日のバド」「練習記録」「日報」「Good Bad NA まとめて」など、その日の練習を記録したいときに使う。
disable-model-invocation: false
allowed-tools: Read, Write, Edit, Glob, Grep, AskUserQuestion, Bash(date:*), Bash(node scripts/build-index.mjs), Bash(git status:*), Bash(git pull:*), Bash(git add:*), Bash(git commit:*), Bash(git push:*), Bash(git diff:*), Bash(git log:*)
argument-hint: "[YYYY-MM-DD（省略時は今日）] [練習の内容を自由に書いてもよい]"
---

# バドミントン練習記録の作成

練習の話を聞き取り、`logs/<年>/<YYYY-MM-DD>.md` を作る。書いた内容は push 後に saito-hub.com の「バドミントン」タブ(日付別 / Good集 / Bad集 / NA集)にそのまま出るので、**書式を崩さないこと**が最優先。

## 手順

### 1. 準備

- `git pull` して最新にする(GitHub Actions が `data/logs.json` をコミットしていることがあるため)
- 日付: `$ARGUMENTS` に `YYYY-MM-DD`(`YYYY/MM/DD` も可)があればそれ、なければ `date +%F` の今日
- `templates/practice-log.md` を読む
- 同じ日付のファイルが既にあれば読み、**上書きせず追記・修正する**(何を足すかユーザーに確認)
- 直前の記録(`logs/` 配下で日付が一番近い過去のファイル)を読み、その `## Next Action` を控えておく

### 2. ヒアリング

`$ARGUMENTS` や会話で既に練習内容が語られていれば、それを材料にして **足りないところだけ** 聞く。ゼロから聞く場合は次の 2 回に分ける。

#### 質問1(AskUserQuestion で 1 回にまとめる)

1. **前回の Next Action はできた?** — 直前の記録の Next Action を質問文に並べて聞く(前回がなければこの質問は飛ばす)
   - 選択肢: 「できた」「一部できた」「できなかった」「意識できなかった / 試す機会がなかった」
2. **調子は?**
   - 選択肢: 「😀 すごく良い」「🙂 良い」「😐 普通」「😞 悪い」
3. **練習の形式は?**(場所・相手を Other で書いてもらう)
   - 選択肢: 「基礎打ち・ノック中心」「ゲーム練習中心」「試合・大会」「個人練習」

#### 質問2(自由記述。AskUserQuestion ではなく普通にメッセージで聞く)

「今日の Good / Bad / 次にやりたいことを、思いつくまま書いてください(箇条書きでも文章でも OK)」と聞く。
場所・相手が質問1でわからなければここで一緒に聞く。

### 3. ファイル作成

テンプレートの構造で `logs/<年>/<YYYY-MM-DD>.md` を作る。

```markdown
# 練習記録 YYYY-MM-DD

- **場所**: ○○体育館
- **相手**: ○○さん / サークル練
- **調子**: 🙂

## Good

- 項目(1 行で言い切る)
  - 補足(なぜ良かったか・具体的な場面)

## Bad

- 項目
  - 補足

## Next Action

- 次にやること(行動として書く。「〜を意識する」より「〜を 10 本やる」など具体的に)

## メモ

- サイトに出さない自由メモ(練習メニュー、スコア、前回の NA の振り返りの詳細など)
```

書き方のルール(サイトのパーサ `scripts/build-index.mjs` に合わせる):

- 見出しは必ず `## Good` / `## Bad` / `## Next Action` の 3 つ(綴りを変えない)。空のセクションは見出しごと消してよい
- トップレベルの `- ` が 1 項目、その下の **2 スペースインデント** の `- ` が補足。3 段以上はネストしない
- 1 項目 = 1 つの気づき。長い文章は分割する。ユーザーの言葉をなるべく活かし、勝手に内容を足さない
- 前回の Next Action の結果は、できたなら Good、できなかったなら Bad に「前回の NA『…』→ できた / できなかった」として入れる
- 特に効いた・大事な気づきには ⭐ をつける(ユーザーが強調したものだけ)
- 場所・相手・調子は未記入なら行ごと消す。テンプレートの「😀 / 🙂 / 😐 / 😞」を残さない
- `## メモ` はサイトに出ない。公開したくないこと(他人の名前のフルネームなど)はメモに寄せるか書かない。**このリポジトリは公開**なので、相手の実名を Good / Bad / NA や場所・相手欄に書く前に確認する

### 4. 確認と反映

1. `node scripts/build-index.mjs` を実行し、`data/logs.json` の該当日の `good` / `bad` / `next_action` が意図どおりの件数・内容になっているか確認する(崩れていたら md を直して再実行)
2. 作成した md の内容をユーザーに見せ、「この内容で push してサイトに反映しますか?」と確認する
3. OK なら `logs/...md` と `data/logs.json` を一緒にコミットして `main` に push する
   - コミットメッセージ: `Add practice log YYYY-MM-DD`(追記なら `Update practice log YYYY-MM-DD`)
   - `data/logs.json` も一緒にコミットしておくと、Actions 側で差分なしになり bot のコミットが増えない
   - push が rejected されたら `git pull --rebase` してから再 push
4. 完了報告: ファイルパスと、サイトの URL `https://saito-hub.com/#badminton/YYYY-MM-DD`(反映まで数分かかる旨)を伝える

## 注意事項

- 言語は日本語
- ヒアリングは短く。ユーザーがもう話した内容は聞き直さない
- push せずに終える場合は、ファイルが未コミットで残っていることを伝える
