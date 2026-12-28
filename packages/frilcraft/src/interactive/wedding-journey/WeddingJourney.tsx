"use client";

/* eslint-disable react-refresh/only-export-components -- The component module also exports its public props and artwork types. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent as ReactPointerEvent } from "react";
import {
  pondPositions,
  couplePositions,
  imageFrame,
  landscapeSize,
  makePath,
  nearestPathDistance,
  paths,
  pointAtDistance,
  portraitSize,
  stagePoint,
} from "./WeddingJourneyScene.js";
import type { Point, WorldFrame } from "./WeddingJourneyScene.js";

export type WeddingJourneyLocale = "ko" | "en";

export type WeddingJourneyArtwork = {
  landscape: string;
  portrait: string;
  guestWalkCycle: string;
  couple: string;
  foreground: string;
};

export interface WeddingJourneyProps {
  /** Display names already approved for the public invitation. */
  names?: string;
  invitationTitle?: string;
  startsAt?: string | null;
  timezone?: string;
  venueName?: string | null;
  venueAddress?: string | null;
  heroImage?: { url: string; altText: string } | null;
  locale?: WeddingJourneyLocale;
  reducedMotion?: boolean;
  /** Existing public page anchors; no route or event data is created here. */
  scheduleHref?: string;
  mapHref?: string | null;
  rsvpHref?: string | null;
  galleryHref?: string | null;
  /** Consumers may host the component artwork at any same-origin asset path. */
  artwork?: Partial<WeddingJourneyArtwork>;
  /** Constrains the experience for a Studio or Playground preview surface. */
  preview?: boolean;
  id?: string;
}

type JourneyPhase = "journey" | "meeting" | "arrived";

function formatEventDate(value: string | null | undefined, locale: WeddingJourneyLocale, timezone: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  try {
    const formatter = new Intl.DateTimeFormat(locale === "ko" ? "ko-KR" : "en-US", {
      timeZone: timezone,
      dateStyle: "long",
      timeStyle: "short",
    });
    if (locale === "ko") {
      return formatter.formatToParts(date).map(({ type, value }) => {
        if (type !== "dayPeriod") return value;
        if (value === "AM") return "오전";
        if (value === "PM") return "오후";
        return value;
      }).join("");
    }
    return formatter.format(date);
  } catch {
    return null;
  }
}

function arrowDirection(key: string): Point | null {
  switch (key.toLowerCase()) {
    case "arrowup":
    case "w": return { x: 0, y: -1 };
    case "arrowdown":
    case "s": return { x: 0, y: 1 };
    case "arrowleft":
    case "a": return { x: -1, y: 0 };
    case "arrowright":
    case "d": return { x: 1, y: 0 };
    default: return null;
  }
}

export function WeddingJourney({
  names = "Jisoo & Minseo",
  invitationTitle = "Wedding Invitation",
  startsAt = "2027-05-16T05:00:00.000Z",
  timezone = "Asia/Seoul",
  venueName = "The Garden Hall",
  venueAddress = "Seoul, Korea",
  heroImage = null,
  locale = "en",
  reducedMotion = false,
  scheduleHref = "#event-schedule",
  mapHref = "#event-venues",
  rsvpHref,
  galleryHref,
  artwork,
  preview = false,
  id = "wedding-journey",
}: WeddingJourneyProps) {
  const assets = artwork ?? {};
  const stageRef = useRef<HTMLElement>(null);
  const invitationRef = useRef<HTMLElement>(null);
  const reopenRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<WorldFrame | null>(null);
  const playerDistanceRef = useRef(0);
  const targetDistanceRef = useRef(0);
  const meetingTimerRef = useRef<number | null>(null);
  const [phase, setPhase] = useState<JourneyPhase>("journey");
  const [invitationOpen, setInvitationOpen] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [playerDistance, setPlayerDistance] = useState(0);
  const [isPortrait, setIsPortrait] = useState(false);
  const [frame, setFrame] = useState<WorldFrame | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [hasArtwork, setHasArtwork] = useState(true);
  const [foregroundAvailable, setForegroundAvailable] = useState(true);
  const [coupleAvailable, setCoupleAvailable] = useState(true);
  const [invitationImageFailed, setInvitationImageFailed] = useState(false);
  const [returnVisible, setReturnVisible] = useState(false);
  const [statusOverride, setStatusOverride] = useState<string | null>(null);
  const artKey = isPortrait ? "portrait" : "landscape";
  const sourceSize = isPortrait ? portraitSize : landscapeSize;
  const samples = useMemo(() => makePath(paths[artKey]), [artKey]);
  const pathLength = samples[samples.length - 1]?.distance ?? 0;
  const coupleWorldPosition = couplePositions[artKey];
  const pondWorldPosition = pondPositions[artKey];
  const dateLabel = formatEventDate(startsAt, locale, timezone);
  const isKorean = locale === "ko";
  const shouldReduceMotion = reducedMotion || prefersReducedMotion;
  const canExplore = phase === "journey" || (phase === "arrived" && !invitationOpen);

  const currentPosition = pointAtDistance(samples, playerDistance);
  const beforePosition = pointAtDistance(samples, Math.max(0, playerDistance - 8));
  const afterPosition = pointAtDistance(samples, Math.min(pathLength, playerDistance + 8));
  // The guest is drawn upright, so lean slightly toward the walking direction instead of turning.
  const guestLean = 5 * (afterPosition.x - beforePosition.x)
    / (Math.hypot(afterPosition.x - beforePosition.x, afterPosition.y - beforePosition.y) || 1);
  const meetingPosition = frame ? stagePoint(coupleWorldPosition, frame) : null;
  const pondScreenPosition = frame ? stagePoint(pondWorldPosition, frame) : null;
  const playerScreenPosition = frame ? stagePoint(currentPosition, frame) : null;
  const playerHeight = frame
    ? Math.max(46, sourceSize.height * 0.104 * frame.scale * (0.78 + 0.32 * currentPosition.y / sourceSize.height))
    : 0;
  const playerWidth = playerHeight * 0.78;
  const coupleHeight = frame ? coupleWorldPosition.height * frame.scale : 0;
  const progressRatio = pathLength > 0 ? playerDistance / pathLength : 0;
  const progressStatus = isKorean
    ? progressRatio > 0.78 ? "아치가 가까워졌어요." : progressRatio > 0.2 ? "꽃향기를 따라 연못가를 걸어요." : "정원 길을 따라 걷고 있어요."
    : progressRatio > 0.78 ? "The wedding arch is close now." : progressRatio > 0.2 ? "Walking beside the lily pond." : "Wandering through the garden.";
  const status = statusOverride ?? progressStatus;

  const beginArrival = useCallback(() => {
    setIsMoving(false);
    setInvitationOpen(true);
    setPhase("meeting");
    setStatusOverride(isKorean ? "드디어 만났어요. 초대장을 펼치고 있습니다." : "You found us. The invitation is opening.");
    if (meetingTimerRef.current !== null) window.clearTimeout(meetingTimerRef.current);
    meetingTimerRef.current = window.setTimeout(() => setPhase("arrived"), shouldReduceMotion ? 80 : 1450);
  }, [isKorean, shouldReduceMotion]);

  const startMovementTo = useCallback((distance: number) => {
    if (!canExplore || pathLength <= 0) return;
    const nextDistance = Math.min(pathLength, Math.max(0, distance));
    targetDistanceRef.current = nextDistance;
    if (shouldReduceMotion) {
      // Step directly to the destination instead of animating the walk.
      playerDistanceRef.current = nextDistance;
      setPlayerDistance(nextDistance);
      setIsMoving(false);
      if (phase === "journey" && nextDistance >= pathLength - 2) beginArrival();
      return;
    }
    setIsMoving(Math.abs(nextDistance - playerDistanceRef.current) > 3);
  }, [beginArrival, canExplore, pathLength, phase, shouldReduceMotion]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const bounds = stage.getBoundingClientRect();
      const width = bounds.width || window.innerWidth || 1024;
      const height = bounds.height || window.innerHeight || 768;
      const portrait = window.matchMedia?.("(max-width: 720px)").matches ?? width <= 720;
      const nextFrame = imageFrame(width, height, portrait ? portraitSize : landscapeSize);
      frameRef.current = nextFrame;
      setIsPortrait(portrait);
      setFrame(nextFrame);
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(stage);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!canExplore || !stage) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = arrowDirection(event.key);
      if (!direction) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("a, button, input, textarea, select, [contenteditable='true']")) return;
      event.preventDefault();
      const currentDistance = playerDistanceRef.current;
      const before = pointAtDistance(samples, Math.max(0, currentDistance - 8));
      const after = pointAtDistance(samples, Math.min(pathLength, currentDistance + 8));
      // Up always walks toward the arch and Down away from it. Left and Right follow the curve.
      const forward = direction.y !== 0 ? direction.y < 0 : direction.x * (after.x - before.x) >= 0;
      startMovementTo(currentDistance + (forward ? 150 : -150));
    };
    stage.addEventListener("keydown", handleKeyDown);
    return () => stage.removeEventListener("keydown", handleKeyDown);
  }, [canExplore, pathLength, samples, startMovementTo]);

  useEffect(() => {
    if (!isMoving || !canExplore) return;
    let frameId = 0;
    let previousTime = 0;
    let previousPaint = 0;
    const tick = (now: number) => {
      if (!previousTime) previousTime = now;
      const delta = Math.min(0.055, (now - previousTime) / 1000);
      previousTime = now;
      const current = playerDistanceRef.current;
      const target = targetDistanceRef.current;
      const difference = target - current;
      const next = current + Math.sign(difference) * Math.min(Math.abs(difference), 112 * delta);
      playerDistanceRef.current = next;
      if (now - previousPaint >= 1000 / 30 || Math.abs(difference) < 2) {
        previousPaint = now;
        setPlayerDistance(next);
      }
      if (Math.abs(target - next) <= 2) {
        playerDistanceRef.current = target;
        setPlayerDistance(target);
        setIsMoving(false);
        if (phase === "journey" && target >= pathLength - 2) beginArrival();
        return;
      }
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [beginArrival, canExplore, isMoving, pathLength, phase]);

  useEffect(() => () => {
    if (meetingTimerRef.current !== null) window.clearTimeout(meetingTimerRef.current);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || phase !== "arrived" || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setReturnVisible(Boolean(entry && !entry.isIntersecting));
    }, { threshold: 0.24 });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [phase]);

  useEffect(() => {
    if (phase !== "arrived") return;
    (invitationOpen ? invitationRef.current : reopenRef.current)?.focus({ preventScroll: true });
  }, [invitationOpen, phase]);

  const screenToWorld = (event: ReactPointerEvent<HTMLElement>) => {
    const currentFrame = frameRef.current;
    const bounds = stageRef.current?.getBoundingClientRect();
    if (!currentFrame || !bounds) return null;
    return {
      x: (event.clientX - bounds.left - currentFrame.offsetX) / currentFrame.scale,
      y: (event.clientY - bounds.top - currentFrame.offsetY) / currentFrame.scale,
    };
  };

  const moveToPointer = (event: ReactPointerEvent<HTMLElement>) => {
    if (!canExplore) return;
    const target = screenToWorld(event);
    if (!target) return;
    startMovementTo(nearestPathDistance(samples, target));
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (!canExplore) return;
    const element = event.target;
    if (element instanceof Element && element.closest("a, button")) return;
    if (event.pointerType !== "mouse") event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture?.(event.pointerId);
    moveToPointer(event);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.buttons === 0 || event.pointerType === "mouse" || !canExplore) return;
    moveToPointer(event);
  };

  const handleSkip = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    targetDistanceRef.current = pathLength;
    playerDistanceRef.current = pathLength;
    setPlayerDistance(pathLength);
    setIsMoving(false);
    setPhase("arrived");
    setInvitationOpen(true);
    setStatusOverride(isKorean ? "초대장을 바로 펼쳤습니다." : "The invitation is ready to open.");
  };

  const handleRestart = () => {
    if (meetingTimerRef.current !== null) window.clearTimeout(meetingTimerRef.current);
    targetDistanceRef.current = 0;
    playerDistanceRef.current = 0;
    setPlayerDistance(0);
    setIsMoving(false);
    setInvitationOpen(false);
    setReturnVisible(false);
    setPhase("journey");
    setStatusOverride(null);
    stageRef.current?.focus({ preventScroll: true });
  };

  const handleArtworkError = () => {
    setHasArtwork(false);
    setPhase("arrived");
    setInvitationOpen(true);
    setStatusOverride(isKorean ? "정원 그림을 열지 못해 초대장부터 보여 드립니다." : "The garden could not load, so the invitation is ready here.");
  };

  const playerStyle: CSSProperties & { "--guest-lean": string } = {
    left: playerScreenPosition?.x ?? 0,
    top: playerScreenPosition?.y ?? 0,
    width: playerWidth,
    height: playerHeight,
    zIndex: currentPosition.y > coupleWorldPosition.y ? 4 : 2,
    "--guest-lean": `${guestLean}deg`,
  };
  const coupleStyle: CSSProperties = {
    left: meetingPosition?.x ?? 0,
    top: meetingPosition?.y ?? 0,
    height: coupleHeight,
    zIndex: currentPosition.y > coupleWorldPosition.y ? 3 : 2,
  };
  const butterflyStyle: CSSProperties = {
    left: pondScreenPosition ? pondScreenPosition.x - 46 : 0,
    top: pondScreenPosition ? pondScreenPosition.y - 84 : 0,
  };
  const cameraStyle: CSSProperties = {
    transformOrigin: frame && meetingPosition
      ? `${meetingPosition.x}px ${meetingPosition.y}px`
      : "50% 35%",
  };

  return (
    <section
      ref={stageRef}
      id={id}
      className={`fc-wedding-journey${preview ? " fc-wedding-journey--preview" : ""}`}
      data-phase={phase}
      data-template="wedding-journey"
      data-motion-reduced={shouldReduceMotion}
      aria-label={isKorean ? "신랑 신부를 만나러 가는 길" : "A walk to meet the couple"}
      aria-describedby={`${id}-instructions`}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      <div className={`fc-wedding-journey__world${hasArtwork ? "" : " is-fallback"}`} style={cameraStyle}>
        <picture className="fc-wedding-journey__background-layer">
          <source srcSet={assets.portrait} media="(max-width: 720px)" />
          <img src={assets.landscape} alt="" fetchPriority="high" onError={handleArtworkError} />
        </picture>
        <div className="fc-wedding-journey__environment-layer" />

        {frame && progressRatio > 0.2 && progressRatio < 0.6 ? (
          <svg
            className="fc-wedding-journey__pond-ripples"
            aria-hidden="true"
            style={{ left: pondScreenPosition?.x, top: pondScreenPosition?.y }}
            viewBox="0 0 180 80"
          >
            <ellipse cx="90" cy="40" rx="30" ry="8" />
            <ellipse cx="90" cy="40" rx="54" ry="16" />
            <ellipse cx="90" cy="40" rx="78" ry="25" />
          </svg>
        ) : null}

        {frame ? (
          <button
            className="fc-wedding-journey__butterfly"
            type="button"
            style={butterflyStyle}
            aria-label={isKorean ? "나비를 따라 연못가까지 걷기" : "Follow the butterfly to the lily pond"}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              startMovementTo(pathLength * 0.4);
            }}
            tabIndex={canExplore ? 0 : -1}
          >
            <svg viewBox="0 0 48 40" aria-hidden="true">
              <path d="M23 19C14 4 3 7 8 19c3 7 10 6 15 3Zm2 0C34 4 45 7 40 19c-3 7-10 6-15 3Z" />
              <path d="M24 16v12M24 17c-2-5-5-6-7-7m7 7c2-5 5-6 7-7" />
            </svg>
          </button>
        ) : null}

        {meetingPosition && coupleAvailable ? (
          <img
            className={`fc-wedding-journey__couple-layer${phase === "meeting" || phase === "arrived" ? " is-revealed" : ""}`}
            src={assets.couple}
            alt=""
            style={coupleStyle}
            onError={() => setCoupleAvailable(false)}
          />
        ) : null}

        {frame && playerScreenPosition ? (
          <div className={`fc-wedding-journey__character-layer${isMoving ? " is-walking" : ""}`} style={playerStyle}>
            <img src={assets.guestWalkCycle} alt="" draggable={false} />
          </div>
        ) : null}

        {foregroundAvailable ? (
          <div className="fc-wedding-journey__foreground-layer">
            <img src={assets.foreground} alt="" draggable={false} onError={() => setForegroundAvailable(false)} />
            <img src={assets.foreground} alt="" draggable={false} onError={() => setForegroundAvailable(false)} />
          </div>
        ) : null}

        <div className={`fc-wedding-journey__effects-layer${phase === "meeting" || phase === "arrived" ? " is-celebrating" : ""}`}>
          {Array.from({ length: 14 }, (_, index) => (
            <span
              className="fc-wedding-journey__petal"
              key={index}
              style={{
                "--petal-index": index,
                "--petal-x": `${(index * 37 + 9) % 96}%`,
              } as CSSProperties}
            />
          ))}
        </div>
      </div>

      <div className="fc-wedding-journey__shade" aria-hidden="true" />
      <div className={`fc-wedding-journey__arrival-copy${phase === "meeting" || (phase === "arrived" && !invitationOpen) ? " is-visible" : ""}`} aria-hidden={phase === "journey" || invitationOpen}>
        <p>{isKorean ? "오늘, 저희가 기다리는 곳" : "AT THE END OF THIS LITTLE WALK"}</p>
        <h2>{names}</h2>
      </div>

      {phase === "journey" ? (
        <div className="fc-wedding-journey__arrival-heading">
          <p>A GARDEN INVITATION</p>
          <h1>{isKorean ? <>정원 끝에서<br />기다릴게요</> : <>A little walk<br />to meet us.</>}</h1>
        </div>
      ) : null}

      {phase === "journey" ? (
        <a className="fc-wedding-journey__skip" href={scheduleHref} onClick={handleSkip}>
          {isKorean ? "초대장 바로 보기" : "Skip to the invitation"}
          <span aria-hidden="true">↗</span>
        </a>
      ) : null}

      {phase === "journey" ? (
        <p className="fc-wedding-journey__hint" id={`${id}-instructions`}>
          <span aria-hidden="true" className="fc-wedding-journey__hint-flower">✳</span>
          {isKorean ? "길을 터치하거나 방향키로 천천히 걸어 보세요" : "Tap the path or use the arrow keys to wander"}
        </p>
      ) : (
        <p className="fc-wedding-journey__instructions-sr" id={`${id}-instructions`}>
          {isKorean ? "방향키 또는 WASD로 정원을 다시 걸을 수 있습니다." : "Use the arrow keys or WASD to walk through the garden again."}
        </p>
      )}

      <p className="fc-wedding-journey__status-sr" role="status" aria-live="polite">{status}</p>

      {phase === "arrived" && invitationOpen ? (
        <article ref={invitationRef} tabIndex={-1} className="fc-wedding-journey__invitation" aria-labelledby={`${id}-invitation-title`}>
          <button
            className="fc-wedding-journey__fold"
            type="button"
            onClick={() => setInvitationOpen(false)}
            aria-label={isKorean ? "초대장을 접고 정원으로 돌아가기" : "Fold the invitation and return to the garden"}
          >
            <span aria-hidden="true">×</span>
          </button>
          <p className="fc-wedding-journey__invitation-eyebrow">{isKorean ? "초대합니다" : "WITH JOY IN OUR HEARTS"}</p>
          <h2 id={`${id}-invitation-title`}>{names}</h2>
          {invitationTitle ? <p className="fc-wedding-journey__invitation-title">{invitationTitle}</p> : null}
          {heroImage && !invitationImageFailed ? <img
            className="fc-wedding-journey__invitation-image"
            src={heroImage.url}
            alt={heroImage.altText}
            loading="lazy"
            onError={() => setInvitationImageFailed(true)}
          /> : null}
          <div className="fc-wedding-journey__invitation-rule" aria-hidden="true"><span /></div>
          {dateLabel ? <p className="fc-wedding-journey__invitation-date">{dateLabel}</p> : null}
          {venueName ? <p className="fc-wedding-journey__invitation-venue">{venueName}</p> : null}
          {venueAddress ? <p className="fc-wedding-journey__invitation-address">{venueAddress}</p> : null}
          <nav className="fc-wedding-journey__invitation-actions" aria-label={isKorean ? "초대장 정보" : "Invitation details"}>
            {rsvpHref ? <a href={rsvpHref}>{isKorean ? "참석 여부" : "RSVP"}<span aria-hidden="true">↗</span></a> : null}
            {mapHref ? <a href={mapHref}>{isKorean ? "장소 안내" : "Directions"}<span aria-hidden="true">↗</span></a> : null}
            {galleryHref ? <a href={galleryHref}>{isKorean ? "사진 보기" : "Gallery"}<span aria-hidden="true">↗</span></a> : null}
            <a className="is-primary" href={scheduleHref}>{isKorean ? "초대장 펼쳐 보기" : "Open invitation"}<span aria-hidden="true">→</span></a>
          </nav>
        </article>
      ) : null}

      {phase === "arrived" && !invitationOpen ? (
        <div className="fc-wedding-journey__controls">
          {hasArtwork ? (
            <button className="fc-wedding-journey__restart" type="button" onClick={handleRestart}>
              {isKorean ? "처음부터 다시 걷기" : "Start over"}<span aria-hidden="true">↺</span>
            </button>
          ) : null}
          <button ref={reopenRef} className="fc-wedding-journey__reopen" type="button" onClick={() => setInvitationOpen(true)}>
            {isKorean ? "초대장 펼쳐 보기" : "Open the invitation"}<span aria-hidden="true">↗</span>
          </button>
        </div>
      ) : null}

      {returnVisible && !preview && phase === "arrived" ? (
        <a className="fc-wedding-journey__return" href={`#${id}`}>
          <span aria-hidden="true">⌃</span>{isKorean ? "정원으로 돌아가기" : "Return to the garden"}
        </a>
      ) : null}
    </section>
  );
}

