import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { EduFeatures } from "./features";
import { MobileEditorHeader } from "../components/editor/mobile/MobileEditorHeader";

vi.mock("../stores/project-store", () => ({useProjectStore: Object.assign((select: (state: unknown) => unknown) => select({project: {name: "Golden Hour", settings: {width: 1920, height: 1080, frameRate: 30}}}), {getState: () => ({forceSave: vi.fn()})})}));
vi.mock("../hooks/use-router", () => ({useRouter: () => ({navigate: vi.fn()})}));
vi.mock("../stores/notification-store", () => ({toast: {error: vi.fn()}}));
vi.mock("../components/editor/WorkspaceSaveStatus", () => ({WorkspaceSaveStatus: () => <span>Saved</span>}));
vi.mock("../components/editor/ProjectSwitcher", () => ({ProjectSwitcher: ({trigger}: {trigger: React.ReactNode}) => <>{trigger}</>}));

describe("EduProstir features", () => {
  it("keeps every outside-service feature off", () => {
    expect(EduFeatures).toEqual({ai: false, collaboration: false, stock: false, offlineCache: false});
  });

  it("hides the AI button in the phone editor", () => {
    render(<MobileEditorHeader onAI={() => {}} onExport={() => {}} menu={null}/>);
    expect(screen.queryByRole("button", {name: "AI assist"})).toBeNull();
    expect(screen.getByRole("button", {name: "Export"})).toBeTruthy();
  });
});
