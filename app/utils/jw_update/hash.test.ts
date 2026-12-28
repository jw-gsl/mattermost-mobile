// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {sha256} from 'js-sha256';

import {sha256BlobInChunks} from './hash';

describe('sha256BlobInChunks', () => {
    it('matches a whole-buffer hash across chunk boundaries', async () => {
        const data = new Uint8Array(10_000);
        for (let i = 0; i < data.length; i++) {
            data[i] = i % 251;
        }
        const blob = {
            size: data.length,
            slice: (start: number, end: number) => ({
                arrayBuffer: async () => data.slice(start, end).buffer as ArrayBuffer,
            }),
        } as unknown as Blob;
        await expect(sha256BlobInChunks(blob, 127)).resolves.toBe(sha256(data));
    });

    it('handles an empty blob', async () => {
        await expect(sha256BlobInChunks(new Blob([]))).resolves.toBe(sha256(''));
    });

    it('rejects invalid chunk sizes', async () => {
        await expect(sha256BlobInChunks(new Blob(['x']), 0)).rejects.toThrow('positive integer');
    });
});
