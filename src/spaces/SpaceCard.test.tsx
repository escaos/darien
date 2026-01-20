import { render, screen } from "@testing-library/react";
import { SpaceCard } from "@/spaces/SpaceCard";
import type { Space } from "@/types";

describe("SpaceCard", () => {
  const space: Space = {
    id: "1",
    name: "Room A",
    status: "available",
    capacity: 4,
    location: "1st floor",
  };

  it("renders name and status", () => {
    render(<SpaceCard space={space} onSelect={() => {}} t={(k) => k} />);
    expect(screen.getByText("Room A")).toBeInTheDocument();
    expect(screen.getByText("available")).toBeInTheDocument();
  });
});
