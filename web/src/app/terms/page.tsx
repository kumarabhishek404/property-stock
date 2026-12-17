import { SITE } from "@/lib/site";

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-extrabold text-ink">
        Terms and Conditions
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        By using {SITE.brandFull}, you agree that listings require admin
        approval, associate application fees do not guarantee selection or
        earnings, and legal/construction enquiries are facilitation services —
        not a substitute for independently qualified professional advice where
        required by law.
      </p>
    </article>
  );
}
