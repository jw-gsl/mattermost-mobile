// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {getJWUpdate, JW_PACKAGE_NAME, JW_UPDATE_FEED_URL} from './manifest';

const manifest = {
    versionCode: 900,
    versionName: '2.47.0-jw.test',
    packageName: JW_PACKAGE_NAME,
    apkUrl: 'https://github.com/jw-gsl/mattermost-mobile/releases/latest/download/mattermost-jw.apk',
    sha256: 'a'.repeat(64),
    sha256Base64: 'b'.repeat(64),
};

function response(body: unknown, ok = true, status = 200) {
    return {ok, status, json: async () => body} as Response;
}

describe('getJWUpdate', () => {
    it('returns a valid newer update', async () => {
        const fetcher = jest.fn().mockResolvedValue(response(manifest));
        await expect(getJWUpdate(899, fetcher)).resolves.toEqual(manifest);
        expect(fetcher).toHaveBeenCalledWith(JW_UPDATE_FEED_URL, {headers: {Accept: 'application/json'}});
    });

    it('returns null when already current or newer', async () => {
        const fetcher = jest.fn().mockResolvedValue(response(manifest));
        await expect(getJWUpdate(900, fetcher)).resolves.toBeNull();
        await expect(getJWUpdate(901, fetcher)).resolves.toBeNull();
    });

    it('rejects a package mismatch', async () => {
        const fetcher = jest.fn().mockResolvedValue(response({...manifest, packageName: 'com.mattermost.rnbeta'}));
        await expect(getJWUpdate(899, fetcher)).rejects.toThrow('invalid manifest');
    });

    it('rejects an insecure APK URL', async () => {
        const fetcher = jest.fn().mockResolvedValue(response({...manifest, apkUrl: 'http://example.com/app.apk'}));
        await expect(getJWUpdate(899, fetcher)).rejects.toThrow('invalid manifest');
    });

    it('surfaces feed HTTP errors', async () => {
        const fetcher = jest.fn().mockResolvedValue(response({}, false, 503));
        await expect(getJWUpdate(899, fetcher)).rejects.toThrow('HTTP 503');
    });
});
