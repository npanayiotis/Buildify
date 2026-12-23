import { userT } from "@/lib/i18n/owner";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { toHHMM } from "@/lib/booking";
import { bookings, db, sites } from "@/lib/db";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { ownerEmail } from "@/lib/notify";
import { normalizeTheme } from "@/lib/theme";

export const metadata = { robots: { index: false } };

async function cancel(token: string) {
  "use server";
  const booking = await db.query.bookings.findFirst({ where: eq(bookings.cancelToken, token) });
  if (!booking || booking.status === "cancelled") return;
  await db.update(bookings).set({ status: "cancelled" }).where(eq(bookings.id, booking.id));
  after(async () => {
    const site = await db.query.sites.findFirst({ where: eq(sites.id, booking.siteId) });
    const to = site ? await ownerEmail(site) : null;
    if (to) {
      const { t: ot } = await userT(site!.userId);
      await sendEmail({
        to,
        subject: ot("Ακύρωση κράτησης: {name} · {when}", { name: booking.name, when: `${booking.date} ${toHHMM(booking.start)}` }),
        html: emailLayout(ot("Ο πελάτης ακύρωσε την κράτηση"), `<p>${escapeHtml(booking.name)} · ${escapeHtml(booking.serviceName)}<br>${booking.date} · ${toHHMM(booking.start)}</p>`, site!.name),
      });
    }
  });
  revalidatePath(`/booking/cancel/${token}`);
}

/** Link from the confirmation email: the customer can cancel their booking. */
export default async function CancelBooking({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const booking = await db.query.bookings.findFirst({ where: eq(bookings.cancelToken, token) });
  const site = booking ? await db.query.sites.findFirst({ where: eq(sites.id, booking.siteId) }) : null;
  const theme = site ? normalizeTheme(site.publishedTheme ?? site.theme) : null;
  const en = theme?.language === "en";
  const T = en
    ? { notFound: "Booking not found.", title: "Your booking", cancelled: "This booking has been cancelled.", button: "Cancel booking", past: "This booking is in the past." }
    : { notFound: "Η κράτηση δεν βρέθηκε.", title: "Η κράτησή σας", cancelled: "Η κράτηση ακυρώθηκε.", button: "Ακύρωση κράτησης", past: "Η κράτηση έχει περάσει." };
  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="syr-paper grid min-h-screen place-items-center bg-zinc-50 p-6 text-zinc-900">
      <div className="w-full max-w-md rounded-2xl bg-snow p-8 shadow-xl ring-1 ring-zinc-200">
        {!booking || !theme ? (
          <p>{T.notFound}</p>
        ) : (
          <>
            <p className="text-sm font-semibold text-zinc-500">{theme.siteName}</p>
            <h1 className="mt-1 text-2xl font-bold">{T.title}</h1>
            <p className="mt-4 text-lg font-semibold">{booking.serviceName}</p>
            <p className="text-zinc-600">
              {new Date(`${booking.date}T12:00:00Z`).toLocaleDateString(en ? "en-GB" : "el-GR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })} ·{" "}
              {toHHMM(booking.start)}
            </p>
            {booking.status === "cancelled" ? (
              <p className="mt-6 rounded-xl bg-zinc-100 p-3 text-sm font-medium">{T.cancelled}</p>
            ) : booking.date < today ? (
              <p className="mt-6 text-sm text-zinc-500">{T.past}</p>
            ) : (
              <form action={cancel.bind(null, token)} className="mt-6">
                <button className="w-full rounded-xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700">{T.button}</button>
              </form>
            )}
          </>
        )}
      </div>
    </main>
  );
}
