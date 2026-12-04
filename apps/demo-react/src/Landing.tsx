import { useEffect, useState } from 'react'
import { LANDING_COPY, applyLang, detectLang, type Lang } from './landing-i18n'
import { SAMPLE_URL } from './sample-doc.ts'

// 发布信息集中维护：仓库或包名变化时只改这里。
const GITHUB_URL = 'https://github.com/chairui/kwebdoc-core'
const NPM_URL = 'https://www.npmjs.com/package/@kwebdoc/core'
const AUTHOR = 'chairui'
const AUTHOR_EMAIL = '10525379@qq.com'

const FEATURE_IMAGES = [
  '/shots/feature-table.png',
  '/shots/feature-image.png',
  '/shots/feature-color.png',
  '/shots/feature-find.png',
]
const ARCH_NAMES = ['@kwebdoc/core', '@kwebdoc/vue', '@kwebdoc/react']

// 「只读模式查看文档」：直接用同域 sample.docx，编辑器内以 readOnly=1 打开。
const readOnlyHref = `#/editor?documentUrl=${encodeURIComponent(SAMPLE_URL)}&readOnly=1`

function GitHubIcon() {
  return (
    <svg className="kw-icon kw-icon-github" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

function NpmIcon() {
  return <span className="kw-icon kw-icon-npm" aria-hidden="true">npm</span>
}

export default function Landing() {
  const gridCells = Array.from({ length: 18 }, (_, i) => i + 1)
  const [lang, setLang] = useState<Lang>(detectLang)
  const t = LANDING_COPY[lang]

  useEffect(() => { applyLang(lang) }, [lang])

  return (
    <div className="kw-landing">
      <header className="kw-topbar">
        <div className="kw-wrap">
          <a className="kw-brand" href="#/">
            <span className="kw-logo">K</span>
            <span>kwebdoc</span>
          </a>
          <nav className="kw-nav">
            <a href="#features">{t.navFeatures}</a>
            <a href="#sample">{t.navSample}</a>
            <a href="#arch">{t.navArch}</a>
            <a href="#roadmap">{t.navRoadmap}</a>
          </nav>
          <div className="kw-lang" role="group" aria-label={t.langLabel}>
            <button type="button" aria-pressed={lang === 'zh'} onClick={() => setLang('zh')}>中文</button>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
          </div>
          <div className="kw-nav-external">
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"><GitHubIcon /><span>GitHub</span></a>
            <a href={NPM_URL} target="_blank" rel="noopener noreferrer"><NpmIcon /><span>npmjs</span></a>
          </div>
        </div>
      </header>

      <main>
        <section className="kw-hero">
          <div className="kw-wrap kw-hero-grid">
            <div className="kw-hero-copy">
              <div className="kw-badge"><span className="kw-badge-dot" />{t.heroBadge}</div>
              <h1>{t.heroTitleLead}<br /><em>{t.heroTitleEm}</em></h1>
              <p>{t.heroDesc}</p>
              <div className="kw-cta-row">
                <a className="kw-btn kw-btn-primary" href="#/editor">{t.heroCtaPrimary} <span>→</span></a>
                <a className="kw-btn kw-btn-ghost" href="#sample">{t.heroCtaSecondary}</a>
              </div>
              <div className="kw-trust">
                <span>TypeScript</span><span>Vue 3</span><span>React</span><span>Vite 8</span><span>MIT</span>
              </div>
            </div>

            <div className="kw-hero-visual" aria-label={t.heroVisualLabel}>
              <div className="kw-browser">
                <div className="kw-browser-bar">
                  <span className="kw-dot" /><span className="kw-dot" /><span className="kw-dot" />
                  <span className="kw-url">kwebdoc · /editor</span>
                </div>
                <div className="kw-editor-mock">
                  <div className="kw-mock-toolbar">
                    <span className="kw-tool-icon">↶</span><span className="kw-tool-icon">↷</span>
                    <span className="kw-tool-sep" />
                    <span className="kw-tool-icon">B</span><span className="kw-tool-icon">I</span><span className="kw-tool-icon is-active">U</span>
                    <span className="kw-tool-icon">S</span><span className="kw-tool-icon" style={{ color: '#e5484d' }}>A</span>
                    <span className="kw-tool-sep" />
                    <span className="kw-tool-icon">☰</span><span className="kw-tool-icon">▦</span><span className="kw-tool-icon">⌕</span>
                  </div>
                  <div className="kw-mock-stage">
                    <div className="kw-mock-page">
                      <h3>Demonstration of DOCX support</h3>
                      <p>This document demonstrates the ability to convert the various typographic features in a Word document.</p>
                      <h4>Inline formatting</h4>
                      <p>
                        Here is some <b>bold</b>, <i>italic</i>, underlined and struck out text.
                        Now we see some <span className="kw-red">red</span>, <span className="kw-green">green</span> and
                        <span className="kw-blue">blue</span> text. Some text with a <span className="kw-hl">yellow highlight</span>.
                      </p>
                      <table className="kw-mini-table">
                        <thead><tr><th>ITEM</th><th>NEEDED</th></tr></thead>
                        <tbody><tr><td>Books</td><td>1</td></tr><tr><td>Pens</td><td>3</td></tr></tbody>
                      </table>
                      <h4>Tables</h4>
                      <p>Tables in Word can vary from the extremely simple to the extremely complex.</p>
                    </div>
                    <div className="kw-float-card kw-float-table">
                      <div className="kw-float-title">{t.heroFloatTitle}</div>
                      <div className="kw-grid-insert">
                        {gridCells.map((n) => <i key={n} className={n <= 8 ? 'is-on' : ''} />)}
                      </div>
                      <div className="kw-float-row"><span>{t.heroFloatCells}</span><b>{t.heroFloatConfirm}</b></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="kw-strip">
          <div className="kw-wrap">
            {t.stats.map((stat) => <div className="kw-stat" key={stat.value}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}
          </div>
        </section>

        <section id="features" className="kw-section">
          <div className="kw-wrap">
            <div className="kw-section-head">
              <div className="kw-kicker">{t.featuresKicker}</div>
              <h2>{t.featuresTitle}</h2>
              <p>{t.featuresDescLead}<code>sample.docx</code>{t.featuresDescTail}</p>
            </div>

            <div className="kw-feature-grid">
              {t.features.map((feature, i) => (
                <article className="kw-feature-card" key={feature.title}>
                  <div className="kw-visual">
                    <img src={FEATURE_IMAGES[i]} alt={feature.alt} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="sample" className="kw-section kw-sample">
          <div className="kw-wrap kw-sample-grid">
            <div className="kw-sample-copy">
              <div className="kw-kicker">{t.sampleKicker}</div>
              <h2>{t.sampleTitle}</h2>
              <p>{t.sampleDescLead}<code>sample.docx</code>{t.sampleDescTail}</p>
              <div className="kw-sample-list">
                {t.sampleTags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
              <div className="kw-cta-row">
                <a className="kw-btn kw-btn-primary" href="#/editor?sample=1">{t.sampleOpen} <span>→</span></a>
                <a className="kw-btn kw-btn-ghost" href={readOnlyHref}>{t.sampleDownload}</a>
              </div>
            </div>

            <div className="kw-sample-preview">
              <span className="kw-doc-tag">{t.sampleDocTag}</span>
              <div className="kw-paper">
                <h3>Demonstration of DOCX support</h3>
                <p>This document demonstrates the ability to convert the various typographic features in a Microsoft Word document.</p>
                <h4>Text Formatting</h4>
                <p>Here is some <b>bold</b>, <i>italic</i>, <span className="kw-red">red</span>, <span className="kw-green">green</span> and <span className="kw-blue">blue</span> text.</p>
                <table className="kw-mini-table">
                  <thead><tr><th>ITEM</th><th>NEEDED</th></tr></thead>
                  <tbody><tr><td>Books</td><td>1</td></tr><tr><td>Pens</td><td>3</td></tr><tr><td>Notebooks</td><td>2</td></tr></tbody>
                </table>
                <h4>Tables</h4>
                <p>Tables in Word can vary from the extremely simple to the extremely complex.</p>
                <h4>Lists</h4>
                <p>Bulleted List · Numbered List · Multi-level Lists</p>
              </div>
            </div>
          </div>
        </section>

        <section id="arch" className="kw-section kw-arch">
          <div className="kw-wrap">
            <div className="kw-section-head">
              <div className="kw-kicker">{t.archKicker}</div>
              <h2>{t.archTitle}</h2>
              <p>{t.archDesc}</p>
            </div>
            <div className="kw-arch-grid">
              {t.archCards.map((card, i) => (
                <div className="kw-arch-card" key={card.tag}>
                  <div className="kw-arch-icon">{card.tag}</div>
                  <h3>{ARCH_NAMES[i]}</h3>
                  <p>{card.desc}</p>
                </div>
              ))}
            </div>
            <div className="kw-arch-note">{t.archNote}</div>
          </div>
        </section>

        <section id="roadmap" className="kw-section kw-roadmap">
          <div className="kw-wrap">
            <div className="kw-section-head">
              <div className="kw-kicker">{t.roadmapKicker}</div>
              <h2>{t.roadmapTitle}</h2>
              <p>{t.roadmapDesc}</p>
            </div>
            <div className="kw-roadmap-grid">
              {t.roadmapCards.map((card) => (
                <article className="kw-arch-card" key={card.tag}>
                  <div className="kw-arch-icon">{card.tag}</div>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </article>
              ))}
            </div>
            <div className="kw-arch-note">{t.roadmapNote}</div>
          </div>
        </section>

        <section className="kw-final">
          <div className="kw-wrap">
            <h2>{t.finalTitle}</h2>
            <p>{t.finalDesc}</p>
            <a className="kw-btn kw-btn-primary" href="#/editor">{t.finalCta} →</a>
          </div>
        </section>
      </main>

      <footer className="kw-footer">
        <div className="kw-wrap kw-footer-inner">
          <div className="kw-footer-legal">
            <strong>kwebdoc</strong>
            <span>© 2026 · MIT License</span>
          </div>
          <div className="kw-footer-author">
            <span>{t.footerAuthor}{AUTHOR}</span>
            <a href={`mailto:${AUTHOR_EMAIL}`}>{AUTHOR_EMAIL}</a>
          </div>
          <div className="kw-footer-links">
            <a className="kw-footer-disclaimer" href="/disclaimer.html">{t.footerDisclaimer}</a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"><GitHubIcon /><span>GitHub</span></a>
            <a href={NPM_URL} target="_blank" rel="noopener noreferrer"><NpmIcon /><span>npmjs</span></a>
            <span>{t.footerTagline}</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
