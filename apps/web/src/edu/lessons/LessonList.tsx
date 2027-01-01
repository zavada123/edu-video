import { useEffect, useState } from "react";
import { lessons } from "./catalog";
import { FREE_LESSON, lessonHref } from "./launch";
import { loadDone, syncInTime } from "./solved";
import "./lesson-list.css";

/** Sample files in public/samples, made for the lessons (see public/samples/README.md). */
const SAMPLES: ReadonlyArray<{ readonly file: string; readonly title: string }> = [
  { file: "zrazok-1.mp4", title: "Відео 1 (8 с)" },
  { file: "zrazok-2.mp4", title: "Відео 2 (8 с)" },
  { file: "muzyka.mp3", title: "Музика (16 с)" },
];

/**
 * The first screen of the trainer (`/video/` with no lesson): the lessons in order, a check mark on each passed lesson,
 * and the free mode. A lesson opens as a new page (`?lesson=lesson1`) with a new empty project.
 */
export function LessonList() {
  const [done, setDone] = useState<readonly string[]>(() => loadDone());

  useEffect(() => {
    let active = true;
    void syncInTime().then(() => {
      if (active) setDone(loadDone());
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="edu-lesson-list">
      <header className="edu-lesson-list-header">
        <a className="edu-lesson-list-site" href="/trainers">← Усі тренажери</a>
        <h1>Відеомонтаж</h1>
        <p>
          Справжній відеоредактор у браузері. Кожен урок дає одне завдання за раз, показує потрібну кнопку й перевіряє
          результат сам. Відео не виходять з твого комп'ютера.
        </p>
        <p className="edu-lesson-list-count">Пройдено {lessons.filter((lesson) => done.includes(lesson.id)).length} з {lessons.length}</p>
      </header>
      <ol className="edu-lesson-list-items">
        {lessons.map((lesson, index) => {
          const passed = done.includes(lesson.id);
          return (
            <li key={lesson.id}>
              <a href={lessonHref(lesson.id)} className={passed ? "edu-lesson-item edu-lesson-item-done" : "edu-lesson-item"}>
                <span className="edu-lesson-item-number" aria-hidden="true">{passed ? "✓" : index + 1}</span>
                <span className="edu-lesson-item-text">
                  <span className="edu-lesson-item-title">Урок {index + 1}. {lesson.title}</span>
                  <span className="edu-lesson-item-summary">{lesson.summary}</span>
                </span>
                {passed && <span className="edu-lesson-item-badge">Пройдено</span>}
              </a>
            </li>
          );
        })}
      </ol>
      <a className="edu-lesson-free" href={lessonHref(FREE_LESSON)}>Вільний монтаж: редактор без завдань</a>
      <section className="edu-lesson-samples" aria-labelledby="edu-lesson-samples-title">
        <h2 id="edu-lesson-samples-title">Файли для уроків</h2>
        <p>
          Візьми своє коротке відео (зняте телефоном) або завантаж зразки. Для уроку «Плавні переходи» потрібні два відео,
          для уроку «Музика і гучність» ще й музика.
        </p>
        <ul>
          {SAMPLES.map((sample) => (
            <li key={sample.file}>
              <a href={`samples/${sample.file}`} download={sample.file}>{sample.title}</a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
