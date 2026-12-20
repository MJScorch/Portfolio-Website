import { GITHUB_URL } from "../../data/links";
import { projects } from "../../data/projects";
import { GitHubIcon } from "../shared/icons";
import { RevealOnScroll } from "../shared/RevealOnScroll";
import { Section } from "../shared/Section";

export function Projects() {
  return (
    <Section
      id="projects"
      index={1}
      title="Projects"
      action={
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener"
          className="flex shrink-0 items-center gap-2 text-[15px] text-text-dim transition-colors hover:text-text"
        >
          <GitHubIcon className="h-5 w-5" />
          All repositories
        </a>
      }
    >
      {projects.length > 0 && (
        <ul className="flex flex-col">
          {projects.map((project, i) => {
            const href = project.githubUrl;
            return (
              <RevealOnScroll key={project.name} index={i}>
                {/* `relative` anchors the stretched link below, so the whole row
                  is one click target without nesting anchors. */}
                <li className="group relative -mx-4 flex flex-col gap-1.5 rounded-sm border-b border-line px-4 py-6 transition-all duration-300 hover:translate-x-1 hover:border-white/30 hover:bg-white/[0.03]">
                  <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                    {href ? (
                      // The ::after overlay makes the whole row one click target
                      // while keeping a single real anchor for screen readers.
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener"
                        className="flex items-center gap-2 text-xl text-text after:absolute after:inset-0 after:content-['']"
                      >
                        {project.name}
                        <GitHubIcon className="h-4 w-4 text-text-muted" />
                      </a>
                    ) : (
                      <h3 className="font-display text-xl text-text">{project.name}</h3>
                    )}
                  </div>
                  <p className="font-label text-[13px] tracking-[0.04em] text-text-muted uppercase transition-colors duration-300 group-hover:text-text-dim">
                    {project.stack}
                  </p>
                  <p className="text-[15px] text-text-dim transition-colors duration-300 group-hover:text-text">
                    {project.summary}
                  </p>
                </li>
              </RevealOnScroll>
            );
          })}
        </ul>
      )}
    </Section>
  );
}
