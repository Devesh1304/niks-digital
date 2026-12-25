import { useEffect, useRef, useState } from 'react';
import { translations } from './i18n';
import ContactPage from './ContactPage.jsx';
import NetworkBackground from './NetworkBackground.jsx';
import AboutPage from './AboutPage.jsx';
import ServicesPage from './ServicesPage.jsx';
import ProductsPage from './ProductsPage.jsx';
import './index.css';

const PHONE = '+919979705570';
const PHONE_DISPLAY = '99797 05570';
const WA_LINK = `https://wa.me/919737667050?text=${encodeURIComponent("Hi NIK'S DIGITAL! I'd like to discuss digital branding.")}`;
const CITIES = ['Lunawada', 'Godhra', 'Vadodara'];

/* Animates a number from 0 to target once the element scrolls into view */
function CountUp({ target, suffix = '', loop = false, duration: speed })  {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let frame = 0;
    let timer = 0;
    let visible = false;
    let busy = false;
    let done = false;

    const run = () => {
      busy = true;
      const t0 = performance.now();
      const duration = speed || (loop ? 6000 : 1800);
      const step = (now) => {
        const p = Math.min((now - t0) / duration, 1);
        setValue(Math.floor(p * target));
        if (p < 1) {
          frame = requestAnimationFrame(step);
          return;
        }
        if (!loop) {
          busy = false;
          done = true;
          return;
        }
        // Loop: hold at the target, reset to 0, and count again while on screen
        timer = setTimeout(() => {
          setValue(0);
          busy = false;
          if (visible) run();
        }, 1200);
      };
      frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !busy && !done) run();
    }, { threshold: 0.5 });
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [target, loop]);

  return <span ref={ref}>{value}{suffix}</span>;
}
/* Fades elements in as they scroll into view */
export function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setShown(true);
    }, { threshold: 0.12 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${shown ? 'visible' : ''} ${className}`}>
      {children}
    </div>
  );
}

function Navbar({ t, lang, setLang, onContactPage, active }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    ['home', '#home', t.home],
    ['about', '#/about', t.about],
    ['services', '#/services', t.services],
    ['products', '#/products', t.products],
    ['why', '#why', t.why],
    ['creatives', '#creatives', t.gallery],
    ['inquiry', '#inquiry', t.enquire || 'Enquire'],
    ['contact', '#/contact', t.contact],
  ];

  // On the contact page, section links jump back to the home page first
  const hrefFor = (href) => (onContactPage && !href.startsWith('#/') ? `./${href}` : href);

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <a href={hrefFor('#home')} className="brand">
        <img src="logo.png" alt="NIK'S DIGITAL" />
      </a>

      <nav className={`nav-links ${open ? 'open' : ''}`}>
        {links.map(([key, href, label]) => (
          <a
            key={key}
            href={hrefFor(href)}
            onClick={() => setOpen(false)}
            className={active === key ? 'active' : undefined}
            aria-current={active === key ? 'page' : undefined}
          >{label}</a>
        ))}
      </nav>

      <div className="nav-actions">
        <a href={`tel:${PHONE}`} className="nav-call">{t.callNow}</a>
        <div className="lang-toggle">
          <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
          <button className={lang === 'gu' ? 'active' : ''} onClick={() => setLang('gu')}>ગુ</button>
        </div>
        <button className="hamburger" onClick={() => setOpen(!open)} aria-label="Menu">
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}

/* A showcase video card: tap to open it full screen, where the Download button appears */
function ShowcaseVideo({ src, label }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="hm-video-item">
      <video
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={label}
        onClick={() => setOpen(true)}
      />
      {open && (
        <div className="hm-video-full" role="dialog" aria-modal="true" aria-label={label} onClick={() => setOpen(false)}>
          <div className="hm-video-full-box" onClick={(e) => e.stopPropagation()}>
            <video src={src} controls autoPlay playsInline />
            <div className="hm-video-full-bar">
              <a href={src} download className="hm-video-dl">Download</a>
              <button type="button" className="hm-video-close" onClick={() => setOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
/* Inquiry forms — post to 24x7 Marketing CRM endpoints */
const CONTACT_FORM_URL = 'https://crm.247marketing.in/api/v1/forms/01bb479c-e87c-416e-908b-3c4a937a5c2f/submit';
const SERVICE_OPTIONS = ['DIGITAL ADVERTISING', 'PROFESSIONAL BRANDING', 'VIDEO PRODUCTION', 'SOCIAL MEDIA MANAGEMENT', 'AI SOLUTION', 'WEB DEVELOPMENT'];

const CONSULTING_FORM_URL = 'https://crm.247marketing.in/api/v1/forms/c85da25c-9e4e-4504-9784-64945f80cb63/submit';
const BUSINESS_TYPE_OPTIONS = ['SHOP', 'SHOWROOM', 'CLINIC', 'HOSPITAL', 'CLASSES', 'SCHOOL', 'COMPANY', 'ORGANIZATION', 'REAL ESTATE', 'FACTORY'];

const PRODUCT_FORM_URL = 'https://crm.247marketing.in/api/v1/forms/0b254195-1c2e-4afe-954c-dd3dbf4a0835/submit';
const PRODUCT_OPTIONS = ['A SHAPE DIGITAL STANDEE', 'I SHAPE DIGITAL STANDEE', 'L SHAPE DIGITAL STANDEE', 'WALL MOUNT DIGITAL STANDEE', 'POLE MOUNT DIGITAL STANDEE'];

const INQUIRY_FORM_URL = 'https://crm.247marketing.in/api/v1/forms/5c190782-5b6a-4a25-b333-1293275056a4/submit';
const INQUIRY_TYPE_OPTIONS = ['DIGITAL MARKETING', 'PRODUCT', 'SERVICE', 'SOCIAL MEDIA PROMOTION', 'PHOTO SHOOT'];

function InquiryForm({ t, url, fieldName, options, legend }) {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: (fd.get('name') || '').toString().trim(),
      mobile_no: (fd.get('mobile_no') || '').toString().trim(),
      [fieldName]: fd.getAll(fieldName),
    };
    if (!payload.name || !payload.mobile_no) {
      setError(t.formMissing || 'Please fill in name and mobile number.');
      return;
    }
    setError('');
    setSending(true);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': '*/*' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('status ' + res.status);
      setDone(true);
      form.reset();
    } catch (err) {
      setError(t.formError || 'Could not send. Please try again or contact us on WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="contact-form cf-thanks">
        <h3>{t.formThanksTitle || 'Thank you!'}</h3>
        <p>{t.formThanksText || "We've received your enquiry. Our team will call you as soon as possible."}</p>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <input name="name" placeholder={t.formName} required />
      <input name="mobile_no" type="tel" placeholder={t.formPhone} required />
      <fieldset className="cf-services">
        <legend>{legend}</legend>
        <div className="cf-service-grid">
          {options.map((s) => (
            <label key={s} className="cf-service-opt">
              <input type="checkbox" name={fieldName} value={s} /> <span>{s}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p className="cf-error">{error}</p>}
      <button type="submit" className="btn btn-neon" disabled={sending}>
        {sending ? (t.formSending || 'Sending…') : t.formSend}
      </button>
    </form>
  );
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('nd-lang') || 'en'; } catch { return 'en'; }
  });
  const t = translations[lang];

  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const scrollToHash = (h) => {
      // Sub-page routes start with "#/" — reset to top of the new page
      if (!h || h.startsWith('#/')) {
        window.scrollTo(0, 0);
        return;
      }
      // Anchor targets like "#contact" — retry across frames until React paints the section
      const id = h.slice(1);
      let tries = 30;
      const tryScroll = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (tries-- > 0) {
          requestAnimationFrame(tryScroll);
        } else {
          window.scrollTo(0, 0);
        }
      };
      requestAnimationFrame(tryScroll);
    };

    const onHash = () => {
      const h = window.location.hash;
      setRoute(h);
      scrollToHash(h);
    };
    window.addEventListener('hashchange', onHash);
    scrollToHash(window.location.hash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    try { localStorage.setItem('nd-lang', lang); } catch { /* storage unavailable */ }
    document.documentElement.lang = lang === 'gu' ? 'gu' : 'en';
  }, [lang]);

  // Which nav item is active on each sub-page
  const pageKeys = {
    '#/about': 'about',
    '#/contact': 'contact',
    '#/services': 'services',
    '#/products': 'products',
  };

  // On the home page, the nav item follows the section in view
  const [section, setSection] = useState('home');

  useEffect(() => {
    if (route.startsWith('#/')) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setSection(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'why', 'creatives', 'contact'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [route]);

  const subPages = {
    '#/about': <AboutPage t={t} />,
    '#/contact': <ContactPage t={t} lang={lang} />,
    '#/services': <ServicesPage t={t} />,
    '#/products': <ProductsPage t={t} />,
  };

  if (subPages[route]) {
    return (
      <>
        <NetworkBackground fixed />
        <Navbar t={t} lang={lang} setLang={setLang} onContactPage active={pageKeys[route]} />
        {subPages[route]}
      </>
    );
  }

  return (
    <>
      <NetworkBackground fixed />
      <Navbar t={t} lang={lang} setLang={setLang} active={section} />

      {/* Hero */}
      <section className="hero" id="home">
        <div className="hero-glow" />
        <div className="hero-inner">
          <Reveal>
            <span className="eyebrow">Smart Branding · Smart Solutions</span>
            <h1>{t.heroTitle}</h1>
            <p className="hero-sub">{t.heroSub}</p>
            <div className="hero-cta">
              <a href="#services" className="btn btn-neon">{t.heroCta}</a>
              <a href="#consulting" className="btn btn-solid">{t.heroCta2}</a>
            </div>
          </Reveal>

          <div className="stats-strip">
            <div className="stat">
              <strong><CountUp target={150} suffix="+" loop /></strong>
              <span>{t.statProjects}</span>
              <span className="stat-bar" />
            </div>
            <div className="stat">
              <strong><CountUp target={50} suffix="+" loop /></strong>
              <span>{t.statClients}</span>
              <span className="stat-bar" />
            </div>
            <div className="stat">
              <strong><CountUp target={2} suffix="+" /></strong>
              <span>{t.statYears}</span>
              <span className="stat-bar" />
            </div>
            <div className="stat">
              <strong><CountUp target={25} suffix="+" loop /></strong>
              <span>{t.statCities}</span>
              <span className="stat-bar" />
            </div>
            <div className="stat">
              <strong><CountUp target={100} suffix="%" /></strong>
              <span>{t.statSatisfaction}</span>
              <span className="stat-bar" />
            </div>
          </div>
        </div>
      </section>

      {/* Live video showcase */}
      <section className="hm-videos">
        <Reveal className="section-head">
          <h2>Watch Our Work</h2>
          <p>Digital displays, branding and video in action.</p>
        </Reveal>
        <div className="hm-video-grid">
          <ShowcaseVideo src="videos/01.mp4" label="NIK'S DIGITAL video 1" />
          <ShowcaseVideo src="videos/02.mp4" label="NIK'S DIGITAL video 2" />
          <ShowcaseVideo src="videos/03.mp4" label="NIK'S DIGITAL video 3" />
          <ShowcaseVideo src="videos/04.mp4" label="NIK'S DIGITAL video 4" />
          <ShowcaseVideo src="videos/05.mp4" label="NIK'S DIGITAL video 5" />
        </div>
      </section>
      {/* Products */}
      <section className="hm-products">
        <Reveal className="section-head">
          <span className="eyebrow">{t.products}</span>
          <h2>{t.homePage.productsTitle}</h2>
          <p>{t.homePage.productsSub}</p>
        </Reveal>
        <div className="service-grid hm-product-grid">
          {t.productsPage.items.map((item, i) => (
            <Reveal key={item.title} className="service-card hm-product">
              <img src={`posters/${item.image}`} alt={item.title} loading="lazy" />
              <div className="hm-product-body">
                <span className="service-num">{item.tag}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <a href="#/products" className="btn btn-neon hm-learn">{t.homePage.learnMore}</a>
              </div>
              <span className="service-line" />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Banner */}
      <section className="hm-banner">
        <Reveal className="hm-banner-inner">
          <h2>{t.homePage.banner}</h2>
          <p>{t.homePage.bannerSub}</p>
        </Reveal>
      </section>

      {/* Encourage digital branding for growth */}
      <section className="hm-grow">
        <Reveal className="hm-grow-inner">
          <h2>{t.homePage.growTitle}</h2>
          <p>{t.homePage.growText}</p>
          <a href={WA_LINK} target="_blank" rel="noreferrer" className="btn btn-neon">{t.homePage.growBtn}</a>
        </Reveal>
      </section>
      {/* Brand strength */}
      <section className="brand">
        <Reveal className="section-head">
          <h2>{t.brandTitle}</h2>
          <p>{t.brandSub}</p>
        </Reveal>
        <div className="brand-points">
          {t.brandPoints.map((p, i) => (
            <Reveal key={p} className="point-card">
              <span className="point-icon" aria-hidden="true">{['🤝', '⭐', '📈', '🏆'][i]}</span>
              <h3>{p}</h3>
              <span className="point-bar" />
            </Reveal>
          ))}
        </div>
        <Reveal className="poster-frame">
          <img src="posters/branding.jpg" alt="Strong brand, strong business" loading="lazy" />
        </Reveal>
      </section>

      {/* Services */}
      <section className="services" id="services">
        <Reveal className="section-head">
          <h2>{t.servicesTitle}</h2>
          <p>{t.servicesSub}</p>
        </Reveal>
        <div className="service-grid">
          {t.svc.map(([title, desc], i) => (
            <Reveal key={title} className="service-card">
              <span className="service-num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
              <span className="service-line" />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="compare" id="why">
        <Reveal className="section-head">
          <h2>{t.compareTitle}</h2>
          <p>{t.compareSub}</p>
        </Reveal>
        <div className="compare-grid">
          <Reveal className="compare-col left">
            <h3>{t.compareLeft}</h3>
            <ul>
              {t.compareLeftItems.map(([h, d]) => (
                <li key={h}><strong>{h}</strong><span>{d}</span></li>
              ))}
            </ul>
          </Reveal>
          <div className="vs">VS</div>
          <Reveal className="compare-col right">
            <h3>{t.compareRight}</h3>
            <ul>
              {t.compareRightItems.map(([h, d]) => (
                <li key={h}><strong>{h}</strong><span>{d}</span></li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal className="poster-frame">
          <img src="posters/comparison.jpg" alt="Rental offers vs digital display" loading="lazy" />
        </Reveal>
      </section>

      {/* Savings */}
      <section className="savings">
        <Reveal className="section-head">
          <h2>{t.saveTitle}</h2>
          <p>{t.saveSub}</p>
        </Reveal>
        <div className="savings-grid">
          <Reveal className="save-left">
            <h3>{t.saveLeftLabel}</h3>
            <ul>
              {t.saveLeft.map((item) => (
                <li key={item}><span className="cross">✕</span>{item}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="save-center">
            <div className="coin">₹</div>
            <h3>{t.saveCenter}</h3>
            <p>{t.saveCenterSub}</p>
          </Reveal>
          <Reveal className="save-right">
            {t.saveRight.map(([h, d]) => (
              <div key={h} className="save-item">
                <strong>{h}</strong>
                <span>{d}</span>
              </div>
            ))}
          </Reveal>
        </div>
        <Reveal className="poster-frame">
          <img src="posters/cost-saving.jpg" alt="Reduce long-term expenses" loading="lazy" />
        </Reveal>
      </section>

      {/* Creatives */}
      <section className="creatives" id="creatives">
        <Reveal className="section-head">
          <h2>{t.creativesTitle}</h2>
          <p>{t.creativesSub}</p>
        </Reveal>
        <div className="creative-grid">
          <Reveal><img src="posters/digital-growth.jpg" alt="Transform your business digitally" loading="lazy" /></Reveal>
        </div>
      </section>

      {/* Industries */}
      <section className="hm-industries">
        <Reveal className="section-head">
          <h2>{t.homePage.industriesTitle}</h2>
          <p>{t.homePage.industriesSub}</p>
        </Reveal>
        <Reveal className="hm-chips">
          {t.homePage.industries.map((name) => (
            <span key={name} className="sv-chip">{name}</span>
          ))}
        </Reveal>
      </section>

      {/* Why choose us */}
      <section className="sv-why">
        <Reveal className="section-head">
          <h2>{t.homePage.whyTitle}</h2>
          <p>{t.homePage.whySub}</p>
        </Reveal>
        <div className="cp-cards">
          {t.homePage.why.map(([title, text], i) => (
            <Reveal key={title} className="cp-card">
              <div className="cp-icon">{['🎨', '🔧', '⚡', '♾️', '🤝', '📍'][i]}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="ab-cta">
        <Reveal className="ab-cta-box">
          <h2>{t.homePage.ctaTitle}</h2>
          <p>{t.homePage.ctaText}</p>
          <div className="cp-action-row">
            <a href="#contact" className="btn btn-neon">{t.homePage.ctaBtn}</a>
            <a href="#/contact" className="btn btn-solid">{t.contact}</a>
          </div>
        </Reveal>
      </section>

      {/* General Inquiry — direct-link form (niksdigitaltech.com/#inquiry) */}
      <section className="contact" id="inquiry">
        <Reveal className="section-head">
          <h2>{t.inquiryTitle || 'NIK\'S DIGITAL Inquiry'}</h2>
          <p>{t.inquirySub || 'Tell us what you are looking for and our team will get back to you as soon as possible.'}</p>
        </Reveal>
        <div className="consult-wrap">
          <Reveal>
            <InquiryForm
              t={t}
              url={INQUIRY_FORM_URL}
              fieldName="inquiry_type"
              options={INQUIRY_TYPE_OPTIONS}
              legend={t.inquiryLegend || 'What is your inquiry about?'}
            />
          </Reveal>
        </div>
      </section>

      {/* Free Consultation (digital consulting, business type) */}
      <section className="contact" id="consulting">
        <Reveal className="section-head">
          <h2>{t.consultTitle || 'Get a Free Consultation'}</h2>
          <p>{t.consultSub || 'Tell us about your business and we will suggest a plan that fits.'}</p>
        </Reveal>
        <div className="consult-wrap">
          <Reveal>
            <InquiryForm
              t={t}
              url={CONSULTING_FORM_URL}
              fieldName="service"
              options={BUSINESS_TYPE_OPTIONS}
              legend={t.consultLegend || 'Which best describes your business?'}
            />
          </Reveal>
        </div>
      </section>

      {/* Product Quote */}
      <section className="contact" id="product-quote">
        <Reveal className="section-head">
          <h2>{t.productQuoteTitle || 'Get a Product Quote'}</h2>
          <p>{t.productQuoteSub || 'Pick the digital standee you are interested in and we will send you pricing.'}</p>
        </Reveal>
        <div className="consult-wrap">
          <Reveal>
            <InquiryForm
              t={t}
              url={PRODUCT_FORM_URL}
              fieldName="select_product"
              options={PRODUCT_OPTIONS}
              legend={t.productQuoteLegend || 'Which product do you want?'}
            />
          </Reveal>
        </div>
      </section>

      {/* Service Inquiry */}
      <section className="contact" id="contact">
        <Reveal className="section-head">
          <h2>{t.contactTitle}</h2>
          <p>{t.contactSub}</p>
        </Reveal>
        <div className="contact-grid">
          <Reveal className="contact-info">
            <div className="info-block">
              <h4>{t.offices}</h4>
              <ul className="cities">
                {CITIES.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
            <div className="info-block">
              <h4>{t.callUs}</h4>
              <a href={`tel:${PHONE}`}>+91 {PHONE_DISPLAY}</a>
              <a href="tel:+919737667050">+91 97376 67050</a>
            </div>
            <a href={WA_LINK} target="_blank" rel="noreferrer" className="btn btn-neon whatsapp">WhatsApp</a>
          </Reveal>

          <Reveal>
            <InquiryForm
              t={t}
              url={CONTACT_FORM_URL}
              fieldName="select_service"
              options={SERVICE_OPTIONS}
              legend={t.formServiceLegend || 'Which service do you need?'}
            />
          </Reveal>
        </div>
      </section>

      <footer className="footer">
        <img src="logo.png" alt="NIK'S DIGITAL" className="footer-logo" />
        <p className="footer-tag">{t.footerTag}</p>
        <div className="footer-cities">Lunawada · Godhra · Vadodara</div><div className="footer-social"><a href="https://www.instagram.com/_niksdigital?fqnt=aDZmcjloejI0ajc3" target="_blank" rel="noopener" aria-label="Instagram"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" /></svg></a><a href="https://whatsapp.com/channel/0029Vb9iQpzEwEjtGaKsMw3z" target="_blank" rel="noopener" aria-label="WhatsApp Channel"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.41a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.27 8.24zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.77-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.17-.48-.29z"/></svg></a></div>
        <p className="copy">© {new Date().getFullYear()} NIK'S DIGITAL. {t.rights}</p><p className="copy dev-credit">Designed &amp; developed by D. Kachhia</p>
      </footer>

      <a href={WA_LINK} target="_blank" rel="noreferrer" className="whatsapp-float" aria-label="Chat on WhatsApp"><svg width="32" height="32" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.41a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.27 8.24zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.77-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.17-.48-.29z"/></svg></a>
    </>
  );
}
