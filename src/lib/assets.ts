export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\.?\//, "");
  const prefix =
    typeof document !== "undefined"
      ? document.documentElement.getAttribute("data-asset-prefix") ?? "./"
      : "./";
  return `${prefix}${clean}`;
}
