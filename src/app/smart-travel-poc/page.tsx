"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Map,
  MapPin,
  Plane,
  Ship,
  ChevronDown,
  Menu,
  X,
  Plus,
  ZoomIn,
} from "lucide-react";
import { contactInfo, faqData, howItWorksSteps, institutionalInfo as info } from "@/content/data";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { destinationPages as destinations, destinationLabels } from "@/content/destinationPages";
import { useLocale } from "@/core/i18n/LocaleContext";
import { destinationPath } from "@/core/routing/destinations";
import { ASSET_MANIFEST } from "@/features/travel-experience/assets/assetManifest";
import { contactCopy } from "@/features/marketing/ContactSection/content";
import { reviewsLabels } from "@/features/reviews/labels";
import { WhatsAppCta } from "@/shared/ui/WhatsAppCta";
import { useFlight } from "./useFlight";
import { copy, groups } from "./copy";
import s from "./journey.module.css";

const waypoints = ["embarque", "decolagem", "em-voo", "pouso"];
const anchors = ["destinos", "depoimentos", "agencia", "contato"];
const sealSrc = "/assets/brand/selo-cadastur.webp";
const arc = (
  <svg className={s.arc} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 100 Q50 -100 100 100" vectorEffect="non-scaling-stroke" />
  </svg>
);
const logo = (
  <Image
    src="/assets/brand/cadife-logo-horizontal.webp"
    alt="CADIFE Tour"
    width={196}
    height={67}
    unoptimized
  />
);
type Panel = "seal" | "all" | "history" | "business" | "menu" | "social";

export default function SmartTravelPrototype() {
  const { locale, setLocale } = useLocale();
  const t = copy[locale],
    names = destinationLabels[locale],
    about = aboutInstitutionalCopy[locale],
    contact = contactCopy[locale];
  const [scene, select] = useState("peru");
  const [panel, setPanel] = useState<Panel>("all");
  const modal = useRef<HTMLDialogElement>(null);
  const show = (key: Panel) => {
    setPanel(key);
    modal.current?.showModal();
  };
  const index = destinations.findIndex((d) => d.scene === scene);
  const current = destinations[index];

  const active = groups.findIndex((group) => group.includes(scene));
  const media = ASSET_MANIFEST.destinations[scene as keyof typeof ASSET_MANIFEST.destinations];
  const { runway, stages, video, card, atSea } = useFlight(scene, media.videoSrc);
  const [fromCabin, setFromCabin] = useState(false);
  if (!current) throw new Error("Unknown destination");
  function cycle(delta: number) {
    const next = destinations[(index + delta + destinations.length) % destinations.length];
    if (next) select(next.scene);
  }
  function jump(id: string) {
    modal.current?.close();
    document.getElementById(id)?.focus({ preventScroll: true });
  }
  const links = anchors.map((id, i) => (
    <a key={id} href={"#" + id} onClick={() => jump(id)}>
      {t.nav[i]}
    </a>
  ));
  const article: Record<string, string> = {
    chile: "o ",
    peru: "o ",
    brasil: "o ",
    espanha: "a ",
    italia: "a ",
    franca: "a ",
    argentina: "a ",
  };
  const cta =
    locale === "pt"
      ? t.discuss + " " + (article[scene] ?? "") + names[scene] + " no WhatsApp"
      : t.discuss + " " + names[scene] + " · WhatsApp";
  return (
    <main className={s.page}>
      <a className={s.skip} href="#destinos">
        {t.skip}
      </a>
      <div id="embarque" ref={runway} className={s.runway}>
        {waypoints.slice(1).map((id, i) => (
          <div
            key={id}
            id={id}
            className={s.landmark}
            style={{ "--waypoint": (i + 1) / 3 } as React.CSSProperties}
            aria-hidden="true"
          />
        ))}
        {scene === "cruzeiros" && (
          <div
            id="alto-mar"
            className={s.landmark}
            style={{ "--waypoint": 0.8 } as React.CSSProperties}
            aria-hidden="true"
          />
        )}
        <section className={s.hero}>
          <Image
            priority
            unoptimized
            fill
            alt=""
            data-cabin=""
            className={s.cabin}
            src="/assets/smart-travel-poc/cabin.webp"
          />
          <div className={s.sky} aria-hidden="true">
            <Image fill unoptimized alt="" src="/assets/smart-travel-poc/clouds.webp" />
            <video ref={video} muted playsInline preload="none" aria-hidden="true" />
          </div>
          <header className={s.header}>
            <a href="#embarque">{logo}</a>
            <nav>{links}</nav>
            <div className={s.actions}>
              <label>
                <select
                  aria-label={t.language}
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as typeof locale)}
                >
                  <option value="pt">PT</option>
                  <option value="en">EN</option>
                  <option value="es">ES</option>
                </select>
                <ChevronDown size={17} />
              </label>
              <WhatsAppCta source="header" className={s.primary} aria-label={t.chat}>
                <span>{t.chat}</span>
              </WhatsAppCta>
              <button className={s.menu} aria-label={t.menu} onClick={() => show("menu")}>
                <Menu />
              </button>
            </div>
          </header>
          <div className={s.intro}>
            <p className={s.tag}>{t.start}</p>
            <h1>
              {t.headline.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </h1>
            <p>{t.subtitle}</p>
            <a href="#pouso">
              <ArrowDown />
              {t.scroll}
            </a>
          </div>
          <div className={s.arrival}>
            <p className={s.tag}>{names[scene]}</p>
            <h2>{t.places[index]}</h2>
            <a href="#destinos">
              <ArrowDown />
              {t.explore}
            </a>
          </div>
          <div className={s.flight}>
            <div className={s.track} data-track="" data-sea={atSea || undefined}>
              {arc}
              <span className={s.trail}>{arc}</span>
              <Plane className={s.aircraft} aria-hidden="true" fill="currentColor" />
              {scene === "cruzeiros" && <Ship className={s.ship} aria-hidden="true" />}
              {waypoints.map((id, i) => (
                <a key={id} href={atSea && i === 2 ? "#alto-mar" : "#" + id}>
                  {atSea && i >= 2 ? t.sea[i - 2] : t.flight[i]}
                </a>
              ))}
            </div>
            <button
              onClick={() => {
                setFromCabin(true);
                show("all");
              }}
            >
              <Map />
              {t.view}
            </button>
          </div>
        </section>
      </div>
      <div className={s.wrap}>
        <section id="destinos" tabIndex={-1} className={s.explore}>
          <div>
            <p className={s.tag}>{t.explore}</p>
            <h2>{t.question}</h2>
            {t.filters.map((item, i) => (
              <button
                key={item}
                className={s.filter}
                aria-pressed={active === i}
                onClick={() => select(groups[i]?.[0] ?? scene)}
              >
                {item}
                {active === i && <ArrowRight />}
              </button>
            ))}
            <button
              className={s.link}
              onClick={() => {
                setFromCabin(false);
                show("all");
              }}
            >
              {t.all}
              <ArrowUpRight />
            </button>
          </div>
          <div ref={card} className={s.postcard}>
            <div className={s.destinationFrame}>
              <Image key={scene} src={media.stillImage} loading="eager" fill unoptimized alt="" />
            </div>
            <div aria-live="polite" aria-atomic="true">
              <p>
                <MapPin size={18} />
                {names[scene]}
              </p>
              <h3>{t.places[index]}</h3>
              <a className={s.link} href={destinationPath(current.slug, locale)}>
                {t.route}
                <ArrowUpRight />
              </a>
            </div>
            <div className={s.arrows}>
              <button aria-label={t.prev} onClick={() => cycle(-1)}>
                <ArrowLeft />
              </button>
              <button aria-label={t.next} onClick={() => cycle(1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
        </section>
        <section className={s.process}>
          <p className={s.tag}>{t.planning}</p>
          <div className={s.heading}>
            <h2>{t.travel}</h2>
            <p>{t.promise}</p>
          </div>
          <ol ref={stages}>
            {howItWorksSteps.map((step, i) => (
              <li key={step.stepNumber}>
                {!i && <Plane aria-hidden="true" fill="currentColor" />}
                <h3>{t.steps[i]}</h3>
                <p>{step.description[locale]}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <div className={s.light}>
        <div className={s.wrap}>
          <section id="depoimentos" tabIndex={-1} className={s.trust}>
            <div>
              <p className={s.tag}>{t.google}</p>
              <h2>{reviewsLabels[locale].title}</h2>
              <a
                className={s.link}
                href={contactInfo.googleReviewsUrl}
                target="_blank"
                rel="noreferrer"
              >
                {reviewsLabels[locale].seeAll}
                <ArrowUpRight />
              </a>
            </div>
            <div className={s.registry}>
              <button
                type="button"
                className={s.seal}
                aria-haspopup="dialog"
                aria-label={t.seal}
                title={t.seal}
                onClick={() => show("seal")}
              >
                <Image unoptimized src={sealSrc} width={480} height={663} alt="" />
                <ZoomIn aria-hidden="true" size={30} />
              </button>
              <div>
                <h3>{t.official}</h3>
                <p>Cadastur {info.cadastur.number}</p>
                <a
                  className={s.link}
                  href={info.cadastur.verificationUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t.verify}
                  <ArrowUpRight />
                </a>
              </div>
            </div>
          </section>
          <section id="agencia" tabIndex={-1} className={s.agency}>
            <div className={s.origin}>
              <p className={s.tag}>{about.nameTitle}</p>
              <dl>
                {about.nameParts.slice(0, 3).map(({ token, label }) => (
                  <div key={token}>
                    <dt>{token}</dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
              <div className={s.signature}>
                {arc}
                <Plane aria-hidden="true" fill="currentColor" />
              </div>
            </div>
            <div>
              <p className={s.tag}>{about.eyebrow}</p>
              <h2>{t.about}</h2>
              <p>{t.intro}</p>
              <div className={s.more}>
                {(["history", "business"] as const).map((k) => (
                  <button key={k} className={s.link} onClick={() => show(k)}>
                    {t[k]}
                    <ArrowUpRight />
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
      <div className={s.wrap}>
        <section className={s.faq}>
          <h2>{t.faq}</h2>
          <div>
            {faqData.map((f) => (
              <details key={f.question.pt}>
                <summary>
                  {f.question[locale]}
                  <Plus />
                </summary>
                <p>{f.answer[locale]}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="contato" tabIndex={-1} className={s.contact}>
          <div>
            <h2>{contact.title}</h2>
            <p>{contact.humanMessage}</p>
          </div>
          <WhatsAppCta
            showIcon={false}
            source="faq_banner"
            destination={scene}
            destinationTitle={names[scene]}
            locale={locale}
            className={s.primary}
          >
            {cta}
            <ArrowUpRight />
          </WhatsAppCta>
        </section>
        <footer className={s.footer}>
          <a href="#embarque">{logo}</a>
          <span>© {new Date().getFullYear()} CADIFE Tour</span>
          <a href={"mailto:" + info.email}>{info.email}</a>
          <a href={"tel:+" + info.whatsapp.raw}>{info.whatsapp.formatted}</a>
          <button onClick={() => show("social")}>
            {t.social}
            <ChevronDown size={16} />
          </button>
          <a href={info.legalLinks.privacyPolicyUrl}>{t.privacy}</a>
          <a href={info.legalLinks.cookiePreferencesUrl}>Cookies</a>
        </footer>
      </div>
      <dialog ref={modal} className={s.dialog} aria-labelledby="panel-title">
        <div>
          <h2 id="panel-title">{panel === "seal" ? "Cadastur" : t[panel]}</h2>
          <button onClick={() => modal.current?.close()} aria-label={t.close}>
            <X />
          </button>
        </div>
        {panel === "seal" && (
          <>
            <Image
              className={s.enlarged}
              unoptimized
              src={sealSrc}
              width={480}
              height={663}
              alt={"Cadastur " + info.cadastur.number}
            />
            <a href={info.cadastur.verificationUrl} target="_blank" rel="noreferrer">
              {t.verify}
              <ArrowUpRight />
            </a>
          </>
        )}
        {panel === "menu" && links}
        {panel === "all" &&
          destinations.map((d, i) => (
            <a
              key={d.scene}
              href={fromCabin ? "#pouso" : "#destinos"}
              onClick={() => {
                select(d.scene);
                jump(fromCabin ? "pouso" : "destinos");
              }}
            >
              {names[d.scene]} · {t.places[i]}
              <ArrowRight />
            </a>
          ))}
        {panel === "history" && about.history.map((text) => <p key={text}>{text}</p>)}
        {panel === "business" && (
          <>
            <p>{about.b2bDescription}</p>
            {about.b2bItems.map((text) => (
              <p key={text}>• {text}</p>
            ))}
            <a href={"mailto:" + info.email}>{info.email}</a>
          </>
        )}
        {panel === "social" &&
          info.socialLinks.map((item) => (
            <a key={item.id} href={item.url} target="_blank" rel="noreferrer">
              {item.name}
              <ArrowUpRight />
            </a>
          ))}
      </dialog>
    </main>
  );
}
