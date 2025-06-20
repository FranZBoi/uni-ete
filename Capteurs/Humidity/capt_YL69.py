#!/usr/bin/env python3
import time
from smbus2 import SMBus

SLAVE_ADDRESS = 0x20
EXPECTED_CID = 0x12345678

def read_chip_id(bus):
    raw = bus.read_i2c_block_data(SLAVE_ADDRESS, 0xD0, 4)
    print(f"DEBUG raw bytes: {raw!r}")
    cid = (raw[0] << 24) | (raw[1] << 16) | (raw[2] << 8)| raw[3]
    return cid

def read_adc(bus):
    raw = bus.read_i2c_block_data(SLAVE_ADDRESS, 0x01, 2)
    value = (raw[0] << 8)| raw[1]
    return value

def main():
    with SMBus(1) as bus:
        cid = read_chip_id(bus)
        print(f"CHIP_ID : 0x{cid:08X}")
        if cid != EXPECTED_CID:
            print("Wrong chip id, abort.")
            return

        time.sleep(0.1)

        while True:
            val = read_adc(bus)
            print(f"ADC value: {val}")
            time.sleep(0.1)

if __name__ == "__main__":
    main()
