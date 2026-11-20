import { useState } from "react";
import type { Figure as FigureData } from "../../data/projects";
import { asset } from "../../utils/assets";

interface FigureProps {
  figure: FigureData;
  className?: string;
  /** Load immediately (above the fold). */
  eager?: boolean;
  /** Override the caption, e.g. to show a shorter one in an index. */
  caption?: string | null;
  expandable?: boolean;
}

export function Figure({ figure, className = "", eager = false, caption, expandable = false }: FigureProps) {
  const [playRequested, setPlayRequested] = useState(false);
  const text = caption === undefined ? figure.caption : caption;
  const ratio = figure.height / figure.width;
  const portrait = ratio > 1.15;
  const square = ratio >= 0.85 && ratio <= 1.15;
  const classes = [
    "figure",
    figure.plate ? "figure--plate" : "",
    portrait ? "figure--portrait" : "",
    square ? "figure--square" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <figure className={classes}>
      <div className="figure__media" style={{ aspectRatio: `var(--figure-ratio, ${figure.width} / ${figure.height})` }}>
        {figure.kind === "video" && figure.playLabel && figure.poster && !playRequested ? (
          <button className="figure__play" type="button" onClick={() => setPlayRequested(true)}>
            <img src={asset(figure.poster)} alt="" width={figure.width} height={figure.height} loading={eager ? "eager" : "lazy"} />
            <span>{figure.playLabel}</span>
          </button>
        ) : figure.kind === "video" ? (
          <video
            controls
            playsInline
            autoPlay={playRequested}
            autoFocus={playRequested}
            preload="none"
            poster={figure.poster ? asset(figure.poster) : undefined}
            width={figure.width}
            height={figure.height}
            aria-label={figure.alt}
          >
            <source src={asset(figure.src)} type="video/mp4" />
            <a href={asset(figure.src)}>Download the video</a>
          </video>
        ) : (
          <img
            src={asset(figure.src)}
            alt={figure.alt}
            width={figure.width}
            height={figure.height}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
        )}
      </div>
      {(text || figure.title) && (
        <figcaption>
          {figure.title && <strong className="figure__title">{figure.title}</strong>}
          {text}
          {expandable && <a className="figure__full" href={asset(figure.src)} target="_blank" rel="noreferrer"
            aria-label={`View full-size image of ${figure.title ?? figure.alt} (opens in a new tab)`}>View full-size image</a>}
        </figcaption>
      )}
    </figure>
  );
}
