/*
 * i2c.h
 *
 *  Created on: Jun 20, 2025
 *      Author: tomandrivet
 */

#ifndef I2C_H_
#define I2C_H_

#include <stdbool.h>

LPC_I2C_TypeDef *init_i2c(int port_nb, uint8_t slave_adr, uint32_t scl_freq);
bool wait_SI(LPC_I2C_TypeDef *i2c_handle);
int I2C_slave_write(LPC_I2C_TypeDef *i2c_handle,uint8_t *data,uint16_t data_len);
int I2C_slave_read(LPC_I2C_TypeDef *i2c_handle,uint8_t *data,uint16_t data_len_max, uint32_t *data_len);
uint8_t I2C_master_write(LPC_I2C_TypeDef *i2c_handle,uint8_t addr,uint8_t *data,uint16_t data_len);
uint8_t I2C_master_read(LPC_I2C_TypeDef *i2c_handle,uint8_t addr,uint8_t *data,uint16_t data_len);

#endif /* I2C_H_ */
