import Head from "next/head";

export default function FAQ() {
  if (typeof window !== "undefined")
    window.location.replace("https://faq.catalog.community");
  return (
    <div>
      <Head>
        <title>Catalog FAQ</title>
        <link rel="icon" href="/assets/catalog-mm-favicon.png" />
      </Head>
    </div>
  );
}
