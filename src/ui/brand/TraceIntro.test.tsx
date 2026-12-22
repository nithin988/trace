import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render } from "@testing-library/react";
import { INTRO_KEY, TraceIntro, TraceLoader, shouldPlayIntro } from "./TraceIntro";
import { LOGO_PATH } from "@/ui/components/primitives";

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe("TraceIntro", () => {
  it("plays on the first open of a session, then not again", () => {
    expect(shouldPlayIntro()).toBe(true);
    render(<TraceIntro onComplete={() => {}} />);
    expect(sessionStorage.getItem(INTRO_KEY)).toBe("1");
    expect(shouldPlayIntro()).toBe(false);
  });

  it("completes once, after the full duration", () => {
    const done = vi.fn();
    render(<TraceIntro onComplete={done} reducedMotion={false} />);
    act(() => { vi.advanceTimersByTime(5400); });
    expect(done).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(150); });
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("scales its stages with a custom duration", () => {
    const done = vi.fn();
    const { getByTestId } = render(<TraceIntro onComplete={done} duration={2750} reducedMotion={false} />);
    expect((getByTestId("trace-intro") as HTMLElement).style.getPropertyValue("--k")).toBe("0.5");
    act(() => { vi.advanceTimersByTime(2750); });
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("shows the finished lockup straight away and ends quickly with reduced motion", () => {
    const done = vi.fn();
    const { getByTestId } = render(<TraceIntro onComplete={done} reducedMotion />);
    expect(getByTestId("trace-intro").className).toContain("still");
    act(() => { vi.advanceTimersByTime(700); });
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("says when the push-in starts, after the drawing", () => {
    const pushed = vi.fn();
    render(<TraceIntro onComplete={() => {}} onPushIn={pushed} reducedMotion={false} />);
    act(() => { vi.advanceTimersByTime(3500); });
    expect(pushed).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(150); });
    expect(pushed).toHaveBeenCalledTimes(1);
  });

  it("can be skipped with Escape or a tap, and only fires once", () => {
    const done = vi.fn();
    render(<TraceIntro onComplete={done} reducedMotion={false} />);
    fireEvent.keyDown(window, { key: "Tab" });
    expect(done).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.pointerDown(window);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("is hidden from assistive tech and draws the shared mark geometry", () => {
    const { getByTestId } = render(<TraceIntro onComplete={() => {}} reducedMotion />);
    const root = getByTestId("trace-intro");
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.querySelector(".tr-path")!.getAttribute("d")).toBe(LOGO_PATH);
    expect(root.textContent).toContain("trace");
    expect(root.textContent).toContain("Find the role. Fit the resume.");
  });
});

describe("TraceLoader", () => {
  it("announces itself as a status", () => {
    const { getByRole } = render(<TraceLoader label="Loading openings" />);
    expect(getByRole("status").getAttribute("aria-label")).toBe("Loading openings");
  });
});
