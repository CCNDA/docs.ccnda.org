---
title: 華人教會名錄 API
sidebar_position: 2
description: 華人教會名錄 API 整合說明文件
---

# 華人教會名錄 API

## 📋 申請流程

在開始使用 API 之前，請先申請 API KEY。請將以下資訊寄送至 info@ccnda.org：

1. 使用目的
2. 使用者相關聯絡資訊

我們會在收到申請後，盡快為您處理並提供所需的 API KEY。

## 🔐 API 存取說明

- API 採用 HTTPS 加密傳輸。
- 基礎 URL：`https://church.oursweb.net/api/`
- 需要金鑰的端點，請把 API KEY 放在 HTTP 標頭 `X-Api-Key`，網址裡不要帶金鑰：

```bash
curl -H "X-Api-Key: YOUR_API_KEY" https://church.oursweb.net/api/oid/811273
```

:::note 舊寫法
過去的寫法是把金鑰放在網址裡（例：`/api/{api_key}/oid/{oid}`）。目前兩種寫法都還收，但網址裡的金鑰會被記進各層伺服器紀錄，請改用標頭；舊寫法日後會停用。
:::

- 金鑰錯誤或沒帶金鑰時，回應為：

```json
{ "success": false, "error_message": "API Key 不符合。" }
```

- 教會編號 `oid` 一律是 8 開頭的 6 位數字（例：`811273`）。
- 只會回傳公開中的資料。
- 請控制請求頻率；要大量取用時，請改用下方「取得所有資料」的整包檔案。

## 📚 API 端點說明

### 取得單筆教會資訊

```
GET https://church.oursweb.net/api/oid/{oid}
```

需要金鑰。回應是一個物件：

#### 回傳資料欄位

| 欄位 | 說明 |
|------|------|
| oid | 教會編號 |
| ocname | 中文名稱 |
| ocnick | 中文別名 |
| oename | 英文名稱 |
| oenick | 英文別名 |
| president | 代表人職稱 |
| cname | 代表人姓名 |
| master_title | 代表人稱謂 |
| tel | 電話 |
| fax | 傳真（機構勾選「不接受傳真」時為空字串） |
| email1 | 電子郵件 |
| code | 國碼（兩個字元，例：TW） |
| country | 國名 |
| city | 城市（縣市） |
| town | 鄉鎮（區） |
| zipcode | 郵遞區號 |
| address | 地址 1 |
| address2 | 地址 2 |
| mcountry | 通訊地址：國名 |
| mzipcode | 通訊地址：郵遞區號 |
| mcity | 通訊地址：城市 |
| mtown | 通訊地址：鄉鎮 |
| maddress | 通訊地址：地址 1 |
| maddress2 | 通訊地址：地址 2 |
| lat | 緯度 |
| lng | 經度 |
| url | 網址 |
| udate | 更新日期 |
| orgpid | 所屬宗派的教會編號 |
| porg_cname | 所屬宗派名稱（沒有所屬宗派時為 `0`） |
| meet | 聚會時間（見下方；沒有聚會資料時不會出現這個欄位） |

通訊地址只在和會址不同時才有填，沒填時六個欄位都是空字串（欄位仍會出現）。

#### 聚會時間資料結構

`meet` 是陣列，每一筆是一個聚會：

```json
{
    "meet": [
        {
            "mname": "主日崇拜",
            "mweek": "日",
            "mbhour": "10",
            "mbminute": "0",
            "mehour": "12",
            "meminute": "0"
        }
    ]
}
```

| 欄位 | 說明 |
|------|------|
| mname | 聚會名稱 |
| mweek | 星期幾（例：「日」「三」） |
| mbhour | 開始：時 |
| mbminute | 開始：分 |
| mehour | 結束：時 |
| meminute | 結束：分 |

### 搜尋範圍內教會機構

```
GET https://church.oursweb.net/api/latlng/{lat},{lng},{distance}
```

需要金鑰。

| 參數 | 說明 |
|------|------|
| lat | 中心點緯度 |
| lng | 中心點經度 |
| distance | 搜尋範圍（公尺），會限制在 100～100,000 之間 |

- 搜尋範圍是以中心點為準、邊長約 2 × distance 的方形（近似），不是圓形；要依實際距離排序或過濾，請在您那一端計算。
- 回應是「以 `oid` 為鍵」的物件，每一筆的欄位和「取得單筆教會資訊」相同，但**沒有** `porg_cname` 和 `meet`。

```json
{
    "811273": { "oid": "811273", "ocname": "…", "lat": "…", "lng": "…" }
}
```

### 關鍵字搜尋

```
GET https://church.oursweb.net/api/search/{keyword}
```

需要金鑰。關鍵字請用 UTF-8 並做網址編碼。

- 比對中文名稱、中文別名、英文名稱、英文別名（部分符合即可），最多回傳 100 筆。
- 回應是「以 `oid` 為鍵」的物件，每一筆只有四個欄位；要完整資料請再用 `oid` 查單筆。

```json
{
    "811273": {
        "oid": "811273",
        "ocname": "…",
        "ocnick": "…",
        "oename": "…"
    }
}
```

### 取得教會圖片

```
GET https://church.oursweb.net/api/img/{oid}
```

不需要金鑰。回應是 JSON，不是圖片本身：

```json
{ "img": "/church_pics/811273_01.JPG" }
```

`img` 是相對路徑，前面加上 `https://church.oursweb.net` 就是圖片網址。沒有照片時會回預設圖 `/images/churchphoto.gif`。

### 取得所有資料

```
GET https://church.oursweb.net/data/church.json
```

不需要金鑰。這是整份名錄的快照（2026 年 12 月約 19,000 筆、檔案約 12.7 MB），請下載後在您那一端使用，不要每次查詢都重新下載。

回應是「以 `oid` 為鍵」的物件，只收錄狀態正常、公開中的資料。

#### 資料欄位說明

| 欄位 | 說明 |
|------|------|
| og | 類別（例：教會、宗派中心、神學教育） |
| oc | 中文名稱 |
| on | 中文別名 |
| oe | 英文名稱 |
| mt | 代表人職稱 |
| mn | 代表人姓名 |
| em | 電子郵件 |
| t | 電話 |
| f | 傳真（機構勾選「不接受傳真」時為空字串） |
| cc | 國別簡稱 |
| co | 國別中文 |
| z | 郵遞區號 |
| cy | 城市（縣市） |
| tn | 鄉鎮（區） |
| a1 | 地址 1 |
| a2 | 地址 2 |
| mco | 通訊地址：國別 |
| mz | 通訊地址：郵遞區號 |
| mcy | 通訊地址：城市 |
| mtn | 通訊地址：鄉鎮 |
| ma1 | 通訊地址：地址 1 |
| ma2 | 通訊地址：地址 2 |
| lt | 緯度 |
| lg | 經度 |
| ul | 網址 |
| ud | 修改日期 |
| pd | 所屬宗派的教會編號 |

**聚會時間：** 除了上表的欄位，部分機構的物件裡還有「數字鍵」（例：`"5255"`），每一個是一場聚會，內容是 `{ mn, mw, mb, me }`：

| 欄位 | 說明 |
|------|------|
| mn | 聚會名稱（注意：和外層的 `mn` 代表人姓名同名，意思不同） |
| mw | 星期（例：日、三） |
| mb | 開始時間 |
| me | 結束時間 |

解析時請把數字鍵當聚會、其餘當機構欄位。時間是原始輸入，不一定補零（可能出現 `12: 0`），請自行容錯。

## 🔄 資料更新與回報

以下兩個端點都需要金鑰（標頭 `X-Api-Key`），請求內容可用表單（`application/x-www-form-urlencoded`）或 JSON 送出。成功時回 `"success": true`；失敗時回 `"success": false` 和 `error_message`。

### 回報錯誤資訊

```
POST https://church.oursweb.net/api/report/{oid}
```

#### 請求參數

| 參數 | 必填 | 說明 |
|------|------|------|
| email | 是 | 回報者 Email |
| report | 是 | 回報內容 |

### 登錄新資料

```
POST https://church.oursweb.net/api/add_data
```

送出後由協會人工審核，審核通過才會建檔公開。

#### 請求參數

| 參數 | 必填 | 說明 |
|------|------|------|
| ocname | 是 | 教會名稱 |
| passwd | 是 | 管理密碼：建檔後供該機構自行維護資料使用。API 不檢查長度與格式，請使用夠長、不與其他服務共用的密碼 |
| code | 是 | 國家（兩個字元，例：TW） |
| tel | 是 | 電話 |
| email1 | 是 | Email |
| zipcode | 是 | 郵遞區號 |
| city | 是 | 城市（縣市） |
| town | 是 | 鄉鎮（區） |
| address | 是 | 地址 |
| lat | 否 | 緯度 |
| lng | 否 | 經度 |

缺少必填欄位時會回 `"error_message": "缺少 town 必填欄位。"` 這類訊息。

成功時回傳申請序號 `sn`：

```json
{ "success": true, "sn": 12345, "message": "Save OK." }
```

### 查詢新增申請的審核狀態

```
GET https://church.oursweb.net/api/add_status/{sn}
```

需要金鑰，而且只能查**同一把金鑰**用「登錄新資料」送出的申請。

| status | 意思 | 其他欄位 |
|--------|------|----------|
| pending | 審核中 | `oid` 為 `null` |
| approved | 已核可建檔 | `oid` 為新的教會編號，`closed_at` 為結案時間 |
| closed | 已結案、不新增（例：重複申請、資料不足） | `oid` 為 `null`，`closed_at` 為結案時間 |

```json
{ "success": true, "sn": 12345, "status": "approved", "oid": 822001, "closed_at": "2026-12-01 10:00:00" }
```

序號不存在、不是這把金鑰送的，或不是新增申請時，一律回 `{"success": false, "error_message": "查無此申請。"}`。

## 📞 技術支援

如有任何技術問題或需要協助，請聯絡我們：
- Email：info@ccnda.org
