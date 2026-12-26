---
title: 台灣聖經網 SSO 登入系統
sidebar_position: 1
description: 台灣聖經網 SSO 登入系統整合說明文件
---
# 台灣聖經網 SSO 登入系統

🔗 線上 DEMO：[https://app.ccnda.net/sso-demo/](https://app.ccnda.net/sso-demo/)

## 📋 申請流程

在開始整合之前，請先申請 API 存取權限。請將以下資訊寄送至 info@ccnda.org：

1. 服務名稱
2. 網域名稱（主網域即可涵蓋所有子網域）
3. 服務條款網址
4. 隱私權政策網址

我們會在收到申請後，盡快為您處理並提供所需的 `client_id`。

## 🚀 快速開始

### 步驟 1：引入 SDK

將以下程式碼加入您的 HTML 檔案的 `<head>` 或 `<body>` 區塊中：

```html
<script src="https://api.taiwanbible.com/sso/sdk/sdk.min.js" crossorigin="anonymous"></script>
```

### 步驟 2：準備登入按鈕容器

在您想要顯示登入按鈕的位置加入：

```html
<div id="twbible_login"></div>
```

### 步驟 3：初始化

```javascript
twbible.init({
    client_id: YOUR_CLIENT_ID,    // 您的客戶端 ID
    back: window.location.origin + window.location.pathname, // 登入成功後的回調網址（不要帶 ? 參數）
    container: "#twbible_login"   // 登入按鈕容器
});
```

> **`back` 不可以帶查詢字串（`?…`）。** 台灣聖經網是直接在 `back` 後面接上 `?token=…&state=…`，如果 `back` 本身已經有 `?`，回來的網址就會壞掉。請用 `window.location.origin + window.location.pathname`，不要用 `window.location.href`。`back` 的網域必須是您申請時登記的網域或它的子網域。

### 步驟 4：處理登入回調

使用者在台灣聖經網登入後，會帶著 `token` 和 `state` 兩個網址參數回到 `back` 網址。SDK 會自動：

1. 核對 `state` 是不是這個瀏覽器發出的（見下方「⚠️ 目前 SDK 的 state 限制」）；
2. 向台灣聖經網驗證 `token`；
3. 成功後在 `window` 觸發 `twbible:login` 事件，`event.detail` 是使用者資料 `{ ID, Email, Name, Username, Avatar }`；
4. 把網址上的 `token`、`state` 清掉。

`event.detail` 適合拿來在畫面上顯示使用者名稱。**要在您的網站建立登入狀態，一定要把 `token` 送到您的伺服器，用公鑰驗證後再相信裡面的資料**（見「安全性驗證」）。因為 SDK 會清掉網址上的 `token`，請在呼叫 `twbible.init()` 之前先把它取下來。

> **⚠️ 目前 SDK 的 state 限制**
>
> SDK 會自己產生一個 `state` 存在瀏覽器（`localStorage`），回來時拿網址上的 `state` 比對。但台灣聖經網伺服器不會採用 SDK 送來的 `state`，而是**自己另外產生一個**放回網址，所以兩者對不上，SDK 就不會去驗證 token，也**不會觸發 `twbible:login` 事件**。
>
> 在這個問題修好之前，建議改用**伺服器端流程**（協會的書目網、教會名錄就是這樣接的）：
>
> 1. 登入按鈕直接連到 `https://api.taiwanbible.com/sso/init.php?client_id=您的ID&back=您的回調網址`（`back` 一樣不帶查詢字串，記得做網址編碼）；
> 2. 使用者回到 `back` 時，您的伺服器從網址取得 `token`；
> 3. 伺服器用下方公鑰驗證 `token`（簽章、`iss`、`aud`、`exp`），通過後建立您自己的登入 session。
>
> 網址上的 `state` 是台灣聖經網產生的，您的網站無法事先知道它的值，所以不能拿來比對；防偽靠的是伺服器端驗證 token 的簽章與 `aud`。

## 📝 完整程式碼範例

```html
<!DOCTYPE html>
<html>
<head>
    <title>台灣聖經網 SSO 登入範例</title>
</head>
<body>
    <!-- 步驟 2：登入按鈕容器 -->
    <div id="twbible_login"></div>

    <!-- 步驟 1：引入 SDK -->
    <script src="https://api.taiwanbible.com/sso/sdk/sdk.min.js" crossorigin="anonymous"></script>

    <!-- 步驟 3：初始化 -->
    <script>
        // SDK 驗證成功後會清掉網址上的 token，要送給伺服器驗證的話，請在 init 之前先取下來
        const TOKEN_FROM_URL = new URLSearchParams(window.location.search).get('token');

        twbible.init({
            client_id: YOUR_CLIENT_ID,
            back: window.location.origin + window.location.pathname, // 不要帶 ? 參數
            container: "#twbible_login"
        });

        // 步驟 4：處理登入回調
        // ⚠️ 目前 SDK 的 state 核對會對不上，這個事件可能不會觸發（見上方「目前 SDK 的 state 限制」），
        //    正式上線建議改用伺服器端流程。
        // 使用者登入後會帶著 ?token=…&state=… 回到 back 網址；
        // SDK 會先核對 state、向台灣聖經網驗證 token，成功後觸發 twbible:login，
        // 然後把網址上的 token、state 清掉。
        window.addEventListener('twbible:login', function(event) {
            const profile = event.detail; // { ID, Email, Name, Username, Avatar }
            // 畫面上可以先用 profile 顯示使用者名稱；
            // 要在您的網站建立登入狀態，請把 token 送到您的伺服器驗證（見下方「安全性驗證」）。
            sendTokenToServer(TOKEN_FROM_URL);
        });
    </script>
</body>
</html>
```

## 🔒 安全性驗證

### JWT Token 驗證

為確保安全性，請務必在伺服器端驗證 Token。以下是驗證所需的公鑰：

```text
-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEiaMqkVpKS9Fc+zM7o+BkhUNRO2E/
iFic+aXN+vVoIGPc6/0htZ7k5jq2OWZaezq3/FazJxDZ5PSai+LuwlFsrQ==
-----END PUBLIC KEY-----
```

> 公鑰以 https://api.taiwanbible.com/sso/sdk/jwt.pem 為準；更換時會通知已申請的 client。請不要把上面這段寫死在程式裡，定期從該網址更新。

### 簽章格式：DER，不是標準 JOSE

Token 的 header 寫的是 `ES256`，但第三段簽章是 **ASN.1 DER 格式**（解碼後約 70–72 bytes），不是 JWT 標準（JOSE）要求的 64 bytes `r||s`。所以：

- `jsonwebtoken`、`jose` 這類標準 JWT 套件**會判定簽章無效**；
- 請自己用 ECDSA P-256 + SHA-256 驗證「`header.payload`」這段字串，簽章以 DER 格式讀入（例如 Node.js 內建 `crypto.verify`，預設就是 DER；PHP 的 `openssl_verify` 也是 DER）；
- 如果一定要用標準 JWT 套件，要先把簽章從 DER 轉成 64 bytes 的 `r||s` 再交給它。

### Node.js 驗證範例

```javascript
const crypto = require('crypto');
const fs = require('fs');

const publicKey = crypto.createPublicKey(fs.readFileSync('public.key'));

function verifyToken(token) {
    try {
        const [h, p, sig] = token.split('.');
        const header = JSON.parse(Buffer.from(h, 'base64url').toString());
        if (header.alg !== 'ES256') throw new Error('alg 不對');

        // 台灣聖經網的簽章是 DER 格式；crypto.verify 預設 dsaEncoding 就是 'der'
        const ok = crypto.verify(
            'sha256',
            Buffer.from(h + '.' + p),
            { key: publicKey, dsaEncoding: 'der' },
            Buffer.from(sig, 'base64url')
        );
        if (!ok) throw new Error('簽章無效');

        const decoded = JSON.parse(Buffer.from(p, 'base64url').toString());
        if (decoded.iss !== 'taiwanbible') throw new Error('iss 不對');
        // aud 是數字（您的 client_id），請自己比對
        if (Number(decoded.aud) !== Number(YOUR_CLIENT_ID)) {
            throw new Error('token 不是發給本站的');
        }
        const now = Date.now() / 1000;
        if (Number(decoded.exp) < now) throw new Error('token 已過期');
        // iat 要在 5 分鐘內（容許少量時鐘誤差）
        if (Math.abs(now - Number(decoded.iat)) > 300) throw new Error('token 簽發時間不對');
        return decoded;
    } catch (error) {
        console.error('Token verification failed:', error.message);
        return null;
    }
}
```

## 📊 回傳資料格式

成功登入後，JWT Token 會包含以下資訊：

```json
{
    "ID": "用戶ID",
    "Username": "用戶名",
    "Name": "用戶暱稱",
    "Email": "用戶信箱",
    "Avatar": "用戶頭貼網址（沒有頭貼時為空字串）",
    "iss": "taiwanbible",
    "aud": 123,
    "ev": 1,
    "iat": "簽發時間（Unix 秒）",
    "exp": "過期時間（Unix 秒，簽發後 24 小時）"
}
```

| 欄位 | 說明 |
|------|------|
| ID | 台灣聖經網用戶編號 |
| Username | 用戶名 |
| Name | 用戶暱稱 |
| Email | 用戶信箱 |
| Avatar | 頭貼網址，沒有頭貼時為空字串 |
| iss | 簽發者，固定為 `taiwanbible` |
| aud | 這張 token 是發給哪個 `client_id` 的（數字） |
| ev | 信箱是否已驗證：`1` 已驗證、`0` 未驗證 |
| iat | 簽發時間 |
| exp | 過期時間 |

## ⚠️ 重要注意事項

1. **安全性檢查清單**

   * ✅ 使用 HTTPS 進行所有通訊
   * ✅ 在伺服器端驗證 Token
   * ✅ 檢查 Token 的過期時間（`exp`）
   * ✅ 檢查 `iss` 是 `taiwanbible`、`aud` 是您自己的 `client_id`（避免別的網站的 token 拿來您這裡用）
   * ✅ 要用 Email 對應您網站既有的帳號時，只在 `ev` 為 `1`（信箱已驗證）時才對應
   * ✅ 檢查 `iat` 在 5 分鐘內，同一張 token 只收一次
   * ✅ 收 token 的端點要防 CSRF（例如先在 session 記下「登入進行中」，回來時核對）
   * ✅ 回調頁加 `<meta name="referrer" content="no-referrer">`，避免網址上的 token 經 Referer 外流
2. **常見問題處理**

   ```javascript
   function handleError(error) {
       console.error('Error:', error);
       // 實作適當的錯誤處理機制
   }
   ```

## 📚 API 參考

### 初始化選項

| 參數        | 類型     | 說明              |
| --------- | ------ | --------------- |
| client_id | Number | 您的客戶端 ID        |
| back      | String | 登入成功後的回調 URL（不可帶查詢字串 `?…`） |
| container | String | 登入按鈕容器的 CSS 選擇器 |

### 事件

| 事件名稱          | 說明         |
| ------------- | ---------- |
| twbible:login | 使用者登入回到 `back` 網址、SDK 驗證 token 成功後觸發；`event.detail` 為 `{ ID, Email, Name, Username, Avatar }` |

## 📞 技術支援

如有任何技術問題，請聯絡我們：
- Email：info@ccnda.org
