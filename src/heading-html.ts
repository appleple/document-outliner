const decode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const withoutHash = (url: string): string => url.split("#")[0] ?? "";

const isLinkTo = (link: HTMLAnchorElement, id: string): boolean => {
  const href = link.getAttribute("href") ?? "";
  const isSamePage =
    href.startsWith("#") ||
    withoutHash(link.href) === withoutHash(window.location.href);
  return id !== "" && isSamePage && decode(link.hash) === `#${id}`;
};

const hasContent = (element: Element): boolean =>
  element.textContent?.trim() !== "" ||
  element.querySelector("img, svg") !== null;

/**
 * Returns the HTML of the heading to put in the list.
 * Links to the heading itself (e.g. "#" next to the title) are left out, unless they are the title.
 * With `unwrapLinks`, the other links are replaced with their contents, because links can not be nested.
 */
const getHeadingHtml = (heading: HTMLElement, unwrapLinks: boolean): string => {
  let result = heading.cloneNode(true) as HTMLElement;
  result.querySelectorAll("a").forEach((link) => {
    if (isLinkTo(link, heading.id)) {
      link.remove();
    }
  });
  if (!hasContent(result)) {
    result = heading.cloneNode(true) as HTMLElement;
  }
  if (unwrapLinks) {
    result.querySelectorAll("a").forEach((link) => {
      link.replaceWith(...link.childNodes);
    });
  }
  return result.innerHTML;
};

export { getHeadingHtml };
