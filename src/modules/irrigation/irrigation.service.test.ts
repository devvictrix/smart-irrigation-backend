import { jest } from "@jest/globals";
import { env } from "../../config/environment.js";

type MqttClientOnSignature = (
  event: "connect" | "message" | "error",
  callback: (...args: any[]) => void
) => void;

const mockClient = {
  on: jest.fn<MqttClientOnSignature>(),
  subscribe: jest.fn(),
  publish: jest.fn(),
};

jest.mock("mqtt", () => ({
  connect: jest.fn().mockImplementation(() => mockClient),
}));

describe("IrrigationService", () => {
  let IrrigationService: any;
  let messageCallback: (topic: string, message: Buffer) => void;

  beforeEach(async () => {
    jest.clearAllMocks();

    jest.resetModules();

    mockClient.on.mockImplementation((event, callback) => {
      if (event === "connect") {
        callback();
      }
      if (event === "message") {
        messageCallback = callback as (topic: string, message: Buffer) => void;
      }
    });

    const module = await import("./irrigation.service.js");
    IrrigationService = module.IrrigationService;
  });

  it("should turn the pump ON when moisture is below threshold", async () => {
    await IrrigationService.connect();
    IrrigationService.subscribe();
    IrrigationService.handleMessages();

    const moistureTopic = `blynk/dd/${env.BLYNK_AUTH_TOKEN}/pin/v0`;
    const lowMoistureValue = Buffer.from("20");

    if (messageCallback) {
      messageCallback(moistureTopic, lowMoistureValue);
    } else {
      throw new Error("messageCallback was not set by the mock.");
    }

    expect(mockClient.publish).toHaveBeenCalledTimes(1);
    expect(mockClient.publish).toHaveBeenCalledWith(
      expect.stringContaining("/pin/v1"),
      "1",
      expect.any(Object),
      expect.any(Function)
    );
  });

  it("should turn the pump OFF when moisture is above upper bound", async () => {
    await IrrigationService.connect();
    IrrigationService.subscribe();
    IrrigationService.handleMessages();

    const moistureTopic = `blynk/dd/${env.BLYNK_AUTH_TOKEN}/pin/v0`;
    const highMoistureValue = Buffer.from("80");

    if (messageCallback) {
      messageCallback(moistureTopic, highMoistureValue);
    } else {
      throw new Error("messageCallback was not set by the mock.");
    }

    expect(mockClient.publish).toHaveBeenCalledTimes(1);
    expect(mockClient.publish).toHaveBeenCalledWith(
      expect.stringContaining("/pin/v1"),
      "0",
      expect.any(Object),
      expect.any(Function)
    );
  });

  it("should DO NOTHING when moisture is within the normal range", async () => {
    await IrrigationService.connect();
    IrrigationService.subscribe();
    IrrigationService.handleMessages();

    const moistureTopic = `blynk/dd/${env.BLYNK_AUTH_TOKEN}/pin/v0`;
    const normalMoistureValue = Buffer.from("55");

    if (messageCallback) {
      messageCallback(moistureTopic, normalMoistureValue);
    } else {
      throw new Error("messageCallback was not set by the mock.");
    }

    expect(mockClient.publish).not.toHaveBeenCalled();
  });
});
