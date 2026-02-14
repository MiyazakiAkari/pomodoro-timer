# ポモドーロタイマー

Docker と Next.js を使用して構築されたポモドーロタイマーアプリケーションです。

## 機能

- ⏱️ 25分の作業フェーズと5分の休憩フェーズ
- ⏸️ 一時停止・再開機能
- 🔄 リセット機能
- ⏭️ フェーズスキップ機能
- 📊 セッションカウント
- 🎨 美しいUI（Tailwind CSS使用）

## 要件

- Docker
- Docker Compose
- または Node.js 20+

## セットアップ

### Dockerを使用する場合

1. リポジトリをクローンします：

```bash
cd pomodoro-timer
```

2. Dockerコンテナをビルド・実行します：

```bash
docker-compose up --build
```

3. ブラウザで http://localhost:3000 を開きます

### ローカル開発環境

1. 依存関係をインストールします：

```bash
npm install
```

2. 開発サーバーを起動します：

```bash
npm run dev
```

3. ブラウザで http://localhost:3000 を開きます

## プロジェクト構造

```
pomodoro-timer/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   └── PomodoroTimer.tsx
├── public/
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## 使用方法

1. **開始ボタン** - タイマーを開始します
2. **一時停止ボタン** - タイマーを一時停止します
3. **リセット** - タイマーをリセットして初期状態に戻します
4. **スキップ** - 現在のフェーズをスキップして次のフェーズに進みます

## カスタマイズ

作業時間と休憩時間は、[src/components/PomodoroTimer.tsx](src/components/PomodoroTimer.tsx) で変更できます：

```typescript
const WORK_DURATION = 25 * 60; // 25分
const BREAK_DURATION = 5 * 60; // 5分
```

## ビルド

```bash
npm run build
```

## デプロイ

### Dockerを使用する場合

```bash
docker-compose build
docker-compose up
```

アプリケーションは http://localhost:3000 でアクセス可能になります。

## ライセンス

MIT

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
