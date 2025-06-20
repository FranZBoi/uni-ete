#ifdef __USE_CMSIS
#include "LPC17xx.h"
#endif

#include <cr_section_macros.h>
#include <stdio.h>
#include "adc.h"

int main(void) {
	adc_init(0);

	while (1) {
		short value = adc_read(0);
		printf("Value: %d\n", value);
		for (uint32_t i = 0; i < 10000000; i++) {;}
	}

    return 0;
}
