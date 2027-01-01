import { useEffect, useRef, useState } from "react";
import { useT } from "@openreel/i18n/react";
import { useProjectStore } from "../../stores/project-store";
import { useTimelineStore } from "../../stores/timeline-store";
import { emitEduEvent } from "./bridge";
import { nextLesson } from "./catalog";
import { LESSON_LIST_HREF, lessonHref } from "./launch";
import { markDoneAfterSync, syncInTime } from "./solved";
import { useEduExportStore } from "./export-signal";
import { advance, currentStep, isDone, startProgress, type LessonProgress } from "./progress";
import { TargetRing } from "./TargetRing";
import type { Lesson } from "./types";
import "./lesson-card.css";

/** `**word**` in a task text marks a button name. */
function renderTaskText(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : <span key={index}>{part}</span>,
  );
}

export function LessonCard({ lesson }: { readonly lesson: Lesson }) {
  const t = useT();
  const project = useProjectStore((state) => state.project);
  const hasOpenProject = useProjectStore((state) => state.hasOpenProject);
  const playing = useTimelineStore((state) => state.playbackState === "playing");
  const exported = useEduExportStore((state) => state.exported);
  const [progress, setProgress] = useState<LessonProgress>(() => startProgress(lesson));
  const [hintOpen, setHintOpen] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    emitEduEvent({ type: "lesson-start", lesson: lesson.id });
    void syncInTime();
  }, [lesson.id]);

  useEffect(() => {
    if (!hasOpenProject) return;
    const result = advance(progress, { project, playing, exported });
    if (result.completed.length === 0) return;
    for (const step of result.completed) {
      emitEduEvent({ type: "step-done", lesson: lesson.id, step: step.id, index: lesson.steps.indexOf(step) });
    }
    if (isDone(result.progress)) {
      emitEduEvent({ type: "lesson-done", lesson: lesson.id });
      markDoneAfterSync(lesson.id);
    }
    setHintOpen(false);
    setProgress(result.progress);
  }, [project, playing, exported, hasOpenProject, lesson, progress]);

  const step = currentStep(progress);
  const total = lesson.steps.length;
  const next = nextLesson(lesson.id);

  return (
    <>
      {step && step.target.kind === "label" && <TargetRing label={t(step.target.label)} />}
      <aside className="edu-lesson-card" aria-live="polite" aria-label="Завдання уроку">
        <header>
          <span className="edu-lesson-title">{lesson.title}</span>
          <span className="edu-lesson-count">{step ? `Крок ${progress.index + 1} з ${total}` : "Готово"}</span>
        </header>
        <div className="edu-lesson-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={progress.index}>
          <span style={{ width: `${(progress.index / total) * 100}%` }} />
        </div>
        {step ? (
          <>
            <p className="edu-lesson-task">{renderTaskText(step.text)}</p>
            {hintOpen
              ? <p className="edu-lesson-hint">{renderTaskText(step.hint)}</p>
              : <button type="button" className="edu-lesson-hint-button" onClick={() => setHintOpen(true)}>Підказка</button>}
          </>
        ) : (
          <>
            <p className="edu-lesson-task">Молодець! Урок пройдено.</p>
            <nav className="edu-lesson-links" aria-label="Інші уроки">
              {next && <a className="edu-lesson-next" href={lessonHref(next.id)}>Наступний урок: {next.title}</a>}
              <a href={LESSON_LIST_HREF}>Усі уроки</a>
            </nav>
          </>
        )}
      </aside>
    </>
  );
}
