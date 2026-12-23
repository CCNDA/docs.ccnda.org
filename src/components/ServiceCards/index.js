import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

// 服務入口卡（2026-12-24，照小秘示意稿；狀態依 12/24 盤點，Asana 1221810942006673）
// status：'ok' 文件已上線（有 to）；'soon' 文件整理中（還沒有頁面，不放連結，免得連到空頁）
// 新增一個服務的文件頁時：在這裡把該卡 status 改成 'ok'、補上 to
const SERVICES = [
  {
    name: '台灣聖經網新聞中心',
    desc: '取得最新基督教新聞標題、摘要與連結，可放進教會網站或週報。',
    status: 'soon',
    access: '免申請',
  },
  {
    name: '活動訊息佈告',
    desc: '查詢各地教會與機構的活動、依關鍵字搜尋、取得每月活動數與 RSS。',
    status: 'soon',
    access: '免申請',
  },
  {
    name: '屬靈共同書目',
    desc: '查詢中文基督教書目：分類、關鍵字、新書、熱門書、作者與出版社。',
    status: 'soon',
    access: '免申請',
  },
  {
    name: '華人教會機構名錄',
    desc: '依名稱、關鍵字或地圖範圍查詢教會與機構的地址、電話與聚會時間。',
    status: 'ok',
    access: '需申請金鑰',
    to: '/docs/church',
  },
  {
    name: '以台灣聖經網帳號登入',
    desc: '在您的網站加上「以台灣聖經網帳號登入」按鈕，會員不必另外註冊。',
    status: 'ok',
    access: '需申請',
    to: '/docs/twbible-sso',
  },
  {
    name: '服務狀態',
    desc: '協會各網站是否正常運作、異常時的處理進度，都在服務狀態頁公布。',
    status: 'ok',
    href: 'https://status.ccnda.org/',
    linkText: '看服務狀態 →',
  },
];

function Card({name, desc, status, access, to, href, linkText}) {
  return (
    <article className={styles.card}>
      <Heading as="h3" className={styles.cardTitle}>
        {name}
      </Heading>
      <p className={styles.desc}>{desc}</p>
      <div>
        <span className={status === 'ok' ? `${styles.tag} ${styles.ok}` : `${styles.tag} ${styles.soon}`}>
          {status === 'ok' ? '已上線' : '整理中'}
        </span>
        {access && <span className={styles.tag}>{access}</span>}
      </div>
      {status === 'ok' ? (
        <Link className={styles.go} to={to} href={href}>
          {linkText || '看說明 →'}
        </Link>
      ) : (
        <span className={styles.pending}>文件整理中</span>
      )}
    </article>
  );
}

export default function ServiceCards() {
  return (
    <div className={styles.grid}>
      {SERVICES.map((s) => (
        <Card key={s.name} {...s} />
      ))}
    </div>
  );
}
