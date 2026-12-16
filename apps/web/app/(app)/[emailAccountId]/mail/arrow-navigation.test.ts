// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { arrowScrollsOpenMail } from "./arrow-navigation";

function keydown(key: string, target: Element) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true });
  Object.defineProperty(event, "target", { value: target });
  return event;
}

describe("arrowScrollsOpenMail", () => {
  document.body.innerHTML =
    '<div data-thread-message-id="m1"><p id="text">Hallo</p></div><div id="list"></div>';
  const text = document.getElementById("text") as Element;
  const list = document.getElementById("list") as Element;

  it("lets arrows move the list when focus is outside the open mail", () => {
    expect(arrowScrollsOpenMail(keydown("ArrowDown", list))).toBe(false);
    expect(arrowScrollsOpenMail(keydown("ArrowUp", document.body))).toBe(false);
  });

  it("lets arrows scroll the mail when focus is inside it", () => {
    expect(arrowScrollsOpenMail(keydown("ArrowDown", text))).toBe(true);
  });

  it("never blocks j and k", () => {
    expect(arrowScrollsOpenMail(keydown("j", text))).toBe(false);
  });
});
