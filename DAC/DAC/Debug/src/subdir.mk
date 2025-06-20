################################################################################
# Automatically-generated file. Do not edit!
################################################################################

# Add inputs and outputs from these tool invocations to the build variables 
C_SRCS += \
../src/DAC.c \
../src/cr_startup_lpc175x_6x.c 

C_DEPS += \
./src/DAC.d \
./src/cr_startup_lpc175x_6x.d 

OBJS += \
./src/DAC.o \
./src/cr_startup_lpc175x_6x.o 


# Each subdirectory must supply rules for building sources it contributes
src/%.o: ../src/%.c src/subdir.mk
	@echo 'Building file: $<'
	@echo 'Invoking: MCU C Compiler'
	arm-none-eabi-gcc -D__REDLIB__ -D__USE_CMSIS=CMSIS_CORE_LPC17xx -DDEBUG -D__CODE_RED -DPACK_STRUCT_END=__attribute\(\(packed\)\) -DGCC_ARMCM3 -I../src -I"/Users/tomandrivet/Documents/Development/Repos/gitedu.hesge.ch/2024-2025/uni-ete/DAC/CMSIS_CORE_LPC17xx/inc" -I../FreeRTOS_include -I../FreeRTOS_portable -O3 -g3 -gdwarf-4 -Wall -c -fmessage-length=0 -fno-builtin -ffunction-sections -fdata-sections -fmacro-prefix-map="$(<D)/"= -mcpu=cortex-m3 -mthumb -D__REDLIB__ -fstack-usage -specs=redlib.specs -MMD -MP -MF"$(@:%.o=%.d)" -MT"$(@:%.o=%.o)" -MT"$(@:%.o=%.d)" -o "$@" "$<"
	@echo 'Finished building: $<'
	@echo ' '


clean: clean-src

clean-src:
	-$(RM) ./src/DAC.d ./src/DAC.o ./src/cr_startup_lpc175x_6x.d ./src/cr_startup_lpc175x_6x.o

.PHONY: clean-src

