// Only the browser receives the fragment of a bookmarked lab URL.
const url = new URL(location.href);
let section = url.hash.slice(1);
if (section === "failure-cases" || (!section && url.searchParams.has("case"))) {
  section = "release-gate";
}
const link = document.getElementById(section) ?? document.getElementById("fallback");
const destination = new URL(link.href);
destination.search = url.search;
location.replace(destination);
