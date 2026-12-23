import { T } from "../../Language";

export default function ProjectLoading() {
  return (
    <div className="project-detail site-container" role="status" style={{ minHeight: "70svh" }}>
      <div className="project-nav">
        <T en="Loading project…" ar="جارٍ تحميل المشروع…" />
      </div>
    </div>
  );
}
