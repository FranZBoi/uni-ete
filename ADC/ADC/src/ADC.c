#ifdef __USE_CMSIS
#include "LPC17xx.h"
#endif

#include <cr_section_macros.h>
#include "adc.h"
#include "i2c.h"

#define I2C_SLAVE_ADDR 0x42

#define REG_CHIP_ID 0xD0
#define REG_ADC_VALUE 0x01

int main(void) {
    adc_init(0);

    LPC_I2C_TypeDef *i2c = init_i2c(0, I2C_SLAVE_ADDR, 100000);

    while (1) {
        uint8_t reg_addr = 0;
        uint32_t len = 0;

        I2C_slave_read(i2c, &reg_addr, 1, &len);

        uint8_t tx_buf[4];
        uint16_t tx_len = 0;
        uint16_t adc_val = 0;

        switch (reg_addr) {
            case REG_CHIP_ID: {
                uint32_t chip_id = 0x12345678;
                tx_buf[0] = (chip_id >> 24) & 0xFF;
                tx_buf[1] = (chip_id >> 16) & 0xFF;
                tx_buf[2] = (chip_id >> 8) & 0xFF;
                tx_buf[3] = chip_id & 0xFF;
                tx_len = 4;
                break;
            }

            case REG_ADC_VALUE: {
                adc_val = adc_read(0);
                adc_val &= 0xFFF;
                tx_buf[0] = (adc_val >> 8) & 0xFF;
                tx_buf[1] = (adc_val >> 0) & 0xFF;
                tx_len = 2;
                break;
            }

            default:
                tx_buf[0] = 0;
                tx_len = 1;
                break;
        }

        I2C_slave_write(i2c, tx_buf, tx_len);
        //printf("Register: %d [%d,%d,%d,%d]\n", reg_addr, tx_buf[0], tx_buf[1], tx_buf[2], tx_buf[3]);
    }

    return 0;
}
