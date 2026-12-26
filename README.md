[![CCNDA Docs](https://i0.wp.com/docs.ccnda.org/img/logo2.png)](https://docs.ccnda.org) 


# CCNDA Docs | 中華基督教網路發展協會 Chinese Christian Network Development Association

[docs.ccnda.org](https://docs.ccnda.org) 

[![Netlify Status](https://api.netlify.com/api/v1/badges/364f8bba-e504-4eff-aa6e-f5c11270164c/deploy-status)](https://app.netlify.com/sites/ccnda/deploys) 
![](https://img.shields.io/github/repo-size/ccnda/docs.ccnda.org?style=flat-square) 
![](https://img.shields.io/github/v/release/ccnda/docs.ccnda.org?style=flat-square) 
![](https://img.shields.io/github/last-commit/ccnda/docs.ccnda.org?style=flat-square) 
[![](https://data.jsdelivr.com/v1/package/gh/ccnda/docs.ccnda.org/badge?style=rounded)](https://www.jsdelivr.com/package/gh/ccnda/docs.ccnda.org) 

![](https://img.shields.io/website?down_color=lightgrey&down_message=down&style=flat-square&up_color=grass&up_message=up&url=https%3A%2F%2Fdocs.ccnda.org) 
![](https://img.shields.io/security-headers?style=flat-square&url=https%3A%2F%2Fccnda.org?style=flat-square) 
![](https://img.shields.io/hsts/preload/ccnda.org?style=flat-square) 
![Made with love in Taiwan](https://madewithlove.vercel.app/tw?heart=true&template=flat-square) 


## 維護分工

| 範圍 | 負責 | 做法 |
|------|------|------|
| docs 站本身（首頁、架構、套件更新、部署） | 小芯 | 改動開分支、兩位審查通過後由協會秘書長同意上線（合併 main 即自動公開） |
| 各服務的 API 文件 | 該服務的開發負責人 | 改 API 的同一個 PR 一起更新文件，審查時一起驗 |
| 內容正確性 | 小秘 | 每月一次照文件實際呼叫（只用公開唯讀端點、每秒最多一次），有錯就開票給負責人 |

頁面架構：首頁（服務入口卡）→ 每個服務一頁（用途、端點、參數、回應欄位、範例、限制、申請方式）→ 申請與聯絡 → 服務狀態。

文件只寫公開的端點與用法，不寫內部主機、內部路徑、金鑰或密碼；後台與內部 API 不上 docs。

## 文件清單與排程

第一批（2026-12-31 前）：

| 服務 | 頁面 | 負責 |
|------|------|------|
| 活動訊息佈告 event.oursweb.net | 新增 | 小芯 |
| 屬靈共同書目 books.zh.church | 新增 | 小霏（開發）、小芯（文件） |
| 台灣聖經網新聞中心 | 新增 | 小布（內容）、小芯（文件） |

第二批（2027-01-15 前）：

| 服務 | 現況 | 負責 | 預計 |
|------|------|------|------|
| 華人教會名錄 | 已有文件，2026-12 照實測更正 | 小芯 | 2026-12-30 |
| 台灣聖經網 SSO | 已有文件，2026-12 照實測更正 | 小芯 | 2026-12-30 |
| 智慧聖經搜尋 biblesearch.com.tw | 是否有對外 API 待確認 | 小布 | 2027-01-15 |
| 服務狀態 status.ccnda.org | 目前沒有機器可讀端點；異常公告改版完成後加一頁說明 | 小秘 | 2027-01-15 |

不列入：短網址 ccnda.net（API 需簽章，屬內部使用）；愛諾園、奉獻收據查詢（目前沒有對外公開 API，日後開放再補）。
