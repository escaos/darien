describe("api client", () => {
  const originalFetch = global.fetch;
  const originalWindow = global.window;
  const originalDocument = global.document;
  const globalMock = global as unknown as {
    fetch: jest.Mock;
    window?: (Window & { location?: Location }) | undefined;
    document?: Document | undefined;
    localStorage?: Storage | undefined;
  };
  let request: typeof import("./client").request;
  let handleApiError: typeof import("./client").handleApiError;
  let ApiError: typeof import("@/types").ApiError;

  beforeEach(async () => {
    globalMock.fetch = jest.fn();
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://api.test";
    process.env.NEXT_PUBLIC_API_KEY = "k";
    if (globalMock.document) {
      Object.defineProperty(global.document, "cookie", { value: "", writable: true });
    }
    jest.resetModules();
    const mod = await import("./client");
    request = mod.request;
    handleApiError = mod.handleApiError;
    ApiError = (await import("@/types")).ApiError;
  });

  afterEach(() => {
    global.fetch = originalFetch as typeof global.fetch;
    global.window = originalWindow;
    global.document = originalDocument;
  });

  it("handles api error payloads", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ message: "oops", messageId: "id" }),
    });

    await expect(request("/x")).rejects.toMatchObject({ message: "oops", messageId: "id" });
  });

  it("returns parsed json on success", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });

    const res = await request<{ ok: boolean }>("/x");
    expect(res.ok).toBe(true);
  });

  it("wraps errors with handleApiError", () => {
    const err = handleApiError(new Error("boom"));
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe("boom");
  });

  it("passes through ApiError instances", () => {
    const apiErr = handleApiError(new Error("boom"));
    expect(handleApiError(apiErr)).toBe(apiErr);
  });

  it("returns ApiError for unknown error shapes", () => {
    const err = handleApiError("oops");
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe("Unknown error");
  });

  it("builds url with query and headers", async () => {
    Object.defineProperty(global.document, "cookie", { value: "auth_token=tok;", writable: true });
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    await request("/x", { query: { a: 1, b: undefined }, headers: { "X-Test": "y" } });
    expect(global.fetch).toHaveBeenCalledWith(
      "http://api.test/x?a=1",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer tok",
          "x-api-key": "k",
          "X-Test": "y",
        }),
      }),
    );
  });

  it("omits authorization header when no token is present", async () => {
    Object.defineProperty(global.document, "cookie", { value: "", writable: true });
    globalMock.localStorage = { getItem: () => null } as Storage;
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    await request("/noauth");
    expect((global.fetch as jest.Mock).mock.calls.at(-1)?.[1]?.headers).not.toHaveProperty(
      "Authorization",
    );
  });

  it("uses localStorage token when cookie is missing", async () => {
    Object.defineProperty(global.document, "cookie", { value: "", writable: true });
    const originalLocalStorage = global.localStorage;
    // Use jsdom's storage and populate the auth token
    global.window.localStorage.setItem("auth_token", "lstok");
    globalMock.window = {
      ...(global.window ?? ({} as Window)),
      location: { origin: "http://localhost" } as Location,
    };
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    await request("/ls");
    expect((global.fetch as jest.Mock).mock.calls.at(-1)?.[1]?.headers?.Authorization).toBe(
      "Bearer lstok",
    );
    // cleanup
    global.window.localStorage.clear();
    globalMock.localStorage = originalLocalStorage;
    if (globalMock.window) {
      globalMock.window.localStorage = originalLocalStorage;
    }
  });

  it("returns null on 204 and on invalid json", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 204,
      json: async () => ({}),
    });
    const res1 = await request("/empty");
    expect(res1).toBeNull();

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => {
        throw new Error("bad json");
      },
    });
    const res2 = await request("/bad-json");
    expect(res2).toBeNull();
  });

  it("falls back to text error when json parse fails", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error("no json");
      },
      text: async () => "fail-text",
    });
    await expect(request("/fail")).rejects.toMatchObject({ message: "fail-text", status: 500 });
  });

  it("uses env token when no window", async () => {
    // @ts-expect-error - remove window to exercise server branch
    globalMock.window = undefined;
    process.env.NEXT_PUBLIC_AUTH_TOKEN = "envtok";
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    await request("/server");
    expect(global.fetch).toHaveBeenCalledWith(
      "http://api.test/server",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer envtok" }),
      }),
    );
  });

  it("omits api key when not configured", async () => {
    process.env.NEXT_PUBLIC_API_KEY = undefined;
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    await request("/nokey");
    expect((global.fetch as jest.Mock).mock.calls.at(-1)?.[1]?.headers).not.toHaveProperty(
      "x-api-key",
    );
  });

  it("supports relative API_BASE_URL (/api) by using window.location.origin", async () => {
    jest.resetModules();
    process.env.NEXT_PUBLIC_API_BASE_URL = undefined;
    process.env.NEXT_PUBLIC_API_KEY = "k";
    Object.defineProperty(global.document, "cookie", { value: "", writable: true });
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });

    const mod = await import("./client");
    await mod.request("/rel");

    expect(global.fetch).toHaveBeenCalledWith("http://localhost/api/rel", expect.any(Object));
  });

  it("keeps default status message when error json has no message/messageId", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 418,
      json: async () => ({}),
    });

    await expect(request("/teapot")).rejects.toMatchObject({
      message: "Error 418",
      status: 418,
      messageId: undefined,
    });
  });

  it("does not set Authorization in server branch when NEXT_PUBLIC_AUTH_TOKEN is missing", async () => {
    // @ts-expect-error - remove window to exercise server branch
    globalMock.window = undefined;
    process.env.NEXT_PUBLIC_AUTH_TOKEN = undefined;
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    await request("/server-noauth");
    expect((global.fetch as jest.Mock).mock.calls.at(-1)?.[1]?.headers).not.toHaveProperty(
      "Authorization",
    );
  });

  it("does not include query params with null values", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    await request("/q", { query: { a: 1, b: null as unknown as string, c: false } });
    expect((global.fetch as jest.Mock).mock.calls.at(-1)?.[0]).toBe(
      "http://api.test/q?a=1&c=false",
    );
  });
});
