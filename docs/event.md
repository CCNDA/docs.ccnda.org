---
title: 華人教會活動網 公開 API
sidebar_position: 3
description: 華人教會活動網（event.oursweb.net）公開唯讀 API：活動與公告列表、單筆查詢、月曆統計與 RSS
---

# 華人教會活動網 公開 API

華人教會活動網（[event.oursweb.net](https://event.oursweb.net)）提供一組**公開、唯讀**的 API，可以取得各教會與機構登錄的活動與公告，讓教會網站、App 或行事曆整合使用。

本頁內容依活動網 1.5.8 版的程式碼整理，範例都已在正式站實際呼叫確認過（2026-12-26）。

## 使用前須知

### 不需要申請金鑰

本頁列出的端點都**不需要登入，也不需要 API KEY**，直接送 `GET` 即可。新增、修改、刪除活動需要登入活動網，不在公開 API 範圍內。

- 基本網址：`https://event.oursweb.net/api/v1`
- 回傳格式：JSON（`application/json; charset=utf-8`），RSS 除外
- 已開啟 CORS，可以從瀏覽器端的 JavaScript 直接呼叫
- 回應不快取（no-cache），需要快取請在您那一端處理

### 使用限制與禮貌

目前伺服器沒有設定自動的流量限制，但這是協會以有限資源維護的服務，請遵守以下原則：

- 每秒不超過 1 次請求；定期同步請一小時一次以內，並在您那一端快取結果
- `limit` 程式沒有上限，請一次取 100 筆以內，需要更多請用 `offset` 分頁
- 若發現流量異常，協會可能在不另行通知的情況下封鎖來源

### 共通規則

| 項目 | 說明 |
| --- | --- |
| ID 格式 | 所有 `id`、`uid` 等以 id 結尾的欄位都是**編碼過的字串**（例如 `"aB3xK9"`），不是數字。請原樣保存、原樣帶回，不要自行轉換 |
| `cid` | 例外：`cid`（教會名錄編號）不編碼，是數字 |
| 時間 | 一律是 UTC 的 ISO 8601 字串（例如 `2026-12-27T02:00:00.000Z`），顯示給台灣使用者請自行轉成 UTC+8 |
| 參數錯誤 | 參數格式錯誤時仍回 **HTTP 200**，內容是 `{"errors":[...]}`，請檢查回應是不是陣列 |
| 只會出現公開資料 | 只回傳狀態為「公開」的活動；草稿與已下架的不會出現 |

參數錯誤的回應範例：

```json
{"errors":[{"message":"should be a number","code":"invalid","field":"limit"}]}
```

## 端點一覽

| 方法 | 路徑 | 用途 |
| --- | --- | --- |
| GET | `/api/v1/posts` | 活動與公告列表（可依分類、類型、日期、登錄者篩選） |
| GET | `/api/v1/posts/{id}` | 單筆活動或公告 |
| GET | `/api/v1/cals?action=countPostInMonth` | 某個月份每天的活動數 |
| GET | `/rss` | 最新 12 筆的 RSS 2.0 訂閱 |

## 活動與公告列表

`GET /api/v1/posts`

回傳一個陣列。所有參數都可以省略。

### 請求參數

| 參數 | 型別 | 說明 |
| --- | --- | --- |
| `offset` | 數字 | 略過前幾筆，預設 `0` |
| `limit` | 數字 | 回傳筆數，預設 `20`，請不要超過 `100` |
| `type` | 數字 | 類型：`1` 公告、`2` 活動 |
| `cprop` | 數字 | 分類代碼 `0`–`10`，見下方[分類代碼](#分類代碼) |
| `nocontent` | 布林 | 和 `cprop` 一起用：`true` 時只回傳 `id`、`title`、`startDate`、`prop`、`type` 五個欄位，適合做清單 |
| `start` | 數字 | 起始時間，Unix 毫秒時間戳記 |
| `end` | 數字 | 結束時間，Unix 毫秒時間戳記；只給 `start` 時視為伺服器時區（UTC）的當天結束，建議兩個都給 |
| `user` | 字串 | 登錄者的編碼 ID（就是活動資料裡的 `uid`），只看這個帳號登錄的活動 |

### 篩選與排序規則

一次只會套用一種篩選，判斷順序如下：

| 帶了什麼參數 | 篩選結果 | 排序 |
| --- | --- | --- |
| 什麼都沒帶 | 結束日期在今天或之後的活動與公告 | 登錄時間由新到舊 |
| 只帶 `start`（可加 `end`） | 在 `start` 當天開始、在 `end` 當天結束，或開始於 `start` 當天之前且結束於 `end` 當天之後（橫跨兩端）的活動。**完全落在區間中間的活動不會回傳**（例如查 12/01～12/31 時，12/10～12/12 的活動不在結果裡），所以適合查單日；多日區間請逐日查，或拉列表後在本地過濾 | 開始時間由晚到早 |
| `user` | 該帳號登錄的活動；加 `start` 時只篩結束時間在 `start` 之後的活動（沒帶 `start` 時用今天 0 點）。`end` 不會當上限篩選 | 登錄順序由新到舊 |
| `cprop` | 該分類的所有公開資料（含已結束的） | 開始時間由晚到早 |
| `type` | 該類型的所有公開資料（含已結束的） | 開始時間由晚到早 |

優先順序是 `user` → `cprop` → `type` → `start`：同時帶 `cprop` 和 `type` 時只看 `cprop`；帶了 `cprop` 或 `type` 時 `start`／`end` 會被忽略。

### 回傳欄位

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `id` | 字串 | 活動編碼 ID |
| `uid` | 字串 | 登錄者編碼 ID |
| `type` | 數字 | `1` 公告、`2` 活動 |
| `prop` | 數字 | 分類代碼 |
| `title` | 字串 | 標題 |
| `content` | 字串 | 內文（純文字，換行是 `\n`） |
| `startDate`、`endDate` | 時間字串 | 活動開始、結束時間 |
| `openDate`、`closeDate` | 時間字串或 null | 報名開始、截止時間 |
| `dateType` | 數字 | 日期顯示方式 |
| `ocname` | 字串 | 主辦教會或機構名稱 |
| `cid` | 數字或 null | 主辦單位在華人教會名錄的編號 |
| `place`、`address`、`city`、`country`、`zipcode` | 字串 | 地點與地址 |
| `lat`、`lng` | 數字或 null | 地點座標 |
| `fee` | 字串 | 費用說明 |
| `url` | 字串 | 活動相關連結 |
| `img` | 字串或 null | 圖片 |
| `file` | 字串 | 附件清單，是 **JSON 編碼過的字串**，需要再 `JSON.parse` 一次 |
| `order` | 數字 | 排序用 |
| `status` | 數字 | 一律是 `0`（公開） |
| `createdAt`、`updatedAt`、`deletedAt` | 時間字串 | 登錄、更新時間；`deletedAt` 公開資料一律是 null |

### 範例

最新 2 筆：

```bash
curl "https://event.oursweb.net/api/v1/posts?limit=2"
```

只取「福音佈道」分類的簡短清單：

```bash
curl "https://event.oursweb.net/api/v1/posts?cprop=3&nocontent=true&limit=10"
```

```json
[
  {"id":"aB3xK9","title":"…","startDate":"2026-12-27T02:00:00.000Z","prop":3,"type":2}
]
```

2026 年 12 月 25 日（台灣時間）當天的活動：

```bash
# 1798128000000 = 2026-12-25 00:00 台灣時間；1798214399999 = 當天 23:59:59.999
curl "https://event.oursweb.net/api/v1/posts?start=1798128000000&end=1798214399999&limit=50"
```

## 單筆活動或公告

`GET /api/v1/posts/{id}`

`{id}` 是列表裡拿到的編碼 ID。

### 回傳

一個物件，欄位和列表相同，另外加上登錄者資訊（欄位名稱裡有點號，是一個完整的鍵名，不是巢狀物件）：

| 欄位 | 說明 |
| --- | --- |
| `user.name` | 登錄者顯示名稱 |
| `user.usersInfo.id` | 登錄者資料編碼 ID |
| `user.usersInfo.ocname` | 登錄者所屬教會或機構 |
| `user.usersInfo.cid` | 所屬單位在華人教會名錄的編號 |

在 JavaScript 讀取時請用 `data["user.name"]`，不是 `data.user.name`。

### 狀態碼

| 狀態碼 | 情況 |
| --- | --- |
| 200 | 找到 |
| 404 | ID 格式不對、找不到，或活動不是公開狀態 |

### 範例

```bash
curl "https://event.oursweb.net/api/v1/posts/aB3xK9"
```

## 月曆統計

`GET /api/v1/cals?action=countPostInMonth&year={年}&month={月}`

取得某個月份每一天有幾筆活動，適合畫月曆上的小圓點。

### 請求參數

| 參數 | 型別 | 說明 |
| --- | --- | --- |
| `action` | 字串 | 必填，固定是 `countPostInMonth`；其他值回 404 |
| `year` | 數字 | 西元年；`year` 與 `month` 請同時帶或同時省略：省略 `year` 時連 `month` 一起改用今年本月，只帶 `year` 不帶 `month` 會得到錯誤結果 |
| `month` | 數字 | 月份 `1`–`12`，省略時用本月 |

### 回傳

```json
{"count":[…], "countStart":[…]}
```

| 欄位 | 說明 |
| --- | --- |
| `countStart` | `countStart[d]` 為 `1` 表示 **d 號有活動開始**（不是筆數，同一天開始幾筆都是 `1`）；沒有活動開始的日期是 `null`。陣列長度看該月最晚的開始日（最晚開始日＋1），整月沒有活動時是 `[]`；`[0]` 不用 |
| `count` | `count[d]` 是 **d 號當天正在進行**的活動數（含之前開始、還沒結束的） |

使用 `count` 請注意：

- 跨月的長期活動會讓陣列延伸到月底之後（例如 2026 年 12 月長度是 150），請只讀 `1` 到當月天數
- `count[0]` 不是某一天的數字，請忽略

如果只需要「哪幾天有活動開始」，建議用 `countStart`（只看是不是 `1`，`null` 或超出陣列長度都當作沒有）。

### 範例

```bash
curl "https://event.oursweb.net/api/v1/cals?action=countPostInMonth&year=2026&month=12"
```

## RSS 訂閱

`GET https://event.oursweb.net/rss`

注意這個路徑**不在** `/api/v1` 底下。

- 格式：RSS 2.0（`application/rss+xml; charset=utf-8`）
- 內容：最新登錄的 12 筆公開活動與公告（包含已結束的）
- 每筆的連結指向活動網上的活動頁

```bash
curl "https://event.oursweb.net/rss"
```

## 分類代碼

`prop`（回傳）和 `cprop`（查詢參數）使用同一套代碼：

| 代碼 | 分類 |
| --- | --- |
| 0 | 公布事項 |
| 1 | 禮儀聖事 |
| 2 | 宣教差傳 |
| 3 | 福音佈道 |
| 4 | 藝文展演 |
| 5 | 教牧同工 |
| 6 | 信徒聚會 |
| 7 | 社會關注 |
| 8 | 社區活動 |
| 9 | 家庭生活 |
| 10 | 研經學習 |

## 資料更新與回報

活動資料由各教會與機構自行在活動網登錄與維護。發現資料錯誤、API 行為和本頁不符，或想登錄自己教會的活動，請寄信到 info@ccnda.org。
