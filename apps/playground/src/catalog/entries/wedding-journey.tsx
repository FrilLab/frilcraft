import "frilcraft/interactive/wedding-journey.css";
import { WeddingJourney } from "frilcraft/interactive/wedding-journey";
import { registerComponent } from "../codegen.js";

type WeddingJourneyPlaygroundProps = {
  names: string;
  invitationTitle: string;
  startsAt: string;
  timezone: string;
  venueName: string;
  venueAddress: string;
  locale: string;
};

function formatDate(value: string, timeZone: string, locale: string) {
  try {
    return new Intl.DateTimeFormat(locale, { timeZone, dateStyle: "full", timeStyle: "short" }).format(new Date(value));
  } catch {
    return value;
  }
}

/** The invitation links to page sections, so the preview includes the two it uses. */
function WeddingJourneyPreview({ locale, ...props }: WeddingJourneyPlaygroundProps) {
  const isKorean = locale === "ko";
  return (
    <div>
      <WeddingJourney
        names={props.names}
        invitationTitle={props.invitationTitle}
        startsAt={props.startsAt}
        timezone={props.timezone}
        venueName={props.venueName}
        venueAddress={props.venueAddress}
        locale={isKorean ? "ko" : "en"}
        preview
      />
      <div className="mt-6 grid gap-6 text-sm sm:grid-cols-2">
        <section id="event-schedule" className="scroll-mt-6">
          <h3 className="font-medium">{isKorean ? "일정" : "Schedule"}</h3>
          <p className="mt-1 text-muted-foreground">{formatDate(props.startsAt, props.timezone, isKorean ? "ko-KR" : "en-US")}</p>
        </section>
        <section id="event-venues" className="scroll-mt-6">
          <h3 className="font-medium">{isKorean ? "장소" : "Venue"}</h3>
          <p className="mt-1 text-muted-foreground">{[props.venueName, props.venueAddress].filter(Boolean).join(", ")}</p>
        </section>
      </div>
    </div>
  );
}

export const componentDetail = registerComponent<WeddingJourneyPlaygroundProps>({
  id: "wedding-journey",
  componentName: "WeddingJourney",
  Preview: WeddingJourneyPreview,
  defaultProps: {
    names: "Jisoo & Minseo",
    invitationTitle: "Wedding Invitation",
    startsAt: "2027-05-16T05:00:00.000Z",
    timezone: "Asia/Seoul",
    venueName: "The Garden Hall",
    venueAddress: "Seoul, Korea",
    locale: "en",
  },
  controls: [
    { key: "names", label: "Couple names", description: "The names shown at the garden arch and on the invitation.", kind: "text" },
    { key: "invitationTitle", label: "Invitation title", description: "A short line between the names and event details.", kind: "text" },
    { key: "startsAt", label: "Event date and time (ISO)", description: "An ISO date and time, formatted in the event timezone.", kind: "text" },
    { key: "timezone", label: "Event timezone", description: "An IANA timezone such as Asia/Seoul.", kind: "text" },
    { key: "venueName", label: "Venue name", kind: "text" },
    { key: "venueAddress", label: "Venue address", kind: "text" },
    { key: "locale", label: "Language", description: "The language of the component's own text.", kind: "select", options: [{ value: "en", label: "English" }, { value: "ko", label: "Korean" }] },
  ],
  loadSourceFiles: async () => (await import("./wedding-journey-source.js")).sourceFiles,
  sourceSetup: { dependencies: [], tailwind: false, stylesheet: "wedding-journey.css" },
  usageNote: "The invitation links to #event-schedule and #event-venues; add those sections or set scheduleHref and mapHref.",
  previewHint: "Tap the path or use the arrow keys to walk. Skip opens the invitation; fold it to start over.",
});
