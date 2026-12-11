import { useRouteError } from "@remix-run/react";
import { Error } from "~/layouts/error";

export const meta = () => {
  return [{ title: "404 | Page not found" }];
};

export default function NotFound() {
  return <Error error={{ status: 404, statusText: "Not found" }} />;
}

export function ErrorBoundary() {
  const error = useRouteError();

  return <Error error={error} />;
}
