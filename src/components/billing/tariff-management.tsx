"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  BillingError,
  BillingPage,
  BillStatusBadge,
  fieldClass,
} from "@/components/billing/billing-ui";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-icon";
import { apiPatch, apiPost } from "@/lib/api-client";
import {
  type ElectricityTariff,
  fetchTariffs,
  ratePattern,
} from "@/lib/billing";

const tariffSchema = z.object({
  name: z.string().trim().min(1, "Enter a tariff name.").max(120),
  rate: z
    .string()
    .regex(new RegExp(`^${ratePattern}$`), "Enter a valid rate per kWh.")
    .refine((value) => Number(value) > 0, "Rate must be greater than zero."),
  currency: z.enum(["BDT", "USD"]),
  active: z.boolean(),
});

type TariffFormValues = z.infer<typeof tariffSchema>;

function TariffForm({
  tariff,
  onClose,
}: {
  tariff?: ElectricityTariff;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const form = useForm<TariffFormValues>({
    resolver: zodResolver(tariffSchema),
    defaultValues: {
      name: tariff?.name ?? "",
      rate: tariff?.ratePerUnit ?? "",
      currency: tariff?.currency ?? "BDT",
      active: tariff?.isActive ?? true,
    },
  });
  const save = useMutation({
    mutationFn: (formValues: TariffFormValues) => {
      const values = {
        name: formValues.name,
        ratePerUnit: formValues.rate,
        isActive: formValues.active,
      };
      return tariff
        ? apiPatch<ElectricityTariff>(`/api/v1/tariffs/${tariff.id}`, values)
        : apiPost<ElectricityTariff>("/api/v1/tariffs", {
            ...values,
            currency: formValues.currency,
          });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["tariffs"] });
      toast.success(tariff ? "Tariff updated" : "Tariff created");
      onClose();
    },
  });

  return (
    <form
      className="mt-5 rounded-[14px] bg-white p-6"
      onSubmit={form.handleSubmit((values) => save.mutate(values))}
      noValidate
    >
      <h2 className="text-lg font-semibold">
        {tariff ? "Edit tariff" : "New tariff"}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-medium">
          Tariff name
          <input
            {...form.register("name")}
            className={fieldClass}
            aria-invalid={!!form.formState.errors.name}
          />
          {form.formState.errors.name && (
            <span className="block text-xs text-[#8d302a]">
              {form.formState.errors.name.message}
            </span>
          )}
        </label>
        <label className="text-sm font-medium">
          Rate per kWh
          <input
            {...form.register("rate")}
            className={fieldClass}
            inputMode="decimal"
            aria-invalid={!!form.formState.errors.rate}
          />
          {form.formState.errors.rate && (
            <span className="block text-xs text-[#8d302a]">
              {form.formState.errors.rate.message}
            </span>
          )}
        </label>
        <div className="text-sm font-medium">
          <span>Currency</span>
          {tariff ? (
            <>
              <input type="hidden" {...form.register("currency")} />
              <span className={`${fieldClass} block bg-[#f4f7f5]`}>
                {tariff.currency}
              </span>
            </>
          ) : (
            <select
              {...form.register("currency")}
              aria-label="Currency"
              className={fieldClass}
            >
              <option value="BDT">BDT</option>
              <option value="USD">USD</option>
            </select>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input {...form.register("active")} type="checkbox" />
          Active tariff
        </label>
      </div>
      {save.error && (
        <div className="mt-4">
          <BillingError message={save.error.message} />
        </div>
      )}
      <div className="mt-5 flex gap-3">
        <Button
          type="submit"
          size="lg"
          disabled={save.isPending}
          className="bg-[#147f73] text-white hover:bg-[#116a61]"
        >
          {save.isPending && <LoadingIcon />}
          {save.isPending ? "Saving…" : "Save tariff"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onClose}
          disabled={save.isPending}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function TariffManagement() {
  const [editing, setEditing] = useState<ElectricityTariff | "new" | null>(
    null,
  );
  const tariffs = useQuery({
    queryKey: ["tariffs", "all"],
    queryFn: ({ signal }) => fetchTariffs(signal),
  });

  return (
    <BillingPage admin title="Electricity tariffs">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Electricity tariff management</h1>
        <Button
          size="lg"
          onClick={() => setEditing("new")}
          className="bg-[#147f73] px-4 text-white hover:bg-[#116a61]"
        >
          New tariff
        </Button>
      </div>
      {editing && (
        <TariffForm
          key={editing === "new" ? "new" : editing.id}
          tariff={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      <section
        aria-label="Electricity tariffs"
        className="mt-5 overflow-x-auto rounded-[14px] bg-white p-5"
      >
        {tariffs.isPending && (
          <output className="block py-8 text-center text-sm text-[#647980]">
            Loading tariffs…
          </output>
        )}
        {tariffs.isError && (
          <BillingError
            message={`Could not load tariffs. ${tariffs.error.message}`}
            retry={() => void tariffs.refetch()}
          />
        )}
        {tariffs.data?.length === 0 && (
          <p className="py-8 text-center text-sm text-[#647980]">
            No electricity tariffs yet.
          </p>
        )}
        {tariffs.data && tariffs.data.length > 0 && (
          <table className="w-full min-w-[450px] text-left text-sm">
            <thead className="border-b border-[#dde8e4] text-xs uppercase text-[#647980]">
              <tr>
                {["Tariff", "Rate per kWh", "Status", "Actions"].map(
                  (label) => (
                    <th className="px-2 py-3" scope="col" key={label}>
                      {label}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {tariffs.data.map((tariff) => (
                <tr
                  key={tariff.id}
                  className="border-b border-[#edf3f0] last:border-0"
                >
                  <th scope="row" className="px-2 py-4 font-semibold">
                    {tariff.name}
                  </th>
                  <td className="px-2 py-4">
                    {tariff.ratePerUnit} {tariff.currency}
                  </td>
                  <td className="px-2 py-4">
                    <BillStatusBadge
                      status={tariff.isActive ? "ACTIVE" : "INACTIVE"}
                    />
                  </td>
                  <td className="px-2 py-4">
                    <Button
                      variant="outline"
                      onClick={() => setEditing(tariff)}
                      aria-label={`Edit ${tariff.name}`}
                    >
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </BillingPage>
  );
}
