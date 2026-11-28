import { MapPinned } from "lucide-react";

type AreaCountResponse = {
  success?: boolean;
  data?: { meta?: { total?: unknown } };
};

async function getPublicAreaCount(): Promise<number | null> {
  const backend = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
  ).replace(/\/+$/, "");

  try {
    const response = await fetch(`${backend}/api/v1/areas?page=1&limit=1`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as AreaCountResponse;
    const total = payload.data?.meta?.total;
    return payload.success === true &&
      typeof total === "number" &&
      Number.isInteger(total) &&
      total >= 0
      ? total
      : null;
  } catch {
    return null;
  }
}

export async function LivePowerStatus() {
  const areaCount = await getPublicAreaCount();

  return (
    <div className="mt-8 rounded-[20px] border border-[#dce9e3] bg-white px-6 py-7 sm:px-8">
      {areaCount === null ? (
        <p className="text-sm leading-6 text-[#647980]">
          Live public data is temporarily unavailable. Sign in to see updates
          for your area.
        </p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#147f73]">
              <MapPinned aria-hidden="true" className="size-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#647980]">
                Distribution areas
              </p>
              <p className="text-3xl font-bold tracking-[-0.04em] text-[#17303b]">
                {areaCount.toLocaleString("en-BD")}
              </p>
            </div>
          </div>
          <p className="max-w-sm text-sm leading-6 text-[#647980]">
            Current count from Gridline’s public areas API. Outage and schedule
            details are available in your workspace.
          </p>
        </div>
      )}
    </div>
  );
}
