#ifdef __USE_CMSIS
#include "LPC17xx.h"
#endif

#include <cr_section_macros.h>

int main(void) {

	LPC_SC->PCONP |= 1 << 12;
	LPC_SC->PCLKSEL0 |= 0b11 << 24;
	LPC_PINCON->PINSEL1 |= 0b01 << 14;

	LPC_ADC->ADCR = 0x01;
	LPC_ADC->ADCR |= 0x;

    return 0;
}
