import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaPhoneAlt } from "react-icons/fa";
import Faq from "@/components/home/Faq";
import EventBookLink from "@/components/events/EventBookLink";
import TiptopBookingWidget from "@/booking-widget/components/TiptopBookingWidget";
import { siteConfig } from "@/lib/siteConfig";
import { bookingQuery, eventJsonLd, formatEventDates, getEventPage, getEventPages, isEventIndexable, isFinished, isUpcoming } from "@/lib/events";

// Rebuilt at least hourly, so a finished event changes over by itself.
export const revalidate = 3600;

// The dark sections only set a light colour for paragraphs, not lists.
const listStyle = { color: "rgba(255, 255, 255, 0.78)" };

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getEventPages()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await getEventPage((await params).slug);
  if (!event) return {};
  const url = `${siteConfig.url}/events/${event.slug}`;
  return {
    title: { absolute: event.metaTitle },
    description: event.metaDescription,
    alternates: { canonical: url },
    robots: { index: isEventIndexable(event), follow: true },
    openGraph: { title: event.metaTitle, description: event.metaDescription, url, type: "article", images: [event.image.src] },
  };
}

export default async function EventTransportPage({ params }: Props) {
  const event = await getEventPage((await params).slug);
  if (!event) notFound();

  const url = `${siteConfig.url}/events/${event.slug}`;
  const upcoming = isUpcoming(event);
  const finished = isFinished(event);
  const notice =
    event.eventStatus !== "scheduled"
      ? `${event.eventName} has been ${event.eventStatus}. ${event.statusNote ?? ""}`
      : finished
        ? `${event.eventName} has finished for this year.${event.annual ? " We'll update this page when the next dates are announced." : ""}`
        : null;
  const eventSchema = eventJsonLd(event, url);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Events", item: `${siteConfig.url}/events` },
        { "@type": "ListItem", position: 3, name: event.eventName, item: url },
      ],
    },
    ...(eventSchema ? [eventSchema] : []),
    ...(event.faq.length
      ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: event.faq.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }]
      : []),
  ];
  const half = Math.ceil(event.faq.length / 2);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />

      <section
        className="wt-page-hero"
        style={{ backgroundImage: `linear-gradient(135deg, rgba(18, 35, 46, 0.88) 0%, rgba(29, 54, 73, 0.8) 100%), url(${event.image.src})`, backgroundSize: "cover", backgroundPosition: "center" }}
      >
        <div className="container">
          <div className="wt-page-hero-inner">
            <nav className="wt-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link> / <Link href="/events">Events</Link> / {event.eventName}
            </nav>
            <h1>{event.h1}</h1>
            <p>{event.heroDescription}</p>
            <div className="wt-page-hero-actions">
              {upcoming && event.destinations[0] && (
                <EventBookLink query={bookingQuery(event, event.destinations[0])} className="wt-btn wt-btn-primary">Book with Child Seats</EventBookLink>
              )}
              <a href={`tel:${siteConfig.phoneIntl}`} className="wt-btn wt-btn-outline-inverted">
                <FaPhoneAlt aria-hidden="true" /> Call {siteConfig.phoneLocalDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="wt-section on-dark">
        <div className="container">
          {notice && <p role="status"><strong>{notice}</strong></p>}
          <h2>{event.eventName}: Dates and Location</h2>
          <div style={{ maxWidth: 820 }}>
            <ul style={listStyle}>
              <li><strong>{finished ? "Last held" : "When"}:</strong> {formatEventDates(event)}</li>
              {event.timeNote && <li><strong>Times:</strong> {event.timeNote}</li>}
              {event.venueName && <li><strong>Where:</strong> {event.venueName}{event.venueAddress ? `, ${event.venueAddress}` : ""}</li>}
            </ul>
            <p>
              Plans can change, so look at the <a href={event.sourceUrl} target="_blank" rel="noreferrer">official event information</a> before
              you leave. We only provide the ride and aren&apos;t connected with the organiser.
            </p>
          </div>
        </div>
      </section>

      {upcoming && (
        <section className="wt-section on-dark">
          <div className="container">
            <h2>Book Your Family Ride</h2>
            {event.destinations.map((d) => (
              <div key={d.label} style={{ maxWidth: 820, marginBottom: 20 }}>
                <p><strong>{d.label}.</strong> {d.note}</p>
                <EventBookLink query={bookingQuery(event, d)} className="wt-btn wt-btn-primary">Set as my drop-off</EventBookLink>
              </div>
            ))}
            <div id="wcb-booking-form" style={{ scrollMarginTop: 100 }}>
              <TiptopBookingWidget />
            </div>
          </div>
        </section>
      )}

      {event.contentSections.length > 0 && (
        <section className="wt-section on-dark">
          <div className="container">
            {event.contentSections.map((section) => (
              <div key={section.heading} style={{ maxWidth: 820, marginBottom: 40 }}>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((p) => <p key={p}>{p}</p>)}
                {section.bulletList.length > 0 && <ul style={listStyle}>{section.bulletList.map((b) => <li key={b}>{b}</li>)}</ul>}
              </div>
            ))}
          </div>
        </section>
      )}

      {event.faq.length > 0 && <Faq columns={[event.faq.slice(0, half), event.faq.slice(half)]} title="Questions from Parents" eyebrow="FAQ" />}

      {event.relatedLinks.length > 0 && (
        <section className="wt-section on-dark">
          <div className="container">
            <h2>More Help for Families</h2>
            <nav className="wt-related" aria-label="Related pages">
              {event.relatedLinks.map((l) => <Link key={l.href} href={l.href}>{l.title}</Link>)}
            </nav>
          </div>
        </section>
      )}
    </>
  );
}
