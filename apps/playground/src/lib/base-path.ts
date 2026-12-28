/** Vite's public base. It always starts and ends with a slash. */
const publicBase = import.meta.env.BASE_URL;

/** Turn an app path such as `/components/flip-card` into a URL under the public base. */
export function toPublicPath(appPath: string, base: string = publicBase): string {
  return `${base}${appPath.replace(/^\/+/, "")}`;
}

/** Remove the public base from a browser pathname. */
export function toAppPath(pathname: string, base: string = publicBase): string {
  if (`${pathname}/` === base) return "/";
  return pathname.startsWith(base) ? `/${pathname.slice(base.length)}` : pathname;
}
