import * as mqtt from "mqtt";
import { env } from "../../config/environment.js";

const VIRTUAL_PIN_MOISTURE = "v0";
const VIRTUAL_PIN_PUMP = "v1";
const MOISTURE_THRESHOLD = 40;
const MOISTURE_UPPER_BOUND = 70;

const clientOptions: mqtt.IClientOptions = {
  host: env.BLYNK_HOST,
  port: 8883,
  protocol: "mqtts",
  username: "device",
  password: env.BLYNK_AUTH_TOKEN,
};

const client = mqtt.connect(clientOptions);

const connectToMqtt = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    client.on("connect", () => {
      console.log("✅ Connected to Blynk MQTT Broker");
      resolve();
    });

    client.on("error", (err) => {
      console.error("MQTT Connection Error:", err.message);
      reject(err);
    });
  });
};

const subscribeToMoisture = () => {
  const subscribeTopic = `blynk/dd/${env.BLYNK_AUTH_TOKEN}/pin/${VIRTUAL_PIN_MOISTURE}`;
  client.subscribe(subscribeTopic, (err) => {
    if (err) {
      console.error("MQTT Subscription Error:", err);
    } else {
      console.log(`Subscribed to Moisture Topic: ${subscribeTopic}`);
    }
  });
};

const handleIncomingMessages = () => {
  client.on("message", (topic, message) => {
    if (topic.includes(`/pin/${VIRTUAL_PIN_MOISTURE}`)) {
      const moistureValue = parseInt(message.toString(), 10);
      console.log(`📥 Received Moisture (V0): ${moistureValue}%`);
      processMoistureData(moistureValue);
    }
  });
};

const processMoistureData = (moistureValue: number) => {
  if (moistureValue < MOISTURE_THRESHOLD) {
    console.log("💧 DANGER: Moisture too low! Initiating watering...");
    sendCommand(VIRTUAL_PIN_PUMP, "1"); // 1 = ON
  } else if (moistureValue >= MOISTURE_UPPER_BOUND) {
    console.log("✅ Soil is sufficiently moist. Stopping pump...");
    sendCommand(VIRTUAL_PIN_PUMP, "0"); // 0 = OFF
  }
};

const sendCommand = (pin: string, value: string) => {
  const publishTopic = `blynk/pr/${env.BLYNK_AUTH_TOKEN}/pin/${pin}`;
  client.publish(publishTopic, value, { qos: 1 }, (err) => {
    if (err) {
      console.error("MQTT Publish Error:", err);
    } else {
      console.log(`📤 Command sent to V${pin}: ${value} (Pump Status)`);
    }
  });
};

export const IrrigationService = {
  connect: connectToMqtt,
  subscribe: subscribeToMoisture,
  handleMessages: handleIncomingMessages,
};
