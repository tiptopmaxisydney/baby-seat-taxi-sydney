import type { Metadata } from "next";
import Link from "next/link";
import ServiceHero from "@/components/service/ServiceHero";
import { siteConfig } from "@/lib/siteConfig";
import { formatEventDates, getEventPages, isUpcoming, type EventPage } from "@/lib/events";

export const revalidate = 3600;

const URL = `${siteConfig.url}/events`;
const TITLE = "Sydney Events with Kids | Baby Seat Taxis";
const DESCRIPTION = "Taking a baby or toddler to a Sydney event? Find family notes, dates and drop-off ideas for each one, and book a taxi with a baby capsule or child seat.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: URL },
    // An empty list has nothing for search visitors.
    robots: { index: (await getEventPages()).some((e) => isUpcoming(e)), follow: true },
    openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website" },
  };
}

const Cards = ({ events }: { events: EventPage[] }) => (
  <div className="wt-grid-3">
    {events.map((e) => (
      <div className="wt-card" key={e.slug}>
        <h3><Link href={`/events/${e.slug}`} style={{ color: "inherit", textDecoration: "underline" }}>{e.eventName}</Link></h3>
        <p>{formatEventDates(e)}</p>
      </div>
    ))}
  </div>
);

export default async function EventsPage() {
  const all = await getEventPages();
  const events = all.filter((e) => isUpcoming(e));
  const past = all.filter((e) => !isUpcoming(e)).reverse();
  return (
    <>
      <ServiceHero eyebrow="Family days out" title="Sydney Events with Babies and Kids" description="Dates, pram tips and child seat bookings for the events families ask us about most." breadcrumbLabel="Events" />
      <section className="wt-section on-dark">
        <div className="container">
          <h2>Coming Up</h2>
          {events.length > 0 ? <Cards events={events} /> : <p>Nothing is listed right now. We add family events through the year, so please check again soon.</p>}
          {past.length > 0 && (
            <>
              <h2 style={{ marginTop: 48 }}>Past Events</h2>
              <Cards events={past} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
