import bcrypt from "bcryptjs";

jest.mock("bcryptjs", () => ({
  __esModule: true,
  default: {
    hash: jest.fn(),
    compare: jest.fn(),
  },
}));
jest.mock("next/server", () => ({
  NextResponse: { json: jest.fn((body, init) => ({ body, init })) },
}));
jest.mock("jose", () => ({
  __esModule: true,
  SignJWT: class {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    constructor(_: unknown) {}
    setSubject() {
      return this;
    }
    setJti() {
      return this;
    }
    setIssuedAt() {
      return this;
    }
    setExpirationTime() {
      return this;
    }
    sign() {
      return Promise.resolve("signed-token");
    }
  },
  jwtVerify: jest.fn(() => Promise.resolve({ payload: { sub: "user", jti: "jti" } })),
}));

let hashPassword: typeof import("./auth").hashPassword;
let signToken: typeof import("./auth").signToken;
let verifyPassword: typeof import("./auth").verifyPassword;
let verifyToken: typeof import("./auth").verifyToken;
let jwtVerify: jest.Mock;

describe("auth utils", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "secret";
    (bcrypt as any).hash.mockResolvedValue("hashed");
    (bcrypt as any).compare.mockResolvedValue(true);
  });

  beforeEach(() => {
    // Ensure mocks are applied before importing the module under test.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const auth = require("./auth") as typeof import("./auth");
    hashPassword = auth.hashPassword;
    signToken = auth.signToken;
    verifyPassword = auth.verifyPassword;
    verifyToken = auth.verifyToken;

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    jwtVerify = require("jose").jwtVerify as jest.Mock;
  });

  it("hashes and verifies password", async () => {
    const hashed = await hashPassword("pass");
    expect(hashed).toBe("hashed");

    const ok = await verifyPassword("pass", "hashed");
    expect(ok).toBe(true);
  });

  it("signs and verifies token", async () => {
    const { token, jti } = await signToken("user");
    expect(token).toBe("signed-token");
    expect(jti).toBeTruthy();

    const payload = await verifyToken(token);
    expect(payload.sub).toBe("user");
    expect(payload.jti).toBe("jti");
    expect(jwtVerify).toHaveBeenCalled();
  });
});
