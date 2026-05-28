# Pathly 職涯地圖

Pathly 是一個以地圖為入口的社區職涯探索平台。這個版本專為課堂展示與早期產品驗證設計，不需要 Supabase、Mapbox、Resend、Google OAuth、Vercel 或 GitHub 權限即可完整體驗主要流程。

## Demo 內容

- Onboarding 身份選擇：學生、老師、家長、職人
- 高雄苓雅區／鹽埕區的互動地圖式職人探索
- 職人詳情、開放時段、報名流程
- 本機職人後台：預約確認、婉拒、完成
- 本機時段管理與職人資料編輯
- 影響力頁面與心得評價展示

所有 demo 狀態都存在瀏覽器 `localStorage`，重新整理後仍會保留；換瀏覽器或清除網站資料就會重置。

商業模式與產品化策略請見 [`docs/BUSINESS_MODEL.md`](docs/BUSINESS_MODEL.md)。

## 開發指令

```bash
npm install
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)。

## 驗證

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

這台 Windows 環境的系統 Node 22.11 在中文路徑下執行 npm shim 會異常，所以 npm scripts 已指定使用 Codex 內建 Node runtime。若換到一般英文路徑或新版 Node，可再把 scripts 改回一般 `next` / `eslint` / `tsc` 指令。

`npm test` 使用 TypeScript 編譯加 Node 內建 test runner，不需要額外測試套件；目前覆蓋 demo 資料排序、時段狀態、預約容量、狀態更新與本機身份保存。
