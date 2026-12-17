import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { CONTACT } from "@/config/site";
import { NewsletterForm } from "./NewsletterForm";
import { FacebookIcon, InstagramIcon, LinkedInIcon, XIcon } from "./SocialIcons";

const explore = [
  { href: "/packages", label: "Catering services" },
  { href: "/register", label: "Create an account" },
  { href: "/dashboard", label: "My dashboard" },
];

const company = [
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
  { href: "/contact?topic=partner", label: "Become a catering partner" },
];

// Social links and contact details are sample content (see src/config/site.ts).
const socials = [
  { href: "https://facebook.com", label: "CaterPro on Facebook", Icon: FacebookIcon },
  { href: "https://instagram.com", label: "CaterPro on Instagram", Icon: InstagramIcon },
  { href: "https://x.com", label: "CaterPro on X", Icon: XIcon },
  { href: "https://linkedin.com", label: "CaterPro on LinkedIn", Icon: LinkedInIcon },
];

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

function LinkColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="font-sans text-sm font-semibold text-white">{title}</h2>
      <ul className="mt-4 space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-[#cfdcd3] transition-colors hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-leaf-deep text-[#cfdcd3]">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.6fr] lg:px-8">
        <div className="space-y-4">
          <Logo tone="light" />
          <p className="max-w-xs text-sm leading-relaxed">
            CaterPro connects you with verified caterers for weddings, office events, birthdays and family gatherings.
            Compare fixed-price packages, book your date, and pay once the food is served.
          </p>
          <ul className="flex gap-2 pt-1">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid size-9 place-items-center rounded-full border border-white/15 text-[#cfdcd3] transition-colors hover:border-brass hover:text-white"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <LinkColumn title="Explore" links={explore} />
        <LinkColumn title="Company" links={company} />

        <div className="space-y-6">
          <div>
            <h2 className="font-sans text-sm font-semibold text-white">Get in touch</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden="true" />
                {CONTACT.address}
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden="true" />
                <a href={CONTACT.phoneHref} className="hover:text-white">{CONTACT.phone}</a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden="true" />
                <a href={`mailto:${CONTACT.email}`} className="hover:text-white">{CONTACT.email}</a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-sans text-sm font-semibold text-white">Seasonal menus by email</h2>
            <p className="mt-1 mb-3 text-sm">New packages and festival menus, about once a month.</p>
            <NewsletterForm />
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>
            © <CurrentYear /> CaterPro. All rights reserved.
          </p>
          <p>Prices shown in BDT. Payment is taken only after your event is completed.</p>
        </div>
      </div>
    </footer>
  );
}
