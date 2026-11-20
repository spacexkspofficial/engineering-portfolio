import { useRef, useState, type KeyboardEvent } from "react";
import type { Project } from "../../data/projects";
import { Figure } from "../ui/Figure";

export function ProjectGallery({ project }: { project: Project }) {
  const groups = project.sections.filter((section) => section.figures?.length);
  const [selected, setSelected] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const id = `gallery-${project.id}`;

  function navigate(event: KeyboardEvent, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % groups.length; break;
      case "ArrowLeft": next = (index + groups.length - 1) % groups.length; break;
      case "Home": next = 0; break;
      case "End": next = groups.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setSelected(next);
    buttons.current[next]?.focus();
  }

  return (
    <section className="project-gallery" aria-labelledby={id}>
      <div className="project-gallery__head">
        <h4 id={id}>{project.galleryTitle}</h4>
        <div className="project-gallery__tabs" role="tablist" aria-labelledby={id}>
          {groups.map((group, i) => (
            <button key={group.heading} type="button" role="tab" id={`${id}-tab-${i}`}
              aria-selected={selected === i} aria-controls={`${id}-panel-${i}`} tabIndex={selected === i ? 0 : -1}
              ref={(node) => { buttons.current[i] = node; }}
              onClick={() => setSelected(i)} onKeyDown={(event) => navigate(event, i)}>
              {group.heading}
            </button>
          ))}
        </div>
      </div>
      {groups.map((group, i) => (
        <div key={group.heading} id={`${id}-panel-${i}`} role="tabpanel"
          aria-labelledby={`${id}-tab-${i}`} className="project-gallery__pair" hidden={i !== selected}>
          {i === selected && group.figures?.map((index) => (
            <Figure key={index} figure={project.figures[index]} expandable />
          ))}
        </div>
      ))}
    </section>
  );
}
