import fetchModel from "./lib/fetchModelData";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

describe("fetchModel", () => {
  test("returns parsed JSON from the backend", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: () => Promise.resolve('[{"_id":"user-1","first_name":"Ian"}]'),
    });

    const result = await fetchModel("/user/list");

    expect(result).toEqual([{ _id: "user-1", first_name: "Ian" }]);
    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:8081/user/list",
      expect.objectContaining({ method: "GET" })
    );
  });

  test("uses the message returned by an unsuccessful API response", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      text: () => Promise.resolve('{"message":"Invalid user id."}'),
    });

    await expect(fetchModel("/user/not-an-id")).rejects.toMatchObject({
      message: "Invalid user id.",
      status: 400,
    });
  });
});
