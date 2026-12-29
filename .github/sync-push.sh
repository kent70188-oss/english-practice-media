#!/bin/sh
# 把剛做好的提交推上去。用法：sh .github/sync-push.sh <重試次數>
# 12/29：兩個工作同時改清單 files.json，rebase 一定衝突，重試幾次都失敗，錄好的音檔沒存到。
# 清單是算出來的，不用合併：衝突就用這邊的，合好再重算一次。
tries=${1:-6}
i=0
while [ $i -lt "$tries" ]; do
  i=$((i + 1))
  if git pull -q --rebase -X theirs; then
    python3 tools/index.py >/dev/null || { echo "::error::清單重算失敗或倉庫太滿"; exit 1; }
    git add files.json media/index.json 2>/dev/null
    git diff --cached --quiet || git commit -q --amend --no-edit
    git push -q && exit 0
  else
    git rebase --abort 2>/dev/null
  fi
  sleep $((i * 4))
done
echo "::error::推不上去：試了 $tries 次"
exit 1
