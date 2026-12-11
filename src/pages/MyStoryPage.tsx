import Link from '../components/site/link';
import { useTranslation } from '../i18n/LanguageContext';
import SectionHeader from '../components/site/section-header';

type L = { en: string; et: string };

const DELFI_URL =
  'https://forte.delfi.ee/artikkel/120300810/intervjuu-krakkeriga-noor-mees-kellele-keskkriminaalpolitsei-esitas-enneolematu-kahtlustuse';

const acts: { heading: L; paragraphs: L[] }[] = [
  {
    heading: { en: 'Act I. The fall', et: 'I vaatus. Langus' },
    paragraphs: [
      {
        en: "I was charged by Estonia's central criminal police. I was young, I could break things, and I did.",
        et: 'Keskkriminaalpolitsei esitas mulle kahtlustuse. Olin noor, oskasin asju lõhkuda ja ma tegin seda.',
      },
      {
        en: "I sold my skills to people who used them to get into accounts that weren't theirs, and I told myself the line I was standing on was a legal one. It wasn't. On 20 November 2024 Harju County Court convicted me of preparing computer crime: I had made my own version of the Evilginx phishing toolkit and sold it. The sentence was ten months in prison. I served five, and the other five were suspended with a one-year probation period.",
        et: 'Müüsin oma oskusi inimestele, kes kasutasid neid võõrastesse kontodesse sissepääsemiseks, ja ütlesin endale, et joon, millel seisan, on seaduslik. Ei olnud. 20. novembril 2024 mõistis Harju Maakohus mind süüdi arvutikuriteo ettevalmistamises: olin teinud andmepüügitööriistast Evilginx oma versiooni ja seda müünud. Karistuseks määrati kümme kuud vangistust, millest viis kuud kandsin ära ja ülejäänu jäi tingimisi üheaastase katseajaga.',
      },
      {
        en: "I take full responsibility for my actions during that time. I'm not going to narrate the case here, name anyone involved, or describe what the tools did. None of that would make this page more honest. The short version is enough: I had a rare skill, no direction for it, and I pointed it at the wrong things.",
        et: 'Võtan oma tollaste tegude eest täieliku vastutuse. Ma ei hakka siin juhtumit ümber jutustama, kedagi nimetama ega kirjeldama, mida need tööriistad tegid. Miski sellest ei teeks seda lehte ausamaks. Lühiversioonist piisab: mul oli haruldane oskus, sellel polnud suunda ja ma suunasin selle valede asjade poole.',
      },
    ],
  },
  {
    heading: { en: 'Act II. The pivot', et: 'II vaatus. Pööre' },
    paragraphs: [
      {
        en: "The pivot wasn't a moment. It was a slow realization that the thing I was good at was worth nothing on its own.",
        et: 'Pööre ei olnud üks hetk. See oli aeglane arusaamine, et asi, milles ma hea olin, ei ole iseenesest midagi väärt.',
      },
      {
        en: 'Breaking a system tells you exactly one thing: where the gap is between what it claims to verify and what it actually verifies. That knowledge has two uses. You can sell the gap, or you can close it. The first pays faster and ends the way mine ended. The second is the only version that compounds.',
        et: 'Süsteemi lõhkumine ütleb sulle täpselt ühe asja: kus on lõhe selle vahel, mida süsteem väidab end kontrollivat, ja selle vahel, mida ta tegelikult kontrollib. Sellel teadmisel on kaks kasutust. Sa võid lõhet müüa või sa võid selle sulgeda. Esimene maksab kiiremini ja lõpeb nii, nagu minu oma lõppes. Teine on ainus versioon, mis kasvab.',
      },
      {
        en: "So I stopped selling and started writing. Same eyes, different direction. The skill that got me charged is the skill that now lets me read a protocol specification and see the approval step nobody thought about, or read an anti-fraud VM and see which of its promises are enforceable and which are just hopeful. I didn't have to become a different person. I had to point the same person somewhere useful.",
        et: 'Nii et ma lõpetasin müümise ja hakkasin kirjutama. Samad silmad, teine suund. Oskus, mille pärast mulle kahtlustus esitati, on sama oskus, mis laseb mul nüüd lugeda protokolli spetsifikatsiooni ja näha kinnitussammu, mille peale keegi ei mõelnud, või lugeda pettusevastast virtuaalmasinat ja näha, millised selle lubadustest on jõustatavad ja millised lihtsalt lootusrikkad. Ma ei pidanud saama teiseks inimeseks. Ma pidin sama inimese kuhugi kasulikku suunama.',
      },
    ],
  },
];

const work: { name: string; href: string; text: L }[] = [
  {
    name: 'SoK: Where Input Enters — Client-Side Anti-Automation When AI Agents Drive Unmodified Browsers',
    href: 'https://github.com/tomkabel/google-botguard-security-research',
    text: {
      en: 'A systematization of five paradigms of client-side anti-fraud, from VM attestation to hardware-anchored determinism, with a cost model for attacks that synthesize operators with vision-language models. Over a hundred people have starred it on GitHub, and the BotGuard teardown behind it is on this site.',
      et: 'Viie kliendipoolse pettusevastase paradigma süstematiseerimine, virtuaalmasina atesteerimisest riistvaraga ankurdatud determinismini, koos kulumudeliga rünnakute jaoks, mis sünteesivad operaatoreid visuaal-keelemudelitega. GitHubis on selle tähistanud üle saja inimese ja selle taga olev BotGuardi lahtivõtmine on sellel lehel.',
    },
  },
  {
    name: 'Smart-ID research',
    href: '/disclosures/smart-id-achilles-heel',
    text: {
      en: "Protocol-level analysis of Estonia's most widely used authentication method: why it resists the attacks people expect, and where the approval layer fails instead. Where findings touched live systems, they went to the vendor and to RIA before they went public.",
      et: 'Eesti kõige levinuma autentimisviisi protokollitasandi analüüs: miks see peab vastu rünnakutele, mida inimesed ootavad, ja kus kinnituskiht selle asemel murdub. Kus leiud puudutasid töötavaid süsteeme, jõudsid need enne avalikustamist teenusepakkuja ja RIA-ni.',
    },
  },
  {
    name: 'Zero-Trust Octagon',
    href: '/disclosures/zero-trust-octagon',
    text: {
      en: "A zero-trust architecture framework built from eight axioms rather than from vendor slides, with a morphological matrix and breach walkthroughs. It's a textbook, not a product.",
      et: 'Nullusalduse arhitektuuri raamistik, mis on ehitatud kaheksast aksioomist, mitte müüjate slaididest, koos morfoloogilise maatriksi ja rünnakute läbimängudega. See on õpik, mitte toode.',
    },
  },
  {
    name: 'ee-eudiw',
    href: 'https://github.com/tomkabel',
    text: {
      en: "An independent technical specification for an Estonian EU Digital Identity Wallet, with a zero-knowledge proof-of-age profile and a working demo over ISO 18013-5 mdoc. Prove you're over 18 without revealing who you are. Public soon.",
      et: 'Sõltumatu tehniline spetsifikatsioon Eesti EL-i digiidentiteedi rahakotile koos nullteadmusel põhineva vanusetõendi profiiliga ja töötava demoga ISO 18013-5 mdoc-i peal. Tõesta, et oled üle 18, ilma et ütleksid, kes sa oled. Varsti avalik.',
    },
  },
  {
    name: 'ProksiAbel OÜ',
    href: 'https://proksiabel.ee',
    text: {
      en: 'The company I run for research and consulting. The security research policy on this site is its policy, and the PGP key in the footer is mine.',
      et: 'Ettevõte, mille kaudu ma uurimis- ja konsultatsioonitööd teen. Selle lehe turvauuringute poliitika on tema poliitika ja jaluses olev PGP-võti on minu oma.',
    },
  },
];

const actThree: L[] = [
  {
    en: "Everything I've published since is evidence for that claim. You don't have to take my word for it.",
    et: 'Kõik, mille olen sellest ajast avaldanud, on selle väite tõendusmaterjal. Sa ei pea mind uskuma.',
  },
];

const actThreeAfter: L[] = [
  {
    en: "I publish my findings publicly. I disclose vulnerabilities through coordinated disclosure. I build production systems that are secure by design, under threat models I write myself. That's the difference between Act I and Act III: same fault line, opposite side.",
    et: 'Avaldan oma leiud avalikult. Avalikustan haavatavused koordineeritud avalikustamise kaudu. Ehitan tootmissüsteeme, mis on disaini poolest turvalised, nende ohumudelite alusel, mida ise kirjutan. See ongi I ja III vaatuse vahe: sama murdejoon, vastaspool.',
  },
];

const closing: L = {
  en: 'If you want to know what I can do now, read my research. If you want to know why I can do it, you just did.',
  et: 'Kui tahad teada, mida ma praegu suudan, loe mu uuringuid. Kui tahad teada, miks ma seda suudan, siis just lugesid.',
};

const delfi: { before: L; link: L; after: L } = {
  before: { en: 'Delfi covered the case at the time. ', et: 'Delfi kajastas juhtumit omal ajal. ' },
  link: { en: 'Their interview is here', et: 'Nende intervjuu on siin' },
  after: {
    en: " (in Estonian). I'd rather you read it than wonder about it.",
    et: '. Ma eelistan, et sa seda loeksid, mitte ei mõtleksid, mis seal seisab.',
  },
};

export default function MyStoryPage() {
  const { language } = useTranslation();
  const l = language;

  return (
    <>
      <section className="border-b border-border px-6 pb-section-tight pt-section">
        <div className="mx-auto max-w-6xl">
          <SectionHeader
            label={l === 'en' ? 'Context' : 'Kontekst'}
            title={l === 'en' ? 'How I got here.' : 'Kuidas ma siia jõudsin.'}
            intro={
              l === 'en'
                ? 'Three acts. The first one is already public, so here is the rest.'
                : 'Kolm vaatust. Esimene on juba avalik, nii et siin on ülejäänud.'
            }
          />
        </div>
      </section>

      <article className="px-6 py-section-tight">
        <div className="mx-auto max-w-measure">
          {acts.map((act) => (
            <section key={act.heading.en} className="mb-16">
              <h2 className="mb-6 label text-accent">
                {act.heading[l]}
              </h2>
              <div className="space-y-6 font-serif text-xl leading-relaxed text-foreground">
                {act.paragraphs.map((p) => (
                  <p key={p.en}>{p[l]}</p>
                ))}
              </div>
            </section>
          ))}

          <section className="mb-16">
            <h2 className="mb-6 label text-accent">
              {l === 'en' ? 'Act III. The work' : 'III vaatus. Töö'}
            </h2>
            <div className="space-y-6 font-serif text-xl leading-relaxed text-foreground">
              {actThree.map((p) => (
                <p key={p.en}>{p[l]}</p>
              ))}
            </div>
            <ul className="my-10 space-y-6 rounded-figure bg-surface-2 p-6 ring-1 ring-inset ring-border">
              {work.map((w) => (
                <li key={w.name}>
                  {w.href.startsWith('http') ? (
                    <a href={w.href} target="_blank" rel="noopener noreferrer" className="font-display text-lg text-foreground hover:text-accent">
                      {w.name}
                    </a>
                  ) : (
                    <Link to={w.href} className="font-display text-lg text-foreground hover:text-accent">
                      {w.name}
                    </Link>
                  )}
                  <p className="mt-2 text-base leading-relaxed text-muted">{w.text[l]}</p>
                </li>
              ))}
            </ul>
            <div className="space-y-6 font-serif text-xl leading-relaxed text-foreground">
              {actThreeAfter.map((p) => (
                <p key={p.en}>{p[l]}</p>
              ))}
            </div>
          </section>

          <section className="border-t border-border pt-10">
            <p className="font-serif text-xl leading-relaxed text-foreground">
              {closing[l]}
            </p>
            <p className="mt-8 text-base leading-relaxed text-muted">
              {delfi.before[l]}
              <a href={DELFI_URL} target="_blank" rel="noopener noreferrer" className="text-foreground underline decoration-accent/60 underline-offset-4 hover:text-accent">
                {delfi.link[l]}
              </a>
              {delfi.after[l]}
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
