import { Check, MapPin, Video } from "lucide-react";

/** Pictures of the real client dashboard, laid over a home. Decorative: the step text says it all. */

const HOMES = {
  charlotte: "/images/charlotte-skyline.webp",
  raleigh: "/images/raleigh-craftsman.webp",
  denver: "/images/denver-townhome.webp",
};

function Panel({ className = "", children }) {
  return (
    <div
      className={`w-full max-w-[360px] bg-ivory p-5 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)] sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

function Profile() {
  const rows = [
    ["Moving to", "Denver, CO"],
    ["Move date", "March 1"],
    ["Budget", "Up to $2,400/mo"],
    ["Home", "Apartment, 2 bed"],
    ["Coming along", "One dog"],
  ];
  return (
    <Panel>
      <p className="font-heading text-[21px]">Your move</p>
      <dl className="mt-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-t border-ink/15 py-2.5 text-[14px]">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function Search() {
  const homes = [
    ["denver", "$2,350/mo", "2 bed, takes dogs", true],
    ["charlotte", "$2,190/mo", "2 bed, garage parking", true],
    ["raleigh", "$2,400/mo", "3 bed, fenced yard", false],
  ];
  return (
    <Panel>
      <p className="font-heading text-[21px]">Picked for you</p>
      <ul className="mt-3">
        {homes.map(([photo, price, facts, saved]) => (
          <li key={photo} className="flex items-center gap-4 border-t border-ink/15 py-3 last:pb-0">
            <img src={HOMES[photo]} alt="" loading="lazy" className="h-14 w-[74px] shrink-0 object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-[18px] leading-tight">{price}</span>
              <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{facts}</span>
            </span>
            <span className={`text-[13px] font-medium ${saved ? "text-sage-deep" : "text-muted-foreground"}`}>
              {saved ? "Saved" : "New"}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Tours() {
  const tours = [
    [MapPin, "Sat", "14", "10:30 AM", "Visit in person"],
    [Video, "Sat", "14", "1:00 PM", "Virtual tour"],
    [MapPin, "Sun", "15", "11:15 AM", "Visit in person"],
  ];
  return (
    <Panel>
      <p className="font-heading text-[21px]">Your tours</p>
      <ul className="mt-3">
        {tours.map(([Icon, weekday, day, time, kind]) => (
          <li key={day + time} className="flex items-center gap-4 border-t border-ink/15 py-3 last:pb-0">
            <span className="w-11 shrink-0 bg-sage-deep py-1.5 text-center text-ivory">
              <span className="block text-[12px] leading-none">{weekday}</span>
              <span className="mt-1 block font-heading text-[19px] leading-none">{day}</span>
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-medium">{time}</span>
              <span className="text-[13px] text-muted-foreground">{kind}</span>
            </span>
            <Icon className="h-[18px] w-[18px] text-sage-deep" strokeWidth={1.6} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Keys() {
  const steps = ["Application sent to you", "Approved by the property", "Lease signed"];
  return (
    <Panel>
      <p className="font-heading text-[21px]">Almost home</p>
      <ul className="mt-3">
        {steps.map((step) => (
          <li key={step} className="flex items-center gap-3 border-t border-ink/15 py-3 text-[15px]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage-deep text-ivory">
              <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
            </span>
            {step}
          </li>
        ))}
      </ul>
      <p className="bg-champagne-soft px-4 py-3 text-[15px] font-medium">Move-in day: March 1</p>
    </Panel>
  );
}

const SCENES = {
  profile: { Card: Profile, photo: "/images/hero-living-room.webp", position: "20% 50%" },
  search: { Card: Search, photo: "/images/charlotte-skyline.webp", position: "60% 40%" },
  tours: { Card: Tours, photo: "/images/scottsdale-courtyard.webp", position: "50% 50%" },
  keys: { Card: Keys, photo: "/images/portland-cottage.webp", position: "42% 60%" },
};

export default function JourneyScene({ id, className = "" }) {
  const { Card, photo, position } = SCENES[id];
  return (
    <div
      aria-hidden="true"
      className={`relative isolate flex min-h-[400px] items-center justify-center overflow-hidden bg-night p-6 sm:min-h-[460px] sm:p-10 ${className}`}
    >
      <img
        src={photo}
        alt=""
        width="1264"
        height="848"
        loading="lazy"
        style={{ objectPosition: position }}
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-night/35" />
      <Card />
    </div>
  );
}
