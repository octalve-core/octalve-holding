// A single lock shared by navigation and modal overlays. Independent owners
// cannot restore scrolling while another overlay still needs it disabled.
let owners = 0;
let restore: (() => void) | null = null;

export function lockPageScroll(): () => void {
  if (owners === 0) {
    const elements = [document.documentElement, document.body];
    const previous = elements.map((element) => ({
      value: element.style.getPropertyValue("overflow"),
      priority: element.style.getPropertyPriority("overflow"),
    }));
    elements.forEach((element) =>
      element.style.setProperty("overflow", "hidden"),
    );
    restore = () => {
      elements.forEach((element, index) => {
        const { value, priority } = previous[index];
        if (value) element.style.setProperty("overflow", value, priority);
        else element.style.removeProperty("overflow");
      });
    };
  }

  owners++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    owners--;
    if (owners === 0) {
      restore?.();
      restore = null;
    }
  };
}
