import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Check, CheckCircle2, Copy, LoaderCircle, PackagePlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createShipment } from "@/lib/admin-shipments.functions";
import {
  shipmentCurrencies,
  shipmentFormSchema,
  shipmentServices,
  type ShipmentFormField,
  type ShipmentFormInput,
} from "@/lib/shipment-form";

export const Route = createFileRoute("/_authenticated/admin/new")({
  component: NewShipmentPage,
});

type Errors = Partial<Record<ShipmentFormField, string>>;

const selectClass =
  "mt-2 h-12 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

function NewShipmentPage() {
  const queryClient = useQueryClient();
  const create = useServerFn(createShipment);
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  const mutation = useMutation({
    mutationFn: (input: ShipmentFormInput) => create({ data: input }),
    onSuccess: async (result) => {
      if (result.trackingNumber) {
        setCreated(result.trackingNumber);
        setCopied(false);
        await queryClient.invalidateQueries({ queryKey: ["admin", "shipments"] });
      }
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const result = shipmentFormSchema.safeParse(values);

    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as ShipmentFormField | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    mutation.mutate(values as ShipmentFormInput);
  }

  if (created) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center shadow-card sm:p-10">
        <CheckCircle2 className="mx-auto size-12 text-success" />
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">Shipment created</h1>
        <p className="mt-2 text-sm text-muted-foreground">Share this tracking code with your customer.</p>
        <p
          data-testid="tracking-code"
          className="mt-6 rounded-xl bg-secondary px-6 py-5 text-4xl font-extrabold tracking-wider text-foreground"
        >
          {created}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            variant="outline"
            size="xl"
            className="font-bold"
            onClick={() => {
              void navigator.clipboard.writeText(created).then(() => setCopied(true));
            }}
          >
            {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy code"}
          </Button>
          <Button asChild size="xl" className="font-bold">
            <Link to="/track" search={{ number: created }} target="_blank">
              Check on visitor site <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-5 text-sm font-extrabold">
          <button
            type="button"
            className="text-foreground underline decoration-primary/50 underline-offset-4 hover:text-primary"
            onClick={() => {
              setCreated(null);
              mutation.reset();
            }}
          >
            Create another shipment
          </button>
          <Link to="/admin" className="text-foreground underline decoration-primary/50 underline-offset-4 hover:text-primary">
            All shipments
          </Link>
        </div>
      </div>
    );
  }

  const failure = mutation.data?.error ?? (mutation.isError ? "The shipment could not be created. Please try again." : null);

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-4xl">
      <p className="eyebrow">Admin</p>
      <h1 className="display-type mt-3 text-5xl text-foreground">Create shipment</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        A tracking code is generated as soon as you save. Everything entered here is shown to anyone who tracks that
        code.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <PartyFields legend="Sender information" prefix="sender" errors={errors} />
        <PartyFields legend="Receiver information" prefix="receiver" errors={errors} />
      </div>

      <fieldset className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
        <legend className="px-2 text-sm font-extrabold text-foreground">Shipment details</legend>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Label htmlFor="service">Shipping method</Label>
            <select id="service" name="service" defaultValue="Air freight" className={selectClass}>
              {shipmentServices.map((service) => (
                <option key={service}>{service}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="currency">Currency</Label>
            <select id="currency" name="currency" defaultValue="USD" className={selectClass}>
              {shipmentCurrencies.map((currency) => (
                <option key={currency}>{currency}</option>
              ))}
            </select>
            <FieldError message={errors.currency} />
          </div>
          <Field name="shipmentDate" label="Date" type="date" defaultValue={today} error={errors.shipmentDate} />
          <Field name="declaredValue" label="Value" inputMode="decimal" placeholder="e.g. 1200" error={errors.declaredValue} />
          <Field name="shippingFee" label="Shipping fee" inputMode="decimal" placeholder="e.g. 85.50" error={errors.shippingFee} />
          <Field name="deliveryDays" label="Days" inputMode="numeric" placeholder="e.g. 5" error={errors.deliveryDays} />
        </div>
      </fieldset>

      {failure && (
        <p role="alert" className="mt-5 text-sm font-semibold text-destructive">
          {failure}
        </p>
      )}

      <Button type="submit" size="xl" disabled={mutation.isPending} className="mt-6 font-bold">
        {mutation.isPending ? <LoaderCircle className="animate-spin" /> : <PackagePlus />}
        {mutation.isPending ? "Creating…" : "Create shipment"}
      </Button>
    </form>
  );
}

function FieldError({ message }: { message: string | undefined }) {
  return message ? <p className="mt-1.5 text-xs font-semibold text-destructive">{message}</p> : null;
}

function Field({
  name,
  label,
  error,
  type = "text",
  ...props
}: {
  name: ShipmentFormField;
  label: string;
  error: string | undefined;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  inputMode?: "decimal" | "numeric";
  autoComplete?: string;
}) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} className="mt-2 h-12" aria-invalid={Boolean(error)} {...props} />
      <FieldError message={error} />
    </div>
  );
}

function PartyFields({
  legend,
  prefix,
  errors,
}: {
  legend: string;
  prefix: "sender" | "receiver";
  errors: Errors;
}) {
  const address = `${prefix}Address` as const;
  return (
    <fieldset className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
      <legend className="px-2 text-sm font-extrabold text-foreground">{legend}</legend>
      <div className="grid gap-5">
        <Field name={`${prefix}Name`} label="Name" placeholder="Full name" autoComplete="off" error={errors[`${prefix}Name`]} />
        <Field name={`${prefix}Country`} label="Country" placeholder="e.g. United Kingdom" autoComplete="off" error={errors[`${prefix}Country`]} />
        <div>
          <Label htmlFor={address}>House address</Label>
          <Textarea
            id={address}
            name={address}
            placeholder="House number, street, city, postcode"
            className="mt-2 min-h-24"
            aria-invalid={Boolean(errors[address])}
          />
          <FieldError message={errors[address]} />
        </div>
        <Field name={`${prefix}Email`} label="Email (optional)" type="email" placeholder="name@example.com" autoComplete="off" error={errors[`${prefix}Email`]} />
      </div>
    </fieldset>
  );
}
