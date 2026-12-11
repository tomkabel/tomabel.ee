import { useSearchParams } from 'react-router-dom';
import Link from '../components/site/link';
import { useTranslation } from '../i18n/LanguageContext';
import SectionHeader from '../components/site/section-header';
import EntryRow from '../components/site/entry-row';
import CrossNav from '../components/site/cross-nav';
import { Callout } from '../components/site/article';
import { disclosures, type DisclosureKind } from '../content/site';

type Filter = 'all' | DisclosureKind;

// Filter tabs, in display order. `all` first, then the four kinds.
const FILTERS: { id: Filter; label: { en: string; et: string } }[] = [
  { id: 'all', label: { en: 'All', et: 'Kõik' } },
  { id: 'disclosure', label: { en: 'Disclosures', et: 'Avalikustamised' } },
  { id: 'teardown', label: { en: 'Teardowns', et: 'Analüüsid' } },
  { id: 'essay', label: { en: 'Essays', et: 'Esseed' } },
  { id: 'framework', label: { en: 'Frameworks', et: 'Raamistikud' } },
];

const isFilter = (value: string | null): value is Filter => FILTERS.some((f) => f.id === value);

export default function DisclosuresPage() {
  const { language } = useTranslation();
  // The active tab lives in the URL (?kind=essay), so other pages can link
  // straight to one kind and the choice survives reload and sharing.
  const [params, setParams] = useSearchParams();
  const kind = params.get('kind');

  // Only offer tabs that actually have entries, so no tab lands on an empty list.
  const available = FILTERS.filter(
    (f) => f.id === 'all' || disclosures.some((d) => d.kind === f.id),
  );
  // An unknown or empty ?kind= shows everything rather than an empty list.
  const filter: Filter = isFilter(kind) && available.some((f) => f.id === kind) ? kind : 'all';
  const setFilter = (f: Filter) => setParams(f === 'all' ? {} : { kind: f }, { replace: true });
  const shown = filter === 'all' ? disclosures : disclosures.filter((d) => d.kind === filter);

  return (
    <>
      <section className="border-b border-border px-6 pb-8 pt-section">
        <div className="mx-auto max-w-6xl">
          <SectionHeader
            label={language === 'en' ? 'Research' : 'Uuringud'}
            title={language === 'en' ? 'Research, teardowns, and arguments.' : 'Uuringud, analüüsid ja argumendid.'}
            intro={language === 'en'
              ? 'One surface for the technical work and the writing that connects it: disclosed vulnerability research, technical teardowns, architecture frameworks, and the shorter, more opinionated essays. Where research touches live systems, each page states its disclosure status: who was told, when, and what they said.'
              : 'Üks pind tehnilisele tööle ja seda siduvale kirjutamisele: avalikustatud haavatavuste uuringud, tehnilised analüüsid, arhitektuuriraamistikud ja lühemad, arvamuslikumad esseed. Kus uuringud puudutavad elavaid süsteeme, on igal lehel kirjas avalikustamise seis: keda teavitati, millal ja mida vastati.'}
          />
          <div className="mt-10 max-w-measure">
            <Callout label={language === 'en' ? 'The thesis' : 'Tees'}>
              {language === 'en' ? (
                <p>
                  One thesis runs under three separate arguments here, though nothing on this site
                  said so directly until now. The{' '}
                  <Link to="/disclosures/smart-id-achilles-heel" className="text-accent underline decoration-border underline-offset-4 hover:decoration-accent">
                    Smart-ID report
                  </Link>{' '}
                  says it about the phone: an approval not bound to what the user was shown is a
                  signal, not proof. The{' '}
                  <Link to="/disclosures/what-client-side-trust-is-actually-worth" className="text-accent underline decoration-border underline-offset-4 hover:decoration-accent">
                    client-side-trust essay
                  </Link>{' '}
                  says it about the browser: a client attestation is a self-report that becomes a
                  portable ticket the moment it is stored.{' '}
                  <Link to="/systems" className="text-accent underline decoration-border underline-offset-4 hover:decoration-accent">
                    Systems
                  </Link>
                  . That work turns the sentence into a product, with Proksimity as the concrete
                  example: check the session's context at the network edge, because the client's
                  account of itself is not enough. The academic version of the same claim, extended to AI agents driving
                  real browsers, is in the public SoK paper,{' '}
                  <a href="/disclosures/why-vlms-break-client-side-anti-fraud/" className="text-accent underline decoration-border underline-offset-4 hover:decoration-accent">
                    "SoK: Where Input Enters — Client-Side Anti-Automation When AI Agents Drive Unmodified Browsers"
                  </a>
                  .
                </p>
              ) : (
                <p>
                  Üks tees kannab siin kolme eraldi argumenti, kuigi miski sellel saidil ei ole seda
                  seni otse öelnud.{' '}
                  <Link to="/disclosures/smart-id-achilles-heel" className="text-accent underline decoration-border underline-offset-4 hover:decoration-accent">
                    Smart-ID raport
                  </Link>{' '}
                  ütleb seda telefoni kohta: kinnitus, mis ei ole seotud sellega, mida kasutajale
                  näidati, on signaal, mitte tõend.{' '}
                  <Link to="/disclosures/what-client-side-trust-is-actually-worth" className="text-accent underline decoration-border underline-offset-4 hover:decoration-accent">
                    Kliendipoolse usalduse essee
                  </Link>{' '}
                  ütleb seda brauseri kohta: kliendi atestatsioon on enesearuanne, mis muutub
                  teisaldatavaks piletiks hetkest, mil seda salvestatakse.{' '}
                  <Link to="/systems" className="text-accent underline decoration-border underline-offset-4 hover:decoration-accent">
                    Süsteemid
                  </Link>
                  , ja täpsemalt Proksimity, on see lause tootena: kontrolli seansi konteksti
                  võrguserva peal, sest kliendi enda aruanne ei ole piisav. Sama väite akadeemiline
                  versioon, laiendatuna TI-agentidele, mis juhivad päris brausereid, on
                  avalikustatud SoK-uuringus{' '}
                  <a href="/disclosures/why-vlms-break-client-side-anti-fraud/" className="text-accent underline decoration-border underline-offset-4 hover:decoration-accent">
                    "SoK: Where Input Enters — Client-Side Anti-Automation When AI Agents Drive Unmodified Browsers"
                  </a>
                  .
                </p>
              )}
            </Callout>
          </div>
        </div>
      </section>

      <div className="sticky top-[calc(theme(spacing.16)+1px)] z-30 border-b border-border bg-background px-6">
        <div className="mx-auto max-w-6xl">
          <div role="group" aria-label={language === 'en' ? 'Filter research' : 'Filtreeri uuringuid'} className="-mx-3 flex gap-1 overflow-x-auto py-2 md:flex-wrap">
            {available.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className={`label min-h-11 shrink-0 whitespace-nowrap rounded-control px-3 transition-colors duration-fast ${
                    active ? 'bg-surface-2 text-accent' : 'text-muted-foreground hover:bg-surface hover:text-foreground active:bg-surface-3'
                    }`}
                >
                  {f.label[language]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section aria-labelledby="disclosure-entries" className="pt-4">
        <h2 id="disclosure-entries" className="sr-only">
          {language === 'en' ? 'Entries' : 'Sissekanded'}
        </h2>
        {shown.map((d) => (
          <EntryRow
            key={d.title.en}
            title={d.title}
            blurb={d.blurb}
            type={d.type}
            meta={d.meta}
            tags={d.tags}
            href={d.href}
          />
        ))}
      </section>

      <CrossNav
        to="/systems"
        label={language === 'en' ? 'Systems' : 'Süsteemid'}
        blurb={language === 'en'
          ? 'The research is the findings and the arguments. The systems are what I ship under the threat models they describe — tools, security products, and backend services running in production.'
          : 'Uuringud on leiud ja argumendid. Süsteemid on see, mida tarnin nende kirjeldatud ohumudelite all — tööriistad, turvalahendused ja tootmises töötavad taustateenused.'}
        cta={language === 'en' ? 'Browse systems' : 'Sirvi süsteeme'}
      />
    </>
  );
}
