import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const quoteSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  origin: z.string().trim().min(2, "Enter the collection city or port.").max(120),
  destination: z.string().trim().min(2, "Enter the delivery city or port.").max(120),
  service: z.enum(["Road freight", "Air freight", "Ocean freight", "Cargo & packages"]),
  weight: z.string().trim().max(50).optional(),
  details: z.string().trim().max(1000).optional(),
});

type QuoteValues = z.infer<typeof quoteSchema>;

const fields: { name: keyof QuoteValues; label: string; type?: string; placeholder: string }[] = [
  { name: "name", label: "Your name", placeholder: "Full name" },
  { name: "email", label: "Work email", type: "email", placeholder: "you@company.com" },
  { name: "origin", label: "Collection from", placeholder: "City, country or port" },
  { name: "destination", label: "Deliver to", placeholder: "City, country or port" },
];

export function QuoteForm() {
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteValues, string>>>({});
  const [ready, setReady] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const result = quoteSchema.safeParse(values);

    if (!result.success) {
      const nextErrors: Partial<Record<keyof QuoteValues, string>> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof QuoteValues | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      setReady(false);
      return;
    }

    setErrors({});
    const quote = result.data;
    const subject = `Shipping quote: ${quote.origin} to ${quote.destination}`;
    const body = [
      `Name: ${quote.name}`,
      `Email: ${quote.email}`,
      `Service: ${quote.service}`,
      `From: ${quote.origin}`,
      `To: ${quote.destination}`,
      `Weight / size: ${quote.weight || "Not provided"}`,
      "",
      "Shipment details:",
      quote.details || "No additional details provided.",
    ].join("\n");

    setReady(true);
    window.location.href = `mailto:skynessdelivery@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name}>
            <Label htmlFor={`quote-${field.name}`}>{field.label}</Label>
            <Input
              id={`quote-${field.name}`}
              name={field.name}
              type={field.type ?? "text"}
              placeholder={field.placeholder}
              className="mt-2 h-12"
              aria-invalid={Boolean(errors[field.name])}
            />
            {errors[field.name] && <p className="mt-1.5 text-xs font-semibold text-destructive">{errors[field.name]}</p>}
          </div>
        ))}
        <div>
          <Label htmlFor="quote-service">Shipping service</Label>
          <select
            id="quote-service"
            name="service"
            defaultValue="Road freight"
            className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option>Road freight</option>
            <option>Air freight</option>
            <option>Ocean freight</option>
            <option>Cargo & packages</option>
          </select>
        </div>
        <div>
          <Label htmlFor="quote-weight">Approx. weight or size</Label>
          <Input id="quote-weight" name="weight" placeholder="e.g. 4 pallets, 320 kg" className="mt-2 h-12" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="quote-details">Shipment details</Label>
          <Textarea
            id="quote-details"
            name="details"
            placeholder="Tell us what you’re shipping, the number of packages and any handling needs."
            className="mt-2 min-h-32"
          />
        </div>
      </div>
      {errors.service && <p className="mt-2 text-xs font-semibold text-destructive">{errors.service}</p>}
      <Button type="submit" size="xl" className="mt-6 w-full font-bold sm:w-auto">
        Prepare quote request <ArrowUpRight />
      </Button>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        This opens your email app with the shipment details filled in, ready to send to skynessdelivery@gmail.com. Email us for a faster response.
      </p>
      {ready && (
        <p role="status" className="mt-4 flex items-start gap-2 rounded-lg bg-primary-soft p-3 text-sm font-semibold text-foreground">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" /> Your request is ready in your email app. Review it and press send.
        </p>
      )}
    </form>
  );
}
