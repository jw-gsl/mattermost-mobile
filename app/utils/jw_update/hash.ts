// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {sha256} from 'js-sha256';

export const JW_HASH_CHUNK_BYTES = 4 * 1024 * 1024;

/** Hash a Blob incrementally so a large APK never has to fit in a JS string. */
export async function sha256BlobInChunks(blob: Blob, chunkBytes = JW_HASH_CHUNK_BYTES): Promise<string> {
    if (!Number.isInteger(chunkBytes) || chunkBytes <= 0) {
        throw new Error('Hash chunk size must be a positive integer');
    }
    const hash = sha256.create();
    for (let offset = 0; offset < blob.size; offset += chunkBytes) {
        const chunk = blob.slice(offset, Math.min(offset + chunkBytes, blob.size));

        // Sequential order is required for an incremental SHA-256 digest.
        // eslint-disable-next-line no-await-in-loop
        const buffer = await chunk.arrayBuffer();
        hash.update(new Uint8Array(buffer));
    }
    return hash.hex();
}
