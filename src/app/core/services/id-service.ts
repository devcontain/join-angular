import { Service } from '@angular/core';

@Service()
export class IdService {
    generateId(existingIds: number[] = []): number {
        const usedIds = new Set(existingIds);
        const values = new Uint32Array(2);

        let id: number;

        do {
            crypto.getRandomValues(values);

            id = (values[0] & 0xFFFFF) * 0x100000000 + values[1];
        } while (id === 0 || usedIds.has(id));

        return id;
    }
}