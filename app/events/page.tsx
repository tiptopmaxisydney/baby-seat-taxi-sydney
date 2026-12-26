import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ServiceHero from "@/components/service/ServiceHero";
import { siteConfig } from "@/lib/siteConfig";
import { formatEventDates, getEventPages, isUpcoming } from "@/lib/events";

export const revalidate = 3600;

const URL = `${siteConfig.url}/events`;
const TITLE = "Sydney Events with Kids | Baby Seat Taxis";
const DESCRIPTION = "Taking a baby or toddler to a Sydney event? Find family notes, dates and drop-off ideas for each one, and book a taxi with a baby capsule or child seat.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website" },
};

export default async function EventsPage() {
  const events = (await getEventPages()).filter((e) => isUpcoming(e));
  if (!events.length) notFound();
  return (
    <>
      <ServiceHero eyebrow="Family days out" title="Sydney Events with Babies and Kids" description="Dates, pram tips and child seat bookings for the events families ask us about most." breadcrumbLabel="Events" />
      <section className="wt-section on-dark">
        <div className="container">
          <h2>Coming Up</h2>
          <div className="wt-grid-3">
            {events.map((e) => (
              <div className="wt-card" key={e.slug}>
                <h3><Link href={`/events/${e.slug}`} style={{ color: "inherit", textDecoration: "underline" }}>{e.eventName}</Link></h3>
                <p>{formatEventDates(e)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
