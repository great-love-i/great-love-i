import { Error } from "~/layouts/error";

export function NotFound() {
  return <Error error={{ status: 404, statusText: "Not found" }} />;
}
