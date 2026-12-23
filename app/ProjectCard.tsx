import { T } from "./Language";
import { arabicName } from "./work-labels";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "./projects";

const PORTRAIT_SLUGS = new Set(["industrial-city", "smart-store-assistant"]);

export default function ProjectCard({project}: {project: Pick<Project, "id" | "name" | "src"> & { nameAr?: string }}) {
  const sizes = PORTRAIT_SLUGS.has(project.id)
    ? "(max-width: 800px) 45vw, (max-width: 1200px) 30vw, 28vw"
    : "(max-width: 800px) 92vw, (max-width: 1200px) 50vw, 40vw";
  return (
    <Link className="project-card" href={`/work/${project.id}`} data-project={project.id}>
      <div className="work-image">
        <Image
          src={project.src}
          fill
          alt={`${project.name} project cover`}
          sizes={sizes}
        />
      </div>
      <span className="work-label">
        <span><T en={project.name} ar={project.nameAr ?? arabicName(project)} /></span>
        <small><T en="View project ↗" ar="عرض المشروع ↖" /></small>
      </span>
    </Link>
  );
}
