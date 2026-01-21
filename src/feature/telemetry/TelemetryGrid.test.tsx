import { TelemetryGrid } from "@/telemetry/TelemetryGrid";
import type { Telemetry } from "@/types";
import { render, screen } from "@testing-library/react";

describe("TelemetryGrid", () => {
  const telemetry: Telemetry[] = [
    { deviceId: "d1", spaceId: "s1", status: "online", temperature: 22, humidity: 50 },
  ];

  it("renders telemetry cards", () => {
    render(<TelemetryGrid telemetry={telemetry} t={(k) => k} />);
    expect(screen.getByText("s1")).toBeInTheDocument();
    expect(screen.getByText(/labels\.temperature/i)).toBeInTheDocument();
  });
});
