"""重做清單：media/index.json（考卷聽力音檔，App 用）、files.json（每個檔案的大小，主倉庫做離線清單、清掉已經搬過來的檔案用）。
用法：python tools/index.py [主倉庫資料夾]　給了主倉庫就先把那邊新的考卷聽力音檔複製過來"""
import json
import shutil
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
if len(sys.argv) > 1:
    src = Path(sys.argv[1]) / "data" / "media"
    for f in src.rglob("*.mp3"):
        to = root / "media" / f.relative_to(src)
        if not to.exists() or to.stat().st_size != f.stat().st_size:
            to.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(f, to)
            print("新的聽力音檔", to.relative_to(root))


def dump(p, d):
    p.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), "utf-8")


dump(root / "media" / "index.json", sorted(f.relative_to(root).as_posix() for f in (root / "media").rglob("*.mp3")))
# 2026-12-25 主倉庫網站快滿了：考卷 PDF（papers/<考卷>/paper.pdf、answer.pdf）也搬來這裡
files = sorted(f for d in ("exsay", "newssay", "wordsay", "media", "papers") if (root / d).exists() for f in (root / d).rglob("*") if f.is_file() and f.suffix in (".mp3", ".bin", ".json", ".pdf"))
dump(root / "files.json", {f.relative_to(root).as_posix(): f.stat().st_size for f in files})
print(len(files), "個檔案", sum(f.stat().st_size for f in files) // 10**6, "MB")
# GitHub Pages 的網站上限 1 GB：快滿時停下來（不存檔、工作顯示失敗），不要塞爆
LIMIT = 950
total = sum(f.stat().st_size for f in root.rglob("*") if f.is_file() and not {".git", "_app"} & set(f.relative_to(root).parts)) // 10**6
print("倉庫共", total, "MB，上限", LIMIT)
if total > LIMIT:
    sys.exit(f"倉庫 {total} MB，超過 {LIMIT} MB：先清掉不用的，或把一部分搬到另一個倉庫")
