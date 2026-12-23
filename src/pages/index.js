import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import ServiceCards from '@site/src/components/ServiceCards';
import styles from './index.module.css';

// 首頁（2026-12-24 照小秘示意稿 docs-home-mock.html 正式化；Asana 1221811859255930）
// 配色只用協會官網 token（agent-shared/ccnda-design-guide.md 第一節），在 src/css/custom.css
function Hero() {
  return (
    <header className={styles.hero}>
      <div className="container">
        <Heading as="h1" className={styles.title}>
          協會服務開發者文件
        </Heading>
        <p className={styles.lead}>
          中華基督教網路發展協會把經文、教會、活動、新聞與書目資料整理成公開服務。這裡說明怎麼把這些資料接到您的網站或
          App，讓更多人找到信仰資源。
        </p>
        <p className={styles.verse}>「祂的量帶通遍天下，祂的言語傳到地極。」詩篇 19:4</p>
      </div>
    </header>
  );
}

function Apply() {
  return (
    <section className={styles.section}>
      <Heading as="h2" id="apply">
        怎麼申請使用
      </Heading>
      <div className={styles.steps}>
        <ol>
          <li>標示「免申請」的服務可以直接使用，請合理控制呼叫頻率（每秒不超過 1 次）。</li>
          <li>
            需要金鑰或帳號串接的服務，請來信 <Link href="mailto:info@ccnda.org">info@ccnda.org</Link>
            ，寫明服務名稱、使用目的、網站網址與聯絡人。
          </li>
          <li>我們收到後會回信提供金鑰或 client_id，並說明使用範圍。</li>
          <li>資料有誤或想回報問題，也請寫信到同一個信箱。</li>
        </ol>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <Layout
      title="首頁"
      description="中華基督教網路發展協會公開服務的開發者文件：台灣聖經網新聞中心、活動訊息佈告、屬靈共同書目、華人教會機構名錄、以台灣聖經網帳號登入。">
      <Hero />
      <main className={styles.body}>
        <div className="container">
          <section className={styles.section}>
            <Heading as="h2" id="apis">
              可以使用的服務
            </Heading>
            <p className={styles.sub}>每張卡標示文件狀態：「已上線」可直接照著用，「整理中」近期補上。</p>
            <ServiceCards />
          </section>
          <Apply />
        </div>
      </main>
    </Layout>
  );
}
