import "server-only";
import { siteOrigin } from "@/domain/site-config";
const projectEmail = "maximcazacu0501@gmail.com";
export const previewEnabled = () => process.env.NODE_ENV === "development" && process.env.FLOWELIX_PREVIEW === "1";
export const origin = () => process.env.NODE_ENV === "development" ? process.env.FLOWELIX_ORIGIN || "http://127.0.0.1:3000" : siteOrigin();
export const contact = () => previewEnabled()
  ? configuredEmail(process.env.FLOWELIX_CONTACT_EMAIL) || projectEmail
  : configuredEmail(process.env.BLEN_INQUIRY_EMAIL) || projectEmail;
export const contactPhone = () => previewEnabled() ? "+40 754 916 034" : process.env.BLEN_INQUIRY_PHONE?.trim();
export const privacyContact = () => configuredEmail(process.env.BLEN_PRIVACY_CONTACT);
export const complaintsContact = () => configuredEmail(process.env.BLEN_COMPLAINTS_EMAIL);

function configuredEmail(value: string | undefined) {
  const email = value?.trim();
  return email && /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) ? email : undefined;
}
export const configuredAuth = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
export function stripeEnabled() {
  return previewEnabled() && /^sk_test_/.test(process.env.STRIPE_SECRET_KEY ?? "") &&
    /^whsec_/.test(process.env.STRIPE_WEBHOOK_SECRET ?? "");
}
