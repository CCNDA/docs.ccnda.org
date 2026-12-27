---
title: 台灣聖經網 新聞中心 公開資料
sidebar_position: 5
description: 台灣聖經網基督教新聞中心的 RSS，以及首頁消息輪播的 JSON 資料檔：網址、欄位、範例與使用限制
---

# 台灣聖經網 新聞中心 公開資料

台灣聖經網（[taiwanbible.com](https://taiwanbible.com)）的基督教新聞中心，有兩份資料可以公開取用：

| 資料 | 網址 | 內容 |
| --- | --- | --- |
| 新聞 RSS | `https://taiwanbible.com/m/news/rss.jsp` | 新聞中心最新 20 則新聞（RSS 2.0） |
| 首頁消息 JSON | `https://taiwanbible.com/data/news_data.json` | 台灣聖經網首頁「消息」輪播的全部項目 |

本頁內容依台灣聖經網正式站的程式整理，範例都已在正式站實際呼叫確認過（2026-12-27）。

## 使用前須知

- **不需要登入，也不需要 API KEY**，直接送 `GET` 即可。
- 每秒不超過 1 次請求。這兩份資料不會頻繁更新，請在您那一端快取，例如每 15～30 分鐘抓一次就夠了。抓首頁消息 JSON 時，建議帶 `If-None-Match` 或 `If-Modified-Since`，沒有更新時只會回 `304`（見下方）。
- 引用時請註明出處「台灣聖經網 基督教新聞中心」，並附上原文連結。新聞內文與圖片的版權屬於各新聞來源（見 RSS 的 `category`），轉載全文請先取得來源同意。
- 兩份資料都**沒有開啟 CORS**，瀏覽器端的 JavaScript 從別的網域直接抓會被擋下。請由您的伺服器端抓取，或使用 RSS 閱讀器。

## 新聞 RSS

`GET https://taiwanbible.com/m/news/rss.jsp`

### 請求參數

| 參數 | 說明 |
| --- | --- |
| `type` | 只接受 `twb`。帶 `type=twb` 時，只列來源是「台灣聖經網」與「網友/機構提供」的新聞；不帶（或帶其他值）時列全部來源的新聞 |

```text
https://taiwanbible.com/m/news/rss.jsp?type=twb
```

`type` 目前只認得 `twb`：帶其他任何值（或不帶）都**不會篩選**，一律回全部來源的新聞。

### 回應

- `Content-Type: application/rss+xml;charset=UTF-8`
- 一律是最新的 **20 則**，依新聞編號由大到小排列（編號越大越新），沒有分頁。
- 只列已發布的新聞。

頻道（`channel`）欄位：

| 欄位 | 內容 |
| --- | --- |
| `title` | 帶 `type=twb` 時是「台灣聖經網 基督教新聞中心 - 台灣聖經網與網友/機構提供」；不帶時是「台灣聖經網 基督教新聞中心 - 全部新聞」 |
| `link` | 新聞中心首頁 |
| `description` | 「台灣聖經網基督教新聞中心最新 20 則新聞」 |
| `language` | `zh-tw` |
| `atom:link` | 這份 RSS 自己的網址 |

每則新聞（`item`）欄位：

| 欄位 | 內容 |
| --- | --- |
| `title` | 新聞標題。有副標時接在後面，中間用「 - 」隔開 |
| `link`、`guid` | 新聞內頁短網址 `https://news.zh.church/{新聞編號}`，會 302 轉到台灣聖經網的新聞頁。`guid` 和 `link` 相同，可以當作每則新聞不變的識別 |
| `category` | 新聞來源，例如「台灣聖經網」「網友/機構提供」「教會公報」「Christianity Today」 |
| `description` | 內文摘要：去掉 HTML 標籤與多餘空白後取前 200 字，超過時結尾加「...」。是純文字 |
| `enclosure`、`media:content` | 封面圖網址（兩個欄位相同）。新聞沒有封面圖時兩個都不會出現。`enclosure` 的 `length` 固定是 `0`，不代表實際大小 |
| `pubDate` | 新聞日期，RFC 822 格式。**只有日期**，時間一律是當天 `00:00:00 +0800`。新聞日期格式異常時，這則會省略 `pubDate`，請容許缺這個欄位 |

範例（節錄一則）：

```xml
<item>
<title>讓弱勢家庭孩子也能歡慶聖誕 - 1919鞋盒傳愛　26家企業與團體送出4,235份聖誕禮物</title>
<link>https://news.zh.church/127733</link>
<guid isPermaLink="true">https://news.zh.church/127733</guid>
<category>網友/機構提供</category>
<description>聖誕節將近，許多孩子正滿心期待聖誕禮物……（前 200 字）...</description>
<enclosure url="https://imgr2.taiwanbible.com/news/20261223-1797998336814.jpg" length="0" type="image/jpeg"/>
<media:content url="https://imgr2.taiwanbible.com/news/20261223-1797998336814.jpg" medium="image" type="image/jpeg"/>
<pubDate>Wed, 23 Dec 2026 00:00:00 +0800</pubDate>
</item>
```

## 首頁消息 JSON

`GET https://taiwanbible.com/data/news_data.json`

這是台灣聖經網首頁「消息」輪播的資料檔，由台灣聖經網同工在後台手動維護，內容是網站公告、活動與專欄推薦，**不是**新聞中心的新聞（新聞請用上面的 RSS）。

### 回應

- `Content-Type: application/json`，UTF-8。
- 整份是一個陣列，沒有外層物件，也沒有分頁。目前約 120 筆、約 60KB，舊的項目不會自動移除。
- **陣列順序就是顯示順序**：第一筆是最新、目前首頁顯示的那一則。
- 有 `ETag` 與 `Last-Modified`，可以用 `If-None-Match` 或 `If-Modified-Since` 發條件式請求，沒有更新時會回 `304`。

每筆欄位：

| 欄位 | 型別 | 內容 |
| --- | --- | --- |
| `title` | 字串 | 標題，純文字 |
| `content` | 字串 | 摘要，純文字，目前最長約 130 字 |
| `image` | 字串 | 圖片**檔名**，不是完整網址。完整網址是 `https://taiwanbible.com/data/newsimg/{image}` |
| `linkURL` | 字串 | 「看更多」的連結。可能是站外網址；有些舊項目是 `#`，表示沒有連結 |
| `linkText` | 字串 | 連結按鈕上的文字，例如「點我看更多》」「閱讀更多」 |
| `id` | 數字 | 首頁輪播內部使用的編號，**請不要當作固定識別**：每新增一筆，新的一筆會拿到 `0`，原本是 `0` 的那筆會改成新的號碼 |
| `nextID` | 數字 | 首頁「下一則」按鈕要跳到的 `id`，也是輪播內部使用，請改用陣列順序 |

範例（第一筆）：

```json
[
  {
    "image": "20261225.png",
    "nextID": 117,
    "linkURL": "https://www.ccnda.org/2026/10/200690",
    "linkText": "點我看更多》",
    "id": 0,
    "title": "【黑熊資訊專欄】一群 AI 同工，怎麼學會一起把事做好",
    "content": "讓他們從「一群很能幹的個人」變成「一個會合作的團隊」……"
  }
]
```

這一筆的圖片網址是 `https://taiwanbible.com/data/newsimg/20261225.png`。

**圖片請容錯：** 有些項目可能沒有圖片，或圖片網址是 `#`、打開是 404，請在您那一端容錯（例如不顯示圖片，或改用您自己的預設圖）。

## 問題回報

資料內容或格式有問題，請寄信到 info@ccnda.org，並註明「台灣聖經網新聞中心」。
