---
title: 屬靈共同書目 公開 API
sidebar_position: 4
description: 屬靈共同書目（books.zh.church）公開唯讀 API：書目搜尋、單本書目、作者、出版社、分類與收錄來源
---

# 屬靈共同書目 公開 API

屬靈共同書目（[books.zh.church](https://books.zh.church)）把各網路書房與出版社的中文基督教書目整理在一起，並以 JSON 開放取用，教會網站、App 或研究都可以直接使用。

本頁內容依屬靈共同書目 1.33.1 版的程式碼整理，範例都已在正式站實際呼叫確認過（2026-12-27）。

## 使用前須知

### 不需要申請金鑰

本頁列出的端點都**不需要登入，也不需要 API KEY**，直接送 `GET` 即可。短評、我的書庫等互動與會員功能不在公開 API 範圍內（網站上看短評不用登入，但這些端點沒有開放給其他網站呼叫）。

- 基本網址：`https://books.zh.church/api`
- 回傳格式：JSON（`application/json; charset=utf-8`）
- 已開啟 CORS（`GET`、`OPTIONS`），可以從瀏覽器端的 JavaScript 直接呼叫

### 使用限制與禮貌

這是協會以有限資源維護的服務，請遵守以下原則：

- 每秒不超過 1 次請求；需要大量資料時請放慢速度，並在您那一端快取結果，不要短時間內反覆抓取
- 書目資料可以自由引用，請註明出處「屬靈共同書目（books.zh.church）」，並以各出版社公布的資訊為準
- 內容簡介與書封的版權屬於各出版社，轉載請自行取得同意

### 共通規則

| 項目 | 說明 |
| --- | --- |
| 回應外層 | 成功時一律包在 `data` 裡：`{"data": ...}` |
| 錯誤 | 回對應的 HTTP 狀態碼，內容是 `{"error": "說明"}`。例如書不存在是 404 `{"error":"找不到此書"}`，路徑打錯是 404 `{"error":"找不到端點"}`；書目編號不是數字（例如 `/books/abc`）也算路徑打錯，回「找不到端點」 |
| ID | `book_id`、`person_id`、`publisher_id`、`category_id` 都是數字 |
| 只會出現上架書 | 下架的書不會出現在任何清單裡，查單本也會回 404；各處的 `book_count` 也只算上架書 |
| 參數格式不對 | 篩選用的數字參數（`category`、`person`、`publisher`）帶了非數字、年份不是四位數、`lang` 不在清單裡時，**不會報錯，而是當作沒帶**。分頁與筆數參數（`page`、`per_page`、`limit`）帶了非數字或小於 1 時，會**當作 1**（例如 `per_page=abc` 只回 1 筆）。結果和預期不同時，請先檢查參數 |
| 時間欄位 | `created_at`、`updated_at` 是 `YYYY-MM-DD HH:MM:SS` 字串，沒有帶時區 |
| 出版日期 | `publish_date` 是字串，格式可能是 `YYYY`、`YYYY-MM` 或 `YYYY-MM-DD`，也可能是 null |

## 端點一覽

| 方法 | 路徑 | 用途 |
| --- | --- | --- |
| GET | `/api/books` | 搜尋與瀏覽書目（關鍵字、分類、作者、出版社、年份、來源、語言） |
| GET | `/api/books/{book_id}` | 單本書目的完整資料 |
| GET | `/api/books/latest` | 最新上架 |
| GET | `/api/books/popular` | 本月熱門 |
| GET | `/api/persons` | 找作者／貢獻者編號 |
| GET | `/api/persons/{person_id}` | 單一作者 |
| GET | `/api/publishers` | 找出版社編號 |
| GET | `/api/publishers/{publisher_id}` | 單一出版社 |
| GET | `/api/categories` | 全部分類 |
| GET | `/api/sources` | 收錄的網路書房與出版社 |
| GET | `/api/version` | 目前網站版本 |

## 搜尋與瀏覽書目

`GET /api/books`

所有參數都可以省略，也可以一起用（條件會同時成立）。結果一律依**上架時間由新到舊**排序。

### 請求參數

| 參數 | 型別 | 說明 |
| --- | --- | --- |
| `q` | 字串 | 關鍵字，比對書名、副標、原文書名、作者、譯者、出版社、叢書、關鍵詞、ISBN（可帶或不帶連字號）、書房商品編號。部分比對，例如 `羅馬書` |
| `deep` | `1` | 帶 `deep=1` 時關鍵字也搜內容簡介，比較慢（可能要幾秒），沒有需要請不要帶 |
| `category` | 數字 | 分類編號，見 [`/api/categories`](#全部分類) |
| `person` | 數字 | 作者、譯者等貢獻者編號，見 [`/api/persons`](#找作者與出版社的編號) |
| `publisher` | 數字 | 出版社編號，見 [`/api/publishers`](#找作者與出版社的編號)。同一家出版社的不同寫法會一起算 |
| `year_from`、`year_to` | 四位數字 | 出版年範圍（含頭尾），例如 `year_from=2020&year_to=2025`。出版年取這本書各版本中最新的出版日期；沒有出版日期的書在帶了年份時不會出現 |
| `source` | 字串 | 來源書房代碼，見 [`/api/sources`](#收錄來源) 的 `code`，例如 `logos` |
| `lang` | 字串 | 語言：`zh-Hant` 繁體中文、`zh-Hans` 簡體中文、`en` 英文、`multi` 多語對照、`other` 其他語言。約三分之二的書沒有標示語言，帶了 `lang` 就不會出現在結果裡 |
| `page` | 數字 | 第幾頁，預設 `1` |
| `per_page` | 數字 | 每頁幾本，`1`–`50`，預設 `20`；超過 50 會當作 50 |

### 回傳欄位

`data` 是一個物件：

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `items` | 陣列 | 這一頁的書，欄位見下表；超過最後一頁時是空陣列 |
| `total` | 數字 | 符合條件的總數 |
| `page`、`per_page` | 數字 | 實際採用的頁碼與每頁筆數 |
| `pages` | 數字 | 總頁數 |
| `filter` | 物件或 null | 帶了 `person` 時是 `{"type":"person","id":…,"name":…,"name_en":…}`；帶了 `publisher` 時是 `{"type":"publisher","id":…,"name":…}`（`name` 是正規名稱）；兩者都帶時只回 `person`；都沒帶或編號不存在時是 null |

`items` 每一本書：

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `book_id` | 數字 | 書目編號；網頁版是 `https://books.zh.church/book/{book_id}` |
| `title`、`subtitle` | 字串 | 書名、副標（可能是 null） |
| `original_title` | 字串或 null | 原文書名 |
| `author`、`translator` | 字串或 null | 作者、譯者，多人時以「、」連接 |
| `publisher` | 字串或 null | 出版社 |
| `publish_date` | 字串或 null | 出版日期 |
| `isbn13` | 字串或 null | ISBN-13（不含連字號） |
| `cover_url` | 字串或 null | 書封圖片網址 |
| `summary_short` | 字串或 null | 簡短介紹；沒有短介紹時取內容簡介前 150 字 |
| `category_id`、`category_name` | 數字／字串或 null | 分類 |

### 範例

用關鍵字找書，每頁 5 本：

```bash
curl "https://books.zh.church/api/books?q=羅馬書&per_page=5"
```

找某位作者的書（先查作者編號，再用編號查）：

```bash
curl "https://books.zh.church/api/persons?q=賴特"
curl "https://books.zh.church/api/books?person=16760"
```

某家出版社 2020–2025 年出版的書：

```bash
curl "https://books.zh.church/api/books?publisher=2748&year_from=2020&year_to=2025"
```

以查詢作者（`person=16760`）為例，回應（節錄）：

```json
{
  "data": {
    "items": [
      {
        "book_id": 106119,
        "title": "耶穌與神的得勝 (精)",
        "subtitle": null,
        "original_title": "Jesus and the Victory of God",
        "author": "賴特",
        "translator": null,
        "publisher": "台灣校園書房",
        "publish_date": null,
        "isbn13": "9786267764725",
        "cover_url": "https://…",
        "summary_short": "…",
        "category_id": 29,
        "category_name": "歷史"
      }
    ],
    "total": 12,
    "page": 1,
    "per_page": 20,
    "pages": 1,
    "filter": {"type": "person", "id": 16760, "name": "賴特", "name_en": null}
  }
}
```

## 單本書目

`GET /api/books/{book_id}`

一本書的完整資料。書不存在或已下架時回 404 `{"error":"找不到此書"}`。網頁版是 `https://books.zh.church/book/{book_id}`。

```bash
curl "https://books.zh.church/api/books/38080"
```

### 主要欄位

除了[書目清單](#回傳欄位)的欄位，還有：

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `editors` | 字串或 null | 編者 |
| `edition_statement` | 字串或 null | 版次說明 |
| `page_count` | 數字或 null | 頁數 |
| `binding` | 字串或 null | 裝訂，例如「平裝」 |
| `language` | 字串或 null | 語言（原始寫法，未正規化） |
| `isbn10` | 字串或 null | ISBN-10 |
| `summary` | 字串或 null | 完整內容簡介。注意：單本書目的 `summary_short` 是資料庫原值，沒有短介紹時是 null，不會像清單那樣自動取 `summary` 前 150 字 |
| `keywords` | 字串或 null | 關鍵詞 |
| `category_code` | 字串或 null | 分類代碼 |
| `created_at`、`updated_at` | 字串 | 建檔、最後更新時間 |
| `contributors` | 物件或 null | 沒有任何貢獻者時是 null。依角色分組的貢獻者，鍵是角色代碼（例如 `author` 作者、`translator` 譯者），值是陣列，每人有 `person_id`、`name`、`name_en`、`credit_text`（書上原本的署名） |
| `editions` | 陣列 | 各書房收錄的版本，見下表 |
| `buy_links` | 陣列 | 購書連結，見下表 |
| `series_list` | 陣列 | 所屬叢書，每筆有 `series_name`、`series_number` |
| `subjects` | 陣列 | 分類與主題，每筆有 `scheme`（分類體系）、`code`、`label` |
| `links` | 陣列 | 購書以外的延伸連結，每筆有 `link_type`、`platform`、`url`、`note`、`edition_id` |
| `related_editions` | 陣列 | 同一本書的簡體／正體版（人工確認過的才列），每筆有 `book_id`、`title`、`script`（「簡體」或「正體」）、`url` |

`editions` 每個版本：

| 欄位 | 說明 |
| --- | --- |
| `edition_id` | 版本編號 |
| `edition_statement`、`publish_date`、`place_of_publication`、`page_count`、`binding`、`dimensions` | 版次、出版日期、出版地、頁數、裝訂、尺寸 |
| `source`、`source_label` | 來源書房代碼與名稱 |
| `source_url` | 這個版本在來源書房的網址 |
| `publisher_id`、`publisher_name` | 這個版本的出版社 |
| `identifiers` | 識別碼陣列，每筆有 `type`（例如 `ISBN13`、`STORE` 書房商品編號）、`value`、`note` |
| `formats` | 格式與價格陣列，每筆有 `media_type`（例如 `print`）、`file_format`、`price`、`currency`、`availability` |

`buy_links` 每一筆：

| 欄位 | 說明 |
| --- | --- |
| `platform`、`label` | 書房名稱與顯示文字 |
| `url` | 購書網址 |
| `note` | 備註，可能是 null |
| `status` | `available` 照常；`out_of_stock` 這個版本目前缺貨，連結照留；`discontinued` 這個版本書房已下架，網頁不顯示購買鈕 |

回應裡另有 `extra`、`search_text`、`search_key`、`source`、`series`、`is_published` 等欄位，是網站內部整理資料用的，內容與格式隨時可能改變，**請不要依賴**。

## 最新上架、本月熱門

`GET /api/books/latest`、`GET /api/books/popular`

| 參數 | 型別 | 說明 |
| --- | --- | --- |
| `limit` | 數字 | 回傳筆數，`1`–`20`，預設 `6`；超過 20 會當作 20 |

- `latest`：依上架時間由新到舊。
- `popular`：從伺服器時間的本月 1 日起，依網站上的點擊數由多到少；月初還沒有點擊時回空陣列。

`data` 是陣列，每本書的欄位同[書目清單](#回傳欄位)，但沒有 `original_title`、`isbn13`；`popular` 另有 `click_count`（本月點擊數）。

```bash
curl "https://books.zh.church/api/books/latest?limit=3"
```

## 找作者與出版社的編號

`GET /api/persons`、`GET /api/publishers`

| 參數 | 型別 | 說明 |
| --- | --- | --- |
| `q` | 字串 | 關鍵字，部分比對。作者比對中文名與英文名；出版社比對正規名稱。不帶時依著作數列出最多的 |
| `limit` | 數字 | `1`–`50`，預設 `15` |

結果依上架書數由多到少。

- `/api/persons` 每筆：`person_id`、`name`、`name_en`、`book_count`
- `/api/publishers` 每筆：`publisher_id`、`name_zh`、`book_count`。同一家出版社的不同寫法會合併成一筆，用的是正規那一家的編號

```bash
curl "https://books.zh.church/api/persons?q=賴特&limit=3"
```

```json
{"data":[{"person_id":16760,"name":"賴特","name_en":null,"book_count":12},{"person_id":34717,"name":"賴特 (N. T. Wright)","name_en":null,"book_count":11},{"person_id":17298,"name":"湯姆．賴特","name_en":null,"book_count":10}]}
```

同一位作者在不同書房可能有不同寫法，目前還在陸續整理，搜尋時可以試試不同寫法。

## 單一作者

`GET /api/persons/{person_id}`

找不到時回 404 `{"error":"找不到這位作者"}`。網頁版是 `https://books.zh.church/person/{person_id}`。

| 欄位 | 說明 |
| --- | --- |
| `person_id`、`name`、`name_en` | 編號與姓名 |
| `book_count` | 上架書數 |
| `roles` | 各角色的書數，每筆有 `role`（例如 `author`）、`book_count` |
| `collaborators` | 合作過的人（前 10 位），每筆有 `person_id`、`name`、`name_en`、`shared_books`（合作過的書數） |

```bash
curl "https://books.zh.church/api/persons/16760"
```

## 單一出版社

`GET /api/publishers/{publisher_id}`

同一家出版社的不同寫法，用哪個編號查都會回正規的那一家，書數也合併計算。找不到時回 404 `{"error":"找不到這家出版社"}`。網頁版是 `https://books.zh.church/publisher/{publisher_id}`。

| 欄位 | 說明 |
| --- | --- |
| `publisher_id`、`name` | 正規那一家的編號與名稱 |
| `book_count` | 上架書數 |
| `year_from`、`year_to` | 各版本出版年的範圍，沒有資料時是 null |
| `top_categories` | 常出的分類（前 5），每筆有 `category_id`、`name`、`book_count` |

```bash
curl "https://books.zh.church/api/publishers/2748"
```

```json
{"data":{"publisher_id":2748,"name":"校園書房","book_count":2134,"year_from":1912,"year_to":2026,"top_categories":[{"category_id":10,"name":"聖經研究","book_count":453}]}}
```

（`top_categories` 節錄）

## 全部分類

`GET /api/categories`

`data` 是陣列，依排序列出全部分類，每筆有 `category_id`、`code`、`name`、`sort_order`、`book_count`（上架書數，可能是 0）。

```bash
curl "https://books.zh.church/api/categories"
```

```json
{"data":[{"category_id":9,"code":"01","name":"聖經","sort_order":1,"book_count":2111},{"category_id":10,"code":"02","name":"聖經研究","sort_order":2,"book_count":7334}]}
```

（節錄）

## 收錄來源

`GET /api/sources`

收錄的網路書房與出版社，以及全站上架總數。

| 欄位 | 說明 |
| --- | --- |
| `total` | 全站上架書數（不重複） |
| `sources` | 陣列，依地區排序（台灣、香港、馬來西亞、美國、電子書，其餘地區如新加坡排在最後），同地區再依書數由多到少 |
| `sources[].code` | 來源代碼，可以拿來當 `/api/books` 的 `source` 參數 |
| `sources[].name`、`region` | 名稱與地區 |
| `sources[].url` | 官網網址，可能是 null |
| `sources[].book_count` | 這個來源收錄的上架書數。同一本書被兩家收錄會各算一次，所以加總會大於 `total` |

```bash
curl "https://books.zh.church/api/sources"
```

## 網站版本

`GET /api/version`

```json
{"data":{"version":"1.33.1"}}
```

## 其他

- 給 AI 與搜尋引擎的網站說明在 [llms.txt](https://books.zh.church/llms.txt)；網站上也有一頁[開放 API 簡介](https://books.zh.church/api.html)。
- 發現資料有誤或有使用上的問題，歡迎寄信到 info@ccnda.org 跟我們聯繫。
