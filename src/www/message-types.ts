export interface OtherZ2Message {
  topic: '';
  payload: { [key: string]: unknown; };
}
export interface DeviceAvailability {
  topic: `zigbee2mqtt/${string}/availability`;
  payload: { state: "online" | "offline"; };
}
export interface BridgeDevices {
  topic: 'zigbee2mqtt/bridge/devices';
  payload: Device[];
}
interface BridgeState {
  topic: 'zigbee2mqtt/bridge/state';
  payload: { state: 'offline' | 'online'; };
}
export type EnergyImport = {
  cumulative: number;
  day: number;
  month: number;
  week: number;
};
type Price = {
  unitrate: number;
  standingcharge: number;
};
export type Energy = {
  energy: {
    import: EnergyImport & {
      units: string;
      price: Price;
    };
  };
};
export interface GlowSensorGas {
  topic: `glow/${string}/SENSOR/gasmeter`;
  payload: {
    gasmeter: Energy;
  };
}
export interface GlowSensorElectricity {
  topic: `glow/${string}/SENSOR/electricitymeter`;
  payload: {
    electricitymeter: Energy & {
      power: {
        value: number;
        units: string;
      };
    };
  };
}
type LogLevel = 'debug' | 'info' | 'warn' | 'error';
interface BridgeInfo {
  topic: "zigbee2mqtt/bridge/info";
  payload: {
    "version": string;
    "commit": string;
    "coordinator": {
      "ieee_address": string;
      "type": string;
      "meta": object;
    };
    "network": { "channel": number; "pan_id": number; "extended_pan_id": number[]; };
    "log_level": LogLevel;
    "permit_join": boolean;
    "permit_join_timeout"?: number; // Time in seconds till permit join is disabled, `undefined` in case of no timeout
    "config": object;
    "config_schema": object;
    "restart_required": boolean; // Indicates whether Zigbee2MQTT needs to be restarted to apply options set through zigbee2mqtt/request/bridge/options
  };
}
interface BridgeConfig {
  topic: "zigbee2mqtt/bridge/config";
  payload?: never;
}
interface BridgeLogging {
  topic: 'zigbee2mqtt/bridge/logging';
  payload: {
    level: LogLevel;
    message: string;
  };
}
interface BridgeLog {
  topic: 'zigbee2mqtt/bridge/log';
  message: string;
  meta?: {
    friendly_name?: string;
  };
  type: string;
  payload?: never;
}

export type FreeHouseDeviceStatus<Models extends FreeHouseModels> = {
  info: { model: Models, build: string, writeable: (keyof FreeHouseDeviceMessage<Models>['payload'])[] },
  lastSeen: number,
  mac: string,
  name: string,
  rssi: number,
  hub: string
};

export type FreeHouseHubMessage = {
  topic: 'FreeHouse';
  payload: {
    devices: FreeHouseDeviceStatus<FreeHouseModels>[];
    hub: string;
    ssid: string;
    name: string;
    mac: string;
  };
};

type FreeHouseTRV1 = {
  topic: `FreeHouse/TRV1`;
  payload: {
    meta: FreeHouseDeviceStatus<'TRV1'>;
    rssi: number;
    battery_mv: number;
    battery_percent: number;
    current_heating_setpoint: number;
    is_charging: boolean;
    system_mode: "heat" | "auto" | "off" | "sleep"
    sleep_time: number; // Seconds between wake-ups
    local_temperature: number;
    local_temperature_calibration: number;
    position: number,
    motor: 'idle' | 'stuck' | 'seeking' | 'start' | 'stalled' | 'timed-out'
  }
};
type FreeHouseCH4 = {
  topic: `FreeHouse/CH4`;
  payload: {
    meta: FreeHouseDeviceStatus<'CH4'> & {
      ip?: string; // CH4 devices are on the WiFi network directly, rather than via a hub
    };
    mode: 'on' | 'off' | 'clock';
    pause: boolean;
  }
};

export type FreeHouseModels = 'TRV1' | 'CH4';
export type FreeHouseDeviceMessage<Models extends FreeHouseModels> = { 'TRV1': FreeHouseTRV1, 'CH4': FreeHouseCH4 }[Models];

export type Z2Message = FreeHouseHubMessage | FreeHouseDeviceMessage<FreeHouseModels> | GlowSensorElectricity | GlowSensorGas | DeviceAvailability | BridgeDevices | BridgeState | BridgeLogging | BridgeLog | BridgeInfo | BridgeConfig | OtherZ2Message;
export interface CommonFeature {
  // Bit 1: The property can be found in the published state of this device.
  // Bit 2: The property can be set with a /set command
  // Bit 3: The property can be retrieved with a /get command (when this bit is true, bit 1 will also be true)
  access?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  description: string;
  name: string;
  property: string;
}
export interface BinaryFeature extends CommonFeature {
  type: "binary";
  value_off: string;
  value_on: string;
  value_toggle: string;
}
export interface NumericFeature extends CommonFeature {
  type: "numeric";
  unit: string;
}
export interface TextFeature extends CommonFeature {
  type: "text";
}
export interface EnumFeature extends CommonFeature {
  type: 'enum';
  values: string[];
}
export interface LQIFeature extends NumericFeature {
  unit: 'lqi';
  value_max: number;
  value_min: number;
}
export type Feature = BinaryFeature | NumericFeature | EnumFeature | LQIFeature | TextFeature;
export interface Device {
  friendly_name: string;
  ieee_address: string;
  definition?: {
    model: string;
    description: string;
    exposes: Array<{
      features: Feature[];
    } | Feature>;
  };
}
