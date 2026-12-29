# english-practice-media

[英文練習](https://github.com/kent70188-oss/english-practice) 的音檔（主倉庫的網站空間上限 1 GB，所以分出來放）。

- `exsay/`：例句 AI 語音（編號＝句子的雜湊，`index.json` 是清單）
- `newssay/`：今日時事的語音，只留最近 30 天（`index.json` 是 {編號: 最後出現日期}）
- `wordsay/`：單字發音；`voice/`：手機上合成句子用的引擎檔案
- `media/`：考卷聽力音檔
- `files.json`：每個檔案的大小，App 和離線下載用它判斷檔案在哪裡

程式和說明都在主倉庫（`MAINTAINING.md`）。這裡的檔案由 GitHub Actions 自動更新，不要手動改名或刪除。
