"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  BillingError,
  BillingPage,
  BillStatusBadge,
  fieldClass,
} from "@/components/billing/billing-ui";
import { Button } from "@/components/ui/button";
import { apiPatch, apiPost } from "@/lib/api-client";
import {
  type ElectricityTariff,
  fetchTariffs,
  ratePattern,
} from "@/lib/billing";

function TariffForm({
  tariff,
  onClose,
}: {
  tariff?: ElectricityTariff;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [validation, setValidation] = useState("");
  const save = useMutation({
    mutationFn: (form: FormData) => {
      const values = {
        name: String(form.get("name")).trim(),
        ratePerUnit: String(form.get("rate")),
        isActive: form.has("active"),
      };
      return tariff
        ? apiPatch<ElectricityTariff>(`/api/v1/tariffs/${tariff.id}`, values)
        : apiPost<ElectricityTariff>("/api/v1/tariffs", {
            ...values,
            currency: form.get("currency"),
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
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        if (!String(form.get("name")).trim() || Number(form.get("rate")) <= 0) {
          setValidation("Enter a tariff name and a positive rate per unit.");
          return;
        }
        setValidation("");
        if (!save.isPending) save.mutate(form);
      }}
    >
      <h2 className="text-lg font-semibold">
        {tariff ? "Edit tariff" : "New tariff"}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-medium">
          Tariff name
          <input
            name="name"
            className={fieldClass}
            defaultValue={tariff?.name}
            required
            maxLength={120}
          />
        </label>
        <label className="text-sm font-medium">
          Rate per kWh
          <input
            name="rate"
            className={fieldClass}
            defaultValue={tariff?.ratePerUnit}
            inputMode="decimal"
            pattern={ratePattern}
            required
          />
        </label>
        <label className="text-sm font-medium">
          Currency
          <select
            name="currency"
            className={fieldClass}
            defaultValue={tariff?.currency ?? "BDT"}
            disabled={!!tariff}
          >
            <option value="BDT">BDT</option>
            <option value="USD">USD</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            name="active"
            type="checkbox"
            defaultChecked={tariff?.isActive ?? true}
          />
          Active tariff
        </label>
      </div>
      {(validation || save.error) && (
        <div className="mt-4">
          <BillingError message={validation || save.error?.message || ""} />
        </div>
      )}
      <div className="mt-5 flex gap-3">
        <Button
          type="submit"
          size="lg"
          disabled={save.isPending}
          className="bg-[#147f73] text-white hover:bg-[#116a61]"
        >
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
