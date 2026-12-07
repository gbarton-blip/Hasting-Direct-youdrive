import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

type IconName =
  | "home"
  | "car"
  | "chart"
  | "help"
  | "bluetooth"
  | "check"
  | "phone"
  | "location"
  | "motion"
  | "sync"
  | "shield"
  | "headset"
  | "chevron"
  | "arrow"
  | "close"
  | "calendar"
  | "clock"
  | "lock"
  | "send";

type View = "home" | "trips" | "score" | "help" | "consent" | "agent";
type Zone = "green" | "amber" | "red";
type Tone = "good" | "warning" | "danger" | "info";

const zoneTone: Record<Zone, Tone> = { green: "good", amber: "warning", red: "danger" };
const zoneLabel: Record<Zone, string> = {
  green: "Green · Good",
  amber: "Amber · Room to improve",
  red: "Red · Needs attention",
};

const viewTitles: Record<View, string> = {
  home: "Home",
  trips: "Trip history",
  score: "Your score",
  help: "Help",
  consent: "Privacy and consent",
  agent: "Agent companion",
};

const pairingSteps = [
  {
    eyebrow: "Step 1 of 4",
    title: "Find your YouDrive tab",
    copy: "Keep your tab close to your phone. It may take a few moments to appear.",
    icon: "bluetooth" as IconName,
    status: "Bluetooth is on",
  },
  {
    eyebrow: "Step 2 of 4",
    title: "Wake up your tab",
    copy: "Press and hold the button on your tab for 3 seconds. The light will flash blue.",
    icon: "motion" as IconName,
    status: "Waiting for your tab…",
  },
  {
    eyebrow: "Step 3 of 4",
    title: "Pair your tab",
    copy: "We found YD-4821 nearby. Check that this matches the number on the back of your tab.",
    icon: "bluetooth" as IconName,
    status: "YD-4821 connected",
  },
  {
    eyebrow: "Step 4 of 4",
    title: "You’re all set",
    copy: "Your tab is paired and ready. We’ll let you know if anything needs your attention.",
    icon: "check" as IconName,
    status: "Connection is healthy",
  },
];

type Factor = { label: string; rating: string; zone: Zone };
type Trip = {
  id: string;
  date: string;
  from: string;
  to: string;
  miles: string;
  duration: string;
  score: number;
  zone: Zone;
  factors: Factor[];
  insight: string;
};

const trips: Trip[] = [
  {
    id: "t1",
    date: "Today, 8:42 am",
    from: "Home",
    to: "Riverside Retail Park",
    miles: "8.4 mi",
    duration: "24 min",
    score: 82,
    zone: "green",
    factors: [
      { label: "Braking", rating: "Smooth", zone: "green" },
      { label: "Speed", rating: "Within limits", zone: "green" },
      { label: "Cornering", rating: "Smooth", zone: "green" },
      { label: "Phone use", rating: "None detected", zone: "green" },
    ],
    insight: "Gentle, early braking kept this trip comfortably in the green zone.",
  },
  {
    id: "t2",
    date: "Yesterday, 5:18 pm",
    from: "Office",
    to: "Home",
    miles: "12.1 mi",
    duration: "38 min",
    score: 68,
    zone: "amber",
    factors: [
      { label: "Braking", rating: "4 sudden stops", zone: "amber" },
      { label: "Speed", rating: "Within limits", zone: "green" },
      { label: "Cornering", rating: "Smooth", zone: "green" },
      { label: "Phone use", rating: "1 short pick-up", zone: "amber" },
    ],
    insight: "Rush-hour traffic meant a few sudden stops. A little more space ahead would help.",
  },
  {
    id: "t3",
    date: "Saturday, 11:06 am",
    from: "Home",
    to: "Westfield",
    miles: "5.7 mi",
    duration: "17 min",
    score: 91,
    zone: "green",
    factors: [
      { label: "Braking", rating: "Smooth", zone: "green" },
      { label: "Speed", rating: "Within limits", zone: "green" },
      { label: "Cornering", rating: "Smooth", zone: "green" },
      { label: "Phone use", rating: "None detected", zone: "green" },
    ],
    insight: "One of your best drives this month. Nicely done.",
  },
  {
    id: "t4",
    date: "Friday, 7:32 pm",
    from: "Station",
    to: "Home",
    miles: "3.2 mi",
    duration: "11 min",
    score: 54,
    zone: "red",
    factors: [
      { label: "Braking", rating: "Smooth", zone: "green" },
      { label: "Speed", rating: "Over limit 3 times", zone: "red" },
      { label: "Cornering", rating: "2 sharp turns", zone: "amber" },
      { label: "Phone use", rating: "None detected", zone: "green" },
    ],
    insight: "Speed in the 30 mph zone near the station lowered this score. Easing off there will make a big difference.",
  },
];

function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
  };
  const paths: Record<IconName, ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
      </>
    ),
    car: (
      <>
        <path d="m5 16-2-2 2-6h14l2 6-2 2" />
        <path d="M5 16v3M19 16v3M5 16h14M7 12h.01M17 12h.01" />
        <path d="m7 8 2-4h6l2 4" />
      </>
    ),
    chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20V7" />,
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.8 9a2.3 2.3 0 1 1 3.3 2.1c-.7.4-1.1.9-1.1 1.9M12 17h.01" />
      </>
    ),
    bluetooth: <path d="m7 7 10 10-5 4V3l5 4L7 17" />,
    check: <path d="m5 12 4 4L19 6" />,
    phone: (
      <>
        <rect x="6" y="2" width="12" height="20" rx="2" />
        <path d="M10 18h4" />
      </>
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    motion: (
      <>
        <path d="M4 16c3-8 5 4 8-4s5 4 8-4" />
        <path d="M4 20h16" />
      </>
    ),
    sync: (
      <>
        <path d="M20 7h-5V2" />
        <path d="M19 7a8 8 0 1 0 1 8" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    headset: (
      <>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
        <path d="M4 14h3v5H5a1 1 0 0 1-1-1v-4ZM20 14h-3v5h2a1 1 0 0 0 1-1v-4ZM17 19c0 2-2 2-4 2" />
      </>
    ),
    chevron: <path d="m9 6 6 6-6 6" />,
    arrow: <path d="M5 12h14M14 7l5 5-5 5" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 1 1 8 0v3" />
      </>
    ),
    send: (
      <>
        <path d="M21 3 10 14" />
        <path d="m21 3-7 18-4-7-7-4 18-7Z" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}

type ActionProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "text" | "icon";
  ariaLabel?: string;
};

function Action({
  children,
  variant = "primary",
  className = "",
  ariaLabel,
  type = "button",
  ...rest
}: ActionProps) {
  return (
    <button
      type={type}
      className={`action action--${variant} ${className}`}
      aria-label={ariaLabel}
      {...rest}
    >
      {children}
    </button>
  );
}

function Heading({
  level = 2,
  children,
  className = "",
  id,
}: {
  level?: 1 | 2 | 3;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      id={id}
      className={`heading heading--${level} ${className}`}
      tabIndex={level === 1 ? -1 : undefined}
    >
      {children}
    </Tag>
  );
}

function StatusPill({ status, children }: { status: Tone; children: ReactNode }) {
  return (
    <span className={`status status--${status}`}>
      <span aria-hidden="true" className="status__dot" />
      {children}
    </span>
  );
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Modal dialog: traps focus, closes on Escape, makes the page inert and restores focus on close. */
function Dialog({
  labelledBy,
  describedBy,
  onClose,
  children,
  className = "",
}: {
  labelledBy: string;
  describedBy?: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const previous = document.activeElement as HTMLElement | null;
    const page = document.getElementById("app-content");
    page?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";

    const focusables = () =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
    (node.querySelector<HTMLElement>("[data-autofocus]") ?? focusables()[0] ?? node).focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !node.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !node.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      page?.removeAttribute("inert");
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="modal-layer"
      onMouseDown={(event) => event.target === event.currentTarget && onCloseRef.current()}
    >
      <section
        ref={ref}
        className={`dialog ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
      >
        {children}
      </section>
    </div>,
    document.body,
  );
}

const navItems: { id: View; label: string; icon: IconName }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "trips", label: "Trips", icon: "car" },
  { id: "score", label: "Score", icon: "chart" },
  { id: "help", label: "Help", icon: "help" },
];

function BrandHeader({
  view,
  onNavigate,
}: {
  view: View;
  onNavigate: (view: View) => void;
}) {
  return (
    <header className="topbar">
      <img className="brand" src="/assets/hastings-direct.svg" alt="Hastings Direct" />
      <span className="product-name">YouDrive</span>
      <nav className="primary-nav" aria-label="Primary">
        <ul>
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="primary-nav__link"
                aria-current={view === item.id ? "page" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(item.id);
                }}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="topbar__actions">
        <Action
          variant="text"
          onClick={() => onNavigate("agent")}
          className="support-link"
          aria-current={view === "agent" ? "page" : undefined}
          ariaLabel="Agent view"
        >
          <Icon name="headset" size={20} /> <span>Agent view</span>
        </Action>
        <Action
          variant="icon"
          onClick={() => onNavigate("consent")}
          ariaLabel="Profile and consent settings"
          aria-current={view === "consent" ? "page" : undefined}
        >
          <span className="avatar" aria-hidden="true">
            AM
          </span>
        </Action>
      </div>
    </header>
  );
}

function HomeView({
  fixed,
  onPair,
  onFix,
  onOpenTrip,
  onNavigate,
}: {
  fixed: Record<string, boolean>;
  onPair: () => void;
  onFix: (key: string, label: string) => void;
  onOpenTrip: (trip: Trip) => void;
  onNavigate: (view: View) => void;
}) {
  const [lastFixed, setLastFixed] = useState<string | null>(null);
  useEffect(() => {
    // The fix button disappears once used, so move focus to that row's label.
    if (lastFixed) document.getElementById(`health-${lastFixed}`)?.focus();
  }, [lastFixed]);

  const health = [
    {
      key: "location",
      icon: "location" as IconName,
      label: "Location permission",
      detail: fixed.location ? "Always allowed" : "Set to “While using”",
      good: fixed.location,
      action: "Fix",
    },
    {
      key: "motion",
      icon: "motion" as IconName,
      label: "Motion & fitness",
      detail: "Allowed",
      good: true,
      action: "",
    },
    {
      key: "background",
      icon: "phone" as IconName,
      label: "Background activity",
      detail: fixed.background ? "On" : "Turned off",
      good: fixed.background,
      action: "Turn on",
    },
    {
      key: "sync",
      icon: "sync" as IconName,
      label: "Trip data sync",
      detail: fixed.sync ? "Up to date" : "Last synced 2 days ago",
      good: fixed.sync,
      action: "Sync now",
    },
  ];
  const healthy = health.filter((item) => item.good).length;
  const outstanding = 4 - healthy;
  const latest = trips[0];

  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <div>
          <p className="eyebrow">Your YouDrive companion</p>
          <Heading level={1} id="home-title">
            Good morning, Alex
          </Heading>
          <p className="hero__copy">Let’s make sure everything is ready for your next drive.</p>
        </div>
        <div className="hero__score">
          <div className="score-ring" aria-hidden="true">
            <strong>78</strong>
            <span>Good</span>
          </div>
          <p className="hero__score-text">
            <strong>Your driving score: 78</strong>
            <span>Green zone · Up 4 points this week</span>
          </p>
        </div>
      </section>

      <div className="content-grid">
        <div className="content-stack">
          <section className="pair-card" aria-labelledby="pair-card-title">
            <div className="pair-card__body">
              <div className="pair-card__icon" aria-hidden="true">
                <Icon name="bluetooth" size={28} />
              </div>
              <StatusPill status="info">Setup takes about 3 minutes</StatusPill>
              <Heading level={2} id="pair-card-title">
                Pair your YouDrive tab
              </Heading>
              <p>
                Connect your tab so we can reliably recognise your trips and keep your score up to
                date.
              </p>
              <Action onClick={onPair}>
                Start pairing <Icon name="arrow" size={20} />
              </Action>
            </div>
            <figure className="pair-card__media">
              <img
                src="/assets/youdrive-tab.jpg"
                alt="A YouDrive tab fixed to the inside of a car windscreen, with the driver holding their phone"
                loading="lazy"
              />
              <figcaption className="tab-chip" aria-hidden="true">
                <span className="tab-chip__dot" /> YD-4821
              </figcaption>
            </figure>
          </section>

          <section className="section-card health-card" aria-labelledby="health-title">
            <div className="section-card__head">
              <div>
                <p className="eyebrow">Phone health check</p>
                <Heading level={2} id="health-title">
                  {outstanding === 0
                    ? "Everything looks good"
                    : `${outstanding} ${outstanding === 1 ? "thing needs" : "things need"} attention`}
                </Heading>
                <p>These settings help YouDrive record trips accurately.</p>
              </div>
              <div
                className={`health-dial ${healthy === 4 ? "health-dial--good" : ""}`}
                style={{ "--done": `${(healthy / 4) * 100}%` } as CSSProperties}
              >
                <strong>{healthy}/4</strong>
                <span>
                  ready<span className="sr-only"> checks</span>
                </span>
              </div>
            </div>
            <ul className="health-list">
              {health.map((item) => (
                <li className="health-row" key={item.key}>
                  <span className="health-row__icon" aria-hidden="true">
                    <Icon name={item.icon} />
                  </span>
                  <span className="health-row__text" id={`health-${item.key}`} tabIndex={-1}>
                    <strong>{item.label}</strong>
                    <span>{item.detail}</span>
                  </span>
                  {item.good ? (
                    <StatusPill status="good">Ready</StatusPill>
                  ) : (
                    <Action
                      variant="secondary"
                      ariaLabel={`${item.action}: ${item.label}`}
                      onClick={() => {
                        onFix(item.key, item.label);
                        setLastFixed(item.key);
                      }}
                    >
                      {item.action}
                    </Action>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="side-stack" aria-label="Your YouDrive summary">
          <section className="mini-card" aria-labelledby="latest-trip-title">
            <div className="mini-card__title">
              <span className="icon-tile" aria-hidden="true">
                <Icon name="car" />
              </span>
              <Heading level={3} id="latest-trip-title">
                Latest trip
              </Heading>
            </div>
            <p className="trip-route">
              {latest.from} <Icon name="arrow" size={16} />
              <span className="sr-only">to</span> {latest.to}
            </p>
            <div className="trip-meta">
              <span>
                <Icon name="clock" size={16} /> {latest.duration}
              </span>
              <span>{latest.miles.replace("mi", "miles")}</span>
              <StatusPill status="good">
                {latest.score} · Green
              </StatusPill>
            </div>
            <Action variant="text" onClick={() => onOpenTrip(latest)}>
              View trip details <Icon name="chevron" size={18} />
            </Action>
          </section>
          <section className="mini-card mini-card--navy" aria-labelledby="consent-card-title">
            <span className="icon-tile icon-tile--inverse" aria-hidden="true">
              <Icon name="shield" />
            </span>
            <Heading level={3} id="consent-card-title">
              Your data, your choice
            </Heading>
            <p>See what’s collected, why we need it, and change your choices at any time.</p>
            <Action variant="secondary" onClick={() => onNavigate("consent")}>
              Manage consent
            </Action>
          </section>
          <section className="mini-card" aria-labelledby="week-title">
            <p className="eyebrow">This week</p>
            <Heading level={3} id="week-title">
              3 calmer drives
            </Heading>
            <p>Gentler braking made the biggest difference to your score.</p>
            <div
              className="week-bars"
              role="img"
              aria-label="Daily scores: Monday 68, Tuesday 74, Wednesday 71, Thursday 82, Friday 78"
            >
              {[68, 74, 71, 82, 78].map((value, index) => (
                <span key={index} className="week-bars__col">
                  <i style={{ "--bar": `${value}%` } as CSSProperties} />
                  <small>{["M", "T", "W", "T", "F"][index]}</small>
                </span>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

function ScoreBadge({ score, zone }: { score: number; zone: Zone }) {
  return (
    <div className={`score-badge score-badge--${zone}`}>
      <strong>{score}</strong>
      <span>{zone[0].toUpperCase() + zone.slice(1)}</span>
    </div>
  );
}

function TripsView({ onOpenTrip }: { onOpenTrip: (trip: Trip) => void }) {
  return (
    <section className="page-section" aria-labelledby="trips-title">
      <p className="eyebrow">Your journeys</p>
      <Heading level={1} id="trips-title">
        Trip history
      </Heading>
      <p className="page-intro">Review recorded trips and see what shaped each score.</p>
      <dl className="summary-strip">
        <div>
          <dt>Trips this week</dt>
          <dd>8</dd>
        </div>
        <div>
          <dt>Miles driven</dt>
          <dd>64.2</dd>
        </div>
        <div>
          <dt>Average score</dt>
          <dd>78 · Green</dd>
        </div>
      </dl>
      <ul className="trip-list">
        {trips.map((trip) => (
          <li className="trip-item" key={trip.id}>
            <div className="route-line" aria-hidden="true">
              <i />
              <span />
              <i />
            </div>
            <div className="trip-item__main">
              <span>{trip.date}</span>
              <Heading level={3}>
                <button
                  type="button"
                  className="trip-item__link"
                  onClick={() => onOpenTrip(trip)}
                  aria-describedby={`trip-score-${trip.id}`}
                >
                  {trip.from} to {trip.to}
                </button>
              </Heading>
              <small>
                {trip.miles} · {trip.duration} · Recorded automatically
              </small>
            </div>
            <div id={`trip-score-${trip.id}`} className="trip-item__score">
              <span className="sr-only">Score {trip.score}, {zoneLabel[trip.zone]}</span>
              <div aria-hidden="true">
                <ScoreBadge score={trip.score} zone={trip.zone} />
              </div>
            </div>
            <span className="trip-item__chevron" aria-hidden="true">
              <Icon name="chevron" />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TripDialog({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  return (
    <Dialog labelledBy="trip-dialog-title" describedBy="trip-dialog-summary" onClose={onClose}>
      <Action variant="icon" className="dialog-close" onClick={onClose} ariaLabel="Close trip details">
        <Icon name="close" />
      </Action>
      <div className="dialog-body dialog-body--left">
        <p className="eyebrow">{trip.date}</p>
        <Heading level={2} id="trip-dialog-title" className="dialog-title">
          {trip.from} to {trip.to}
        </Heading>
        <div className="trip-detail-summary" id="trip-dialog-summary">
          <ScoreBadge score={trip.score} zone={trip.zone} />
          <div>
            <strong>{zoneLabel[trip.zone]}</strong>
            <span>
              {trip.miles.replace("mi", "miles")} · {trip.duration}
            </span>
          </div>
        </div>
        <Heading level={3}>What shaped this score</Heading>
        <ul className="factor-list">
          {trip.factors.map((factor) => (
            <li key={factor.label}>
              <span>{factor.label}</span>
              <StatusPill status={zoneTone[factor.zone]}>{factor.rating}</StatusPill>
            </li>
          ))}
        </ul>
        <div className="notice">
          <Icon name="motion" />
          <p>{trip.insight}</p>
        </div>
        <div className="dialog-actions dialog-actions--end">
          <Action onClick={onClose} data-autofocus>
            Done
          </Action>
        </div>
      </div>
    </Dialog>
  );
}

function ScoreView() {
  const zones = [
    {
      zone: "green",
      label: "Green",
      range: "75–100",
      title: "You’re driving smoothly",
      copy: "Your speed, braking and cornering are mostly calm and consistent.",
    },
    {
      zone: "amber",
      label: "Amber",
      range: "60–74",
      title: "There’s room to improve",
      copy: "A few small changes could lift your score. Focus on one habit at a time.",
    },
    {
      zone: "red",
      label: "Red",
      range: "0–59",
      title: "Let’s work on this together",
      copy: "Frequent sudden braking, speeding or sharp cornering may be lowering your score.",
    },
  ];
  return (
    <section className="page-section" aria-labelledby="score-title">
      <p className="eyebrow">Plain-English score guide</p>
      <Heading level={1} id="score-title">
        Your score, explained
      </Heading>
      <p className="page-intro">
        Your score is a simple summary of recent driving. Colour is never used on its own—every zone
        has a clear text label.
      </p>
      <div className="score-feature">
        <div className="score-ring score-ring--large" aria-hidden="true">
          <strong>78</strong>
          <span>Green zone</span>
        </div>
        <div>
          <p className="sr-only">Your score is 78, in the green zone.</p>
          <StatusPill status="good">Good</StatusPill>
          <Heading level={2}>Smooth and steady</Heading>
          <p>
            Your score is based on speed, braking, acceleration, cornering and phone distraction.
          </p>
        </div>
      </div>
      <Heading level={2}>What the zones mean</Heading>
      <ul className="zone-list">
        {zones.map((item) => (
          <li className={`zone-card zone-card--${item.zone}`} key={item.zone}>
            <div className="zone-card__label">
              <span aria-hidden="true" />
              <strong>{item.label}</strong>
              <small>Scores {item.range}</small>
            </div>
            <div>
              <Heading level={3}>{item.title}</Heading>
              <p>{item.copy}</p>
            </div>
          </li>
        ))}
      </ul>
      <section className="section-card tip-card" aria-labelledby="tip-title">
        <span className="icon-tile" aria-hidden="true">
          <Icon name="motion" />
        </span>
        <div>
          <p className="eyebrow">Your next best step</p>
          <Heading level={3} id="tip-title">
            Leave a little more space
          </Heading>
          <p>
            More space means more time to brake gently. It’s the easiest way to improve your score
            this week.
          </p>
        </div>
      </section>
    </section>
  );
}

const consentItems = [
  {
    key: "trips",
    title: "Record and score my trips",
    copy: "Uses location and motion data to recognise journeys and calculate your driving score.",
    required: true,
  },
  {
    key: "service",
    title: "Service updates",
    copy: "Let us contact you about setup, connection problems and important YouDrive changes.",
    required: false,
  },
  {
    key: "research",
    title: "Help improve YouDrive",
    copy: "Share de-identified driving patterns to help us improve our products and services.",
    required: false,
  },
] as const;

type Choices = { service: boolean; research: boolean };

function ConsentView() {
  const [saved, setSaved] = useState<Choices>({ service: true, research: false });
  const [choices, setChoices] = useState<Choices>(saved);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const dirty = choices.service !== saved.service || choices.research !== saved.research;

  return (
    <section className="page-section narrow-section" aria-labelledby="consent-title">
      <p className="eyebrow">Privacy & consent</p>
      <Heading level={1} id="consent-title">
        You’re in control of your data
      </Heading>
      <p className="page-intro">
        Choose how your information is used. Essential trip processing is needed for YouDrive to
        work; optional uses are always your choice.
      </p>
      <ul className="consent-list">
        {consentItems.map((item) => {
          const titleId = `consent-${item.key}-title`;
          const copyId = `consent-${item.key}-copy`;
          return (
            <li className={`consent-row ${item.required ? "consent-row--required" : ""}`} key={item.key}>
              <div>
                <Heading level={3} id={titleId}>
                  {item.title}
                </Heading>
                <p id={copyId}>{item.copy}</p>
                {item.required && (
                  <small>
                    Required for YouDrive to work. To stop recording, you can pause YouDrive from
                    Help.
                  </small>
                )}
              </div>
              {item.required ? (
                <span className="consent-locked">
                  <Icon name="lock" size={18} />
                  Always on
                </span>
              ) : (
                <SwitchControl
                  checked={choices[item.key]}
                  labelledBy={titleId}
                  describedBy={copyId}
                  onChange={(next) =>
                    setChoices((previous) => ({ ...previous, [item.key]: next }))
                  }
                />
              )}
            </li>
          );
        })}
      </ul>
      <div className="notice">
        <Icon name="shield" />
        <p>
          <strong>Your policy price is not changed by optional consent choices.</strong>
          <br />
          You can update these settings whenever you like.
        </p>
      </div>
      <div className="save-row">
        <Action
          onClick={() => {
            setSaved(choices);
            setSavedAt(
              new Date().toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }),
            );
          }}
        >
          Save my choices
        </Action>
        <p className="save-status" role="status">
          {dirty ? (
            "You have unsaved changes."
          ) : savedAt ? (
            <>
              <Icon name="check" size={18} /> Choices saved at {savedAt}.
            </>
          ) : (
            ""
          )}
        </p>
      </div>
    </section>
  );
}

function SwitchControl({
  checked,
  labelledBy,
  describedBy,
  onChange,
}: {
  checked: boolean;
  labelledBy: string;
  describedBy: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <span className="switch-control">
      <span className="switch-control__state" aria-hidden="true">
        {checked ? "On" : "Off"}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className={`switch ${checked ? "switch--on" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span aria-hidden="true" className="switch__thumb" />
      </button>
    </span>
  );
}

const callbackSlots = [
  "Today, 2:00 – 2:30 pm",
  "Today, 4:30 – 5:00 pm",
  "Tomorrow, 9:00 – 9:30 am",
  "Tomorrow, 12:30 – 1:00 pm",
];

function CallbackDialog({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: (slot: string) => void;
}) {
  const [slot, setSlot] = useState(callbackSlots[0]);
  const name = useId();
  return (
    <Dialog labelledBy="callback-title" describedBy="callback-copy" onClose={onClose}>
      <Action variant="icon" className="dialog-close" onClick={onClose} ariaLabel="Close">
        <Icon name="close" />
      </Action>
      <form
        className="dialog-body dialog-body--left"
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm(slot);
        }}
      >
        <p className="eyebrow">Alex Morgan · Policy ending 4821</p>
        <Heading level={2} id="callback-title" className="dialog-title">
          Schedule a callback
        </Heading>
        <p className="dialog-copy" id="callback-copy">
          We’ll call the mobile number on the policy. The customer receives a text confirming the
          time.
        </p>
        <fieldset className="slot-group">
          <legend>Choose a time</legend>
          {callbackSlots.map((option) => (
            <label key={option} className="slot-option">
              <input
                type="radio"
                name={name}
                value={option}
                checked={slot === option}
                onChange={() => setSlot(option)}
              />
              <Icon name="calendar" size={20} />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
        <div className="dialog-actions dialog-actions--end">
          <Action variant="secondary" onClick={onClose}>
            Cancel
          </Action>
          <Action type="submit">Confirm callback</Action>
        </div>
      </form>
    </Dialog>
  );
}

function AgentView({ fixed }: { fixed: Record<string, boolean> }) {
  const [guideSentAt, setGuideSentAt] = useState<string | null>(null);
  const [callback, setCallback] = useState<string | null>(null);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const outstanding = ["location", "background", "sync"].filter((key) => !fixed[key]).length;

  const rows = [
    {
      icon: "bluetooth" as IconName,
      label: "Tab connection",
      detail: "YD-4821 · Seen 2 minutes ago",
      good: true,
      ok: "Connected",
      bad: "",
    },
    {
      icon: "location" as IconName,
      label: "Location access",
      detail: fixed.location ? "Always allowed" : "While using app",
      good: fixed.location,
      ok: "Ready",
      bad: "Needs fix",
    },
    {
      icon: "phone" as IconName,
      label: "Background activity",
      detail: fixed.background ? "On" : "Turned off on device",
      good: fixed.background,
      ok: "Ready",
      bad: "Needs fix",
    },
    {
      icon: "sync" as IconName,
      label: "Last successful sync",
      detail: fixed.sync ? "Today, 9:04 am" : "2 days ago",
      good: fixed.sync,
      ok: "Current",
      bad: "Delayed",
    },
    {
      icon: "phone" as IconName,
      label: "App version",
      detail: "4.8.2 · iOS 18.3",
      good: true,
      ok: "Current",
      bad: "",
    },
  ];

  return (
    <section className="page-section agent-page" aria-labelledby="agent-title">
      <div className="agent-head">
        <div>
          <p className="eyebrow">Companion support view</p>
          <Heading level={1} id="agent-title">
            Alex Morgan
          </Heading>
          <p className="page-intro">Policy ending 4821 · Identity confirmed</p>
        </div>
        <StatusPill status={outstanding === 0 ? "good" : "warning"}>
          {outstanding === 0
            ? "All systems healthy"
            : `${outstanding} ${outstanding === 1 ? "action" : "actions"} recommended`}
        </StatusPill>
      </div>
      <div className="agent-grid">
        <section className="section-card" aria-labelledby="agent-health-title">
          <Heading level={2} id="agent-health-title">
            Live YouDrive health
          </Heading>
          <ul className="diagnostic-list">
            {rows.map((row) => (
              <li key={row.label}>
                <span aria-hidden="true">
                  <Icon name={row.icon} />
                </span>
                <p>
                  <strong>{row.label}</strong>
                  <small>{row.detail}</small>
                </p>
                <StatusPill status={row.good ? "good" : "warning"}>
                  {row.good ? row.ok : row.bad}
                </StatusPill>
              </li>
            ))}
          </ul>
        </section>
        <aside className="section-card agent-notes" aria-labelledby="agent-script-title">
          <Heading level={2} id="agent-script-title">
            Suggested conversation
          </Heading>
          <p className="script">
            {outstanding === 0
              ? "“Everything looks healthy on your side. Your tab is connected and trips are syncing normally. Is there anything else I can help with?”"
              : `“I can see your tab is connected. There ${outstanding === 1 ? "is one phone setting" : `are ${outstanding} phone settings`} that may stop some trips recording. I can talk you through ${outstanding === 1 ? "it" : "those"} now, or we can send a guide for later.”`}
          </p>
          <Action
            onClick={() =>
              setGuideSentAt(
                new Date().toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }),
              )
            }
          >
            <Icon name="send" size={20} />
            {guideSentAt ? "Resend step-by-step guide" : "Send step-by-step guide"}
          </Action>
          <Action variant="secondary" onClick={() => setCallbackOpen(true)}>
            <Icon name="calendar" size={20} />
            {callback ? "Change callback time" : "Schedule a callback"}
          </Action>
          <div className="agent-confirm" role="status">
            {guideSentAt && (
              <p>
                <Icon name="check" size={18} /> Guide sent by text to •••• 4821 at {guideSentAt}.
              </p>
            )}
            {callback && (
              <p>
                <Icon name="check" size={18} /> Callback booked: {callback}.
              </p>
            )}
          </div>
          <div className="privacy-note">
            <Icon name="shield" size={20} />
            <span>Only share health details after confirming the customer’s identity.</span>
          </div>
        </aside>
      </div>
      {callbackOpen && (
        <CallbackDialog
          onClose={() => setCallbackOpen(false)}
          onConfirm={(slot) => {
            setCallback(slot);
            setCallbackOpen(false);
          }}
        />
      )}
    </section>
  );
}

function HelpView({
  onPair,
  onNavigate,
}: {
  onPair: () => void;
  onNavigate: (view: View) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (key: string) => setOpen((current) => (current === key ? null : key));

  return (
    <section className="page-section narrow-section" aria-labelledby="help-title">
      <p className="eyebrow">Help & support</p>
      <Heading level={1} id="help-title">
        How can we help?
      </Heading>
      <p className="page-intro">Get clear guidance or speak to someone who can help with YouDrive.</p>
      <ul className="help-list">
        <li>
          <button type="button" className="help-option" onClick={onPair}>
            <span className="icon-tile" aria-hidden="true">
              <Icon name="bluetooth" />
            </span>
            <span className="help-option__text">
              <strong>Pairing help</strong>
              <span>Restart the guided tab pairing</span>
            </span>
            <Icon name="arrow" />
          </button>
        </li>
        <li>
          <button
            type="button"
            className="help-option"
            aria-expanded={open === "missing"}
            aria-controls="help-missing"
            onClick={() => toggle("missing")}
          >
            <span className="icon-tile" aria-hidden="true">
              <Icon name="car" />
            </span>
            <span className="help-option__text">
              <strong>Missing trip</strong>
              <span>Find out why a journey didn’t record</span>
            </span>
            <span className="help-option__chevron">
              <Icon name="chevron" />
            </span>
          </button>
          {open === "missing" && (
            <div className="help-panel" id="help-missing">
              <ol>
                <li>Check your phone health check shows 4 of 4 ready.</li>
                <li>Make sure Bluetooth was on and your tab was in the car.</li>
                <li>Open the app on Wi-Fi so any waiting trips can sync.</li>
              </ol>
              <p>Trips can take up to 24 hours to appear after syncing.</p>
              <Action variant="secondary" onClick={() => onNavigate("home")}>
                Run health check
              </Action>
            </div>
          )}
        </li>
        <li>
          <button type="button" className="help-option" onClick={() => onNavigate("score")}>
            <span className="icon-tile" aria-hidden="true">
              <Icon name="chart" />
            </span>
            <span className="help-option__text">
              <strong>Understanding scores</strong>
              <span>What green, amber and red mean</span>
            </span>
            <Icon name="arrow" />
          </button>
        </li>
        <li>
          <button
            type="button"
            className="help-option"
            aria-expanded={open === "contact"}
            aria-controls="help-contact"
            onClick={() => toggle("contact")}
          >
            <span className="icon-tile" aria-hidden="true">
              <Icon name="headset" />
            </span>
            <span className="help-option__text">
              <strong>Contact support</strong>
              <span>Speak to the YouDrive team</span>
            </span>
            <span className="help-option__chevron">
              <Icon name="chevron" />
            </span>
          </button>
          {open === "contact" && (
            <div className="help-panel" id="help-contact">
              <p>
                <strong>Call 0333 321 9800</strong>
                <br />
                Monday to Friday 8 am – 8 pm, Saturday 9 am – 5 pm.
              </p>
              <a className="action action--primary" href="tel:03333219800">
                <Icon name="phone" size={20} /> Call YouDrive support
              </a>
            </div>
          )}
        </li>
      </ul>
    </section>
  );
}

function PairingDialog({
  onClose,
  onPause,
}: {
  onClose: () => void;
  onPause: () => void;
}) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const firstRender = useRef(true);
  const item = pairingSteps[step];

  useEffect(() => {
    // Announce each new step by moving focus to its title.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById(paused ? "pause-title" : "pair-title")?.focus();
  }, [step, paused]);

  return (
    <Dialog
      labelledBy={paused ? "pause-title" : "pair-title"}
      describedBy={paused ? "pause-copy" : "pair-copy"}
      onClose={onClose}
      className="pair-dialog"
    >
      <Action variant="icon" className="dialog-close" onClick={onClose} ariaLabel="Close pairing">
        <Icon name="close" />
      </Action>
      {paused ? (
        <>
          <div className="pause-illustration" aria-hidden="true">
            <Icon name="clock" size={44} />
          </div>
          <p className="eyebrow">Take the time you need</p>
          <h2 className="heading heading--1 dialog-title" id="pause-title" tabIndex={-1}>
            No rush—we’ll save your place
          </h2>
          <p className="dialog-copy" id="pause-copy">
            You can come back whenever you’re ready. Your YouDrive cover and policy won’t be
            affected while setup is paused.
          </p>
          <div className="dialog-actions">
            <Action onClick={() => setPaused(false)}>Continue pairing</Action>
            <Action variant="secondary" onClick={onPause}>
              Finish later
            </Action>
          </div>
          <p className="support-note">
            <Icon name="headset" size={20} /> Need a hand? Call 0333 321 9800 and we’ll guide you
            through it.
          </p>
        </>
      ) : (
        <>
          <div className="progress-head">
            <span>{item.eyebrow}</span>
            <span>{Math.round(((step + 1) / 4) * 100)}% complete</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Pairing progress"
            aria-valuemin={1}
            aria-valuemax={4}
            aria-valuenow={step + 1}
            aria-valuetext={item.eyebrow}
          >
            <i style={{ "--progress": `${((step + 1) / 4) * 100}%` } as CSSProperties} />
          </div>
          <div
            className={`pair-visual ${step === 3 ? "pair-visual--complete" : ""}`}
            aria-hidden="true"
          >
            <span className="pair-visual__ring" />
            <span className="pair-visual__ring pair-visual__ring--two" />
            <div className="pair-visual__icon">
              <Icon name={item.icon} size={48} />
            </div>
          </div>
          <h2 className="heading heading--1 dialog-title" id="pair-title" tabIndex={-1}>
            {item.title}
          </h2>
          <p className="dialog-copy" id="pair-copy">
            {item.copy}
          </p>
          <div className="live-status" role="status">
            <span className={`pulse-dot ${step === 1 ? "pulse-dot--waiting" : ""}`} aria-hidden="true" />
            <strong>{item.status}</strong>
            {step === 1 && <small>Keep this screen open</small>}
          </div>
          <div className="dialog-actions">
            {step > 0 && step < 3 && (
              <Action variant="secondary" onClick={() => setStep((current) => current - 1)}>
                Back
              </Action>
            )}
            <Action
              data-autofocus
              onClick={() => (step === 3 ? onClose() : setStep((current) => current + 1))}
            >
              {step === 0 ? "Find my tab" : step === 3 ? "Go to dashboard" : "Continue"}{" "}
              <Icon name="arrow" size={20} />
            </Action>
          </div>
          {step < 3 && (
            <Action variant="text" className="pause-link" onClick={() => setPaused(true)}>
              <Icon name="clock" size={18} /> I need more time
            </Action>
          )}
        </>
      )}
    </Dialog>
  );
}

export default function App() {
  const [view, setView] = useState<View>("home");
  const [pairing, setPairing] = useState(false);
  const [openTrip, setOpenTrip] = useState<Trip | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [fixed, setFixed] = useState<Record<string, boolean>>({
    location: false,
    background: false,
    sync: true,
  });
  const firstView = useRef(true);

  useEffect(() => {
    document.title = `${viewTitles[view]} – YouDrive | Hastings Direct`;
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    // Move focus to the new page heading so screen reader users hear the view change.
    window.scrollTo({ top: 0 });
    document.querySelector<HTMLElement>("#main-content h1")?.focus();
  }, [view]);

  const announce = (message: string) => {
    setAnnouncement("");
    window.setTimeout(() => setAnnouncement(message), 50);
  };

  return (
    <>
      <div id="app-content" className="app-shell">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <BrandHeader view={view} onNavigate={setView} />
        <main id="main-content" tabIndex={-1}>
          <div className="page-wrap">
            {view === "home" && (
              <HomeView
                fixed={fixed}
                onPair={() => setPairing(true)}
                onFix={(key, label) => {
                  setFixed((current) => ({ ...current, [key]: true }));
                  announce(`${label} is now ready.`);
                }}
                onOpenTrip={setOpenTrip}
                onNavigate={setView}
              />
            )}
            {view === "trips" && <TripsView onOpenTrip={setOpenTrip} />}
            {view === "score" && <ScoreView />}
            {view === "consent" && <ConsentView />}
            {view === "agent" && <AgentView fixed={fixed} />}
            {view === "help" && <HelpView onPair={() => setPairing(true)} onNavigate={setView} />}
          </div>
        </main>
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
      {pairing && (
        <PairingDialog
          onClose={() => setPairing(false)}
          onPause={() => {
            setPairing(false);
            announce("Pairing paused. You can continue from the home screen at any time.");
          }}
        />
      )}
      {openTrip && <TripDialog trip={openTrip} onClose={() => setOpenTrip(null)} />}
    </>
  );
}
